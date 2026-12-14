import type { Outcome } from '@/services/types'

/**
 * Layar target harian hanya ditampilkan jika streak naik hari ini atau sesi ini memajukan atau menuntaskan target.
 * Sesudah target tercapai (before >= target), layar "Target tercapai" tidak diulang lagi di hari yang sama.
 */
export const hasHabitStep = (outcome: Pick<Outcome, 'streak' | 'goal'>) =>
  outcome.streak.increased || outcome.goal.before < outcome.goal.target
