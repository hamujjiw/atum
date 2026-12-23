import { useMemo } from 'react'
import { localDate } from '@/domain/dates'
import { REST_EARN_DAYS, streakView } from '@/domain/goals'
import { inCourse } from '@/domain/practice'
import { MASTERED_LEVEL } from '@/domain/srs'
import { useActiveSrs } from './useActiveSrs'
import { useAppState } from './useAppState'
import { useNow } from './useNow'
import { useDueReview } from './useDueReview'
import { useSrsDictionary } from './useSrsDictionary'

export function useStats() {
  const { user } = useAppState()
  const srs = useActiveSrs()
  const dict = useSrsDictionary(srs.items)
  const now = useNow()
  const { due, ready: dueReady } = useDueReview(srs.items, srs.taught, now)
  return useMemo(() => {
    const today = localDate(now)
    const stats = user?.stats
    const xp = stats?.xpTotal ?? 0
    const goal = user?.onboarding?.dailyGoal ?? 2
    const items = inCourse(srs.items, dict)
    const view = stats ? streakView(stats, today) : null
    return {
      today,
      xp,
      streak: view?.streak ?? 0,
      streakLongest: stats?.streakLongest ?? 0,
      restBank: view?.restBank ?? 0,
      restEarn: view?.restEarn ?? 0,
      restDaysToEarn: view?.restDaysToEarn ?? REST_EARN_DAYS,
      restDates: view?.restDates ?? [],
      restedYesterday: view?.restedYesterday ?? false,
      lessonsCompleted: stats?.lessonsCompleted ?? 0,
      goal,
      goalDone: user?.history[today]?.lessons ?? 0,
      due,
      dueReady,
      mastered: Object.values(items).filter((item) => item.lvl >= MASTERED_LEVEL).length,
      now,
    }
  }, [user, srs.items, dict, now, due, dueReady])
}
