import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { useNavigate } from 'react-router'
import { FeedNote } from '@/components/app/FeedNote'
import { BottomSheet, Button, Cat, ChoiceButton, Icon, IconButton, Modal } from '@/components/ui'
import {
  choose,
  clock,
  examVerdict,
  goTo,
  isRight,
  listenSteps,
  N5_RULE,
  sectionLine,
  newRun,
  runSummary,
  scoreSection,
  secondsLeft,
  toggleFlag,
  type ExamPicture,
  type ExamQuestion,
  type ExamSection,
  type PassRule,
  type SectionRun,
  type SectionScore,
} from '@/domain/examMode'
import { examChoiceSize, examTextSize, JP_TOKEN } from '@/domain/layoutScale'
import type { CatExpression, CatMood } from '@/domain/mascot'
import { allMapPaws } from '@/domain/pawMap'
import { toKana } from '@/domain/romaji'
import { useMixedKanaInput, useTypeToFocus, type KanaScriptMode } from '@/hooks/useKanaInput'
import { KanaScriptToggle } from '@/components/exercises/KanaScriptToggle'
import { useViewport } from '@/hooks/useLayoutScale'
import { cx } from '@/lib/cx'
import { audioService, localeService } from '@/services'
import { t } from '@/strings'
import {
  Countdown,
  PawTrack,
  ResultHero,
  SectionBars,
  SectionBreak,
  type ExamReward,
} from './ExamFx'
import { countdownWanted, PROCTOR, shareResultCard } from './examExtras'
import styles from './ExamMode.module.css'
import { JpPhrases } from './JpPhrases'
import { useListenOnce } from './useListenOnce'

type Phase =
  | { kind: 'intro'; part: number }
  | { kind: 'break'; part: number }
  | { kind: 'run'; part: number }
  | { kind: 'check'; part: number }
  | { kind: 'result' }

/** Jawaban per soal untuk SRS: butir yang diuji dan benar atau tidak. */
export interface ExamItemAnswer {
  itemIds: string[]
  correct: boolean
}

export type ExamHeaderBadge =
  { kind: 'city'; kanji: string; name: string } | { kind: 'jlpt'; level: string } | { kind: 'jft' }

interface ExamModeProps {
  title: string
  sections: ExamSection[]
  /** Contoh soal: tanpa waktu, tanpa nilai lulus, dan tidak mengubah progres. */
  sample?: boolean
  /** Aturan di layar pembuka contoh soal (bawaan: format JLPT). */
  sampleRules?: readonly string[]
  /**
   * Satu waktu (menit) untuk semua bagian, seperti JFT-Basic: jamnya tetap jalan saat pindah bagian, dan saat habis
   * seluruh ujian ditutup.
   */
  totalMinutes?: number
  /** Lencana pembeda jenis ujian di layar pembuka: papan stasiun kota atau tingkat JLPT. */
  badge?: ExamHeaderBadge
  /** Batas lulus (bawaan: simulasi N5). */
  rule?: PassRule
  /** Judul layar hasil (bawaan: hasil simulasi N5). */
  resultTitle?: string
  /** Latihan: nilainya dicatat, tidak mengubah kelulusan (simulasi yang sudah lulus atau masih berjeda). */
  practice?: boolean
  /** Hadiah percobaan resmi yang lulus (koban dan lencana), diisi setelah hasil tersimpan. */
  reward?: ExamReward | null
  onExit: () => void
  onFinished?: (
    scores: SectionScore[],
    answers: ExamItemAnswer[],
    results: { question: ExamQuestion; correct: boolean }[],
  ) => void
  /** Isi tambahan di layar hasil (misalnya hasil per Paw Belajar di rumah), di atas Perlu diulang. */
  resultExtra?: ReactNode
  /** Kepala hasil pengganti cincin persen dan lulus atau belum (Belajar di rumah: hasil per Paw, bukan lulus/gagal). */
  resultHead?: ReactNode
  /** Tombol Simpan kartu hasil (bawaan ada; kartu itu khusus simulasi dan ujian kota). */
  shareable?: boolean
  /** Baris Paw sumber di kartu Perlu diulang (Belajar di rumah sudah menautkan Paw di hasil per Paw). */
  weakPaws?: boolean
}

/** Kalimat soal tanpa furigana, dengan bagian bergaris untuk soal baca dan tulis kanji. */
function Sentence({ question }: { question: ExamQuestion }) {
  const { desktop } = useViewport()
  const size = JP_TOKEN[examTextSize(question.text, desktop)]
  return (
    <>
      {question.passage && (
        <p className={styles.passage} lang="ja">
          <JpPhrases text={question.passage} />
        </p>
      )}
      {question.text && (
        <p
          className={cx(styles.sentence, question.passage && styles.ask)}
          style={question.passage ? undefined : { fontSize: `var(${size})` }}
          lang="ja"
        >
          <JpPhrases text={question.text} mark={question.mark} />
        </p>
      )}
    </>
  )
}

