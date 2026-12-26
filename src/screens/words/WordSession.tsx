import { markPractice } from '@/hooks/usePracticeMarks'
import { useState } from 'react'
import { Navigate, useNavigate, useSearchParams } from 'react-router'
import { LessonPlayer, type PlayerResult } from '@/components/player/LessonPlayer'
import { pawWordSections } from '@/domain/pawWords'
import { planWordConfusableSession, planWordSession } from '@/domain/wordSession'
import { useActiveSrs } from '@/hooks/useActiveSrs'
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
  const srs = useActiveSrs(true)
  const [params] = useSearchParams()
  const paw = params.get('paw')
  const [plan] = useState(() =>
    mode === 'confusable'
      ? planWordConfusableSession(srs.items, Object.values(wordItems))
      : planWordSession(
          'practice',
          srs.items,
          wordOrder,
          paw
            ? new Set(
                pawWordSections
                  .filter((section) => section.pawId === paw)
                  .flatMap((section) => section.words.map(({ id }) => id)),
              )
            : undefined,
        ),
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
    if (paw) markPractice('words', [paw])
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
