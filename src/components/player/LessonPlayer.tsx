import {
  Fragment,
  useCallback,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
  type ReactNode,
} from 'react'
import { useLocation } from 'react-router'
import { ChoiceExercise } from '@/components/exercises/ChoiceExercise'
import { HintBox } from '@/components/exercises/HintBox'
import { MatchExercise } from '@/components/exercises/MatchExercise'
import { OrderExercise } from '@/components/exercises/OrderExercise'
import { itemSound } from '@/domain/itemSound'
import { dialogLines, isDialog } from '@/domain/dialog'
import { capitalFirst } from '@/domain/layoutScale'
import { kanaListeningQuestion, readingWordMeaning } from '@/domain/exerciseDisplay'
import { readingVersion } from '@/domain/quietMode'
import { TraceExercise } from '@/components/exercises/TraceExercise'
import { TypeExercise } from '@/components/exercises/TypeExercise'
import type { KanaScriptMode } from '@/hooks/useKanaInput'
import { SpeakerMood } from '@/components/exercises/speakerMood'
import { Button, Cat, Icon, IconButton, Jp, Modal, ProgressBar } from '@/components/ui'
import { isChoiceCorrect, isOrderCorrect, isTypedCorrect, orderAnswerText } from '@/domain/answers'
import { comboPageFor, type ComboPage } from '@/domain/combo'
import type { Card, Item, Question, RomajiMode, TypeQuestion } from '@/domain/content'
import { isChoiceQuestion } from '@/domain/content'
import { describeQuestion } from '@/domain/questionReport'
import { restoreSpelling, toKana } from '@/domain/romaji'
import {
  createRun,
  currentEntry,
  isFirstRetry,
  isRunDone,
  recordAnswer,
  retryCount,
  runAccuracy,
  runProgress,
} from '@/domain/lessonQueue'
import { buildInterleavedCards } from '@/domain/pawInterleave'
import { useAppState } from '@/hooks/useAppState'
import { useActiveSrs } from '@/hooks/useActiveSrs'
import { typeTitleRole, useKeyboardInset } from '@/hooks/useKeyboardInset'
import { useQuietMode } from '@/hooks/useQuietMode'
import { AidContext, EXERCISE_AID, NO_AID, PLACEMENT_AID } from '@/hooks/useReadingAid'
import { isJapaneseChoice, mixedParts } from '@/domain/exerciseAudio'
import { cx } from '@/lib/cx'
import { reducedMotion } from '@/lib/motion'
import { audioService } from '@/services'
import { kanaTexts } from '@/services/local/contentService'
import { randomPraise, t } from '@/strings'
import { CardDeck } from './CardDeck'
import { ComboPop } from './ComboPop'
import { CorrectAnswer, FeedbackLine, ReasonLine } from './CorrectAnswer'
import { FeedbackAnswer } from './FeedbackAnswer'
import { FeedbackPanel } from './FeedbackPanel'
import { questionHint } from './questionHint'
import { ReportSheet } from './ReportSheet'
import { MarkerScene } from './MarkerScene'
import { TeachCard } from './TeachCard'
import styles from './Player.module.css'

type PlayerMode = 'lesson' | 'learn' | 'test' | 'review' | 'placement'

export interface PlayerAnswer {
  questionId: string
  itemIds: string[]
  correct: boolean
  /** Benar dengan salah ketik kecil: dihitung benar, tetapi butirnya diulang lebih cepat di SRS. */
  almost?: boolean
  itemResults?: boolean[]
}

export interface PlayerResult {
  accuracy: number
  perfect: boolean
  answers: PlayerAnswer[]
  durationMs: number
}

interface LessonPlayerProps {
  questions: Question[]
  cards?: Card[]
  /** Butir yang harus dikenalkan sesi ini walau sudah ada di hafalan (sisa kurikulum lama). */
  introduced?: ReadonlySet<string>
  /** Belajar ulang: kartunya tidak disebut baru. */
  relearn?: boolean
  items: Record<string, Item>
  mode?: PlayerMode
  retryMistakes?: boolean
  retryInPlace?: string
  fixedTeaching?: boolean
  interleaveCards?: boolean
  centerExercises?: boolean
  gradeTyped?: (
    question: TypeQuestion,
    value: string,
  ) => {
    correct: boolean
    almost?: boolean
    fragment?: string
    detail?: ReactNode
  }
  label?: string
  showQuestionCount?: boolean
  labelTone?: 'gold'
  romajiMode?: RomajiMode
  kanaStage?: boolean
  /** Bisukan suara saat mengetuk pilihan bahasa Jepang (misalnya mode tes JLPT). */
  muteChoiceAudio?: boolean
  onExit: () => void
  onFinish: (result: PlayerResult) => void
  /** Rentang bilah kemajuan untuk rangkaian yang dibagi beberapa sesi, misalnya tes penempatan. */
  progressRange?: [number, number]
  /** Tes penempatan: jumlah benar yang dibutuhkan. Kalau sudah mustahil tercapai, putaran berhenti dini. */
  passMark?: number
}