/** Gambar soal arti kata: maskot yang sedang melakukan kata itu. */
function Picture({ question }: { question: ExamQuestion }) {
  if (question.pictureLabel)
    return (
      <div
        className={cx(styles.picture, styles.pictureLarge)}
        role="img"
        aria-label={question.pictureLabel}
      >
        {question.picture}
      </div>
    )
  const picture = question.picture as ExamPicture
  const mood = PICTURE_MOODS[picture]
  return (
    <div className={styles.picture}>
      <Cat mascot="atum" {...mood} size={112} label={t.exam.pictures[picture]} />
    </div>
  )
}

const PICTURE_MOODS = {
  tidur: { mood: 'sleep', expression: 'sleep' },
} as const satisfies Record<ExamPicture, { mood: CatMood; expression: CatExpression }>

const choiceText = (question: ExamQuestion, index: number) =>
  question.labels ? `${question.choices[index]} ${question.labels[index]}` : question.choices[index]

/** Isi rekaman di Lihat soal: tiap giliran bicara satu blok dengan nama pembicaranya. */
function Transcript({ audio }: { audio: NonNullable<ExamQuestion['audio']> }) {
  return (
    <div className={styles.transcript}>
      <span className={styles.meta}>{t.exam.transcript}</span>
      <ol className={styles.turns}>
        {audio.map((line, index) => (
          <li key={index} className={styles.turn}>
            <span className={styles.speaker}>
              {line.who === 'guide' || line.who === 'me'
                ? t.exam.speakers[line.who]
                : t.mascots[line.who].name}
            </span>
            <span className={styles.turnText} lang="ja">
              <JpPhrases text={line.jp} />
            </span>
          </li>
        ))}
      </ol>
    </div>
  )
}

/** Pilihan pendek (partikel, nomor, jam) dua kolom, supaya soal bacaan tetap muat tanpa gulir. */
const SHORT_CHOICE = 6

function pawTitle(paw: number) {
  const id = `paw-${String(paw).padStart(2, '0')}`
  return allMapPaws.find((entry) => entry.id === id)?.title?.[localeService.locale]
}

function numberState(run: SectionRun, index: number) {
  return run.answers[index] === null ? t.exam.legend.open : t.exam.legend.answered
}

function NumberGrid({
  run,
  only,
  onPick,
}: {
  run: SectionRun
  only?: number[]
  onPick: (index: number) => void
}) {
  const indexes = only ?? run.answers.map((_, index) => index)
  return (
    <ol className={styles.nums}>
      {indexes.map((index) => (
        <li key={index}>
          <button
            type="button"
            className={cx(
              styles.num,
              run.answers[index] !== null && styles.numDone,
              index === run.index && !only && styles.numCurrent,
            )}
            aria-current={index === run.index && !only ? 'step' : undefined}
            aria-label={t.exam.numberLabel(index + 1, numberState(run, index), run.flags[index]!)}
            onClick={() => onPick(index)}
          >
            {index + 1}
            {run.flags[index] && <Icon name="flag" size={14} className={styles.numFlag} />}
          </button>
        </li>
      ))}
    </ol>
  )
}

function Legend() {
  return (
    <p className={styles.legend}>
      <span>
        <i className={cx(styles.square, styles.numDone)} />
        {t.exam.legend.answered}
      </span>
      <span>
        <i className={styles.square} />
        {t.exam.legend.open}
      </span>
      <span>
        <Icon name="flag" size={16} className={styles.legendFlag} />
        {t.exam.legend.flagged}
      </span>
    </p>
  )
}

function Rule({
  icon,
  children,
}: {
  icon: 'check' | 'flag' | 'clock' | 'lock' | 'volume' | 'chevronRight'
  children: ReactNode
}) {
  return (
    <li className={styles.rule}>
      <Icon name={icon} size={22} className={styles.ruleIcon} />
      <span>{children}</span>
    </li>
  )
}

/** Jawaban ketik: romaji langsung jadi hiragana atau katakana, tersimpan setiap berubah (tanpa tombol Periksa). */
function TypedAnswer({
  questionId,
  value,
  onChange,
  scriptMode,
  onScriptModeChange,
}: {
  questionId: string
  value: string
  onChange: (value: string) => void
  scriptMode: KanaScriptMode
  onScriptModeChange: (mode: KanaScriptMode) => void
}) {
  const inputRef = useRef<HTMLInputElement>(null)
  const kana = useMixedKanaInput(value, onChange, {
    resetKey: questionId,
    mode: scriptMode,
    onModeChange: onScriptModeChange,
  })
  useTypeToFocus(inputRef)
  const preview = kana.preview
  return (
    <div className={styles.typedWrap}>
      <input
        ref={inputRef}
        className={styles.typed}
        lang="ja"
        value={value}
        aria-labelledby="exam-prompt"
        autoComplete="off"
        autoCapitalize="off"
        autoCorrect="off"
        spellCheck={false}
        enterKeyHint="done"
        placeholder={t.exam.typePlaceholder}
        {...kana.inputProps}
      />
      <div className={styles.typedMeta}>
        <p
          className={cx(styles.typedHint, preview && styles.typedPreview)}
          lang={preview ? 'ja' : undefined}
          aria-live={preview ? 'polite' : undefined}
          data-kana-preview={preview ? '' : undefined}
        >
          {preview
            ? `→ ${preview}`
            : kana.katakana
              ? t.questions.typeHintKata
              : t.questions.typeHint}
        </p>
        <KanaScriptToggle mode={kana.mode} onChange={kana.setMode} inputRef={inputRef} />
      </div>
    </div>
  )
}

