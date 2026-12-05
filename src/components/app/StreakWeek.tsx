import { Cat, Paw } from '@/components/ui'
import { weekDates } from '@/domain/closet'
import { localDate, weekday } from '@/domain/dates'
import { useAppState } from '@/hooks/useAppState'
import { useStats } from '@/hooks/useStats'
import { cx } from '@/lib/cx'
import { delay } from '@/lib/motion'
import { t } from '@/strings'
import styles from './StreakWeek.module.css'

/** Hanya tanggal yang benar-benar punya kegiatan belajar yang dicap paw; hari istirahat memakai kucing tidur. */
export function StreakWeek({
  activityDays,
  restDays,
  increased,
}: {
  activityDays?: readonly string[]
  restDays?: readonly string[]
  increased: boolean
}) {
  const { user } = useAppState()
  const stats = useStats()
  const today = localDate()
  const studied = new Set(activityDays ?? Object.keys(user?.history ?? {}))
  const rested = new Set(restDays ?? stats.restDates)
  const days = weekDates(today)
  const completed = days.filter((day) => day <= today && studied.has(day))
  return (
    <div className={styles.week} role="list" aria-label={t.streak.heading}>
      {days.map((day) => {
        const met = day <= today && studied.has(day)
        const isRest = !met && day < today && rested.has(day)
        const isToday = day === today
        const wait =
          isToday && increased ? 2700 : (increased ? 2000 : 850) + completed.indexOf(day) * 110
        const status = met ? t.streak.met : isRest ? t.streak.rested : t.streak.notMet
        return (
          <div
            key={day}
            role="listitem"
            aria-current={isToday ? 'date' : undefined}
            aria-label={`${t.streak.week[weekday(day)]}: ${status}`}
            className={cx(styles.day, isToday && styles.today)}
            data-streak-day={day}
            data-studied={met}
            data-rest={isRest || undefined}
          >
            <span aria-hidden="true">{t.streak.week[weekday(day)]}</span>
            <span className={cx(styles.mark, isRest && styles.rest)} aria-hidden="true">
              {met ? (
                <span className={styles.check} style={delay(wait)}>
                  <Paw size={18} />
                </span>
              ) : isRest ? (
                <Cat face mood="sleep" size={26} animated={false} label="" />
              ) : (
                Number(day.slice(8))
              )}
            </span>
          </div>
        )
      })}
    </div>
  )
}
