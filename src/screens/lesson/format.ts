import type { NewItemCount } from '@/services/types'
import type { SummaryStat } from './Summary'
import { t } from '@/strings/id'

export function formatDuration(ms: number) {
  const total = Math.max(1, Math.round(ms / 1000))
  return `${Math.floor(total / 60)}:${String(total % 60).padStart(2, '0')}`
}

export function newItemsText(count: NewItemCount) {
  const entries = (Object.entries(count) as [keyof NewItemCount, number][]).filter(
    ([, value]) => value > 0,
  )
  if (entries.length === 0) return t.summary.noNewItems
  return t.summary.newItems(
    entries.map(([type, value]) => t.summary.itemCount(value, t.summary.itemLabel[type])),
  )
}

const FAST_MS_PER_QUESTION = 7000

export function resultStats(result: {
  xp: number
  accuracy: number
  durationMs: number
  questions: number
}): SummaryStat[] {
  const accuracyLabel =
    result.accuracy === 1
      ? t.summary.accuracyPerfect
      : result.accuracy >= 0.8
        ? t.summary.accuracyGood
        : t.summary.accuracy
  const fast = result.durationMs <= FAST_MS_PER_QUESTION * Math.max(1, result.questions)
  return [
    { label: t.summary.xp, value: String(result.xp), tone: 'xp' },
    { label: accuracyLabel, value: `${Math.round(result.accuracy * 100)}%`, tone: 'acc' },
    {
      label: fast ? t.summary.timeFast : t.summary.time,
      value: formatDuration(result.durationMs),
      tone: 'time',
    },
  ]
}
