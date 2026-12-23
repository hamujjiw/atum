import { useEffect, useId, useMemo, useRef, useState } from 'react'
import exerciseStyles from '@/components/exercises/Exercises.module.css'
import { FeedbackPanel } from '@/components/player/FeedbackPanel'
import type { Reward } from '@/components/app/RewardFly'
import {
  Button,
  Cat,
  ChoiceButton,
  IconButton,
  Jp,
  ProgressBar,
  type ChoiceState,
} from '@/components/ui'
import { KanjiRuby } from '@/components/ui/KanjiRuby'
import { citiesOf, HIDDEN_CITIES, isUpcomingLevel } from '@/domain/city'
import { gradeClosest, type ReplyGrade } from '@/domain/chatTyping'
import { hasKanji } from '@/domain/hints'
import { letterLocation, letterProgress, readVerdict, type LetterScript } from '@/domain/letters'
import { toKana } from '@/domain/romaji'
import { useAdmin } from '@/hooks/useAdmin'
import { useAppState } from '@/hooks/useAppState'
import { KanaScriptToggle } from '@/components/exercises/KanaScriptToggle'
import { useMixedKanaInput, useTypeToFocus } from '@/hooks/useKanaInput'
import { useCatName } from '@/hooks/useMascot'
import { useNativeBack } from '@/lib/nativeBack'
import { audioService, contentService, progressService, type Outcome } from '@/services'
import { course, kanaOf } from '@/services/local/contentService'
import { randomPraise, t } from '@/strings'
import { Summary as ActivitySummary } from '../lesson/Summary'
import { resultStats } from '../lesson/format'
import { LetterReader, type SavedWord } from './LetterReader'
import styles from './Letter.module.css'

type Phase = 'reading' | 'quiz' | 'reply' | 'done'

interface Summary {
  correct: number
  total: number
  saved: number
  readMs: number
  previousBest: number | undefined
  outcome: Outcome
  lettersBefore: number
  lettersDone: number
  lettersTotal: number
}

interface LetterFlowProps {
  letter: LetterScript
  entrance?: 'unfold'
  /** Tutup tanpa menyelesaikan (tombol tutup di pembaca, soal, dan balasan). */
  onClose: () => void
  /** Selesai: kembali ke peta atau Profil, membawa hadiah yang baru didapat. */
  onFinish: (rewards: Reward[]) => void
  /** Teks tombol di kartu selesai. */
  finishLabel?: string
}

