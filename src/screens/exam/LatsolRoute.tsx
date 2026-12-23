import { Fragment, useEffect, useMemo, useRef, useState } from 'react'
import { Navigate, useLocation, useNavigate, useParams } from 'react-router'
import { BootSplash } from '@/app/BootSplash'
import { FeedNote } from '@/components/app/FeedNote'
import { JpPhrases } from '@/components/exam/JpPhrases'
import exam from '@/components/exam/ExamMode.module.css'
import { HintText, ReadingWord } from '@/components/exercises/HintText'
import { ListenButton } from '@/components/exercises/ListenButton'
import { FeedbackPanel } from '@/components/player/FeedbackPanel'
import player from '@/components/player/Player.module.css'
import { Button, Cat, ChoiceButton, Icon, IconButton, ProgressBar } from '@/components/ui'
import { simulationReleased } from '@/domain/examMode'
import { fillDictionary } from '@/domain/fillReading'
import { kanaPassed } from '@/domain/kanaGate'
import { examChoiceSize, examTextSize, JP_TOKEN } from '@/domain/layoutScale'
import {
  isLatsolLevel,
  isLatsolType,
  latsolAttempt,
  latsolSeed,
  latsolSet,
  latsolUnit,
  nextLatsolSet,
  type LatsolLevel,
  type LatsolQuestion,
  type LatsolType,
} from '@/domain/latsol'
import { coursePawWordId, coursePawWords } from '@/domain/pawCourse'
import { useAdmin } from '@/hooks/useAdmin'
import { useAdminPending } from '@/hooks/useAdminPending'
import { useAppState } from '@/hooks/useAppState'
import { useAsync } from '@/hooks/useAsync'
import { useViewport } from '@/hooks/useLayoutScale'
import { cx } from '@/lib/cx'
import { LoginPrompt } from '@/screens/login/LoginPrompt'
import { LoadFailed, Loading } from '@/screens/lesson/NotReady'
import { Sparkburst } from '@/screens/lesson/Summary'
import { audioService, contentService, localeService, progressService } from '@/services'
import { displayGlossary, itemsById, kanjiReadings } from '@/services/local/contentService'
import { t } from '@/strings'
import styles from './LatsolRoute.module.css'

/** Pilihan pendek (partikel) dua kolom, seperti di mode ujian. */
const SHORT_CHOICE = 6
const FURIGANA = { romaji: false, furigana: true }
const BLANK = '（　）'
/** Tab Ujian, tempat semua latihan soal berada. */
const HUB = '/ulangan?bagian=ujian'

/**
 * Latihan soal JLPT: set 10 soal tanpa waktu, satu per satu, dengan penjelasan Indonesia dan Inggris setelah tiap
 * jawaban. Terbuka untuk tamu dan pengguna baru; levelnya mengikuti rilis simulasi.
 */
export function LatsolRoute() {
  const params = useParams()
  const admin = useAdmin()
  const level = params.level?.toUpperCase()
  const type = params.type
  const blocked = isLatsolLevel(level) && isLatsolType(type) && !admin && !simulationReleased(level)
  if (useAdminPending(blocked)) return <BootSplash overlay />
  if (!isLatsolLevel(level) || !isLatsolType(type)) return <Navigate to={HUB} replace />
  if (!admin && !simulationReleased(level)) return <Navigate to={HUB} replace />
  return <LatsolLoader key={`${level}-${type}`} level={level} type={type} />
}

function LatsolLoader({ level, type }: { level: LatsolLevel; type: LatsolType }) {
  const content = useAsync(() => contentService.getLatsol(level), [level])
  if (content.status === 'failed') return <LoadFailed onRetry={content.retry} back={HUB} />
  if (!content.data) return <Loading />
  return <LatsolPlayer level={level} type={type} pool={content.data.pools[type]} />
}

