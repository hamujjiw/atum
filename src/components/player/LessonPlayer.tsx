import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { ChoiceExercise } from '@/components/exercises/ChoiceExercise'
import { MatchExercise } from '@/components/exercises/MatchExercise'
import { OrderExercise } from '@/components/exercises/OrderExercise'
import { HintBox } from '@/components/exercises/HintBox'
import { HintText } from '@/components/exercises/HintText'
import { TraceExercise } from '@/components/exercises/TraceExercise'
import { TypeExercise } from '@/components/exercises/TypeExercise'
import { Button, Cat, Icon, IconButton, Jp, Modal, ProgressBar } from '@/components/ui'
import { isChoiceCorrect, isOrderCorrect, isTypedCorrect, orderAnswerText } from '@/domain/answers'
import type { Card, Item, Question, RomajiMode } from '@/domain/content'
import { isChoiceQuestion } from '@/domain/content'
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
import { useAppState } from '@/hooks/useAppState'
import { AidContext, FULL_AID, NO_AID, PLACEMENT_AID } from '@/hooks/useReadingAid'
import { useStats } from '@/hooks/useStats'
import { audioService } from '@/services'
import { randomPraise, t } from '@/strings/id'
import { CardDeck } from './CardDeck'
import { FeedbackPanel } from './FeedbackPanel'
import { TeachCard } from './TeachCard'
import styles from './Player.module.css'

export type PlayerMode = 'lesson' | 'learn' | 'test' | 'review' | 'placement'

export interface PlayerAnswer {
  questionId: string
  itemIds: string[]
  correct: boolean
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
  items: Record<string, Item>
  mode?: PlayerMode
  label?: string
  romajiMode?: RomajiMode
  onExit: () => void
  onFinish: (result: PlayerResult) => void
  /** Rentang bilah kemajuan untuk rangkaian yang dibagi beberapa sesi, misalnya tes penempatan. */
  progressRange?: [number, number]
}

type Phase = 'cards' | 'answering' | 'checked' | 'marker'

const isJapanese = (text: string) => /[぀-ヿ一-龯]/.test(text)

const AUTO_HINTS = 2

