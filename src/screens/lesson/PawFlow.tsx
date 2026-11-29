import { useState, type ReactNode } from 'react'
import { useNavigate, useSearchParams } from 'react-router'
import { LessonPlayer, type PlayerResult } from '@/components/player/LessonPlayer'
import type { Card, Item, Question, TypeQuestion } from '@/domain/content'
import { bestCombo } from '@/domain/combo'
import { pawEvidence, pawReviewReady, pawSessionsDone } from '@/domain/paw01'
import { useAdmin } from '@/hooks/useAdmin'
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
  /** Sesi tiap langkah, berurutan: kartu, soal pemutar, dan soal langkah yang dinilai. */
  sessions: {
    cards: Card[]
    questions: Question[]
    exercises: { key: string; kind: string; words?: string[] }[]
    taught: string[]
  }[][]
  items: Record<string, Item>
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
  gradeTyped,
}: PawFlowProps) {
  const navigate = useNavigate()
  const { progress } = useAppState()
  const [params] = useSearchParams()
  // Dari peta, tiap jari memainkan satu langkah lalu kembali ke peta.
  const single = params.has('langkah')
  const plays = steps.flatMap((step, stepIndex) =>
    (sessions[stepIndex] ?? []).map((session, index, all) => ({
      step,
      stepIndex,
      session,
      index,
      total: all.length,
    })),
  )
  // Jari yang sudah lulus dari peta diputar ulang; bukti lulusnya tetap.
  const [replay] = useState(() => {
    const key = params.get('langkah')
    const index = plays.findIndex(({ step }) => step.key === key)
    return index !== -1 && pawEvidence(progress, plays[index]!.step.key, id) ? index : -1
  })
  const admin = useAdmin()
  const [section, setSection] = useState(() => {
    // Admin memilih sesi langkah itu sendiri dari kartu pelajaran (?langkah=three&sesi=2).
    const picked = Number(params.get('sesi'))
    if (admin && Number.isInteger(picked) && picked >= 1) {
      const chosen = plays.findIndex(
        ({ step, index }) => step.key === params.get('langkah') && index === picked - 1,
      )
      if (chosen !== -1) return chosen
    }
    if (replay !== -1) return replay
    const next = plays.findIndex(
      ({ step, index }) => pawSessionsDone(progress, step.key, id) <= index,
    )
    return next === -1 ? plays.length : next
  })
  const [attempt, setAttempt] = useState(0)
  const [result, setResult] = useState<{ play: PlayerResult; outcome: Outcome | null }>()
  const current = plays[section]
  const step = current?.step
  const session = current?.session

  const passedPlays = plays.filter(
    ({ step, index }) => pawSessionsDone(progress, step.key, id) > index,
  ).length
  const questionTotal = plays.reduce((total, { session }) => total + session.questions.length, 0)
  const exit = () => navigate('/belajar')
  if (!current || !step || !session) return <NotReady message={mastered} action={next} />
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
        combo={bestCombo(play.answers)}
        accuracy={play.accuracy}
        outcome={outcome}
        learning={{
          label: title,
          kind: 'steps',
          before: replay === -1 ? section : passedPlays,
          done: replay === -1 ? section + 1 : passedPlays,
          total: plays.length,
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

  const completedQuestions = plays
    .slice(0, section)
    .reduce((total, { session }) => total + session.questions.length, 0)
  return (
    <LessonPlayer
      key={`${step.key}:${current.index}:${attempt}`}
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
      gradeTyped={(question, value) => gradeTyped(current.stepIndex, question, value)}
      onExit={exit}
      onFinish={(result) => {
        const play = attempt > 0 ? { ...result, perfect: false } : result
        const outcome = finishPawStep(
          id,
          { key: step.key, exercises: session.exercises },
          { index: current.index, total: current.total },
          session.taught,
          play,
          section === replay,
        )
        setResult({ play, outcome })
      }}
    />
  )
}
