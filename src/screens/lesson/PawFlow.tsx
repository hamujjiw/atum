import { useState, type ReactNode } from 'react'
import { useNavigate, useSearchParams } from 'react-router'
import { LessonPlayer, type PlayerResult } from '@/components/player/LessonPlayer'
import type { Card, Item, Question, TypeQuestion } from '@/domain/content'
import { pawEvidence, pawReviewReady } from '@/domain/paw01'
import { useAppState } from '@/hooks/useAppState'
import { finishPawStep } from '@/services/local/progressService'
import type { Outcome } from '@/services/types'
import { t } from '@/strings'
import { resultStats, newItemsText } from './format'
import { NotReady } from './NotReady'
import { Summary, SummaryButton } from './Summary'

const copy = t.paw01

interface PawFlowProps {
  id: string
  title: string
  mastered?: string
  productionRetry?: string
  next?: { label: string; onClick: () => void }
  steps: { key: string; exercises: { key: string; kind: string; words?: string[] }[] }[]
  sessions: { cards: Card[]; questions: Question[] }[]
  items: Record<string, Item>
  taught: (index: number) => string[]
  gradeTyped: (
    index: number,
    question: TypeQuestion,
    value: string,
  ) => { correct: boolean; fragment?: string; detail?: ReactNode }
}

export function PawFlow({
  id,
  title,
  mastered = copy.mastered,
  productionRetry = copy.productionRetry,
  next,
  steps,
  sessions,
  items,
  taught,
  gradeTyped,
}: PawFlowProps) {
  const navigate = useNavigate()
  const { progress } = useAppState()
  const [params] = useSearchParams()
  // Dari peta, tiap jari memainkan satu langkah lalu kembali ke peta.
  const single = params.has('langkah')
  // Jari yang sudah lulus dari peta diputar ulang; bukti lulusnya tetap.
  const [replay] = useState(() => {
    const key = params.get('langkah')
    const index = steps.findIndex((entry) => entry.key === key)
    return index !== -1 && pawEvidence(progress, steps[index]!.key, id) ? index : -1
  })
  const [section, setSection] = useState(() => {
    if (replay !== -1) return replay
    const next = steps.findIndex(({ key }) => !pawEvidence(progress, key, id))
    return next === -1 ? steps.length : next
  })
  const [attempt, setAttempt] = useState(0)
  const [result, setResult] = useState<{ play: PlayerResult; outcome: Outcome | null }>()
  const step = steps[section]
  const session = sessions[section]

  const passedSteps = steps.filter(({ key }) => pawEvidence(progress, key, id)).length
  const questionTotal = sessions.reduce((total, { questions }) => total + questions.length, 0)
  const exit = () => navigate('/belajar')
  if (!step || !session) return <NotReady message={mastered} action={next} />
  if (step.key === 'review' && !pawReviewReady(progress, undefined, id))
    return <NotReady message={copy.wait} />
  if (result) {
    const { play, outcome } = result
    if (!outcome) {
      return (
        <NotReady
          message={productionRetry}
          action={{
            label: copy.sectionRetry,
            onClick: () => {
              setAttempt(attempt + 1)
              setResult(undefined)
            },
          }}
        />
      )
    }
    return (
      <Summary
        title={play.perfect ? t.summary.perfectTitle : t.summary.title}
        subtitle={copy.wrongAttempts(play.answers.filter((answer) => !answer.correct).length)}
        perfect={play.perfect}
        outcome={outcome}
        learning={{
          label: title,
          kind: 'steps',
          before: replay === -1 ? section : passedSteps,
          done: replay === -1 ? section + 1 : passedSteps,
          total: steps.length,
        }}
        stats={resultStats({ ...play, xp: outcome.xpGained, questions: session.questions.length })}
        items={newItemsText(outcome.newItems)}
        actions={
          <SummaryButton
            onClick={() => {
              if (single) return exit()
              setSection(section + 1)
              setAttempt(0)
              setResult(undefined)
            }}
          >
            {t.common.continue}
          </SummaryButton>
        }
      />
    )
  }

  const completedQuestions = sessions
    .slice(0, section)
    .reduce((total, { questions }) => total + questions.length, 0)
  return (
    <LessonPlayer
      key={`${step.key}:${attempt}`}
      cards={session.cards}
      questions={session.questions}
      items={items}
      fixedTeaching
      centerExercises
      label={title}
      progressRange={[
        completedQuestions / questionTotal,
        (completedQuestions + session.questions.length) / questionTotal,
      ]}
      retryMistakes={false}
      retryInPlace={step.key === 'palm' || step.key === 'review' ? undefined : copy.tryAgain}
      gradeTyped={(question, value) => gradeTyped(section, question, value)}
      onExit={exit}
      onFinish={(result) => {
        const play = attempt > 0 ? { ...result, perfect: false } : result
        setResult({
          play,
          outcome: finishPawStep(id, step, taught(section), play, section === replay),
        })
      }}
    />
  )
}
