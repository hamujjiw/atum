import type { CatStage } from './catGrowth'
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
  lastGoalDate: string | null
  /** Bentuk kucing terbesar yang pernah dicapai, supaya kucing tidak mengecil saat batas XP diubah. */
  catStage?: CatStage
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

export function applyGoalMet(stats: Stats, today: string): Stats {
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
