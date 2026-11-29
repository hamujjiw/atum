import type { CSSProperties } from 'react'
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
      {days.map((day, index) => {
        const met = day <= today && studied.has(day)
        const isToday = day === today
        const newDay = isToday && increased && met
        const wait = newDay ? 3200 : (increased ? 2200 : 850) + completed.indexOf(day) * 110
        return (
          <div
            key={day}
            role="listitem"
            aria-current={isToday ? 'date' : undefined}
            aria-label={`${t.streak.week[weekday(day)]}: ${met ? t.streak.met : t.streak.notMet}`}
            className={cx(styles.day, isToday && styles.today, newDay && styles.newDay)}
            data-streak-day={day}
            data-studied={met}
          >
            <span aria-hidden="true">{t.streak.week[weekday(day)]}</span>
            <span className={styles.mark} aria-hidden="true">
              {newDay && (
                <span
                  className={styles.delivery}
                  style={{ '--origin-x': `${(3 - index) * 100}%` } as CSSProperties}
                >
                  <Icon name="flame" size={24} />
                </span>
              )}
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