const pawPath = (paw: number) => `/pelajaran/paw-${String(paw).padStart(2, '0')}`
const spokenOf = (question: LatsolQuestion) =>
  (question.audio ?? []).map((line) => line.jp).join('')

const VOCAB_QUESTION_RE = /^n[2-5]-(?:baca|tulis)-(.+)$/
const KOTOBA_N3_QUESTION_RE = /^n3-kn3-(?:baca|tulis|pilih)-(.+)$/

const SAVE_LABELS = {
  id: {
    save: 'Simpan ke ulangan',
    saved: 'Tersimpan di ulangan',
    already: 'Sudah di ulangan',
  },
  en: {
    save: 'Save to review',
    saved: 'Saved to review',
    already: 'Already in review',
  },
} as const

/** Id butir SRS kata Paw atau Kotoba N3 untuk soal kosakata Latsol, atau null jika bukan soal kata. */
function latsolWordId(question: Pick<LatsolQuestion, 'id' | 'kind'>): string | null {
  const kn3Key = KOTOBA_N3_QUESTION_RE.exec(question.id)?.[1]
  if (kn3Key) return `kn3-${kn3Key}`
  if (question.kind !== 'baca' && question.kind !== 'tulis') return null
  const key = VOCAB_QUESTION_RE.exec(question.id)?.[1]
  if (!key || !(key in coursePawWords)) return null
  const id = coursePawWordId(key)
  return id in itemsById ? id : null
}

function LatsolPlayer({
  level,
  type,
  pool,
}: {
  level: LatsolLevel
  type: LatsolType
  pool: LatsolQuestion[]
}) {
  const navigate = useNavigate()
  const location = useLocation()
  const origin = (location.state as { from?: string } | null)?.from ?? HUB
  const { auth, user, progress } = useAppState()
  const admin = useAdmin()
  const [askLogin, setAskLogin] = useState(false)
  const [number, setNumber] = useState(() => nextLatsolSet(progress.units[latsolUnit(level, type)]))
  const account = auth.uid ?? (user?.createdAt ? String(user.createdAt) : '')
  const questions = useMemo(
    () => latsolSet(pool, number, latsolSeed(level, type, account)),
    [pool, number, level, type, account],
  )
  const [answers, setAnswers] = useState<number[]>([])
  const [index, setIndex] = useState(0)
  const [done, setDone] = useState(false)
  const answeredRef = useRef(0)
  const finishedRef = useRef(false)
  const question = questions[index]
  const picked = answers.length > index ? answers[index]! : null
  const correct = answers.filter((choice, at) => choice === questions[at]?.answer).length
  const back = () => navigate(origin)

  useEffect(() => {
    const spoken = questions
      .filter((entry) => entry.kind === 'dengarArti')
      .map((entry) => spokenOf(entry))
      .filter(Boolean)
    if (spoken.length > 0) audioService.preload(spoken)
  }, [questions])

  const pickAnswer = (choice: number) => {
    if (!question || picked !== null || answeredRef.current > index) return
    answeredRef.current = index + 1
    audioService.cue(choice === question.answer ? 'correct' : 'wrong')
    setAnswers((list) => (list.length === index ? [...list, choice] : list))
  }

  const next = () => {
    if (picked === null) return
    if (index + 1 < questions.length) {
      setIndex(index + 1)
      return
    }
    if (finishedRef.current) return
    finishedRef.current = true
    audioService.cue('done')
    setDone(true)
    void progressService.completeLatsol(
      latsolAttempt(number, type, correct, questions.length, Date.now()),
      level,
      type,
    )
  }
  const resetRun = () => {
    answeredRef.current = 0
    finishedRef.current = false
    setNumber((value) => value + 1)
    setAnswers([])
    setIndex(0)
    setDone(false)
  }
  const again = () => {
    if (!admin && auth.status === 'guest' && progress.guestLessonUsed) {
      setAskLogin(true)
      return
    }
    resetRun()
  }

  if (done)
    return (
      <div className={exam.screen}>
        <header className={exam.top}>
          <IconButton icon="close" label={t.common.close} onClick={back} />
          <span className={exam.topTitle}>{t.latsol.types[type]}</span>
        </header>
        <main className={exam.main}>
          <LatsolResult
            questions={questions}
            answers={answers}
            correct={correct}
            onAgain={again}
            onBack={back}
          />
        </main>
        <LoginPrompt
          open={askLogin}
          required
          returnTo={location.pathname}
          onClose={() => setAskLogin(false)}
          onLinked={() => {
            setAskLogin(false)
            resetRun()
          }}
        />
      </div>
    )

  if (!question) return <Navigate to={origin} replace />

  const right = picked === question.answer
  return (
    <div className={cx(exam.screen, styles.playerScreen)}>
      <header className={exam.top}>
        <IconButton icon="close" label={t.common.close} onClick={back} />
        <ProgressBar
          value={answers.length / questions.length}
          label={t.latsol.progress}
          valueText={t.exam.questionOf(index + 1, questions.length)}
        />
        <span className={cx(exam.qpill, styles.qpill)}>
          {t.exam.questionOf(index + 1, questions.length)}
        </span>
      </header>
      <main className={cx(exam.main, styles.main)}>
        <LatsolQuestionView
          key={`${number}-${index}`}
          question={question}
          picked={picked}
          onPick={pickAnswer}
        />
      </main>
      <div
        className={cx(
          player.dock,
          styles.dock,
          picked !== null && (right ? styles.dockOk : styles.dockBad),
        )}
      >
        <div className={styles.dockReserve} aria-hidden="true" />
        {picked !== null && (
          <FeedbackPanel
            key={`${number}-${index}`}
            compact
            correct={right}
            title={right ? t.latsol.right : t.latsol.wrong}
            detail={<Explain question={question} showAnswer={false} compact />}
            actionLabel={t.common.continue}
            onContinue={next}
          />
        )}
      </div>
    </div>
  )
}

