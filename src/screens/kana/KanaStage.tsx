import { useEffect, useRef, useState } from 'react'
import { Link, Navigate, useLocation, useNavigate, useParams } from 'react-router'
import { LearningHandoff } from '@/components/app/LearningHandoff'
import page from '@/components/app/Page.module.css'
import exercise from '@/components/exercises/Exercises.module.css'
import { ListenButton } from '@/components/exercises/ListenButton'
import { Speech } from '@/components/exercises/Speech'
import player from '@/components/player/Player.module.css'
import { ReportSheet } from '@/components/player/ReportSheet'
import { Button, ChoiceButton, Icon, IconButton, Jp, ProgressBar } from '@/components/ui'
import {
  kanaAnswerCorrect,
  kanaPassed,
  kanaProgress,
  kanaQuestions,
  marksLessonDone,
  BEGINNER_PAW_PATH,
  KANA_GROUPS,
  KANA_STAGE_PATH,
  PAW_KANA_GROUPS,
  type KanaGroup,
  type KanaGroupId,
  type KanaQuestion,
} from '@/domain/kanaGate'
import { toKana } from '@/domain/romaji'
import { useAdmin } from '@/hooks/useAdmin'
import { useAppState } from '@/hooks/useAppState'
import { pendingKanaPreview, useKanaInput, useTypeToFocus } from '@/hooks/useKanaInput'
import { cx } from '@/lib/cx'
import { audioService, localeService, progressService } from '@/services'
import { AUDIO_FAILED_EVENT } from '@/services/local/audioService'
import { t } from '@/strings'
import { LoginPrompt } from '../login/LoginPrompt'
import styles from './KanaStage.module.css'
import { scriptOf } from './script'
import { Milestone } from '../lesson/Milestone'
import { KanaLevelChoice } from '../onboarding/OnboardingRoute'
import { KanaMilestoneHandoff } from './KanaMilestoneHandoff'

const learnPath = `${KANA_STAGE_PATH}/belajar`
const MARKS_PATH = `${KANA_STAGE_PATH}/bertitik`
const copy = t.kanaGate
const examples: Partial<Record<KanaGroupId, string>> = copy.examples
const groupPath = (group: KanaGroup) => `${learnPath}/${group.id}`
const japanese = /([\p{sc=Hiragana}\p{sc=Katakana}ー゛゜・、]+)/u

function MixedText({ text }: { text: string }) {
  return text.split(japanese).map((part, index) =>
    index % 2 ? (
      <span key={index} lang="ja">
        {part}
      </span>
    ) : (
      part
    ),
  )
}

