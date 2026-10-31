import { useState } from 'react'
import { Navigate, useNavigate, useParams } from 'react-router'
import { LessonPlayer, type PlayerResult } from '@/components/player/LessonPlayer'
import { planKanaSession } from '@/domain/kanaSession'
import { planKanjiSession } from '@/domain/kanjiSession'
import { useAppState } from '@/hooks/useAppState'
import { useReachedKanji } from '@/hooks/useReachedKanji'
import { useStats } from '@/hooks/useStats'
import { audioService, progressService } from '@/services'
import { citySigns, itemsById, kanaTable } from '@/services/local/contentService'
import type { Outcome } from '@/services/types'
import { t } from '@/strings'
import { CatGrew } from '../lesson/CatGrew'
import { newItemsText, resultStats } from '../lesson/format'
import { Summary, SummaryButton } from '../lesson/Summary'
import { scriptOf } from './script'

type Mode = 'learn' | 'practice'

export function KanaSession({ mode }: { mode: Mode }) {
  const navigate = useNavigate()
  const { script } = useParams()
  const { srs } = useAppState()
  const { cat } = useStats()
  const kanaScript = scriptOf(script)
  const reached = useReachedKanji()
  const [plan] = useState(() => {
    if (kanaScript === 'kanji')
      return planKanjiSession(mode, srs.items, itemsById, citySigns, srs.kanji, reached)
    return kanaScript
      ? planKanaSession(mode, kanaTable, kanaScript, srs.items, itemsById, audioService.hasLetter)
      : null
  })
  const [done, setDone] = useState<{ outcome: Outcome; result: PlayerResult } | null>(null)
  const [grew, setGrew] = useState(false)

  const back = () => navigate('/kana', { replace: true, state: { script: kanaScript } })

  if (!kanaScript || !plan || plan.questions.length === 0) {
    return <Navigate to="/kana" replace state={{ script: kanaScript }} />
  }

  const finish = async (result: PlayerResult) => {
    const outcome = await progressService.completeKanaSession({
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
    const name = t.kana.tabs[kanaScript]
    return (
      <LessonPlayer
        questions={plan.questions}
        items={itemsById}
        mode={mode === 'learn' ? 'learn' : 'review'}
        label={mode === 'learn' ? t.kana.learnLabel(name) : t.kana.practiceLabel(name)}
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
            ? kanaScript === 'kanji'
              ? t.kana.learnKanjiDone
              : t.kana.learnDone
            : t.kana.practiceDone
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
            : t.kana.practiceCount(plan.questions.length)}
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
