import { Icon } from '@/components/ui'
import { weekDates } from '@/domain/closet'
import { localDate, weekday } from '@/domain/dates'
import { useAppState } from '@/hooks/useAppState'
import { cx } from '@/lib/cx'
import { delay } from '@/lib/motion'
import { t } from '@/strings'
import styles from './StreakWeek.module.css'

/** Hanya tanggal yang benar-benar punya kegiatan belajar yang dicentang. */
export function StreakWeek({
  activityDays,
  increased,
}: {
  activityDays?: readonly string[]
  increased: boolean
}) {
  const { user } = useAppState()
  const today = localDate()
  const studied = new Set(activityDays ?? Object.keys(user?.history ?? {}))
  const days = weekDates(today)
  const completed = days.filter((day) => day <= today && studied.has(day))
  return (
    <div className={styles.week} role="list" aria-label={t.streak.heading}>
      {days.map((day) => {
        const met = day <= today && studied.has(day)
        const isToday = day === today
        const wait =
          isToday && increased ? 2700 : (increased ? 2000 : 850) + completed.indexOf(day) * 110
        return (
          <div
            key={day}
            role="listitem"
            aria-current={isToday ? 'date' : undefined}
            aria-label={`${t.streak.week[weekday(day)]}: ${met ? t.streak.met : t.streak.notMet}`}
            className={cx(styles.day, isToday && styles.today)}
            data-streak-day={day}
            data-studied={met}
          >
            <span aria-hidden="true">{t.streak.week[weekday(day)]}</span>
            <span className={styles.mark} aria-hidden="true">
              {met ? (
                <span className={styles.check} style={delay(wait)}>
                  <Icon name="check" size={20} />
                </span>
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
