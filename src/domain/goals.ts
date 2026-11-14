import { addDays } from './dates'

export const XP = {
  lesson: 10,
  perfectBonus: 5,
  reviewMax: 15,
  unitTest: 20,
  stageExam: 50,
} as const

export const DAILY_GOALS = [1, 2, 4] as const
export type DailyGoal = (typeof DAILY_GOALS)[number]

export const REVIEW_COUNTS_AS_LESSON = 10

export interface Stats {
  xpTotal: number
  lessonsCompleted: number
  streakCurrent: number
  streakLongest: number
  /** Hari belajar terakhir (nama lama dari masa streak terikat target). */
  lastGoalDate: string | null
  /** Peninggalan kucing yang dulu tumbuh. Dibiarkan di data lama dan tidak dibaca lagi. */
  catStage?: string
}

export interface DayHistory {
  xp: number
  lessons: number
  reviews: number
}

export function lessonXp(perfect: boolean): number {
  return XP.lesson + (perfect ? XP.perfectBonus : 0)
}

export function reviewXp(correct: number): number {
  return Math.min(XP.reviewMax, correct)
}

/**
 * Streak naik sekali per hari begitu satu kegiatan belajar selesai. Nama bidang `lastGoalDate` dipertahankan
 * supaya data lama dan skema server tidak berubah; artinya kini hari terakhir belajar, bukan hari target tercapai.
 */
export function applyStudied<T extends Stats>(stats: T, today: string): T {
  if (stats.lastGoalDate === today) return stats
  const streakCurrent = stats.lastGoalDate === addDays(today, -1) ? stats.streakCurrent + 1 : 1
  return {
    ...stats,
    streakCurrent,
    streakLongest: Math.max(stats.streakLongest, streakCurrent),
    lastGoalDate: today,
  }
}

export function displayStreak(stats: Stats, today: string): number {
  if (!stats.lastGoalDate) return 0
  if (stats.lastGoalDate === today || stats.lastGoalDate === addDays(today, -1)) {
    return stats.streakCurrent
  }
  return 0
}
