import { KobanDaily } from '@/components/app/KobanDaily'
import { useId, useMemo, useState } from 'react'
import exerciseStyles from '@/components/exercises/Exercises.module.css'
import { FeedbackPanel } from '@/components/player/FeedbackPanel'
import type { Reward } from '@/components/app/RewardFly'
import {
  Button,
  Cat,
  ChoiceButton,
  Icon,
  IconButton,
  Jp,
  ProgressBar,
  type ChoiceState,
} from '@/components/ui'
import { KanjiRuby } from '@/components/ui/KanjiRuby'
import { gradeClosest, type ReplyGrade } from '@/domain/chatTyping'
import { letterProgress, readVerdict, type LetterScript } from '@/domain/letters'
import { toKana } from '@/domain/romaji'
import { useAppState } from '@/hooks/useAppState'
import { useKanaInput } from '@/hooks/useKanaInput'
import { audioService, progressService } from '@/services'
import { randomPraise, t } from '@/strings'
import { LetterReader } from './LetterReader'
import styles from './Letter.module.css'

type Phase = 'reading' | 'quiz' | 'reply' | 'done'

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

  if (phase === 'reading') {
    return (
      <LetterReader
        key={phase}
        letter={letter}
        entrance={entrance}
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
    return <Quiz letter={letter} onClose={onClose} onDone={afterQuiz} />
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
  onDone,
}: {
  letter: LetterScript
  onClose: () => void
  onDone: (correct: number) => void
}) {
  const questions = letter.questions
  const [index, setIndex] = useState(0)
  const [picked, setPicked] = useState<number | null>(null)
  const [right, setRight] = useState(0)
  const [rereading, setRereading] = useState(false)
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
  if (rereading)
    return (
      <LetterReader
        letter={letter}
        initialSheet={letter.sheets.length - 1}
        doneLabel={t.letters.backToQuiz}
        onClose={onClose}
        onDoneReading={() => setRereading(false)}
      />
    )
  return (
    <div
      className={`${styles.card} ${styles.exerciseCard}`}
      role="dialog"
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
            <ChoiceButton key={choice} state={stateOf(position)} onClick={() => pick(position)}>
              {choice}
            </ChoiceButton>
          ))}
        </div>
      </div>
      <div className={styles.feedbackDock}>
        {checked ? (
          <FeedbackPanel
            correct={picked === question.answer}
            title={picked === question.answer ? praise : t.feedback.wrong}
            detail={picked === question.answer ? undefined : question.choices[question.answer]}
            actionLabel={t.letters.next}
            onContinue={next}
          />
        ) : (
          <div className={styles.foot}>
            <Button block variant="ghost" onClick={() => setRereading(true)}>
              {t.letters.rereadLetter}
            </Button>
          </div>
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
  const kanaInput = useKanaInput(setTyped)
  const [grade, setGrade] = useState<(ReplyGrade & { model: string }) | null>(null)
  const kana = toKana(typed, { final: true }).trim()
  const send = () => {
    if (!kana || grade) return
    const result = gradeClosest(kana, [reply.model, ...reply.accept])
    setGrade(result)
    audioService.cue(result.level === 'far' ? 'wrong' : 'correct')
  }
  return (
    <div
      className={`${styles.card} ${styles.exerciseCard}`}
      role="dialog"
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
              {...kanaInput}
              onKeyDown={(event) =>
                event.key === 'Enter' && !event.nativeEvent.isComposing && send()
              }
            />
            <span className={exerciseStyles.muted}>{t.letters.replyHint}</span>
          </div>
        </div>
      </div>
      <div className={styles.feedbackDock}>
        {grade ? (
          <FeedbackPanel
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
        ) : (
          <div className={styles.foot}>
            <div className={styles.pair}>
              <Button variant="ghost" onClick={onDone}>
                {t.letters.skip}
              </Button>
              <Button block disabled={!kana} onClick={send}>
                {t.letters.send}
              </Button>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