export function KanaStage({ mode = 'home' }: { mode?: 'home' | 'learn' | 'test' }) {
  const { groupId } = useParams()
  const location = useLocation()
  const { progress, user } = useAppState()
  const navigate = useNavigate()
  const evidence = kanaProgress(progress.kana)
  const ready = kanaPassed(evidence)
  const remaining = PAW_KANA_GROUPS.filter((group) => !evidence.passed[group.id])
  const group = KANA_GROUPS.find((group) => group.id === groupId)
  const returning =
    progress.placement !== null ||
    Object.values(progress.lessons).some((lesson) => lesson.sessionsDone > 0)
  const go = (path: string) => {
    progressService.chooseKanaStart()
    navigate(path)
  }

  if (mode === 'test') {
    // Jangan lepas hasil tes saat jawaban terakhir memperbarui ready: lencana baru belum ditampilkan.
    const script = scriptOf(location.state?.script)
    const fromOnboardingNav = location.state?.fromOnboarding === true
    // Keputusan pemilik 19 Desember 2026 (Opsi B): tombol "Sudah hafal? Tes lewati kana" dari /kana maupun KanaLock
    // memakai ?lewati=1 (agar bertahan melewati alur masuk/daftar tamu) untuk melewati pelajaran "Huruf bertitik"
    // dan membuka pilihan level setelah lulus (untuk pengguna baru).
    const skipShortcut =
      fromOnboardingNav ||
      location.state?.skipShortcut === true ||
      new URLSearchParams(location.search).get('lewati') === '1'
    const fromOnboarding =
      fromOnboardingNav ||
      (user?.onboarding?.kana === 'both' &&
        !script &&
        Object.keys(evidence.attempts ?? {}).length === 0)
    // Huruf bertitik tetap diajarkan dulu saat membuka /persiapan-kana/tes secara langsung;
    // jalan pintas onboarding maupun tombol tes lewati kana langsung menuju tes.
    if (
      !skipShortcut &&
      !marksLessonDone(evidence) &&
      remaining.some((entry) => entry.family === 'marks')
    )
      return <Navigate to={MARKS_PATH} replace state={{ ...location.state, fromTest: true }} />
    return (
      <KanaAttempt
        key={script ?? 'all'}
        groups={remaining}
        back={ready || (!script && !skipShortcut && !fromOnboarding) ? KANA_STAGE_PATH : '/kana'}
        script={script}
        fromOnboarding={fromOnboarding}
        shortcut={skipShortcut}
        replaceBack={fromOnboardingNav}
        verification
      />
    )
  }
  if (mode === 'learn')
    return group ? (
      <KanaGroupLesson key={group.id} group={group} />
    ) : (
      <Navigate to="/kana" replace />
    )

  if (ready && location.state?.chooseKanaLevel === true) return <KanaLevelChoice />

  if (ready)
    return (
      <Milestone title={copy.passed} accuracy={1} detail={copy.mastered(PAW_KANA_GROUPS.length)}>
        <KanaMilestoneHandoff>
          <Button block onClick={() => go(BEGINNER_PAW_PATH)}>
            {copy.basics}
          </Button>
          {returning && (
            <Button block variant="ghost" onClick={() => go('/belajar')}>
              {copy.resume}
            </Button>
          )}
        </KanaMilestoneHandoff>
      </Milestone>
    )

  return <Navigate to="/kana" replace />
}

function GroupLink({ group }: { group: KanaGroup }) {
  return (
    <Link className={cx(page.row, page.rowButton)} to={groupPath(group)}>
      <span className={styles.grow}>
        {`${copy.script[group.script]}: `}
        <span>
          <MixedText text={copy.groups[group.family]} />
        </span>
      </span>
      <Icon name="chevronRight" size={18} className={page.muted} />
    </Link>
  )
}

function Header({ onBack, title }: { onBack: () => void; title: string }) {
  return (
    <header className={page.topBar}>
      <IconButton icon="chevronLeft" label={copy.back} onClick={onBack} />
      <h1 className={page.topTitle}>
        <MixedText text={title} />
      </h1>
    </header>
  )
}

function KanaGroupLesson({ group }: { group: KanaGroup }) {
  const navigate = useNavigate()
  const [testing, setTesting] = useState(false)
  useEffect(() => () => audioService.stop(), [])
  if (testing) return <KanaAttempt groups={[group]} back="/kana" script={group.script} />

  const example = examples[group.id]
  return (
    <main className={cx(player.screen, styles.headerScreen)}>
      <Header
        onBack={() => navigate('/kana', { state: { script: group.script } })}
        title={copy.wordDrill}
      />
      <div className={cx(player.body, styles.promptBody)}>
        {example && (
          <p className={cx(page.small, styles.center)}>
            <MixedText text={example} />
          </p>
        )}
        <ul className={page.list}>
          {group.banks
            .flatMap((bank) =>
              bank.filter(
                (_, index) => index === 0 || (bank.length > 3 && index === bank.length - 1),
              ),
            )
            .map(([word, id, en]) => (
              <li key={word}>
                <Jp>{word}</Jp>
                <span className={page.grow}>{localeService.locale === 'en' ? en : id}</span>
                <ListenButton text={word} label={`${copy.hear} ${word}`} />
              </li>
            ))}
        </ul>
      </div>
      <div className={player.dock}>
        <div className={player.foot}>
          <Button
            block
            onClick={() => {
              audioService.stop()
              setTesting(true)
              window.scrollTo(0, 0)
            }}
          >
            {copy.checkGroup}
          </Button>
        </div>
      </div>
    </main>
  )
}

