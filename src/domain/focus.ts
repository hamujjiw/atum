import type { Course, UnitMeta } from './content'
import type { DailyGoal } from './goals'
import type { ProgressDoc } from './progressModel'

export type Reason = 'budaya' | 'kerja' | 'studi' | 'penasaran'
export const REASONS: Reason[] = ['budaya', 'kerja', 'studi', 'penasaran']

export interface FocusMeta extends UnitMeta {
  reason: Reason
  requires: string
}

export const SUGGESTED_GOAL: Record<Reason, DailyGoal> = {
  budaya: 2,
  kerja: 4,
  studi: 4,
  penasaran: 1,
}

/** Perkiraan jumlah sesi sampai N5: 56 unit, tiap unit 12 sesi dan satu ulangan. */
const SESSIONS_TO_N5 = 56 * 13

export function monthsToN5(goal: DailyGoal): number {
  return Math.round(SESSIONS_TO_N5 / (goal * 30))
}

export function focusFor(course: Course, reason: Reason | undefined): FocusMeta | null {
  return course.focus?.find((focus) => focus.reason === reason) ?? null
}

export function focusUnlocked(progress: ProgressDoc, focus: FocusMeta): boolean {
  return progress.units[focus.requires]?.status === 'completed'
}