export function LessonPlayer({
  questions,
  cards = [],
  items,
  mode = 'lesson',
  label,
  romajiMode = 'always',
  onExit,
  onFinish,
  progressRange,
}: LessonPlayerProps) {
  const { user, srs } = useAppState()
  const { cat } = useStats()
  const autoAudio = user?.settings.autoAudio ?? true
  const repeatable = mode === 'lesson' || mode === 'learn' || mode === 'review'
  const teaches = mode === 'lesson' || mode === 'learn'
  const silent = mode === 'placement'
  const [known] = useState(() => new Set(Object.keys(srs.items)))
  const [exposures, setExposures] = useState<ReadonlyMap<string, number>>(() => new Map())
  const [taught, setTaught] = useState<ReadonlySet<string>>(() => new Set())

  const [run, setRun] = useState(() =>
    createRun(
      questions.length,
      questions.map((question) => question.bare === true),
    ),
  )
  const [phase, setPhase] = useState<Phase>(cards.length > 0 ? 'cards' : 'answering')
  const [cardIndex, setCardIndex] = useState(0)
  const [choice, setChoice] = useState<string | null>(null)
  const [picked, setPicked] = useState<number[]>([])
  const [words, setWords] = useState<string[]>([])
  const [typed, setTyped] = useState('')
  const [lastCorrect, setLastCorrect] = useState<boolean | null>(null)
  const [combo, setCombo] = useState(0)
  const [exitOpen, setExitOpen] = useState(false)
  const [praise, setPraise] = useState(randomPraise)
  const answers = useRef<PlayerAnswer[]>([])
  const [startedAt] = useState(() => Date.now())
  const finished = useRef(false)

  const entry = currentEntry(run)
  const question = entry ? questions[entry.index] : undefined
  const questionKey = `${entry?.index ?? 'x'}-${run.position}`
  const unfamiliar = (id: string) => teaches && !known.has(id) && id in items
  const isKana = (id: string) => items[id]?.type === 'kana'
  // Di tab Huruf, kanji baru dikenalkan lewat kartu seperti huruf kana.
  const hasCard = (id: string) => isKana(id) || (mode === 'learn' && items[id]?.type === 'kanji')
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
  }

  const finish = useCallback(
    (nextRun: typeof run) => {
      if (finished.current) return
      finished.current = true
      const accuracy = runAccuracy(nextRun)
      onFinish({
        accuracy,
        perfect: accuracy === 1,
        answers: answers.current,
        durationMs: Date.now() - startedAt,
      })
    },
    [onFinish, startedAt],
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
        !(previous && questions[previous.index]?.bare)
      setRun(nextRun)
      setPraise(randomPraise())
      setPhase(isFirstRetry(nextRun) || startsBare ? 'marker' : 'answering')
    },
    [finish, questions],
  )

  const grade = (correct: boolean) => {
    if (!question) return
    answers.current.push({ questionId: question.id, itemIds: question.items, correct })
    setLastCorrect(correct)
    setCombo((value) => (correct ? value + 1 : 0))
    if (silent) {
      advance(recordAnswer(run, correct, false))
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
    if (!question || !canCheck) return
    if (isChoiceQuestion(question)) grade(isChoiceCorrect(question, choice))
    else if (question.type === 'L06') grade(isOrderCorrect(question, words))
    else if (question.type === 'L07') grade(isTypedCorrect(question, typed))
  }

  const next = () => {
    if (lastCorrect === null) return
    if (question) {
      setExposures((previous) => {
        const next = new Map(previous)
        for (const id of question.items) next.set(id, (next.get(id) ?? 0) + 1)
        return next
      })
    }
    const selfPaced = question?.type === 'L05' || question?.type === 'L08'
    advance(recordAnswer(run, lastCorrect, repeatable && !selfPaced))
  }

  const onMatchDone = useCallback(
    (hadMistake: boolean) => {
      if (!question || phase !== 'answering') return
      answers.current.push({
        questionId: question.id,
        itemIds: question.items,
        correct: !hadMistake,
      })
      setLastCorrect(!hadMistake)
      setCombo((value) => (hadMistake ? 0 : value + 1))
      setPhase('checked')
    },
    [question, phase],
  )

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key !== 'Enter' || exitOpen) return
      const target = event.target as HTMLElement | null
      if (target?.closest('button, a')) return
      if (phase === 'answering') check()
      else if (phase === 'checked') next()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  })

  const progress = useMemo(() => {
    if (phase === 'cards') return 0
    const within = silent ? run.position / Math.max(1, run.count) : runProgress(run)
    if (!progressRange) return within
    const [from, to] = progressRange
    return from + (to - from) * within
  }, [phase, run, silent, progressRange])

  const feedbackDetail = () => {
    if (!question || lastCorrect === null) return undefined
    if (question.type === 'L05') return lastCorrect ? t.feedback.matchDone : undefined
    if (question.type === 'L08') return lastCorrect ? t.feedback.traceDone : t.feedback.traceRetry
    if (lastCorrect) return combo >= 3 ? t.lesson.combo(combo) : undefined
    const answer = isChoiceQuestion(question)
      ? question.answer
      : question.type === 'L06'
        ? orderAnswerText(question)
        : (question.accept[0] ?? '')
    const single = question.items.length === 1 ? items[question.items[0] ?? ''] : undefined
    const glossLine =
      single && !silent && (question.type === 'L01' || question.type === 'L03')
        ? single.type === 'kana'
          ? `${single.romaji ?? ''}`
          : `= ${single.meaning ?? ''}`
        : null
    return (
      <>
        <span>{t.feedback.correctAnswer}</span>
        <div className={styles.fbAnswer}>
          {isJapanese(answer) ? <HintText text={answer} hints={false} /> : answer}
        </div>
        {glossLine && single && (
          <span>
            <Jp>{single.jp}</Jp> {glossLine}
          </span>
        )}
        {question.explanation && <span>{question.explanation}</span>}
      </>
    )
  }

  return (
    <AidContext value={silent ? PLACEMENT_AID : FULL_AID}>
      <div className={styles.screen}>
        <div className={styles.top}>
          <IconButton
            icon="close"
            label={mode === 'placement' ? t.placement.exit : t.lesson.exitLabel}
            onClick={() => (mode === 'placement' ? onExit() : setExitOpen(true))}
          />
          <ProgressBar className={styles.bar} value={progress} label={t.lesson.progressLabel} />
          {label && <span className={styles.topLabel}>{label}</span>}
          {!label && combo >= 2 && (
            <span className={styles.combo} aria-label={t.lesson.combo(combo)}>
              <Icon name="star" size={20} strokeWidth={2.4} />
              {combo}
            </span>
          )}
        </div>

        {phase === 'cards' && (
          <CardDeck
            cards={cards}
            index={cardIndex}
            romajiMode={romajiMode}
            stage={cat.stage}
            items={items}
            onNext={() =>
              cardIndex + 1 < cards.length
                ? setCardIndex((value) => value + 1)
                : setPhase('answering')
            }
          />
        )}

        {phase === 'marker' && (
          <>
            {question?.bare && !entry?.retry ? (
              <div className={styles.marker}>
                <Cat stage={cat.stage} mood="cheer" size={160} label="" />
                <span className={styles.markerChip}>
                  <Icon name="bulb" size={18} />
                  {t.lesson.bareChip}
                </span>
                <h1 className={styles.markerTitle}>{t.lesson.bareTitle}</h1>
                <p className={styles.muted}>{t.lesson.bareBody}</p>
              </div>
            ) : (
              <div className={styles.marker}>
                <Cat stage={cat.stage} size={160} label="" />
                <span className={styles.markerChip}>
                  <Icon name="review" size={18} />
                  {t.feedback.retryCount(retryCount(run))}
                </span>
                <h1 className={styles.markerTitle}>{t.feedback.retryMarker}</h1>
                <p className={styles.muted}>{t.feedback.retryBody}</p>
              </div>
            )}
            <div className={styles.foot}>
              <Button block onClick={() => setPhase('answering')} autoFocus>
                {t.common.continue}
              </Button>
            </div>
          </>
        )}

        {question && toTeach && items[toTeach] && (
          <TeachCard
            key={toTeach}
            item={items[toTeach]}
            autoAudio={autoAudio}
            onContinue={() => setTaught((previous) => new Set([...previous, toTeach]))}
          />
        )}

        {question && !toTeach && (phase === 'answering' || phase === 'checked') && (
          <>
            <AidContext value={question.bare ? NO_AID : silent ? PLACEMENT_AID : FULL_AID}>
              <div className={styles.body} key={questionKey}>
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
                    stage={cat.stage}
                    autoAudio={autoAudio}
                    hintIds={hintIds}
                    newIds={newWordIds}
                    openIds={freshWordIds}
                    intro={intro}
                  />
                )}
                {question.type === 'L05' && (
                  <MatchExercise question={question} onDone={onMatchDone} />
                )}
                {question.type === 'L08' && (
                  <TraceExercise question={question} onDone={onMatchDone} />
                )}
                {question.type === 'L06' && (
                  <OrderExercise
                    question={question}
                    checked={phase === 'checked'}
                    picked={picked}
                    onChange={(nextPicked, nextWords) => {
                      setPicked(nextPicked)
                      setWords(nextWords)
                    }}
                    stage={cat.stage}
                    autoAudio={autoAudio}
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
                    value={typed}
                    onChange={setTyped}
                    stage={cat.stage}
                    intro={intro}
                  />
                )}
              </div>
            </AidContext>

            {phase === 'checked' && lastCorrect !== null ? (
              <FeedbackPanel
                correct={lastCorrect}
                title={lastCorrect ? praise : t.feedback.wrong}
                detail={feedbackDetail()}
                stage={cat.stage}
                onContinue={next}
              />
            ) : question.type === 'L08' ? (
              <div className={styles.foot}>
                <Button block variant="ghost" onClick={() => onMatchDone(false)}>
                  {t.questions.traceSkip}
                </Button>
              </div>
            ) : (
              question.type !== 'L05' && (
                <div className={styles.foot}>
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
          </>
        )}

        <Modal
          open={exitOpen}
          onClose={() => setExitOpen(false)}
          showClose={false}
          role="alertdialog"
          title={t.lesson.exitTitle}
          illustration={<Cat stage={cat.stage} mood="sad" size={120} label="" />}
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