function KanaAttempt({
  groups,
  back,
  script,
  fromOnboarding = false,
  shortcut = false,
  replaceBack = false,
  verification = false,
}: {
  groups: readonly KanaGroup[]
  back: string
  script?: ReturnType<typeof scriptOf>
  fromOnboarding?: boolean
  shortcut?: boolean
  replaceBack?: boolean
  verification?: boolean
}) {
  const { auth, progress, user } = useAppState()
  const admin = useAdmin()
  const location = useLocation()
  const [hadKanaBadge] = useState(() => user?.badges['penakluk-kana'] !== undefined)
  const navigate = useNavigate()
  const [chooseLevel, setChooseLevel] = useState(false)
  const [showLogin, setShowLogin] = useState(false)
  const answeredRef = useRef(0)
  const onBack = () => navigate(back, { replace: replaceBack, state: { script } })
  const [attempt, setAttempt] = useState(() => ({
    ids: groups.map((group) => group.id),
    questions: kanaQuestions(groups, progress.kana),
  }))
  const [started, setStarted] = useState(false)
  const [answers, setAnswers] = useState<string[]>([])
  const [result, setResult] = useState<ReturnType<typeof progressService.recordKanaAttempt> | null>(
    null,
  )
  const { questions } = attempt
  const question = questions[answers.length]
  useEffect(() => () => audioService.stop(), [])

  // Muat awal klip soal aktif dan dua soal berikutnya (termasuk opsi A/B/C pada soal baca) agar ketukan langsung bunyi.
  useEffect(() => {
    if (result) return
    const window = questions.slice(answers.length, answers.length + 3)
    const texts = window.flatMap((entry) =>
      entry.kind === 'read' ? entry.options : [entry.answer],
    )
    if (texts.length > 0) audioService.preload(texts, { prioritize: true })
  }, [questions, answers.length, result])

  if (result) {
    const canStart = kanaPassed(progress.kana)
    const returning =
      progress.placement !== null ||
      Object.values(progress.lessons).some((lesson) => lesson.sessionsDone > 0)
    const chooseStart = (path: string) => {
      progressService.chooseKanaStart()
      navigate(path, { replace: true })
    }
    if (!result.length) {
      if (canStart) {
        const showLevelChoice = shortcut && !returning
        if (showLevelChoice && chooseLevel) return <KanaLevelChoice />
        return (
          <Milestone
            title={copy.passed}
            accuracy={
              answers.filter((answer, index) => kanaAnswerCorrect(questions[index]!, answer))
                .length / questions.length
            }
            perfect={answers.every((answer, index) => kanaAnswerCorrect(questions[index]!, answer))}
            detail={copy.mastered(PAW_KANA_GROUPS.length)}
            badges={
              !hadKanaBadge && user?.badges['penakluk-kana'] !== undefined ? ['penakluk-kana'] : []
            }
          >
            <KanaMilestoneHandoff>
              {showLevelChoice ? (
                <Button block onClick={() => setChooseLevel(true)}>
                  {t.common.continue}
                </Button>
              ) : (
                <>
                  <Button block onClick={() => chooseStart(BEGINNER_PAW_PATH)}>
                    {copy.basics}
                  </Button>
                  {returning && (
                    <Button block variant="ghost" onClick={() => chooseStart('/belajar')}>
                      {copy.resume}
                    </Button>
                  )}
                </>
              )}
            </KanaMilestoneHandoff>
          </Milestone>
        )
      }
      return (
        <LearningHandoff
          title={copy.doneGroup}
          detail={copy.retryScore(questions.length, questions.length)}
        >
          <Button block onClick={() => navigate(back, { replace: true, state: { script } })}>
            {t.common.continue}
          </Button>
        </LearningHandoff>
      )
    }

    const wrong = questions.flatMap((entry, i) =>
      kanaAnswerCorrect(entry, answers[i] ?? '') ? [] : [{ entry, typed: answers[i] ?? '' }],
    )
    const missedGroups = KANA_GROUPS.filter((group) => result.includes(group.id))
    const learnScript = script ?? missedGroups[0]?.script
    const retryMissed = () => {
      audioService.stop()
      answeredRef.current = 0
      setAttempt({
        ids: missedGroups.map((group) => group.id),
        questions: kanaQuestions(missedGroups, progress.kana),
      })
      setAnswers([])
      setResult(null)
      window.scrollTo(0, 0)
    }
    return (
      <main className={cx(player.screen, styles.headerScreen)}>
        <Header onBack={onBack} title={copy.notYet} />
        <div className={cx(player.body, styles.resultBody)}>
          <p className={cx(page.small, styles.center)}>
            {copy.retryScore(questions.length - wrong.length, questions.length)}
          </p>
          <p className={cx(page.small, styles.center)}>{copy.notYetNote}</p>
          <div className={page.list}>
            {missedGroups.map((group) => (
              <GroupLink key={group.id} group={group} />
            ))}
          </div>
          {wrong.length > 0 && (
            <ul className={page.list}>
              {wrong.map(({ entry, typed }, i) => (
                <li key={i}>
                  {/* Satu anak saja di dalam .grow (flex kolom): kelas lain di elemen yang sama kalah urutan CSS di build produksi, lalu tiap potongan teks jadi baris sendiri. */}
                  <span className={page.grow}>
                    <span className={styles.correction} lang="ja" data-correction>
                      <Correction actual={typed} expected={entry.answer} />
                    </span>
                  </span>
                  <IconButton
                    icon="volume"
                    label={copy.hear}
                    onClick={() => audioService.play(entry.answer)}
                  />
                </li>
              ))}
            </ul>
          )}
        </div>
        <div className={player.foot}>
          <Button
            block
            onClick={() => {
              if (!admin && auth.status === 'guest' && progress.guestLessonUsed) {
                setShowLogin(true)
                return
              }
              retryMissed()
            }}
          >
            {copy.tryAgain}
          </Button>
          <Button
            block
            variant="ghost"
            onClick={() => {
              audioService.stop()
              navigate('/kana', { replace: replaceBack, state: { script: learnScript } })
            }}
          >
            {copy.learnFirst}
          </Button>
        </div>
        <LoginPrompt
          open={showLogin}
          required
          returnTo={`${location.pathname}${location.search}`}
          onClose={onBack}
          onLinked={() => {
            setShowLogin(false)
            retryMissed()
          }}
        />
      </main>
    )
  }

  if (!question) return <Navigate to={back} replace state={{ script }} />
  if (!started)
    return (
      <LearningHandoff
        title={
          fromOnboarding ? copy.onboardingTestTitle : verification ? copy.testTitle : copy.test
        }
        detail={
          fromOnboarding
            ? copy.onboardingTestDetail(questions.length)
            : shortcut && verification
              ? copy.skipTestDetail(questions.length)
              : verification
                ? copy.testEstimate(questions.length)
                : copy.testDetail(questions.length)
        }
        mood="idle"
      >
        <Button block onClick={() => setStarted(true)}>
          {fromOnboarding || shortcut ? copy.startTest : t.common.continue}
        </Button>
        <Button block variant="ghost" onClick={onBack}>
          {fromOnboarding ? copy.learnInstead : copy.back}
        </Button>
      </LearningHandoff>
    )

  return (
    <KanaPrompt
      key={answers.length}
      question={question}
      position={answers.length + 1}
      count={questions.length}
      onBack={onBack}
      onAnswer={(answer) => {
        if (answeredRef.current !== answers.length) return
        answeredRef.current = answers.length + 1
        audioService.stop()
        const next = [...answers, answer]
        setAnswers(next)
        if (next.length === questions.length)
          setResult(
            progressService.recordKanaAttempt(attempt.ids, next, {
              verification,
              questions: attempt.questions,
            }),
          )
      }}
    />
  )
}

