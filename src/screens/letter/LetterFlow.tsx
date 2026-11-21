import { KobanDaily } from '@/components/app/KobanDaily'
import { useId, useMemo, useState } from 'react'
import exerciseStyles from '@/components/exercises/Exercises.module.css'
import type { Reward } from '@/components/app/RewardFly'
import { Button, ChoiceButton, Icon, IconButton, type ChoiceState } from '@/components/ui'
import { gradeClosest, type ReplyGrade } from '@/domain/chatTyping'
import { letterProgress, readVerdict, type LetterScript } from '@/domain/letters'
import { toKana } from '@/domain/romaji'
import { useAppState } from '@/hooks/useAppState'
import { audioService, progressService } from '@/services'
import { randomPraise, t } from '@/strings'
import { LetterReader } from './LetterReader'
import styles from './Letter.module.css'

type Phase = 'reading' | 'quiz' | 'review' | 'reply' | 'done'

interface Summary {
  correct: number
  total: number
  saved: number
  readMs: number
  previousBest: number | undefined
  xp: number
  koban: number
  kobanCapped: boolean
  kobanToday: number
  kobanBefore: number
  streakUp: boolean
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
  const [phase, setPhase] = useState<Phase>('reading')
  const [read, setRead] = useState<{ readMs: number; saved: number } | null>(null)
  const [correct, setCorrect] = useState(0)
  const [summary, setSummary] = useState<Summary | null>(null)
  const questions = letter.questions
  const lastSheet = letter.sheets.length - 1

  const finish = async (info: { readMs: number; saved: number }, right: number) => {
    const previousBest = letterProgress(progress, letter.id)?.readMsBest
    const outcome = await progressService.completeLetter({
      letterId: letter.id,
      correct: right,
      total: questions.length,
      readMs: info.readMs,
      chars: letter.chars,
    })
    const verdict = readVerdict(previousBest, info.readMs)
    audioService.cue(verdict.kind === 'faster' ? 'celebrate' : 'done')
    setSummary({
      correct: right,
      total: questions.length,
      saved: info.saved,
      readMs: info.readMs,
      previousBest,
      xp: outcome.xpGained,
      koban: outcome.kobanGained,
      kobanCapped: outcome.kobanCapped,
      kobanToday: outcome.kobanToday,
      kobanBefore: outcome.kobanBefore,
      streakUp: outcome.streak.increased,
    })
    setPhase('done')
  }

  const afterQuiz = (right: number) => {
    setCorrect(right)
    if (letter.reply) setPhase('reply')
    else if (read) void finish(read, right)
  }

