import { useState } from 'react'
import { Navigate, useNavigate } from 'react-router'
import { LessonPlayer, type PlayerResult } from '@/components/player/LessonPlayer'
import { planWordSession } from '@/domain/wordSession'
import { useAppState } from '@/hooks/useAppState'
import { useStats } from '@/hooks/useStats'
import { progressService } from '@/services'
import { itemsById } from '@/services/local/contentService'
import type { Outcome } from '@/services/types'
import { t } from '@/strings'
import { CatGrew } from '../lesson/CatGrew'
import { newItemsText, resultStats } from '../lesson/format'
import { Summary, SummaryButton } from '../lesson/Summary'
import { wordOrder } from './words'

type Mode = 'learn' | 'practice'

/** Sesi tab Kata: kartu kata bergambar yang berbalik, progresnya dicatat terpisah dari pelajaran. */
export function WordSession({ mode }: { mode: Mode }) {
  const navigate = useNavigate()
  const { srs } = useAppState()
  const { cat } = useStats()
  const [plan] = useState(() => planWordSession(mode, srs.words ?? {}, wordOrder))
  const [done, setDone] = useState<{ outcome: Outcome; result: PlayerResult } | null>(null)
  const [grew, setGrew] = useState(false)

  const back = () => navigate('/kata', { replace: true })

  if (plan.questions.length === 0) return <Navigate to="/kata" replace />

  const finish = async (result: PlayerResult) => {
    const outcome = await progressService.completeWordSession({
      newItemIds: plan.freshIds,
      answers: result.answers.map((answer) => ({
        itemIds: answer.itemIds,
        correct: answer.correct,
      })),
      perfect: result.perfect,
    })
    setDone({ outcome, result })
  }

  if (!done) {
    // Mode ulangan: kata baru dikenalkan kartunya sendiri, jadi pemutar tidak menandai kata baru dari pelajaran.
    return (
      <LessonPlayer
        questions={plan.questions}
        items={itemsById}
        mode="review"
        label={mode === 'learn' ? t.words.learnLabel : t.words.practiceLabel}
        onExit={back}
        onFinish={finish}
      />
    )
  }

  const { outcome, result } = done
  if (grew) return <CatGrew from={outcome.cat.before} xp={outcome.xpTotal} onContinue={back} />

  return (
    <Summary
      title={
        result.perfect
          ? t.summary.perfectTitle
          : mode === 'learn'
            ? t.words.learnDone
            : t.words.practiceDone
      }
      subtitle={result.perfect ? t.summary.perfectBody : undefined}
      outcome={outcome}
      stage={cat.stage}
      perfect={result.perfect}
      stats={resultStats({
        xp: outcome.xpGained,
        accuracy: result.accuracy,
        durationMs: result.durationMs,
        questions: plan.questions.length,
      })}
      items={
        <span>
          {mode === 'learn'
            ? newItemsText(outcome.newItems)
            : t.words.practiceCount(plan.questions.length)}
        </span>
      }
      actions={
        <SummaryButton
          onClick={() => (outcome.cat.before !== outcome.cat.after ? setGrew(true) : back())}
        />
      }
    />
  )
}