function Explain({
  question,
  showAnswer,
  compact = false,
}: {
  question: LatsolQuestion
  showAnswer: boolean
  compact?: boolean
}) {
  const navigate = useNavigate()
  const admin = useAdmin()
  const { progress, srs } = useAppState()
  const [savedId, setSavedId] = useState<string | null>(null)
  const why = localeService.locale === 'en' ? (question.whyEn ?? question.why) : question.why
  // Sebelum lulus huruf, Paw masih terkunci: tautannya hanya akan membuka layar huruf.
  const isKotobaN3 = KOTOBA_N3_QUESTION_RE.test(question.id)
  const paw = !isKotobaN3 && (admin || kanaPassed(progress.kana)) ? question.paws[0] : undefined
  const wordId = latsolWordId(question)
  const inSrs = wordId !== null && Boolean(srs.items[wordId] || srs.words?.[wordId])
  const justSaved = wordId !== null && savedId === wordId
  const saveLabels = SAVE_LABELS[localeService.locale]

  const saveToReview = () => {
    if (!wordId || inSrs) return
    setSavedId(wordId)
    void progressService.saveWord(wordId, 'latsol')
  }

  return (
    <span className={cx(styles.explain, compact && styles.explainCompact)}>
      {showAnswer && (
        <span>
          {t.latsol.answer}{' '}
          <b lang={question.native ? undefined : 'ja'}>{question.choices[question.answer]}</b>
        </span>
      )}
      {!compact && <span>{why}</span>}
      {(paw !== undefined || wordId !== null) && (
        <span className={styles.explainActions}>
          {paw !== undefined && (
            <button type="button" className={styles.paw} onClick={() => navigate(pawPath(paw))}>
              {t.latsol.learn(paw)}
              <Icon name="chevronRight" size={16} />
            </button>
          )}
          {wordId !== null && (
            <button
              type="button"
              className={cx(styles.save, inSrs && styles.saveDone)}
              disabled={inSrs}
              aria-pressed={inSrs}
              onClick={saveToReview}
            >
              <Icon name={inSrs ? 'check' : 'star'} size={16} />
              {justSaved ? saveLabels.saved : inSrs ? saveLabels.already : saveLabels.save}
            </button>
          )}
        </span>
      )}
    </span>
  )
}