type Phase = 'cards' | 'answering' | 'checked' | 'marker'

const isJapanese = isJapaneseChoice

const AUTO_HINTS = 2
/** Lama soal bergeser keluar sebelum soal berikutnya masuk. */
const LEAVE_MS = 240
const COMBO_HOT = 5
const NO_CARDS: Card[] = []

/** Semua teks di soal dan kartu, untuk mengunduh paket suaranya lebih awal. */
function textsOf(value: unknown, out: string[] = []): string[] {
  if (typeof value === 'string') out.push(value)
  else if (Array.isArray(value)) value.forEach((item) => textsOf(item, out))
  else if (value && typeof value === 'object')
    Object.values(value).forEach((item) => textsOf(item, out))
  return out
}

export function LessonPlayer({
  questions: sourceQuestions,
  cards = NO_CARDS,
  introduced,
  relearn = false,
  items,
  mode = 'lesson',
  retryMistakes = true,
  retryInPlace,
  fixedTeaching = false,
  interleaveCards = false,
  centerExercises = false,
  gradeTyped,
  label,
  showQuestionCount = false,
  labelTone,
  romajiMode = 'never',
  kanaStage = false,
  muteChoiceAudio = false,
  onExit,
  onFinish,
  progressRange,
  passMark,
}: LessonPlayerProps) {
  const questions = useMemo(
    () =>
      kanaStage
        ? sourceQuestions
        : sourceQuestions.map((question) => kanaListeningQuestion(question, items)),
    [sourceQuestions, items, kanaStage],
  )
  const { user, srs } = useAppState()
  const active = useActiveSrs()
  // Halaman kombo hanya di sesi belajar dan latihan, tidak di ulangan unit, ujian tahap, dan tes awal.
  const comboPages = mode === 'lesson' || mode === 'learn' || mode === 'review'
  const repeatable = retryMistakes && (mode === 'lesson' || mode === 'learn' || mode === 'review')
  const teaches = !fixedTeaching && (mode === 'lesson' || mode === 'learn')
  const silent = mode === 'placement'
  const aid = fixedTeaching ? { ...EXERCISE_AID, taps: false } : EXERCISE_AID
  const [known] = useState(
    () =>
      new Set(
        Object.keys(mode === 'learn' ? srs.items : active.items).filter(
          (id) => !introduced?.has(id),
        ),
      ),
  )
  const [exposures, setExposures] = useState<ReadonlyMap<string, number>>(() => new Map())
  const [taught, setTaught] = useState<ReadonlySet<string>>(() => new Set())

  const cardSchedule = useMemo(
    () =>
      interleaveCards
        ? buildInterleavedCards(cards, questions)
        : cards.length > 0
          ? new Map<number, Card[]>([[0, cards]])
          : new Map<number, Card[]>(),
    [interleaveCards, cards, questions],
  )
  const shownCardSlots = useRef<Set<number>>(new Set())

  const [run, setRun] = useState(() =>
    createRun(
      questions.length,
      questions.map((question) => question.bare === true),
    ),
  )
  const [phase, setPhase] = useState<Phase>(() =>
    (cardSchedule.get(0)?.length ?? 0) > 0 ? 'cards' : 'answering',
  )
  // Tes, sesi huruf, dan latihan khusus mendengar tetap memakai suara; di sana bunyinya yang sedang diuji.
  const canQuiet = comboPages && !kanaStage && questions.some((question) => question.type !== 'L02')
  const { quiet: quietNow, setQuiet, checkQuiet } = useQuietMode()
  const quiet = canQuiet && quietNow
  const autoAudio = (user?.settings.autoAudio ?? true) && !quiet
  const cardAutoAudio = !silent && autoAudio
  const [cardIndex, setCardIndex] = useState(0)
  const [choice, setChoice] = useState<string | null>(null)
  const [picked, setPicked] = useState<number[]>([])
  const [words, setWords] = useState<string[]>([])
  const [typed, setTyped] = useState('')
  const typedScriptRef = useRef<KanaScriptMode>('hira')
  const onTypedScriptChange = useCallback((mode: KanaScriptMode) => {
    typedScriptRef.current = mode
  }, [])
  const [lastCorrect, setLastCorrect] = useState<boolean | null>(null)
  const [traceSlip, setTraceSlip] = useState(false)
  const [typedGrade, setTypedGrade] = useState<ReturnType<NonNullable<typeof gradeTyped>>>()
  const [combo, setCombo] = useState(0)
  const [pop, setPop] = useState<ComboPage | null>(null)
  const [pagesShown, setPagesShown] = useState<ReadonlySet<ComboPage>>(() => new Set())
  const [leaving, setLeaving] = useState(false)
  const leaveTimer = useRef(0)
  const leaveCommit = useRef<(() => void) | null>(null)
  const [exitOpen, setExitOpen] = useState(false)
  const [reportOpen, setReportOpen] = useState(false)
  const location = useLocation()
  const [praise, setPraise] = useState(randomPraise)
  const answers = useRef<PlayerAnswer[]>([])
  const [startedAt] = useState(() => Date.now())
  const finished = useRef(false)

  useEffect(() => {
    const cardTexts = cards.flatMap((card) => {
      if (card.kind !== 'word' && card.kind !== 'kana') return []
      const item = items[card.itemId]
      return item ? [itemSound(item)] : []
    })
    const l10Texts = questions.flatMap((q) => {
      if (q.type !== 'L10' || q.face === 'emoji') return []
      const audio = items[q.items[0] ?? '']?.audioText
      return audio ? [audio] : []
    })
    audioService.preload([...cardTexts, ...l10Texts, ...textsOf([questions, cards])])
  }, [questions, cards, items])

  // Ikuti progres sesi: prioritaskan dan pra-dekode suara soal aktif + 2 soal berikutnya beserta kartunya.
  useEffect(() => {
    const upcoming = run.entries.slice(run.position, run.position + 3)
    if (upcoming.length === 0) return
    const windowTexts: (string | ReturnType<typeof itemSound>)[] = []
    for (const slot of upcoming) {
      const scheduled = cardSchedule.get(slot.index)
      if (scheduled) {
        for (const card of scheduled) {
          if (card.kind === 'word' || card.kind === 'kana') {
            const item = items[card.itemId]
            if (item) windowTexts.push(itemSound(item))
          } else {
            windowTexts.push(...textsOf(card))
          }
        }
      }
      const nextQuestion = questions[slot.index]
      if (nextQuestion) {
        windowTexts.push(...textsOf(nextQuestion))
        if (nextQuestion.type === 'L10' && nextQuestion.face !== 'emoji') {
          const audio = items[nextQuestion.items[0] ?? '']?.audioText
          if (audio) windowTexts.push(audio)
        }
      }
    }
    if (windowTexts.length > 0) audioService.preload(windowTexts, { prioritize: true })
  }, [run.entries, run.position, cardSchedule, questions, items])

  const entry = currentEntry(run)
  const asked = entry ? questions[entry.index] : undefined
  const readable = useMemo(
    () => (canQuiet && asked ? readingVersion(asked, items) : null),
    [asked, canQuiet, items],
  )
  const question = quiet && readable ? readable : asked
  const choiceLocked = Boolean(question && isChoiceQuestion(question))
  const reviewingCorrection = phase === 'checked' && lastCorrect === false
  const kanjiQuestion = question?.items.some(
    (id) =>
      id.startsWith('kanji:') || id.startsWith('kanjiword:') || id.startsWith('kanjicarrier:'),
  )
  const QuestionBody = kanjiQuestion ? 'div' : Fragment
  const questionKey = `${entry?.index ?? 'x'}-${run.position}`
  const unfamiliar = (id: string) => teaches && !known.has(id) && id in items
  const isKana = (id: string) => items[id]?.type === 'kana'
  // Di tab Huruf, kanji baru dikenalkan lewat kartu seperti huruf kana.
  const hasCard = (id: string) =>
    isKana(id) ||
    (mode === 'learn' && (items[id]?.type === 'kanji' || id.startsWith('kanjicarrier:')))
  const newItems = (limit: number) =>
    question
      ? question.items.filter((id) => unfamiliar(id) && (exposures.get(id) ?? 0) < limit)
      : []
  const toTeach =
    question && phase === 'answering'
      ? question.items.find((id) => hasCard(id) && unfamiliar(id) && !taught.has(id))
      : undefined
  const hintIds = newItems(AUTO_HINTS).filter(isKana)
  const newWordIds = newItems(AUTO_HINTS).filter((id) => !hasCard(id))
  const freshWordIds = newItems(1).filter((id) => !hasCard(id))
  const intro =
    hintIds.length > 0 && !question?.bare ? (
      <HintBox ids={hintIds} items={items} fresh={hintIds.some((id) => !exposures.get(id))} />
    ) : null

  const resetInput = () => {
    setChoice(null)
    setPicked([])
    setWords([])
    setTyped('')
    setLastCorrect(null)
    setTypedGrade(undefined)
  }

  const finish = useCallback(
    (nextRun: typeof run) => {
      if (finished.current) return
      finished.current = true
      const first = new Map<string, boolean>()
      for (const answer of answers.current) {
        if (!first.has(answer.questionId)) first.set(answer.questionId, answer.correct)
      }
      const accuracy = retryInPlace
        ? [...first.values()].filter(Boolean).length / questions.length
        : runAccuracy(nextRun)
      onFinish({
        accuracy,
        perfect: accuracy === 1,
        answers: answers.current,
        durationMs: Date.now() - startedAt,
      })
    },
    [onFinish, questions.length, retryInPlace, startedAt],
  )

  const advance = useCallback(
    (nextRun: typeof run) => {
      resetInput()
      if (isRunDone(nextRun)) {
        finish(nextRun)
        return
      }
      const next = currentEntry(nextRun)
      const previous = nextRun.entries[nextRun.position - 1]
      const startsBare =
        next !== null &&
        questions[next.index]?.bare === true &&
        !(previous && questions[previous.index]?.bare) &&
        // Tes penempatan berselang-seling per kelompok Paw: label di atas soal sudah cukup, kartu penanda
        // ("beberapa soal terakhir") tidak cocok di sana.
        !silent
      setRun(nextRun)
      checkQuiet()
      setPraise(randomPraise())
      const nextCards =
        next !== null && !next.retry && !shownCardSlots.current.has(next.index)
          ? cardSchedule.get(next.index)
          : undefined
      if (nextCards && nextCards.length > 0) {
        setCardIndex(0)
        setPhase('cards')
      } else {
        setPhase(isFirstRetry(nextRun) || startsBare ? 'marker' : 'answering')
      }
    },
    [cardSchedule, checkQuiet, finish, questions, silent],
  )

  const grade = (correct: boolean, almost?: boolean) => {
    if (!question) return
    answers.current.push({ questionId: question.id, itemIds: question.items, correct, almost })
    setLastCorrect(correct)
    setCombo((value) => (correct ? value + 1 : 0))
    if (silent) {
      const after = recordAnswer(run, correct, false)
      const right = answers.current.filter((answer) => answer.correct).length
      const left = questions.length - answers.current.length
      if (passMark !== undefined && right + left < passMark) finish(after)
      else advance(after)
      return
    }
    audioService.cue(correct ? 'correct' : 'wrong')
    setPhase('checked')
  }

  const canCheck =
    question !== undefined &&
    ((isChoiceQuestion(question) && choice !== null) ||
      (question.type === 'L06' && picked.length > 0) ||
      (question.type === 'L07' && typed.trim().length > 0))

  const check = () => {
    if (phase !== 'answering' || !question || !canCheck) return
    if (isChoiceQuestion(question)) grade(isChoiceCorrect(question, choice))
    else if (question.type === 'L06') grade(isOrderCorrect(question, words))
    else if (question.type === 'L07') {
      const kana = toKana(typed, {
        final: true,
        katakana:
          question.script === 'kata' || (!question.script && typedScriptRef.current === 'kata'),
        preserveKana: !question.script,
      })
      const finalized = question.freeAnswer
        ? kana
        : restoreSpelling(kana, (text) => {
            const result = gradeTyped?.(question, text)
            return result ? result.correct && !result.almost : isTypedCorrect(question, text)
          })
      if (finalized !== typed) setTyped(finalized)
      const result = gradeTyped?.(question, finalized)
      setTypedGrade(result)
      grade(result?.correct ?? isTypedCorrect(question, finalized), result?.almost)
    }
  }

  const selfPaced = question?.type === 'L05' || question?.type === 'L08'
  const checkedRun =
    phase === 'checked' && lastCorrect !== null && (lastCorrect || !retryInPlace || selfPaced)
      ? recordAnswer(run, lastCorrect, repeatable && !selfPaced)
      : null
  const reached = comboPages && phase === 'checked' && lastCorrect ? comboPageFor(combo) : null
  const pageAhead =
    reached !== null && !pagesShown.has(reached) && checkedRun && !isRunDone(checkedRun)
      ? reached
      : null

  useEffect(() => () => window.clearTimeout(leaveTimer.current), [])

  // Soal lama dicabut setelah animasi keluarnya selesai, bukan lewat timer yang bisa mendahului bingkai terakhir.
  function finishLeave() {
    const commit = leaveCommit.current
    if (!commit) return
    leaveCommit.current = null
    window.clearTimeout(leaveTimer.current)
    setLeaving(false)
    commit()
  }

  const next = () => {
    if (lastCorrect === null || leaving) return
    if (!checkedRun) {
      setChoice(null)
      setTypedGrade(undefined)
      setLastCorrect(null)
      setPhase('answering')
      return
    }
    const answered = question
    // Kombo 5 dan 10 dirayakan dengan pop singkat; soal berikutnya (dan suaranya) menunggu pop selesai.
    if (pageAhead !== null) {
      setPagesShown((shown) => new Set([...shown, pageAhead]))
      setPop(pageAhead)
    }
    // Hitungan tampil baru berubah saat soal diganti, supaya chip "kata baru" tidak lenyap di soal yang masih terlihat.
    const commit = () => {
      if (answered) {
        setExposures((previous) => {
          const next = new Map(previous)
          for (const id of answered.items) next.set(id, (next.get(id) ?? 0) + 1)
          return next
        })
      }
      advance(checkedRun)
    }
    if (reducedMotion()) {
      commit()
      return
    }
    setLeaving(true)
    leaveCommit.current = commit
    // Cadangan bila animasi keluar tidak sempat selesai (tab di latar belakang).
    leaveTimer.current = window.setTimeout(finishLeave, LEAVE_MS + 200)
  }

  const closePop = useCallback(() => setPop(null), [])

  const onMatchDone = useCallback(
    (hadMistake: boolean, skipped = false, itemResults?: boolean[]) => {
      if (!question || phase !== 'answering') return
      // Pasangan (L05) sudah berbunyi per pasangan; menulis huruf (L08) berbunyi sekali di akhir.
      if (question.type === 'L08' && !skipped) audioService.cue(hadMistake ? 'wrong' : 'correct')
      const correct = !hadMistake && !skipped
      answers.current.push({
        questionId: question.id,
        itemIds: question.items,
        correct,
        ...(itemResults && { itemResults }),
      })
      setLastCorrect(correct)
      setCombo((value) => (correct ? value + 1 : 0))
      setPhase('checked')
    },
    [question, phase],
  )

  const wrongGuard = useRef(false)
  useLayoutEffect(() => {
    if (phase !== 'checked' || lastCorrect !== false) {
      wrongGuard.current = false
      return
    }
    wrongGuard.current = true
    const timer = window.setTimeout(() => {
      wrongGuard.current = false
    }, 400)
    return () => window.clearTimeout(timer)
  }, [phase, lastCorrect])

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (
        event.key !== 'Enter' ||
        event.repeat ||
        event.isComposing ||
        event.keyCode === 229 ||
        event.defaultPrevented ||
        exitOpen ||
        reportOpen ||
        pop !== null ||
        leaving ||
        toTeach !== undefined
      ) {
        return
      }
      if (document.querySelector('dialog[open]')) return
      const target = event.target as HTMLElement | null
      if (target?.isContentEditable) return
      if (target?.closest('button, a, textarea, select, dialog, [role="dialog"]')) return
      if (phase === 'answering') {
        event.preventDefault()
        check()
      } else if (phase === 'checked') {
        event.preventDefault()
        if (wrongGuard.current) return
        next()
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  })

  // Soal ketik naik ke area di atas keyboard layar (iOS tidak mengecilkan halaman) dan turun lagi saat ditutup.
  const keyboardInset = useKeyboardInset(question?.type === 'L07' && phase !== 'cards')

  // Kombo hilang diam-diam saat salah; progres bar memanas mulai 5× dan 10×.
  const hot = !silent && combo >= COMBO_HOT
  const activeCombo = silent ? 0 : combo
  const speakerMood = phase === 'checked' && !silent ? (lastCorrect ? 'happy' : 'sad') : 'idle'

  const activeCardSlot = entry?.index ?? 0
  const activeCards = cardSchedule.get(activeCardSlot) ?? NO_CARDS
  const within = silent ? run.position / Math.max(1, run.count) : runProgress(checkedRun ?? run)
  const [progressFrom, progressTo] = progressRange ?? [0, 1]
  const progress = progressFrom + (progressTo - progressFrom) * within

  const feedbackDetail = () => {
    if (!question || lastCorrect === null) return undefined
    if (kanjiQuestion && (lastCorrect || question.type === 'L08' || question.type === 'L05'))
      return undefined
    if (question.type === 'L05') return lastCorrect ? t.feedback.matchDone : undefined
    if (question.type === 'L08')
      return lastCorrect
        ? traceSlip
          ? t.feedback.traceOrderFixed
          : t.feedback.traceDone
        : t.feedback.traceRetry
    const wordMeaning = readingWordMeaning(question, items, (text) => kanaTexts.has(text))
    const meaningLine = wordMeaning ? (
      <FeedbackLine text={t.feedback.wordMeaning(wordMeaning.word, wordMeaning.meaning)} />
    ) : undefined
    if (lastCorrect && typedGrade?.detail) return typedGrade.detail
    if (lastCorrect) return meaningLine ?? (combo >= 3 ? t.lesson.combo(combo) : undefined)
    if (typedGrade) return typedGrade.detail
    const hint = questionHint(question, choice, words)
    // Semua soal pilihan: pilihan tetap tampil dengan jawaban benar hijau dan pilihan salah merah, jadi lembar
    // salah tetap ringkas tanpa kartu jawaban benar: paling banyak satu baris arti kata atau alasan polanya.
    if (isChoiceQuestion(question))
      return hint?.reason ? <ReasonLine reason={hint.reason} /> : meaningLine
    const answer = question.type === 'L06' ? orderAnswerText(question) : (question.accept[0] ?? '')
    if (hint) return <CorrectAnswer text={answer} hint={hint} />
    return (
      <>
        {!kanjiQuestion && <span>{t.feedback.correctAnswer}</span>}
        <div className={styles.fbAnswer}>
          {isJapanese(answer) ? (
            <FeedbackAnswer text={answer} />
          ) : question.type === 'L06' ? (
            capitalFirst(answer)
          ) : isDialog(answer) ? (
            dialogLines(answer).map((line, index) => (
              <span key={index} className={styles.fbAnswerRow}>
                {line}
              </span>
            ))
          ) : (
            mixedParts(answer).map((part, index) =>
              part.jp ? <Jp key={index}>{part.text}</Jp> : part.text,
            )
          )}
        </div>
        {!kanjiQuestion && question.explanation && <span>{question.explanation}</span>}
      </>
    )
  }

  return (
    <AidContext value={silent ? PLACEMENT_AID : aid}>
      <div
        data-keyboard={keyboardInset > 0 ? typeTitleRole(question) : undefined}
        style={
          keyboardInset > 0
            ? ({ '--keyboard-inset': `${keyboardInset}px` } as CSSProperties)
            : undefined
        }
        className={cx(
          styles.screen,
          centerExercises && styles.centerExercises,
          choiceLocked && styles.choiceLocked,
          // Saat koreksi jawaban salah di HP pendek/desktop, soal susun dan tulis tetap terlihat di atas lembar.
          reviewingCorrection &&
            question &&
            (question.type === 'L06' || question.type === 'L07') &&
            styles.reviewing,
        )}
      >
        <div className={styles.top}>
          <IconButton
            icon="close"
            label={mode === 'placement' ? t.placement.exit : t.lesson.exitLabel}
            data-native-back={import.meta.env.MODE === 'mobile' ? 'exit' : undefined}
            onClick={() => (mode === 'placement' ? onExit() : setExitOpen(true))}
          />
          <div className={styles.barWrap}>
            <ProgressBar
              value={progress}
              label={t.lesson.progressLabel}
              tone={hot ? 'gold' : 'success'}
              flash={activeCombo}
              combo={activeCombo}
            />
          </div>
          {label && (
            <span className={cx(styles.topLabel, labelTone === 'gold' && styles.goldLabel)}>
              {label}
              {showQuestionCount && entry && ` (${entry.index + 1}/${questions.length})`}
            </span>
          )}
          {question &&
            !silent &&
            !toTeach &&
            !pop &&
            (phase === 'answering' || phase === 'checked') && (
              <IconButton icon="report" label={t.report.open} onClick={() => setReportOpen(true)} />
            )}
        </div>

        {phase === 'cards' && activeCards.length > 0 && !pop && (
          <CardDeck
            key={`cards-${activeCardSlot}`}
            cards={activeCards}
            index={Math.min(cardIndex, activeCards.length - 1)}
            romajiMode={romajiMode}
            items={items}
            autoAudio={cardAutoAudio}
            onNext={() => {
              if (cardIndex + 1 < activeCards.length) {
                setCardIndex((value) => Math.min(value + 1, activeCards.length - 1))
              } else {
                shownCardSlots.current.add(activeCardSlot)
                setCardIndex(0)
                setPhase('answering')
              }
            }}
          />
        )}

        {/* Layar penanda menunggu pop kombo selesai, supaya tidak ada dua kucing sekaligus. */}
        {phase === 'marker' && !pop && (
          <MarkerScene
            key={run.position}
            kind={question?.bare && !entry?.retry ? 'bare' : 'retry'}
            retries={retryCount(run)}
            onContinue={() => setPhase('answering')}
          />
        )}

        {question && toTeach && items[toTeach] && !pop && (
          <AidContext value={aid}>
            <TeachCard
              showRomaji={romajiMode !== 'never'}
              key={toTeach}
              item={items[toTeach]}
              again={relearn}
              autoAudio={cardAutoAudio && !question.bare}
              soundHint={kanaStage && taught.size === 0 && Object.keys(srs.items).length === 0}
              onContinue={() => setTaught((previous) => new Set([...previous, toTeach]))}
            />
          </AidContext>
        )}

        {question &&
          !toTeach &&
          (phase === 'answering' || phase === 'checked') &&
          (!pop || leaving) && (
            <AidContext value={question.bare ? NO_AID : silent ? PLACEMENT_AID : aid}>
              <SpeakerMood value={speakerMood}>
                <div
                  className={cx(
                    styles.body,
                    kanjiQuestion && styles.patternBody,
                    leaving && styles.leave,
                  )}
                  key={questionKey}
                  inert={leaving}
                  onAnimationEnd={(event) => {
                    if (leaving && event.animationName.includes('q-leave')) finishLeave()
                  }}
                >
                  <QuestionBody {...(kanjiQuestion ? { className: styles.patternCard } : {})}>
                    {entry?.retry && !silent && (
                      <span className={cx(styles.newChip, styles.retryChip)}>
                        <Icon name="review" size={16} strokeWidth={2.6} />
                        {t.lesson.retryChip}
                      </span>
                    )}
                    {question.bare && (
                      <span className={styles.newChip}>
                        <Icon name="bulb" size={16} strokeWidth={2.6} />
                        {t.lesson.bareChip}
                      </span>
                    )}
                    {freshWordIds.length > 0 && (
                      <span className={styles.newChip}>
                        <Icon name="star" size={16} strokeWidth={2.6} />
                        {t.questions.newWord}
                      </span>
                    )}
                    {isChoiceQuestion(question) && (
                      <ChoiceExercise
                        question={question}
                        checked={phase === 'checked'}
                        selected={choice}
                        onSelect={(value) => phase === 'answering' && setChoice(value)}
                        autoAudio={autoAudio}
                        muteChoiceAudio={muteChoiceAudio || quiet}
                        hintIds={hintIds}
                        newIds={newWordIds}
                        openIds={freshWordIds}
                        items={items}
                        intro={intro}
                      />
                    )}
                    {question.type === 'L05' && (
                      <MatchExercise
                        question={question}
                        showHint={!fixedTeaching}
                        muteChoiceAudio={muteChoiceAudio || quiet}
                        onDone={(hadMistake, itemResults) =>
                          onMatchDone(hadMistake, false, fixedTeaching ? itemResults : undefined)
                        }
                      />
                    )}
                    {question.type === 'L08' && (
                      <TraceExercise
                        question={question}
                        onDone={(hadMistake, orderSlip) => {
                          setTraceSlip(orderSlip)
                          onMatchDone(hadMistake)
                        }}
                      />
                    )}
                    {question.type === 'L06' && (
                      <OrderExercise
                        question={question}
                        checked={phase === 'checked'}
                        correct={phase === 'checked' && lastCorrect === true}
                        reviewingCorrection={reviewingCorrection}
                        picked={picked}
                        onChange={(nextPicked, nextWords) => {
                          setPicked(nextPicked)
                          setWords(nextWords)
                        }}
                        autoAudio={autoAudio}
                        muteChoiceAudio={muteChoiceAudio || quiet}
                        newIds={newWordIds}
                        openIds={freshWordIds}
                        intro={intro}
                      />
                    )}
                    {question.type === 'L07' && (
                      <TypeExercise
                        question={question}
                        checked={phase === 'checked'}
                        correct={lastCorrect}
                        reviewingCorrection={reviewingCorrection}
                        value={typed}
                        onChange={setTyped}
                        onScriptChange={onTypedScriptChange}
                        autoAudio={autoAudio}
                        fragment={typedGrade?.fragment}
                        annotateSubmitted={fixedTeaching}
                        intro={intro}
                      />
                    )}
                  </QuestionBody>
                </div>
              </SpeakerMood>
              <div className={styles.dock}>
                {phase === 'checked' && lastCorrect !== null && (
                  <FeedbackPanel
                    correct={lastCorrect}
                    warn={lastCorrect ? typedGrade?.almost : question.type === 'L05'}
                    compact={choiceLocked}
                    title={
                      lastCorrect
                        ? question.type === 'L05'
                          ? t.feedback.sweep
                          : typedGrade?.almost
                            ? t.chat.almost
                            : praise
                        : question.type === 'L05'
                          ? t.feedback.matchSlip
                          : t.feedback.wrong
                    }
                    detail={feedbackDetail()}
                    leaving={leaving}
                    actionLabel={!lastCorrect && !selfPaced ? retryInPlace : undefined}
                    onContinue={next}
                  />
                )}
                {/* Bar bawah tetap memakan tempat saat lembar umpan balik tampil, supaya pilihan tidak bergeser. */}
                {question.type === 'L08' ? (
                  <div
                    className={cx(styles.foot, phase === 'checked' && styles.footHeld)}
                    aria-hidden={phase === 'checked' || undefined}
                  >
                    <Button block variant="ghost" onClick={() => onMatchDone(false, true)}>
                      {t.questions.traceSkip}
                    </Button>
                  </div>
                ) : (
                  question.type !== 'L05' && (
                    <div
                      className={cx(styles.foot, phase === 'checked' && styles.footHeld)}
                      aria-hidden={phase === 'checked' || undefined}
                    >
                      {readable && (
                        <button
                          type="button"
                          className={styles.quietToggle}
                          onClick={() => {
                            audioService.stop()
                            setChoice(null)
                            setQuiet(!quiet)
                          }}
                        >
                          {quiet ? t.questions.canListen : t.questions.cannotListen}
                        </button>
                      )}
                      <Button block disabled={!canCheck} onClick={check}>
                        {silent ? t.common.continue : t.common.check}
                      </Button>
                      {silent && (
                        <Button block variant="ghost" onClick={() => grade(false)}>
                          {t.placement.dontKnow}
                        </Button>
                      )}
                    </div>
                  )
                )}
              </div>
            </AidContext>
          )}

        {pop && <ComboPop page={pop} onDone={closePop} />}

        {question && (
          <ReportSheet
            open={reportOpen}
            onClose={() => setReportOpen(false)}
            preview={
              phase === 'answering' && (question.type === 'L02' || question.type === 'L05')
                ? undefined
                : describeQuestion(question)
            }
            report={{
              questionId: question.id,
              questionText: describeQuestion(question),
              context: `${location.pathname}${location.search}`,
            }}
          />
        )}

        <Modal
          open={exitOpen}
          onClose={() => setExitOpen(false)}
          showClose={false}
          role="alertdialog"
          title={t.lesson.exitTitle}
          illustration={<Cat mood="sad" size={120} label="" />}
          actions={
            <>
              <Button block onClick={() => setExitOpen(false)}>
                {t.lesson.exitStay}
              </Button>
              <Button block variant="ghost" onClick={onExit}>
                {t.lesson.exitLeave}
              </Button>
            </>
          }
        >
          <p>{t.lesson.exitBody}</p>
        </Modal>
      </div>
    </AidContext>
  )
}
