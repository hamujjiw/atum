import { useMemo } from 'react'
import { localDate } from '@/domain/dates'
import { displayStreak } from '@/domain/goals'
import { inCourse } from '@/domain/practice'
import { MASTERED_LEVEL } from '@/domain/srs'
import { itemsById } from '@/services/local/contentService'
import { useActiveSrs } from './useActiveSrs'
import { useAppState } from './useAppState'
import { useNow } from './useNow'
import { useDueReview } from './useDueReview'

export function useStats() {
  const { user } = useAppState()
  const srs = useActiveSrs()
  const now = useNow()
  const due = useDueReview(srs.items, srs.taught, now)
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
      due,
      mastered: Object.values(items).filter((item) => item.lvl >= MASTERED_LEVEL).length,
      now,
    }
  }, [user, srs.items, now, due])
}