/** Alur satu surat: membaca, soal paham, balasan (boleh dilewati), lalu kartu selesai. */
export function LetterFlow({ letter, entrance, onClose, onFinish, finishLabel }: LetterFlowProps) {
  const { progress } = useAppState()
  const admin = useAdmin()
  const [phase, setPhase] = useState<Phase>('reading')
  const [saved, setSaved] = useState<ReadonlyMap<string, SavedWord>>(() => new Map())
  const [read, setRead] = useState<{ readMs: number; saved: number } | null>(null)
  const [correct, setCorrect] = useState(0)
  const [summary, setSummary] = useState<Summary | null>(null)
  const finishing = useRef(false)
  const questions = letter.questions

  const finish = async (info: { readMs: number; saved: number }, right: number) => {
    if (finishing.current) return
    finishing.current = true
    try {
      const previous = letterProgress(progress, letter.id)
      const previousBest = previous?.readMsBest
      const allLetters = await contentService.getLetters()
      const allCities = citiesOf(course)
      const letters = allLetters.filter((item) => {
        const loc = letterLocation(course, item)
        if (!loc) return true
        const level = allCities.find((entry) => entry.id === loc.city)?.jlptLevel ?? ''
        if (isUpcomingLevel(level)) return false
        return admin || !HIDDEN_CITIES.includes(loc.city)
      })
      const lettersBefore = letters.filter(
        (item) => letterProgress(progress, item.id)?.completedAt != null,
      ).length
      const outcome = await progressService.completeLetter({
        letterId: letter.id,
        correct: right,
        total: questions.length,
        readMs: info.readMs,
        chars: letter.chars,
      })
      setSummary({
        correct: right,
        total: questions.length,
        saved: saved.size,
        readMs: info.readMs,
        previousBest,
        outcome,
        lettersBefore,
        lettersDone: lettersBefore + (previous?.completedAt == null ? 1 : 0),
        lettersTotal: letters.length,
      })
      setPhase('done')
    } catch {
      finishing.current = false
    }
  }

  const afterQuiz = (right: number) => {
    setCorrect(right)
    if (letter.reply) setPhase('reply')
    else if (read) void finish(read, right)
  }

  useNativeBack(
    () => {
      if (!summary) return
      const rewards: Reward[] = []
      if (summary.outcome.streak.increased) rewards.push({ kind: 'streak', amount: 1 })
      if (summary.outcome.xpGained) rewards.push({ kind: 'xp', amount: summary.outcome.xpGained })
      onFinish(rewards)
    },
    phase === 'done' && summary !== null,
  )

  if (phase === 'reading') {
    return (
      <LetterReader
        key={phase}
        letter={letter}
        entrance={entrance}
        saved={saved}
        onSavedChange={setSaved}
        onClose={onClose}
        onDoneReading={(info) => {
          setRead(info)
          if (questions.length > 0) setPhase('quiz')
          else if (letter.reply) setPhase('reply')
          else void finish(info, 0)
        }}
      />
    )
  }

  if (phase === 'quiz') {
    return (
      <Quiz
        letter={letter}
        saved={saved}
        onSavedChange={setSaved}
        onClose={onClose}
        onDone={afterQuiz}
      />
    )
  }

  if (phase === 'reply' && letter.reply && read) {
    return (
      <Reply
        letter={letter}
        reply={letter.reply}
        onClose={onClose}
        onDone={() => void finish(read, correct)}
      />
    )
  }

  if (!summary) return null
  const verdict = readVerdict(summary.previousBest, summary.readMs)
  const rewards: Reward[] = []
  if (summary.outcome.streak.increased) rewards.push({ kind: 'streak', amount: 1 })
  if (summary.outcome.xpGained) rewards.push({ kind: 'xp', amount: summary.outcome.xpGained })
  return (
    <div
      className={styles.completion}
      role="dialog"
      aria-modal="true"
      aria-label={t.letters.stored}
    >
      <ActivitySummary
        title={t.letters.finished}
        outcome={summary.outcome}
        perfect={summary.correct === summary.total && summary.total > 0}
        scoreNote={
          verdict.kind === 'faster'
            ? t.letters.faster(t.letters.duration(verdict.by))
            : verdict.kind === 'best'
              ? t.letters.bestTime(t.letters.duration(verdict.best))
              : undefined
        }
        stats={resultStats({
          xp: summary.outcome.xpGained,
          accuracy: summary.correct / Math.max(1, summary.total),
          durationMs: summary.readMs,
          questions: summary.total,
        })
          .filter((stat) => stat.tone !== 'xp' || summary.outcome.xpGained > 0)
          .map((stat) =>
            stat.tone === 'time' && verdict.kind === 'faster'
              ? { ...stat, label: t.letters.record }
              : stat,
          )}
        learning={{
          label: t.letters.profileTitle,
          kind: 'letters',
          before: summary.lettersBefore,
          done: summary.lettersDone,
          total: summary.lettersTotal,
        }}
        items={
          <span>
            {t.letters.quizScore(summary.correct, summary.total)},{' '}
            {t.letters.savedCount(summary.saved)}
          </span>
        }
        actions={
          <Button block onClick={() => onFinish(rewards)}>
            {finishLabel ?? t.letters.toMap}
          </Button>
        }
      />
    </div>
  )
}