  if (phase === 'reading' || phase === 'review') {
    return (
      <LetterReader
        key={phase}
        letter={letter}
        entrance={phase === 'reading' ? entrance : undefined}
        initialSheet={phase === 'review' ? lastSheet : 0}
        doneLabel={phase === 'review' ? t.letters.backToQuiz : undefined}
        onClose={onClose}
        onDoneReading={(info) => {
          if (phase === 'review') {
            setPhase('quiz')
            return
          }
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
        onClose={onClose}
        onReread={() => setPhase('review')}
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
  if (summary.streakUp) rewards.push({ kind: 'streak', amount: 1 })
  if (summary.xp) rewards.push({ kind: 'xp', amount: summary.xp })
  return (
    <div className={styles.card} role="dialog" aria-label={t.letters.stored}>
      <div className={styles.done}>
        <span className={styles.stamp} aria-hidden="true">
          <Icon name="seal" size={38} />
        </span>
        <h2 className={styles.doneTitle}>{t.letters.stored}</h2>
        <div className={styles.stats}>
          <div className={styles.stat}>
            <b>{t.letters.quizScore(summary.correct, summary.total)}</b>
            <span>{t.letters.quizTitle}</span>
          </div>
          <div className={styles.stat}>
            <b>{summary.saved}</b>
            <span>{t.letters.wordsSaved}</span>
          </div>
        </div>
        <p className={styles.readLine}>
          {verdict.kind === 'faster'
            ? t.letters.faster(t.letters.duration(verdict.by))
            : verdict.kind === 'best'
              ? t.letters.bestTime(t.letters.duration(verdict.best))
              : verdict.kind === 'first'
                ? t.letters.readIn(t.letters.duration(verdict.ms))
                : null}
        </p>
        {verdict.kind === 'faster' && <p className={styles.record}>{t.letters.record}</p>}
        {(summary.koban > 0 || summary.kobanCapped) && (
          <KobanDaily
            compact
            gained={summary.koban}
            today={summary.kobanToday}
            before={summary.kobanBefore}
            capped={summary.kobanCapped}
          />
        )}
      </div>
      <div className={styles.foot}>
        <Button block onClick={() => onFinish(rewards)}>
          {finishLabel ?? t.letters.toMap}
        </Button>
      </div>
    </div>
  )
}

function Quiz({
  letter,
  onClose,
  onReread,
  onDone,
}: {
  letter: LetterScript
  onClose: () => void
  onReread: () => void
  onDone: (correct: number) => void
}) {
  const questions = letter.questions
  const [index, setIndex] = useState(0)
  const [picked, setPicked] = useState<number | null>(null)
  const [right, setRight] = useState(0)
  const question = questions[index]
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const praise = useMemo(() => randomPraise(), [index])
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
  return (
    <div className={styles.card} role="dialog" aria-label={t.letters.quizTitle}>
      <div className={styles.head}>
        <div className={styles.who}>
          <b>{t.letters.quizTitle}</b>
          <span>{t.letters.quizStep(index + 1, questions.length)}</span>
        </div>
        <IconButton icon="close" label={t.common.close} onClick={onClose} />
      </div>
      <div className={styles.step} key={index}>
        <p className={styles.question}>{question.prompt}</p>
        <div className={styles.choices} role="group" aria-label={question.prompt}>
          {question.choices.map((choice, position) => (
            <ChoiceButton key={choice} state={stateOf(position)} onClick={() => pick(position)}>
              {choice}
            </ChoiceButton>
          ))}
        </div>
        {checked && (
          <p className={styles.verdict} role="status">
            {picked === question.answer
              ? praise
              : `${t.feedback.wrong} ${t.feedback.correctAnswer} ${question.choices[question.answer]}`}
          </p>
        )}
      </div>
      <div className={styles.foot}>
        {checked ? (
          <Button block onClick={next}>
            {t.letters.next}
          </Button>
        ) : (
          <Button block variant="secondary" onClick={onReread}>
            {t.letters.rereadLetter}
          </Button>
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
  const [typed, setTyped] = useState('')
  const [composing, setComposing] = useState(false)
  const [grade, setGrade] = useState<(ReplyGrade & { model: string }) | null>(null)
  const kana = toKana(typed, { final: true }).trim()
  const send = () => {
    if (!kana || grade) return
    const result = gradeClosest(kana, [reply.model, ...reply.accept])
    setGrade(result)
    audioService.cue(result.level === 'far' ? 'wrong' : 'correct')
  }
  return (
    <div className={styles.card} role="dialog" aria-label={t.letters.reply}>
      <div className={styles.head}>
        <div className={styles.who}>
          <b>{t.letters.reply}</b>
          <span>{letter.title}</span>
        </div>
        <IconButton icon="close" label={t.common.close} onClick={onClose} />
      </div>
      <div className={styles.step}>
        <p className={styles.question}>{reply.prompt}</p>
        <p lang="ja" className={styles.frame}>
          {reply.frame}
        </p>
        <div className={exerciseStyles.typeField}>
          <label htmlFor={inputId} className={exerciseStyles.typeLabel}>
            {t.letters.replyLabel}
          </label>
          <input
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
            onCompositionStart={() => setComposing(true)}
            onCompositionEnd={(event) => {
              setComposing(false)
              setTyped(toKana(event.currentTarget.value))
            }}
            onChange={(event) =>
              setTyped(composing ? event.target.value : toKana(event.target.value))
            }
            onKeyDown={(event) => event.key === 'Enter' && !composing && send()}
          />
          <span className={exerciseStyles.muted}>{t.chat.typeHint}</span>
        </div>
        {grade && (
          <div className={styles.graded} role="status">
            <p className={styles.verdict}>
              <Icon name={grade.level === 'far' ? 'info' : 'check'} size={18} strokeWidth={3} />
              {grade.level === 'exact'
                ? t.chat.exact
                : grade.level === 'almost'
                  ? t.chat.almost
                  : t.chat.model}
            </p>
            <p lang="ja" className={styles.marks}>
              {grade.marks.map((mark, position) => (
                <span key={position} data-ok={mark.ok}>
                  {mark.char}
                </span>
              ))}
            </p>
            {grade.level !== 'exact' && (
              <p>
                {t.chat.example}{' '}
                <span lang="ja" className={styles.modelText}>
                  {grade.model}
                </span>
              </p>
            )}
          </div>
        )}
      </div>
      <div className={styles.foot}>
        {grade ? (
          <Button block onClick={onDone}>
            {t.letters.next}
          </Button>
        ) : (
          <div className={styles.pair}>
            <Button variant="ghost" onClick={onDone}>
              {t.letters.skip}
            </Button>
            <Button block disabled={!kana} onClick={send}>
              {t.letters.send}
            </Button>
          </div>
        )}
      </div>
    </div>
  )
}
