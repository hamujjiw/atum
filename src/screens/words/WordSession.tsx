import { useState } from 'react'
import { Navigate, useNavigate } from 'react-router'
import { LessonPlayer, type PlayerResult } from '@/components/player/LessonPlayer'
import { planWordConfusableSession, planWordSession } from '@/domain/wordSession'
import { useAppState } from '@/hooks/useAppState'
import { progressService } from '@/services'
import type { Outcome } from '@/services/types'
import { t } from '@/strings'
import { resultStats } from '../lesson/format'
import { Summary, SummaryButton } from '../lesson/Summary'
import { wordItems, wordOrder } from './words'

/**
 * Latihan tab Kata: kata Paw yang sudah dikenalkan di peta (atau pasangan Kata mirip). Jawabannya dicatat di SRS
 * yang sama dengan peta; kata baru tidak dikenalkan di sini.
 */
export function WordSession({ mode = 'practice' }: { mode?: 'practice' | 'confusable' }) {
  const navigate = useNavigate()
  const { srs } = useAppState()
  const [plan] = useState(() =>
    mode === 'confusable'
      ? planWordConfusableSession(srs.items, Object.values(wordItems))
      : planWordSession('practice', srs.items, wordOrder),
  )
  const [done, setDone] = useState<{ outcome: Outcome; result: PlayerResult } | null>(null)

  const back = () => navigate('/kata', { replace: true })

  if (plan.questions.length === 0) return <Navigate to="/kata" replace />

  const finish = async (result: PlayerResult) => {
    const outcome = await progressService.completeWordSession({
      newItemIds: [],
      answers: result.answers.map((answer) => ({
        itemIds: answer.itemIds,
        correct: answer.correct,
      })),
      perfect: result.perfect,
    })
    setDone({ outcome, result })
  }

  if (!done)
    return (
      <LessonPlayer
        questions={plan.questions}
        items={wordItems}
        mode="review"
        label={mode === 'confusable' ? t.words.confusableLabel : t.words.practiceLabel}
        onExit={back}
        onFinish={finish}
      />
    )

  const { outcome, result } = done
  return (
    <Summary
      title={result.perfect ? t.summary.perfectTitle : t.words.practiceDone}
      subtitle={result.perfect ? t.summary.perfectBody : undefined}
      outcome={outcome}
      perfect={result.perfect}
      stats={resultStats({
        xp: outcome.xpGained,
        accuracy: result.accuracy,
        durationMs: result.durationMs,
        questions: plan.questions.length,
      })}
      items={t.words.practiceCount(plan.questions.length)}
      actions={<SummaryButton onClick={back} />}
    />
  )
}