function Quiz({
  letter,
  saved,
  onSavedChange,
  onClose,
  onDone,
}: {
  letter: LetterScript
  saved: ReadonlyMap<string, SavedWord>
  onSavedChange: (next: ReadonlyMap<string, SavedWord>) => void
  onClose: () => void
  onDone: (correct: number) => void
}) {
  const catName = useCatName()
  // Soal paham menyebut kucing pengguna lewat {nama} (dulu nama contoh Kuro tampil apa adanya).
  const named = (text: string) => text.replaceAll('{nama}', catName)
  const questions = letter.questions.map((entry) => ({
    ...entry,
    prompt: named(entry.prompt),
    choices: entry.choices.map(named),
  }))
  const [index, setIndex] = useState(0)
  const [picked, setPicked] = useState<number | null>(null)
  const [right, setRight] = useState(0)
  const [rereading, setRereading] = useState(false)
  const dialogRef = useRef<HTMLDivElement>(null)
  const onCloseRef = useRef(onClose)
  useEffect(() => {
    onCloseRef.current = onClose
  }, [onClose])
  const question = questions[index]
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const praise = useMemo(() => randomPraise(), [index])
  useEffect(() => {
    if (rereading) return
    dialogRef.current?.focus({ preventScroll: true })
    const onKey = (event: KeyboardEvent) => {
      if (
        event.key === 'Escape' &&
        !event.defaultPrevented &&
        !document.querySelector('dialog[open]')
      ) {
        onCloseRef.current()
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [rereading])
  useNativeBack(onClose, !rereading)
  if (!question) return null
  const checked = picked !== null
  const stateOf = (choice: number): ChoiceState => {
    if (!checked) return 'idle'
    if (choice === question.answer) return 'correct'
    return choice === picked ? 'wrong' : 'disabled'
  }
  const pick = (choice: number) => {
    if (checked) return
    setPicked(choice)
    const ok = choice === question.answer
    if (ok) setRight((count) => count + 1)
    audioService.cue(ok ? 'correct' : 'wrong')
  }
  const next = () => {
    if (index + 1 < questions.length) {
      setIndex(index + 1)
      setPicked(null)
    } else onDone(right)
  }
  if (rereading)
    return (
      <LetterReader
        letter={letter}
        initialSheet={letter.sheets.length - 1}
        doneLabel={t.letters.backToQuiz}
        saved={saved}
        onSavedChange={onSavedChange}
        onClose={onClose}
        onDoneReading={() => setRereading(false)}
      />
    )
  return (
    <div
      ref={dialogRef}
      tabIndex={-1}
      className={`${styles.card} ${styles.exerciseCard}`}
      role="dialog"
      aria-modal="true"
      aria-label={t.letters.quizTitle}
    >
      <div className={styles.quizHead}>
        <IconButton icon="close" label={t.common.close} onClick={onClose} />
        <ProgressBar
          value={index / questions.length}
          label={t.letters.quizTitle}
          valueText={t.letters.quizStep(index + 1, questions.length)}
        />
        <span className={styles.counter}>
          {index + 1}/{questions.length}
        </span>
      </div>
      <div className={styles.step} key={index}>
        <div className={styles.prompt}>
          <Cat
            mascot={letter.sender === 'bersama' ? 'atum' : letter.sender}
            mood="idle"
            face
            size={64}
            label=""
          />
          <span className={styles.eyebrow}>{t.letters.quizTitle}</span>
          <p className={styles.question}>{question.prompt}</p>
        </div>
        <div className={styles.choices} role="group" aria-label={question.prompt}>
          {question.choices.map((choice, position) => (
            <ChoiceButton
              key={choice}
              state={stateOf(position)}
              className={choice.length > 44 ? styles.choiceLong : undefined}
              onClick={() => pick(position)}
            >
              {choice}
            </ChoiceButton>
          ))}
        </div>
      </div>
      <div className={styles.feedbackDock}>
        <div
          className={`${styles.foot} ${styles.footDock} ${checked ? styles.footHeld : ''}`}
          aria-hidden={checked || undefined}
        >
          <Button block variant="ghost" onClick={() => setRereading(true)}>
            {t.letters.rereadLetter}
          </Button>
        </div>
        {checked && (
          <FeedbackPanel
            inline
            compact
            correct={picked === question.answer}
            title={picked === question.answer ? praise : t.feedback.wrong}
            actionLabel={t.letters.next}
            onContinue={next}
          />
        )}
      </div>
    </div>
  )
}

function Reply({
  letter,
  reply,
  onClose,
  onDone,
}: {
  letter: LetterScript
  reply: NonNullable<LetterScript['reply']>
  onClose: () => void
  onDone: () => void
}) {
  const inputId = useId()
  const inputRef = useRef<HTMLInputElement>(null)
  const dialogRef = useRef<HTMLDivElement>(null)
  const onCloseRef = useRef(onClose)
  useEffect(() => {
    onCloseRef.current = onClose
  }, [onClose])
  const [typed, setTyped] = useState('')
  const kana = useMixedKanaInput(typed, setTyped, { resetKey: letter.id })
  useTypeToFocus(inputRef)
  const [grade, setGrade] = useState<(ReplyGrade & { model: string }) | null>(null)
  const kanaText = toKana(typed, {
    final: true,
    katakana: kana.katakana,
    preserveKana: true,
  }).trim()
  const preview = grade === null ? kana.preview : null
  useEffect(() => {
    const previous = document.activeElement instanceof HTMLElement ? document.activeElement : null
    dialogRef.current?.focus({ preventScroll: true })
    const onKey = (event: KeyboardEvent) => {
      if (
        event.key === 'Escape' &&
        !event.defaultPrevented &&
        !event.isComposing &&
        !document.querySelector('dialog[open]')
      ) {
        onCloseRef.current()
      }
    }
    window.addEventListener('keydown', onKey)
    return () => {
      window.removeEventListener('keydown', onKey)
      if (previous?.isConnected) previous.focus({ preventScroll: true })
    }
  }, [])
  useNativeBack(onClose)
  const send = () => {
    if (!kanaText || grade) return
    const normalized = hasKanji(kanaText) ? kanaOf(kanaText) : kanaText
    const result = gradeClosest(normalized, [reply.model, ...reply.accept])
    setGrade(result)
    audioService.cue(result.level === 'far' ? 'wrong' : 'correct')
  }
  return (
    <div
      ref={dialogRef}
      tabIndex={-1}
      className={`${styles.card} ${styles.exerciseCard}`}
      role="dialog"
      aria-modal="true"
      aria-label={t.letters.reply}
    >
      <div className={styles.head}>
        <IconButton icon="close" label={t.common.close} onClick={onClose} />
        <div className={styles.who}>
          <b>{t.letters.reply}</b>
          <span>{letter.title}</span>
        </div>
        <span className={styles.headSpacer} />
      </div>
      <div className={styles.step}>
        <div className={styles.prompt}>
          <Cat
            mascot={letter.sender === 'bersama' ? 'atum' : letter.sender}
            mood="happy"
            face
            size={64}
            label=""
          />
          <p className={styles.question}>{reply.prompt}</p>
        </div>
        <div className={styles.replyPaper}>
          <Jp as="p" className={styles.frame}>
            <KanjiRuby text={reply.frame} />
          </Jp>
          <div className={exerciseStyles.typeField}>
            <label htmlFor={inputId} className={exerciseStyles.typeLabel}>
              {t.letters.replyLabel}
            </label>
            <input
              ref={inputRef}
              id={inputId}
              className={exerciseStyles.typeInput}
              lang="ja"
              value={typed}
              placeholder={t.chat.typePlaceholder}
              autoComplete="off"
              autoCapitalize="off"
              autoCorrect="off"
              spellCheck={false}
              enterKeyHint="send"
              readOnly={grade !== null}
              {...kana.inputProps}
              onKeyDown={(event) => {
                if (
                  event.key !== 'Enter' ||
                  event.repeat ||
                  event.nativeEvent.isComposing ||
                  event.nativeEvent.keyCode === 229
                ) {
                  return
                }
                event.preventDefault()
                send()
              }}
            />
            <div
              className={
                grade === null
                  ? `${exerciseStyles.chipRow} ${exerciseStyles.chipRowSplit}`
                  : exerciseStyles.chipRow
              }
            >
              {preview ? (
                <span
                  className={exerciseStyles.kanaPreview}
                  lang="ja"
                  aria-live="polite"
                  data-kana-preview
                >
                  <span aria-hidden="true">→</span> {preview}
                </span>
              ) : (
                <span className={exerciseStyles.typeHint}>{t.letters.replyHint}</span>
              )}
              {grade === null && (
                <KanaScriptToggle
                  mode={kana.mode}
                  onChange={kana.setMode}
                  inputRef={inputRef}
                  className={exerciseStyles.kanaToggleRight}
                />
              )}
            </div>
          </div>
        </div>
      </div>
      <div className={styles.feedbackDock}>
        <div
          className={`${styles.foot} ${styles.footDock} ${grade ? styles.footHeld : ''}`}
          aria-hidden={grade !== null || undefined}
        >
          <div className={styles.pair}>
            <Button variant="ghost" onClick={onDone}>
              {t.letters.skip}
            </Button>
            <Button block disabled={!kanaText} onClick={send}>
              {t.letters.send}
            </Button>
          </div>
        </div>
        {grade && (
          <FeedbackPanel
            inline
            correct={grade.level === 'exact'}
            note={grade.level !== 'exact'}
            title={
              grade.level === 'exact'
                ? t.chat.exact
                : grade.level === 'almost'
                  ? t.chat.almost
                  : t.chat.model
            }
            detail={
              <div className={styles.graded}>
                <p lang="ja" className={styles.marks}>
                  {grade.marks.map((mark, position) => (
                    <span key={position} data-ok={mark.ok}>
                      <KanjiRuby text={mark.char} />
                    </span>
                  ))}
                </p>
                {grade.level !== 'exact' && (
                  <p>
                    {t.chat.example}{' '}
                    <Jp className={styles.modelText}>
                      <KanjiRuby text={grade.model} />
                    </Jp>
                  </p>
                )}
              </div>
            }
            actionLabel={t.letters.next}
            onContinue={onDone}
          />
        )}
      </div>
    </div>
  )
}
