import { useMemo, useState } from 'react'
import { Navigate, useNavigate, useParams, useSearchParams } from 'react-router'
import { LessonPlayer, type PlayerResult } from '@/components/player/LessonPlayer'
import type { Item } from '@/domain/content'
import { kotobaN3ToItem, type KotobaN3Pack } from '@/domain/kotobaN3'
import { canAccessKotobaN3, KOTOBA_N3_PAW } from '@/domain/kotobaN3Gate'
import { planWordSession } from '@/domain/wordSession'
import { useActiveSrs } from '@/hooks/useActiveSrs'
import { usePaidLock } from '@/hooks/useAccess'
import { useAsync } from '@/hooks/useAsync'
import { useOpenCities } from '@/hooks/useOpenCities'
import { LoadFailed, Loading } from '@/screens/lesson/NotReady'
import { resultStats } from '@/screens/lesson/format'
import { Summary, SummaryButton } from '@/screens/lesson/Summary'
import { progressService } from '@/services'
import { itemsById } from '@/services/local/contentService'
import { loadKotobaN3 } from '@/services/local/kotobaN3Service'
import type { Outcome } from '@/services/types'
import { t } from '@/strings'
import { n3Strings } from '@/strings/kotobaN3'

export function KotobaN3Session() {
  const { themeId } = useParams()
  const [params] = useSearchParams()
  const mode = params.get('mode') === 'learn' ? 'learn' : 'practice'
  const { open: openCities } = useOpenCities()
  const { canOpen } = usePaidLock()
  const unlocked = canAccessKotobaN3(openCities) && canOpen(KOTOBA_N3_PAW)
  const backPath = themeId ? `/kata/n3/${themeId}` : '/kata/n3'
  const content = useAsync(() => (unlocked ? loadKotobaN3() : Promise.resolve(null)), [unlocked])

  if (!unlocked) return <Navigate to="/kata/n3" replace />
  if (content.status === 'failed') return <LoadFailed onRetry={content.retry} back={backPath} />
  if (!content.data) return <Loading />

  return (
    <KotobaN3Player
      key={`${themeId ?? 'all'}:${mode}`}
      pack={content.data}
      themeId={themeId}
      mode={mode}
      backPath={backPath}
    />
  )
}

function KotobaN3Player({
  pack,
  themeId,
  mode,
  backPath,
}: {
  pack: KotobaN3Pack
  themeId?: string
  mode: 'learn' | 'practice'
  backPath: string
}) {
  const navigate = useNavigate()
  const srs = useActiveSrs(true)
  const theme = themeId ? pack.themes.find((entry) => entry.id === themeId) : undefined

  const { order, dict } = useMemo(() => {
    const scopeWords = theme ? theme.words : pack.themes.flatMap((entry) => entry.words)
    const items = scopeWords.map(kotobaN3ToItem)
    const extra: Record<string, Item> = Object.fromEntries(items.map((item) => [item.id, item]))
    return { order: items, dict: { ...itemsById, ...extra } }
  }, [pack, theme])

  const [plan] = useState(() => planWordSession(mode, srs.items, order))
  const [done, setDone] = useState<{ outcome: Outcome; result: PlayerResult } | null>(null)
  const back = () => navigate(backPath, { replace: true })

  if (themeId && !theme) return <Navigate to="/kata/n3" replace />
  if (plan.questions.length === 0) return <Navigate to={backPath} replace />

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
    return (
      <LessonPlayer
        questions={plan.questions}
        items={dict}
        mode={mode === 'learn' ? 'lesson' : 'review'}
        label={theme ? theme.title : t.words.n3Title}
        onExit={back}
        onFinish={finish}
      />
    )
  }

  const { outcome, result } = done
  return (
    <Summary
      title={
        result.perfect
          ? t.summary.perfectTitle
          : mode === 'learn'
            ? n3Strings.learnDone
            : t.words.practiceDone
      }
      outcome={outcome}
      perfect={result.perfect}
      stats={resultStats({
        xp: outcome.xpGained,
        accuracy: result.accuracy,
        durationMs: result.durationMs,
        questions: plan.questions.length,
      })}
      items={
        mode === 'learn' && plan.freshIds.length > 0
          ? n3Strings.learnCount(plan.freshIds.length)
          : t.words.practiceCount(plan.questions.length)
      }
      actions={<SummaryButton onClick={back} />}
    />
  )
}