function Listen({ text }: { text: string }) {
  return (
    <div className={styles.listen}>
      <ListenButton text={text} label={t.latsol.listen} required />
      <ListenButton text={text} label={t.latsol.slow} options={{ slow: true }} required />
    </div>
  )
}

function Prompt({ question, filled }: { question: LatsolQuestion; filled?: string }) {
  const { desktop } = useViewport()
  const size = examTextSize(question.text, desktop)
  // Kurung memotong kalimat, dan bisa memotong kata berkanji (買っ dari 買って): potongannya dibaca dari kalimat utuh
  // dengan jawaban benar, bukan dari kanji tunggal.
  const words = useMemo(() => {
    const [before = '', after = ''] = question.text.split(BLANK)
    return question.kind === 'pilih'
      ? fillDictionary(
          before,
          question.choices[question.answer] ?? '',
          after,
          displayGlossary,
          kanjiReadings,
        )
      : displayGlossary
  }, [question])
  if (question.kind === 'dengarArti') return <Listen text={spokenOf(question)} />
  if (question.kind === 'baca' || question.kind === 'tulis')
    return (
      <p className={exam.sentence} style={{ fontSize: `var(${JP_TOKEN[size]})` }} lang="ja">
        <JpPhrases text={question.text} mark={question.mark} />
      </p>
    )
  // Kurung kosong ditulis di luar HintText, yang membaca teksnya per kata dan tidak mengenal kurung soal.
  const parts = question.text.split(BLANK)
  const kanaParts = question.kana ? question.kana.split(BLANK) : null
  const useAuthoredKana = Boolean(kanaParts && kanaParts.length === parts.length)
  return (
    <p
      className={exam.sentence}
      style={useAuthoredKana ? { fontSize: `var(${JP_TOKEN[size]})` } : undefined}
      lang="ja"
    >
      {parts.map((part, index) => (
        <Fragment key={index}>
          {index > 0 &&
            (filled ? (
              <span className={styles.filled}>{filled}</span>
            ) : (
              <span className={styles.blank}>{BLANK}</span>
            ))}
          {part &&
            (useAuthoredKana && kanaParts?.[index] ? (
              <ReadingWord text={part} kana={kanaParts[index]} />
            ) : (
              <HintText
                text={part}
                hints={false}
                size={size}
                balance
                reading={FURIGANA}
                dictionary={words}
              />
            ))}
        </Fragment>
      ))}
    </p>
  )
}

function LatsolQuestionView({
  question,
  picked,
  onPick,
}: {
  question: LatsolQuestion
  picked: number | null
  onPick: (choice: number) => void
}) {
  const { user } = useAppState()
  const autoAudio = user?.settings.autoAudio ?? true
  const { desktop } = useViewport()
  const native = Boolean(question.native)
  const size = examChoiceSize(question.choices, native, desktop)
  const choiceClass = (choice: string) =>
    size.latin
      ? choice.length > 44
        ? exam.choiceCaption
        : size.role === 'heading'
          ? exam.choiceHeading
          : exam.choiceBody
      : undefined
  const choiceStyle = size.latin ? undefined : { fontSize: `var(${JP_TOKEN[size.size]})` }
  const short = !native && question.choices.every((choice) => [...choice].length <= SHORT_CHOICE)

  useEffect(() => {
    if (question.kind === 'dengarArti' && autoAudio) void audioService.play(spokenOf(question))
    return () => audioService.stop()
  }, [question, autoAudio])

  const state = (choice: number) =>
    picked === null
      ? 'idle'
      : choice === question.answer
        ? 'correct'
        : choice === picked
          ? 'wrong'
          : 'disabled'

  return (
    <section className={cx(exam.question, styles.question)} aria-labelledby="latsol-prompt">
      <div className={styles.ask}>
        <h1 id="latsol-prompt" className={exam.prompt}>
          {t.exam.prompts[question.kind]}
        </h1>
        <Prompt
          question={question}
          filled={picked === null ? undefined : question.choices[question.answer]}
        />
      </div>
      <div className={cx(exam.choices, short && exam.grid)}>
        {question.choices.map((choice, index) => (
          <ChoiceButton
            key={`${question.id}-${index}`}
            align="center"
            lang={native ? undefined : 'ja'}
            className={cx(exam.choice, choiceClass(choice))}
            style={choiceStyle}
            state={state(index)}
            disabled={picked !== null}
            onClick={() => onPick(index)}
          >
            {choice}
          </ChoiceButton>
        ))}
      </div>
    </section>
  )
}

