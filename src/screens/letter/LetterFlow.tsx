import { useId, useMemo, useState } from 'react'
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
import { citiesOf, cityOfStage, HIDDEN_CITIES, isUpcomingLevel } from '@/domain/city'
import { gradeClosest, type ReplyGrade } from '@/domain/chatTyping'
import { letterProgress, readVerdict, type LetterScript } from '@/domain/letters'
import { toKana } from '@/domain/romaji'
import { useAdmin } from '@/hooks/useAdmin'
import { useAppState } from '@/hooks/useAppState'
import { useKanaInput } from '@/hooks/useKanaInput'
import { useCatName } from '@/hooks/useMascot'
import { audioService, contentService, progressService, type Outcome } from '@/services'
import { course } from '@/services/local/contentService'
import { randomPraise, t } from '@/strings'
import { Summary as ActivitySummary } from '../lesson/Summary'
import { resultStats } from '../lesson/format'
import { LetterReader } from './LetterReader'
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
  const [read, setRead] = useState<{ readMs: number; saved: number } | null>(null)
  const [correct, setCorrect] = useState(0)
  const [summary, setSummary] = useState<Summary | null>(null)
  const questions = letter.questions

  const finish = async (info: { readMs: number; saved: number }, right: number) => {
    const previous = letterProgress(progress, letter.id)
    const previousBest = previous?.readMsBest
    const allLetters = await contentService.getLetters()
    const allCities = citiesOf(course)
    const letters = allLetters.filter((item) => {
      const stage = course.stages.find((candidate) => candidate.id === item.stage)
      if (!stage) return true
      const city = cityOfStage(course, stage)
      const level = allCities.find((entry) => entry.id === city)?.jlptLevel ?? ''
      if (isUpcomingLevel(level)) return false
      return admin || !HIDDEN_CITIES.includes(city)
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
      saved: info.saved,
      readMs: info.readMs,
      previousBest,
      outcome,
      lettersBefore,
      lettersDone: lettersBefore + (previous?.completedAt == null ? 1 : 0),
      lettersTotal: letters.length,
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
  if (summary.outcome.streak.increased) rewards.push({ kind: 'streak', amount: 1 })
  if (summary.outcome.xpGained) rewards.push({ kind: 'xp', amount: summary.outcome.xpGained })
  return (
    <div className={styles.completion} role="dialog" aria-label={t.letters.stored}>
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
            {t.letters.quizScore(summary.correct, summary.total)} ·{' '}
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
  onClose,
  onDone,
}: {
  letter: LetterScript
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
        {checked ? (
          <FeedbackPanel
            compact
            correct={picked === question.answer}
            title={picked === question.answer ? praise : t.feedback.wrong}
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
