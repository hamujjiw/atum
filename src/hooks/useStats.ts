import { useMemo } from 'react'
import { catGrowth } from '@/domain/catGrowth'
import { localDate } from '@/domain/dates'
import { displayStreak } from '@/domain/goals'
import { inCourse } from '@/domain/practice'
import { dueItemIds, MASTERED_LEVEL } from '@/domain/srs'
import { itemsById } from '@/services/local/contentService'
import { useAppState } from './useAppState'
import { useNow } from './useNow'

export function useStats() {
  const { user, srs } = useAppState()
  const now = useNow()
  return useMemo(() => {
    const today = localDate(now)
    const stats = user?.stats
    const xp = stats?.xpTotal ?? 0
    const goal = user?.onboarding?.dailyGoal ?? 2
    const items = inCourse(srs.items, itemsById)
    return {
      today,
      xp,
      streak: stats ? displayStreak(stats, today) : 0,
      streakLongest: stats?.streakLongest ?? 0,
      lessonsCompleted: stats?.lessonsCompleted ?? 0,
      goal,
      goalDone: user?.history[today]?.lessons ?? 0,
      cat: catGrowth(xp, stats?.catStage),
      due: dueItemIds(items, now),
      mastered: Object.values(items).filter((item) => item.lvl >= MASTERED_LEVEL).length,
      now,
    }
  }, [user, srs, now])
}
