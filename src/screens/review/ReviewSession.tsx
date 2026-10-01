import { useState } from 'react'
import { Navigate, useNavigate, useSearchParams } from 'react-router'
import { LessonPlayer, type PlayerResult } from '@/components/player/LessonPlayer'
import { buildPractice, isPracticeKind } from '@/domain/practice'
import { useAppState } from '@/hooks/useAppState'
import { useStats } from '@/hooks/useStats'
import { audioService, progressService } from '@/services'
import { itemsById } from '@/services/local/contentService'
import type { ReviewOutcome } from '@/services/types'
import { t } from '@/strings/id'
import { CatGrew } from '../lesson/CatGrew'
import { resultStats } from '../lesson/format'
import { Summary, SummaryButton } from '../lesson/Summary'

export function ReviewSession() {
  const navigate = useNavigate()
  const { srs } = useAppState()
  const { cat } = useStats()
  const [params] = useSearchParams()
  const requested = params.get('jenis')
  const kind = isPracticeKind(requested) ? requested : 'due'
  const [questions] = useState(() =>
    buildPractice(kind, srs.items, itemsById, Date.now(), audioService.hasVoice),
  )
  const [outcome, setOutcome] = useState<ReviewOutcome | null>(null)
  const [duration, setDuration] = useState(0)
  const [grew, setGrew] = useState(false)

  if (questions.length === 0) return <Navigate to="/ulangan" replace />

  const finish = async (result: PlayerResult) => {
    const next = await progressService.completeReview({
      answers: result.answers.flatMap((answer) =>
        answer.itemIds.map((itemId) => ({ itemId, correct: answer.correct })),
      ),
      durationMs: result.durationMs,
    })
    setOutcome(next)
    setDuration(result.durationMs)
  }

  if (!outcome) {
    return (
      <LessonPlayer
        questions={questions}
        items={itemsById}
        mode="review"
        label={kind === 'due' ? t.lesson.reviewTitle : t.review.modes[kind].name}
        onExit={() => navigate('/ulangan')}
        onFinish={finish}
      />
    )
  }

  if (grew) {
    return (
      <CatGrew
        from={outcome.cat.before}
        xp={outcome.xpTotal}
        onContinue={() => navigate('/ulangan')}
      />
    )
  }

  const accuracy = outcome.correct / Math.max(1, outcome.total)
  const perfect = accuracy === 1
  return (
    <Summary
      title={
        perfect
          ? t.summary.perfectTitle
          : kind === 'due'
            ? t.summary.reviewTitle
            : t.review.practiceDone
      }
      subtitle={perfect ? t.summary.perfectBody : undefined}
      outcome={outcome}
      stage={cat.stage}
      perfect={perfect}
      stats={resultStats({
        xp: outcome.xpGained,
        accuracy,
        durationMs: duration,
        questions: questions.length,
      })}
      items={<span>{t.summary.leveledUp(outcome.leveledUp)}</span>}
      actions={
        <SummaryButton
          onClick={() =>
            outcome.cat.before !== outcome.cat.after ? setGrew(true) : navigate('/ulangan')
          }
        />
      }
    />
  )
}