function LatsolResult({
  questions,
  answers,
  correct,
  onAgain,
  onBack,
}: {
  questions: LatsolQuestion[]
  answers: number[]
  correct: number
  onAgain: () => void
  onBack: () => void
}) {
  const missed = questions.filter((question, index) => answers[index] !== question.answer)
  const total = questions.length
  const ratio = total > 0 ? correct / total : 0
  const pct = Math.round(ratio * 100)
  const showSupport = ratio >= 0.7
  return (
    <section className={cx(exam.center, styles.result)} aria-labelledby="latsol-score">
      <div className={styles.hero}>
        <div className={styles.heroStage}>
          <Sparkburst />
          <Cat
            mascot="atum"
            mood={correct >= Math.ceil(total * 0.7) ? 'cheer' : 'happy'}
            size={120}
            label=""
          />
        </div>
        <h1
          id="latsol-score"
          className={styles.score}
          aria-label={t.latsol.scoreLabel(correct, total)}
        >
          {t.latsol.score(correct, total)}
        </h1>
        <div className={styles.statGrid}>
          <div className={cx(styles.statCard, styles.statOk)}>
            <span className={styles.statLabel}>{t.exam.right}</span>
            <strong className={styles.statValue}>{correct}</strong>
          </div>
          <div className={cx(styles.statCard, missed.length > 0 && styles.statBad)}>
            <span className={styles.statLabel}>{t.exam.wrong}</span>
            <strong className={styles.statValue}>{missed.length}</strong>
          </div>
          <div className={styles.statCard}>
            <span className={styles.statLabel}>{t.summary.accuracy}</span>
            <strong className={styles.statValue}>{pct}%</strong>
          </div>
        </div>
      </div>
      {missed.length === 0 ? (
        <p className={cx(exam.meta, styles.centerText)}>{t.latsol.allRight}</p>
      ) : (
        <div className={styles.missed}>
          <h2 className={exam.cardTitle}>{t.latsol.wrongTitle}</h2>
          <ol className={exam.review}>
            {missed.map((question) => (
              <li key={question.id} className={exam.card}>
                {question.kind === 'dengarArti' ? (
                  <div className={styles.heard}>
                    <ListenButton text={spokenOf(question)} label={t.latsol.listen} required />
                    <span lang="ja" className={styles.jp}>
                      <JpPhrases text={spokenOf(question)} />
                    </span>
                  </div>
                ) : (
                  <span lang="ja" className={styles.jp}>
                    <JpPhrases text={question.text} mark={question.mark} />
                  </span>
                )}
                <Explain question={question} showAnswer />
              </li>
            ))}
          </ol>
        </div>
      )}
      <div className={styles.footer}>
        <div className={styles.actions}>
          <Button block onClick={onAgain}>
            {t.latsol.again}
          </Button>
          <Button block variant="secondary" onClick={onBack}>
            {t.latsol.back}
          </Button>
        </div>
        {showSupport && <FeedNote source="latsol" text={t.feed.latsolSupport} />}
      </div>
    </section>
  )
}