export function ExamMode({
  title,
  sections,
  sample,
  sampleRules = [t.exam.sampleRules.format],
  totalMinutes,
  badge,
  practice,
  reward = null,
  onExit,
  onFinished,
  rule = N5_RULE,
  resultTitle,
  resultExtra,
  resultHead,
  shareable = true,
  weakPaws = true,
}: ExamModeProps) {
  const navigate = useNavigate()
  const [phase, setPhase] = useState<Phase>({ kind: 'intro', part: 0 })
  const [runs, setRuns] = useState<SectionRun[]>(() =>
    sections.map((section) => newRun(section.questions.length)),
  )
  const [deadline, setDeadline] = useState<number | null>(null)
  const [now, setNow] = useState(() => Date.now())
  const [listOpen, setListOpen] = useState(false)
  const [leaving, setLeaving] = useState(false)
  const [timedOut, setTimedOut] = useState(false)
  const [scores, setScores] = useState<SectionScore[]>([])
  const [typedScripts, setTypedScripts] = useState<Record<string, KanaScriptMode>>({})
  const [review, setReview] = useState(false)
  const [counting, setCounting] = useState(false)
  const { desktop } = useViewport()

  const part = phase.kind === 'result' ? sections.length - 1 : phase.part
  const section = sections[part]!
  const run = runs[part]!
  const question = section.questions[run.index]!
  const choiceSize = examChoiceSize(question.choices, Boolean(question.native), desktop)
  const choiceClass = (choice: string) =>
    choiceSize.latin
      ? choice.length > 44
        ? styles.choiceCaption
        : choiceSize.role === 'heading'
          ? styles.choiceHeading
          : styles.choiceBody
      : undefined
  const choiceStyle = choiceSize.latin
    ? undefined
    : { fontSize: `var(${JP_TOKEN[choiceSize.size]})` }
  const minutes = totalMinutes ?? section.minutes
  const timed = !sample && minutes !== null
  /** Layar pembuka hanya sekali: bagian berikutnya langsung mulai dari layar jeda. */
  const single = sample || totalMinutes !== undefined
  const questionCount = sections.reduce((sum, entry) => sum + entry.questions.length, 0)
  const seconds = deadline === null ? null : secondsLeft(deadline, now)
  // Bagian mendengar: maju saja, tanpa tandai dan tanpa daftar soal. Rekaman diputar otomatis sekali, atau lewat tombol
  // sampai `plays` kali.
  const listening = section.id === 'mendengar' || section.id === 'dengar'
  const ids = sections.map((entry) => entry.id)
  const steps = useMemo(() => listenSteps(question), [question])
  const maxPlays = section.plays ?? 0
  const [playCounts, setPlayCounts] = useState<Record<string, number>>({})
  const played = playCounts[question.id] ?? 0
  const listenKey = maxPlays === 0 ? question.id : played > 0 ? `${question.id}#${played}` : null
  const listen = useListenOnce(phase.kind === 'run' && listening ? listenKey : null, steps)

  useEffect(() => {
    if ((phase.kind !== 'intro' && phase.kind !== 'break') || !listening) return
    audioService.preload(
      section.questions.flatMap(listenSteps).map(({ text, speaker }) => ({ text, speaker })),
    )
  }, [phase.kind, listening, section])

  const update = (next: SectionRun) =>
    setRuns((all) => all.map((entry, index) => (index === part ? next : entry)))

  const finishedRef = useRef(false)
  const closedPartRef = useRef(-1)

  const closeSectionWith = (latest: SectionRun | null, fromTimer = false) => {
    if (finishedRef.current || closedPartRef.current >= part) return
    closedPartRef.current = part
    setListOpen(false)
    const over = totalMinutes !== undefined && fromTimer
    if (totalMinutes === undefined || over) setDeadline(null)
    if (fromTimer) setTimedOut(true)
    if (part + 1 < sections.length && !over) {
      setPhase({ kind: 'break', part: part + 1 })
      return
    }
    finishedRef.current = true
    setDeadline(null)
    const finalizeAnswers = (entry: ExamSection, raw: readonly (number | string | null)[]) =>
      raw.map((ans, at) => {
        const q = entry.questions[at]
        if (typeof ans !== 'string' || !q) return ans
        return toKana(ans, {
          final: true,
          katakana: typedScripts[q.id] === 'kata',
          preserveKana: true,
        })
      })
    const finalRuns = runs.map((entryRun, index) => {
      const base = index === part && latest ? latest : entryRun
      return { ...base, answers: finalizeAnswers(sections[index]!, base.answers) }
    })
    setRuns(finalRuns)
    const result = sections.map((entry, index) => scoreSection(entry, finalRuns[index]!.answers))
    setScores(result)
    setPhase({ kind: 'result' })
    const answers = sections.flatMap((entry, index) =>
      entry.questions.flatMap((item, at) =>
        item.items?.length
          ? [
              {
                itemIds: item.items,
                correct: isRight(item, finalRuns[index]!.answers[at] ?? null),
              },
            ]
          : [],
      ),
    )
    const results = sections.flatMap((entry, index) =>
      entry.questions.map((question, at) => ({
        question,
        correct: isRight(question, finalRuns[index]!.answers[at] ?? null),
      })),
    )
    onFinished?.(result, answers, results)
  }

  const closeSection = (fromTimer = false) => closeSectionWith(null, fromTimer)

  // Penutup bagian terbaru untuk penghitung waktu, yang hanya dipasang ulang saat batas waktunya berganti.
  const closeRef = useRef(closeSection)
  useEffect(() => {
    closeRef.current = closeSection
  })

  useEffect(() => {
    if (deadline === null) return
    const timer = window.setInterval(() => {
      const at = Date.now()
      setNow(at)
      if (at >= deadline) {
        window.clearInterval(timer)
        closeRef.current(true)
      }
    }, 1000)
    return () => window.clearInterval(timer)
  }, [deadline])

  const begin = () => {
    setCounting(false)
    setTimedOut(false)
    if (timed && deadline === null) {
      setNow(Date.now())
      setDeadline(Date.now() + minutes * 60_000)
    }
    setPhase({ kind: 'run', part })
  }
  // Waktu baru berjalan setelah hitung mundur 3-2-1 bersama kucing pengawas.
  const start = () => (timed && countdownWanted() ? setCounting(true) : begin())

  /** Jawaban dipilih: tersimpan, dengan getar halus tanpa bunyi supaya benar atau salah tidak bocor. */
  const answer = (index: number) => {
    audioService.cue('tap')
    update(choose(run, index))
  }

  const pick = (index: number) => {
    update(goTo(run, index))
    setListOpen(false)
    setPhase({ kind: 'run', part })
  }

  const answered = runs.some((entry) => entry.answers.some((answer) => answer !== null))
  const exit = () => (phase.kind !== 'result' && answered ? setLeaving(true) : onExit())

  const summary = runSummary(run)
  const timer = seconds !== null && (
    <span
      className={styles.timer}
      role="timer"
      data-low={seconds <= 180 || undefined}
      aria-label={t.exam.timeLeft(clock(seconds))}
    >
      <Icon name="clock" size={16} />
      {clock(seconds)}
    </span>
  )

  const top = (
    <header className={styles.top}>
      <IconButton icon="close" label={t.exam.close} onClick={exit} />
      {phase.kind === 'run' && listening ? (
        <span className={styles.qpill}>
          {t.exam.questionOf(run.index + 1, section.questions.length)}
        </span>
      ) : phase.kind === 'run' ? (
        <button
          type="button"
          className={styles.qbtn}
          aria-label={t.exam.openList(run.index + 1, section.questions.length)}
          onClick={() => setListOpen(true)}
        >
          {t.exam.questionOf(run.index + 1, section.questions.length)}
        </button>
      ) : (
        <span className={styles.topTitle}>{title}</span>
      )}
      {timer ||
        (phase.kind === 'run' && sample && <span className={styles.topTitle}>{title}</span>)}
      {phase.kind === 'run' && (
        <div className={styles.trackRow}>
          <PawTrack run={run} />
        </div>
      )}
    </header>
  )

  let body: ReactNode
  let aside: ReactNode = null

  if (phase.kind === 'intro') {
    body = (
      <section className={styles.center} aria-labelledby="exam-part-title">
        {counting && <Countdown onDone={begin} />}
        <div className={styles.head}>
          {sample ? (
            <Cat mascot="atum" headband mood="happy" expression="fired" size={84} label="" />
          ) : (
            <Cat mascot={PROCTOR} host mood="idle" size={84} label={t.exam.proctor} />
          )}
          <div className={styles.badges}>
            {badge?.kind === 'city' && (
              <span className={styles.cityBadge}>
                {badge.kanji && (
                  <span className={styles.cityBadgeKanji} lang="ja" aria-hidden="true">
                    {badge.kanji}
                  </span>
                )}
                <span>{badge.name}</span>
              </span>
            )}
            {badge?.kind === 'jft' && (
              <span className={styles.jlptBadge}>
                <Icon name="briefcase" size={13} />
                {t.exam.jftTitle}
              </span>
            )}
            {badge?.kind === 'jlpt' && (
              <span className={styles.jlptBadge}>
                <Icon name="trophy" size={13} />
                JLPT {badge.level}
              </span>
            )}
            {!single && <span className={styles.chip}>{t.exam.partOf(part + 1, ids.length)}</span>}
          </div>
          <h1 id="exam-part-title" className={styles.title}>
            {sample
              ? t.exam.sampleTitle
              : totalMinutes !== undefined
                ? title
                : t.exam.sections[section.id]}
          </h1>
          <p className={styles.meta}>
            {timed
              ? t.exam.sectionMeta(single ? questionCount : section.questions.length, minutes)
              : t.exam.sampleMetaShort(questionCount)}
          </p>
        </div>
        {sample ? (
          <ul className={styles.card}>
            <Rule icon="clock">{t.exam.sampleRules.untimed}</Rule>
            {sampleRules.map((rule) => (
              <Rule key={rule} icon="check">
                {rule}
              </Rule>
            ))}
          </ul>
        ) : totalMinutes !== undefined ? (
          <ul className={styles.card}>
            <Rule icon="clock">{t.exam.jftSim.oneClock}</Rule>
            <Rule icon="chevronRight">{t.exam.jftSim.noReturn}</Rule>
            <Rule icon="volume">{t.exam.jftSim.twice}</Rule>
            <Rule icon="check">{t.exam.jftRules[0]}</Rule>
          </ul>
        ) : (
          <ul className={styles.card}>
            {listening && (
              <>
                <Rule icon="volume">{t.exam.rules.listenOnce}</Rule>
                <Rule icon="chevronRight">{t.exam.rules.noBack}</Rule>
              </>
            )}
            {timed && <Rule icon="clock">{t.exam.rules.time}</Rule>}
            <Rule icon="lock">{t.exam.rules.bare}</Rule>
          </ul>
        )}
        {!sample && (
          <ol className={styles.parts}>
            {ids.map((id, index) => {
              const done = index < part
              const active = index === part
              return (
                <li
                  key={id}
                  className={cx(styles.step, active && styles.stepActive, done && styles.stepDone)}
                >
                  <span className={styles.stepNum} aria-hidden="true">
                    {done ? <Icon name="check" size={12} strokeWidth={3} /> : index + 1}
                  </span>
                  <span>{t.exam.sectionShort[id]}</span>
                </li>
              )
            })}
          </ol>
        )}
        {timedOut && <p className={styles.note}>{t.exam.timeUp}</p>}
        <Button block onClick={start}>
          {single ? t.exam.startSample : t.exam.startSection(part + 1)}
        </Button>
      </section>
    )
  } else if (phase.kind === 'break') {
    const next = sections[phase.part]!
    body = (
      <SectionBreak
        done={phase.part}
        next={t.exam.sections[next.id]}
        meta={
          totalMinutes !== undefined
            ? t.exam.jftSim.breakMeta(next.questions.length)
            : next.minutes === null
              ? t.exam.sampleMetaShort(next.questions.length)
              : t.exam.sectionMeta(next.questions.length, next.minutes)
        }
        timedOut={timedOut}
        onNext={() => (single ? begin() : setPhase({ kind: 'intro', part: phase.part }))}
      />
    )
  } else if (phase.kind === 'run' && listening) {
    const last = run.index === section.questions.length - 1
    const answered = run.answers[run.index] ?? null
    const chosen = typeof answered === 'number' ? answered : null
    const playing = listen.step === null ? null : steps[listen.step]
    const forward = (answer: number | null) => {
      if (finishedRef.current || closedPartRef.current >= part) return
      const next = { ...run, answers: run.answers.map((a, i) => (i === run.index ? answer : a)) }
      if (last) {
        setRuns((all) => all.map((entry, index) => (index === part ? next : entry)))
        closeSectionWith(next)
      } else update(goTo(next, run.index + 1))
    }
    body = (
      <section
        className={cx(styles.question, !question.spoken && styles.reading)}
        aria-labelledby="exam-prompt"
      >
        <span className={styles.chip}>{t.exam.sections[section.id]}</span>
        {maxPlays > 0 ? (
          <Button
            variant="secondary"
            className={styles.listenRetry}
            icon={<Icon name="volume" size={18} />}
            disabled={played >= maxPlays || (played > 0 && !listen.done)}
            data-listen={played === 0 ? 'wait' : listen.done ? 'done' : 'playing'}
            onClick={() => setPlayCounts((all) => ({ ...all, [question.id]: played + 1 }))}
          >
            {played > 0 && !listen.done
              ? t.exam.listenPlaying
              : played >= maxPlays
                ? t.exam.listenDone
                : t.exam.listenPlays(maxPlays - played)}
          </Button>
        ) : (
          <p
            className={cx(
              styles.listen,
              listen.blocked ? styles.listenBlocked : playing && styles.listenOn,
            )}
            role="status"
            data-listen={
              listen.done ? 'done' : listen.blocked ? 'blocked' : playing ? 'playing' : 'wait'
            }
          >
            <Icon name="volume" size={18} />
            {listen.done
              ? t.exam.listenDone
              : listen.blocked
                ? t.exam.listenBlocked
                : playing
                  ? t.exam.listenPlaying
                  : t.exam.listenWait}
          </p>
        )}
        {listen.blocked && !listen.done && listen.retry && (
          <Button
            variant="secondary"
            className={styles.listenRetry}
            icon={<Icon name="volume" size={18} />}
            onClick={listen.retry}
          >
            {t.exam.listenRetry}
          </Button>
        )}
        <h1 id="exam-prompt" className={styles.prompt}>
          {question.ask ?? t.exam.prompts[question.kind]}
        </h1>
        {question.text && <Sentence question={question} />}
        <div
          className={cx(
            styles.choices,
            question.labels
              ? cx(styles.spoken, styles.pictured)
              : question.spoken
                ? styles.spoken
                : question.choices.every((choice) => [...choice].length <= SHORT_CHOICE) &&
                  styles.grid,
          )}
          role="group"
          aria-labelledby="exam-prompt"
        >
          {question.choices.map((choice, index) => (
            <ChoiceButton
              key={`${question.id}-${index}`}
              align="center"
              lang={question.spoken || question.native || question.labels ? undefined : 'ja'}
              className={cx(
                styles.choice,
                !question.spoken && !question.labels && choiceClass(choice),
                playing?.choice === index && styles.playing,
              )}
              style={question.spoken || question.labels ? undefined : choiceStyle}
              aria-label={question.spoken ? t.exam.spokenChoice(index + 1) : undefined}
              state={chosen === index ? 'selected' : 'idle'}
              onClick={() => answer(index)}
            >
              {question.labels ? (
                <>
                  <span className={styles.pictureEmoji} aria-hidden="true">
                    {choice}
                  </span>
                  <span className={styles.pictureLabel}>{question.labels[index]}</span>
                </>
              ) : question.spoken ? (
                index + 1
              ) : (
                choice
              )}
              {playing?.choice === index && (
                <Icon name="volume" size={18} className={styles.playingIcon} />
              )}
            </ChoiceButton>
          ))}
        </div>
        <p className={styles.note} aria-live="polite">
          {chosen !== null ? t.exam.savedNote : ' '}
        </p>
        <div className={styles.stack}>
          <Button block disabled={chosen === null} onClick={() => forward(chosen)}>
            {last ? t.exam.finishSection : t.exam.next}
          </Button>
          <Button variant="ghost" block onClick={() => forward(null)}>
            {t.exam.dontKnow}
          </Button>
        </div>
      </section>
    )
    // Bagian mendengar memakai tata letak 1 kolom terpusat di desktop tanpa kartu samping kosong dan tanpa nomor soal ganda.
    aside = null
  } else if (phase.kind === 'run') {
    const last = run.index === section.questions.length - 1
    body = (
      <section
        className={cx(styles.question, question.passage && styles.reading)}
        aria-labelledby="exam-prompt"
      >
        {!question.passage && <span className={styles.chip}>{t.exam.sections[section.id]}</span>}
        <h1 id="exam-prompt" className={styles.prompt}>
          {question.ask ?? t.exam.prompts[question.kind]}
        </h1>
        {question.picture && <Picture question={question} />}
        {(question.passage || question.text) && <Sentence question={question} />}
        {question.check ? (
          <TypedAnswer
            key={question.id}
            questionId={question.id}
            value={
              typeof run.answers[run.index] === 'string' ? (run.answers[run.index] as string) : ''
            }
            onChange={(value) => update(choose(run, value))}
            scriptMode={typedScripts[question.id] ?? 'hira'}
            onScriptModeChange={(next) =>
              setTypedScripts((prev) => ({ ...prev, [question.id]: next }))
            }
          />
        ) : (
          <div
            className={cx(
              styles.choices,
              question.choices.every((choice) => [...choice].length <= SHORT_CHOICE) && styles.grid,
            )}
            role="group"
            aria-labelledby="exam-prompt"
          >
            {question.choices.map((choice, index) => (
              <ChoiceButton
                key={`${question.id}-${index}`}
                align="center"
                lang={question.native ? undefined : 'ja'}
                className={cx(styles.choice, choiceClass(choice))}
                style={choiceStyle}
                state={run.answers[run.index] === index ? 'selected' : 'idle'}
                onClick={() => answer(index)}
              >
                {choice}
              </ChoiceButton>
            ))}
          </div>
        )}
        <p className={styles.note} aria-live="polite">
          {run.answers[run.index] !== null ? t.exam.savedNote : ' '}
        </p>
        <div className={styles.bottom}>
          <button
            type="button"
            className={cx(styles.flagButton, run.flags[run.index] && styles.flagOn)}
            aria-pressed={run.flags[run.index]}
            aria-label={t.exam.flagQuestion(run.index + 1)}
            onClick={() => update(toggleFlag(run))}
          >
            <Icon name="flag" size={22} />
          </button>
          <Button
            variant="secondary"
            className={styles.navButton}
            disabled={run.index === 0}
            onClick={() => update(goTo(run, run.index - 1))}
          >
            <Icon name="chevronLeft" size={18} />
            {t.exam.prev}
          </Button>
          <Button
            className={styles.navButton}
            onClick={() =>
              last ? setPhase({ kind: 'check', part }) : update(goTo(run, run.index + 1))
            }
          >
            {last ? t.exam.checkSection : t.exam.next}
            {!last && <Icon name="chevronRight" size={18} />}
          </Button>
        </div>
      </section>
    )
    aside = (
      <aside className={styles.aside} aria-label={t.exam.listTitle}>
        {timer}
        <div className={styles.card}>
          <h2 className={styles.cardTitle}>
            {t.exam.questionOf(run.index + 1, section.questions.length)}
          </h2>
          <p className={styles.meta}>
            {t.exam.listSummary(
              summary.answered,
              summary.unanswered.length,
              summary.flagged.length,
            )}
          </p>
          <NumberGrid run={run} onPick={pick} />
          <Button block onClick={() => setPhase({ kind: 'check', part })}>
            {t.exam.checkSection}
          </Button>
        </div>
      </aside>
    )
  } else if (phase.kind === 'check') {
    const firstOpen = summary.unanswered[0]
    const numbers = summary.unanswered.map((index) => index + 1).join(', ')
    body = (
      <section className={styles.center} aria-labelledby="exam-check-title">
        <div className={styles.head}>
          {!sample && <span className={styles.chip}>{t.exam.partOf(part + 1, ids.length)}</span>}
          <h1 id="exam-check-title" className={styles.title}>
            {t.exam.checkTitle}
          </h1>
          {seconds !== null && (
            <p className={styles.meta}>{t.exam.checkTime(Math.floor(seconds / 60))}</p>
          )}
        </div>
        <div className={styles.card}>
          {summary.unanswered.length ? (
            <>
              <h2 className={cx(styles.cardTitle, styles.warn)}>
                {t.exam.unanswered(summary.unanswered.length)}
              </h2>
              <p className={styles.meta}>{t.exam.unansweredBody(numbers)}</p>
            </>
          ) : (
            <h2 className={styles.cardTitle}>{t.exam.allAnswered}</h2>
          )}
        </div>
        {summary.flagged.length > 0 && (
          <div className={styles.card}>
            <h2 className={styles.cardTitle}>{t.exam.flagged(summary.flagged.length)}</h2>
            <p className={styles.meta}>
              {summary.flagged
                .map((index) => `${index + 1}. ${t.exam.kinds[section.questions[index]!.kind]}`)
                .join(', ')}
            </p>
          </div>
        )}
        {(summary.unanswered.length > 0 || summary.flagged.length > 0) && (
          <NumberGrid
            run={run}
            only={[...new Set([...summary.unanswered, ...summary.flagged])]}
            onPick={pick}
          />
        )}
        <div className={styles.stack}>
          <Button variant="secondary" block onClick={() => pick(firstOpen ?? run.index)}>
            {t.exam.backTo((firstOpen ?? run.index) + 1)}
          </Button>
          <Button block onClick={() => closeSection()}>
            {sample ? t.exam.finishSample : t.exam.finishSection}
          </Button>
        </div>
      </section>
    )
  } else {
    const counted = examVerdict(scores, rule)
    const verdict = counted
    // Tiga jenis soal terlemah dan dua Paw sumber saja, supaya hasil muat tanpa gulir sampai tombol. Tanpa baris Paw,
    // semua jenis yang salah ikut tampil (Belajar di rumah punya tiga jenis: dengar, baca, tulis).
    const kinds = scores
      .flatMap((score) => score.kinds)
      .filter((kind) => kind.correct < kind.total)
      .sort((a, b) => a.correct / a.total - b.correct / b.total)
      .slice(0, weakPaws ? (desktop ? 3 : 2) : undefined)
    const paws = weakPaws
      ? [...new Set(scores.flatMap((score) => score.paws))].slice(0, desktop ? 2 : 1)
      : []
    const weakest = scores.length > 1 ? [...scores].sort((a, b) => a.ratio - b.ratio)[0] : null
    body = (
      <section className={cx(styles.center, styles.result)} aria-labelledby="exam-result-title">
        <h1 id="exam-result-title" className={styles.title}>
          {sample ? t.exam.sampleResultTitle : (resultTitle ?? t.exam.resultTitle)}
        </h1>
        <div className={styles.card}>
          {resultHead ?? (
            <ResultHero
              ratio={verdict.ratio}
              passed={verdict.passed}
              sample={single}
              note={
                practice
                  ? t.exam.practiceNote
                  : verdict.passed
                    ? t.exam.official
                    : t.exam.nextOfficial(24)
              }
              reward={reward}
              weakest={weakest ? t.exam.sections[weakest.id] : undefined}
            />
          )}
          <SectionBars
            scores={scores}
            line={(id) => sectionLine(rule, id)}
            label={(id) => t.exam.sections[id]}
          />
        </div>
        {resultExtra}
        <div className={styles.card}>
          <div className={styles.cardHead}>
            <h2 className={styles.cardTitle}>{t.exam.weakTitle}</h2>
            <button
              type="button"
              className={styles.textLink}
              aria-expanded={review}
              onClick={() => setReview((open) => !open)}
            >
              {review ? t.exam.hideAnswers : t.exam.showAnswers}
            </button>
          </div>
          {kinds.length === 0 && <p className={styles.meta}>{t.exam.weakNone}</p>}
          {kinds.map((kind) => (
            <p key={kind.kind} className={styles.weakRow}>
              <span>{t.exam.kinds[kind.kind]}</span>
              <span className={styles.badge}>{t.exam.wrongSkipped(kind.wrong, kind.skipped)}</span>
            </p>
          ))}
          {paws.map((paw) => (
            <button
              key={paw}
              type="button"
              className={styles.pawRow}
              onClick={() => navigate(`/pelajaran/paw-${String(paw).padStart(2, '0')}`)}
            >
              <span>
                <b>{t.exam.pawLine(paw)}</b>
                {pawTitle(paw) && `: ${pawTitle(paw)}`}
              </span>
              <span className={styles.pawLink}>
                {t.exam.openPaw}
                <Icon name="chevronRight" size={16} />
              </span>
            </button>
          ))}
        </div>
        {review && (
          <ol className={styles.review}>
            {sections.flatMap((entry, sectionIndex) =>
              entry.questions.map((item, index) => {
                const chosen = runs[sectionIndex]!.answers[index] ?? null
                const right = isRight(item, chosen)
                return (
                  <li key={item.id} className={styles.card}>
                    <span className={cx(styles.verdict, right ? styles.ok : styles.low)}>
                      <Icon name={right ? 'check' : 'close'} size={16} />
                      {index + 1}. {right ? t.exam.right : t.exam.wrong}
                    </span>
                    {item.ask && <p className={styles.reviewAsk}>{item.ask}</p>}
                    {item.picture && <Picture question={item} />}
                    {(item.passage || item.text) && <Sentence question={item} />}
                    {item.audio && <Transcript audio={item.audio} />}
                    {item.spoken && (
                      <ol className={styles.spokenList} lang="ja">
                        {item.choices.map((choice, choiceIndex) => (
                          <li key={choiceIndex}>
                            <JpPhrases text={choice} />
                          </li>
                        ))}
                      </ol>
                    )}
                    <p className={styles.meta}>
                      {t.exam.yourAnswer}:{' '}
                      {chosen === null ? (
                        t.exam.skippedAnswer
                      ) : (
                        <span lang={item.native || item.labels ? undefined : 'ja'}>
                          {typeof chosen === 'string' ? chosen : choiceText(item, chosen)}
                        </span>
                      )}
                    </p>
                    {!right && (
                      <p className={styles.meta}>
                        {t.exam.correctAnswer}:{' '}
                        <span lang={item.native || item.labels ? undefined : 'ja'}>
                          {item.check ? (item.model ?? '…') : choiceText(item, item.answer)}
                        </span>
                      </p>
                    )}
                    {item.why && <p className={styles.meta}>{item.why}</p>}
                  </li>
                )
              }),
            )}
          </ol>
        )}
        <div className={styles.resultFooter}>
          <div className={styles.pair}>
            {sample ? (
              <Button variant="secondary" onClick={() => setReview((open) => !open)}>
                {review ? t.exam.hideAnswers : t.exam.showAnswers}
              </Button>
            ) : !shareable || single ? null : (
              <Button
                variant="secondary"
                icon={<Icon name="download" size={20} />}
                aria-label={t.exam.shareCard}
                onClick={() =>
                  void shareResultCard({
                    title: resultTitle ?? t.exam.shareTitle,
                    ratio: verdict.ratio,
                    passed: verdict.passed,
                    scores,
                    label: (id) => t.exam.sections[id],
                    cat: document.querySelector('[data-share-cat] svg'),
                  })
                }
              >
                {t.exam.shareShort}
              </Button>
            )}
            <Button onClick={onExit}>{t.exam.done}</Button>
          </div>
          {!single && verdict.passed && shareable && (
            <FeedNote source="exam" text={t.feed.examSupport} />
          )}
        </div>
      </section>
    )
  }

  return (
    <div className={cx(styles.screen, aside && styles.withAside)}>
      {top}
      <main className={styles.main}>
        {body}
        {aside}
      </main>
      <BottomSheet
        open={listOpen}
        onClose={() => setListOpen(false)}
        title={t.exam.listTitle}
        footer={
          <div className={styles.pair}>
            <Button
              variant="secondary"
              className={styles.navButton}
              onClick={() => update(toggleFlag(run))}
              aria-pressed={run.flags[run.index]}
            >
              <Icon name="flag" size={20} />
              {run.flags[run.index]
                ? t.exam.unflagQuestion(run.index + 1)
                : t.exam.flagQuestion(run.index + 1)}
            </Button>
            <Button
              onClick={() => {
                setListOpen(false)
                setPhase({ kind: 'check', part })
              }}
            >
              {t.exam.checkSection}
            </Button>
          </div>
        }
      >
        <p className={styles.meta}>
          {t.exam.listSummary(summary.answered, summary.unanswered.length, summary.flagged.length)}
        </p>
        <NumberGrid run={run} onPick={pick} />
        <Legend />
      </BottomSheet>
      <Modal
        open={leaving}
        onClose={() => setLeaving(false)}
        title={t.exam.closeTitle}
        actions={
          <>
            <Button variant="secondary" onClick={() => setLeaving(false)}>
              {t.exam.closeCancel}
            </Button>
            <Button variant="danger" onClick={onExit}>
              {t.exam.closeConfirm}
            </Button>
          </>
        }
      >
        {t.exam.closeBody}
      </Modal>
    </div>
  )
}
