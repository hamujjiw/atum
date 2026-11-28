import type { Course, UnitMeta } from './content'
import type { DailyGoal } from './goals'
import { unitDone } from './pawMap'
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

const UNITS_TO_N5 = 16
/** Tiap unit berisi 12 sesi pelajaran dan satu ulangan unit. */
const SESSIONS_PER_UNIT = 13
/** Sesi ulangan SRS, kira-kira satu untuk tiap tiga sesi pelajaran. */
const REVIEW_SHARE = 1 / 3

/** Perkiraan sesi untuk menyelesaikan sejumlah unit, termasuk sesi ulangan. 16 unit sekitar 280 sesi. */
export function sessionsForUnits(units: number): number {
  return Math.round(units * SESSIONS_PER_UNIT * (1 + REVIEW_SHARE))
}

export function monthsToN5(goal: DailyGoal): number {
  return Math.round(sessionsForUnits(UNITS_TO_N5) / (goal * 30))
}

export function focusFor(course: Course, reason: Reason | undefined): FocusMeta | null {
  return course.focus?.find((focus) => focus.reason === reason) ?? null
}

export function focusUnlocked(course: Course, progress: ProgressDoc, focus: FocusMeta): boolean {
  return unitDone(course, progress, focus.requires)
}