function Correction({ actual, expected }: { actual: string; expected: string }) {
  const start = Array.from(expected).findIndex((char, index) => char !== actual[index])
  const boundary = start < 0 ? expected.length : start
  let end = expected.length
  let actualEnd = actual.length
  while (end > boundary && actualEnd > boundary && actual[actualEnd - 1] === expected[end - 1]) {
    end -= 1
    actualEnd -= 1
  }
  return (
    <>
      {actual && (
        <>
          {actual.slice(0, boundary)}
          <strong>{actual.slice(boundary, actualEnd)}</strong>
          {actual.slice(actualEnd)} →{' '}
        </>
      )}
      {expected.slice(0, boundary)}
      <strong>{expected.slice(boundary, end)}</strong>
      {expected.slice(end)}
    </>
  )
}

function KanaPrompt({
  question,
  position,
  count,
  onBack,
  onAnswer,
}: {
  question: KanaQuestion
  position: number
  count: number
  onBack: () => void
  onAnswer: (answer: string) => void
}) {
  const [value, setValue] = useState('')
  const [reportOpen, setReportOpen] = useState(false)
  const { pathname } = useLocation()
  const inputRef = useRef<HTMLInputElement>(null)
  const { inputProps: input } = useKanaInput(
    setValue,
    question.kind === 'type' && question.script === 'kata',
    { preserveKana: true },
  )
  useTypeToFocus(inputRef, question.kind === 'type')
  const preview =
    question.kind === 'type'
      ? pendingKanaPreview(value, question.script === 'kata', { preserveKana: true })
      : null
  const [audioFailedQuestion, setAudioFailedQuestion] = useState<KanaQuestion | null>(null)
  const audioHint = audioFailedQuestion === question
  const { user } = useAppState()
  const autoAudio = user?.settings.autoAudio ?? true

  useEffect(() => {
    const onFail = () => setAudioFailedQuestion(question)
    const offSpeak = audioService.onSpeakingChange(() => {
      if (audioService.isSpeaking()) setAudioFailedQuestion(null)
    })
    window.addEventListener(AUDIO_FAILED_EVENT, onFail)
    return () => {
      window.removeEventListener(AUDIO_FAILED_EVENT, onFail)
      offSpeak()
    }
  }, [question])

  useEffect(() => {
    if (question.kind === 'type') inputRef.current?.focus({ preventScroll: true })
  }, [question])

  // Soal dengar memutar suaranya sendiri saat tampil, sama seperti soal dengar di pelajaran.
  useEffect(() => {
    if (question.kind !== 'read' && autoAudio) audioService.play(question.answer)
    return () => audioService.stop()
  }, [question, autoAudio])

  return (
    <form
      className={player.screen}
      onSubmit={(event) => {
        event.preventDefault()
        const trimmed = value.trim()
        if (!trimmed) return
        onAnswer(
          question.kind === 'type'
            ? toKana(trimmed, {
                final: true,
                katakana: question.script === 'kata',
                preserveKana: true,
              })
            : value,
        )
      }}
    >
      <header className={player.top}>
        <IconButton icon="close" label={copy.back} onClick={onBack} />
        <div className={player.barWrap}>
          <ProgressBar value={(position - 1) / count} label={t.lesson.progressLabel} />
        </div>
        <span className={player.topLabel}>{copy.progress(position, count)}</span>
        <IconButton
          icon="report"
          label={t.report.open}
          onClick={() => {
            audioService.stop()
            setReportOpen(true)
          }}
        />
      </header>
      <div className={cx(player.body, styles.promptBody)}>
        <h1 id="kana-prompt" className={exercise.title}>
          {question.kind === 'read'
            ? copy.read
            : question.kind === 'listen'
              ? copy.listen
              : copy.type}
        </h1>
        {question.kind === 'read' ? (
          <>
            <Jp as="div" glyph className={exercise.kanaCard}>
              {question.answer}
            </Jp>
            <div
              className={cx(exercise.list, styles.answer)}
              role="group"
              aria-label={t.questions.yourAnswer}
            >
              {question.options.map((option, index) => {
                const letter = 'ABC'[index]!
                return (
                  <ChoiceButton
                    key={option}
                    align="center"
                    aria-label={copy.playOption(letter)}
                    className={exercise.rowChoice}
                    state={value === option ? 'selected' : 'idle'}
                    onClick={() => {
                      audioService.play(option)
                      setValue(option)
                    }}
                  >
                    <span className={styles.audioChoice}>
                      <Icon name="volume" />
                      {letter}
                    </span>
                  </ChoiceButton>
                )
              })}
            </div>
          </>
        ) : question.kind === 'listen' ? (
          <>
            <Speech>
              <ListenButton text={question.answer} label={copy.hear} />
              <span className={exercise.bubbleText}>
                {copy.script[question.script]}:{' '}
                {question.meaning[localeService.locale === 'en' ? 1 : 0]}
              </span>
            </Speech>
            <div
              className={cx(exercise.list, styles.answer)}
              role="group"
              aria-label={t.questions.yourAnswer}
            >
              {question.options.map((option) => (
                <ChoiceButton
                  key={option}
                  align="center"
                  className={exercise.rowChoice}
                  state={value === option ? 'selected' : 'idle'}
                  onClick={() => setValue(option)}
                >
                  <Jp>{option}</Jp>
                </ChoiceButton>
              ))}
            </div>
          </>
        ) : (
          <>
            <Speech>
              <ListenButton text={question.answer} label={copy.hear} />
              <span className={exercise.bubbleText}>
                {copy.script[question.script]}:{' '}
                {question.meaning[localeService.locale === 'en' ? 1 : 0]}
              </span>
            </Speech>
            <div className={cx(styles.typeGroup, styles.answer)}>
              <input
                ref={inputRef}
                {...input}
                className={exercise.typeInput}
                lang="ja"
                value={value}
                placeholder={t.questions.typePlaceholder}
                aria-labelledby="kana-prompt"
                autoComplete="off"
                autoCorrect="off"
                autoCapitalize="none"
                spellCheck={false}
                onKeyDown={(event) => {
                  if (
                    event.key === 'Enter' &&
                    (event.nativeEvent.isComposing || event.keyCode === 229)
                  )
                    event.preventDefault()
                }}
              />
              <p
                className={cx(styles.typeHint, preview && styles.kanaPreview)}
                lang={preview ? 'ja' : undefined}
                aria-live={preview ? 'polite' : undefined}
                data-kana-preview={preview ? '' : undefined}
              >
                {preview
                  ? `→ ${preview}`
                  : question.script === 'kata'
                    ? t.questions.typeHintKata
                    : t.questions.typeHint}
              </p>
            </div>
          </>
        )}
        {audioHint && (
          <p className={styles.audioFallbackHint} data-audio-hint>
            {t.questions.audioFallbackHint}
          </p>
        )}
      </div>
      <div className={player.dock}>
        <div className={player.foot}>
          <Button block type="submit" disabled={!value.trim()}>
            {t.common.continue}
          </Button>
          <Button block variant="ghost" onClick={() => onAnswer('')}>
            {t.placement.dontKnow}
          </Button>
        </div>
      </div>
      <ReportSheet
        open={reportOpen}
        onClose={() => setReportOpen(false)}
        report={{
          questionId: `kana:${question.group}:${question.kind}:${question.answer}`,
          questionText: question.answer,
          context: pathname,
        }}
      />
    </form>
  )
}
