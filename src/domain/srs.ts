import { HOUR } from './dates'

export interface SrsItem {
  lvl: number
  due: number
  ok: number
  ng: number
  last: number
}

export const INTERVAL_HOURS: Record<number, number> = { 1: 4, 2: 24, 3: 72, 4: 168, 5: 336, 6: 720 }
export const MASTERED_LEVEL = 6
export const REVIEW_SESSION_SIZE = 15

const hoursFor = (level: number) => INTERVAL_HOURS[level] ?? 4

export function newSrsItem(now: number): SrsItem {
  return { lvl: 1, due: now + hoursFor(1) * HOUR, ok: 0, ng: 0, last: now }
}

export function reviewItem(item: SrsItem, correct: boolean, now: number): SrsItem {
  const lvl = correct ? Math.min(MASTERED_LEVEL, item.lvl + 1) : Math.max(1, item.lvl - 2)
  return {
    lvl,
    ok: item.ok + (correct ? 1 : 0),
    ng: item.ng + (correct ? 0 : 1),
    last: now,
    due: now + hoursFor(lvl) * HOUR,
  }
}

export function dueItemIds(items: Record<string, SrsItem>, now: number): string[] {
  return Object.entries(items)
    .filter(([, item]) => item.due <= now)
    .sort(([, a], [, b]) => a.due - b.due)
    .map(([id]) => id)
}

export function nextReview(
  items: Record<string, SrsItem>,
  now: number,
): { at: number; count: number } | null {
  const upcoming = Object.values(items)
    .filter((item) => item.due > now)
    .map((item) => item.due)
    .sort((a, b) => a - b)
  const at = upcoming[0]
  if (at === undefined) return null
  return { at, count: upcoming.filter((due) => due <= at + HOUR).length }
}
