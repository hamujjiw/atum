import { BottomSheet, Icon } from '@/components/ui'
import { lastDays, weekday } from '@/domain/dates'
import { useAppState } from '@/hooks/useAppState'
import { useStats } from '@/hooks/useStats'
import { cx } from '@/lib/cx'
import { t } from '@/strings'
import styles from './Home.module.css'

export function StreakSheet({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { user } = useAppState()
  const { streak, streakLongest, today } = useStats()
  const days = lastDays(today, 7)

  return (
    <BottomSheet open={open} onClose={onClose} title={t.streak.title(streak)}>
      <div className={styles.sheetBody}>
        <div className={styles.streakHero}>
          <Icon name="flame" size={56} className={streak > 0 ? styles.pawStreak : styles.pawOff} />
          <span className={styles.streakNumber}>{streak}</span>
        </div>
        <div className={styles.week} role="list">
          {days.map((day) => {
            const met = user?.history[day] !== undefined
            const isToday = day === today
            return (
              <div
                key={day}
                className={styles.weekDay}
                role="listitem"
                aria-label={`${isToday ? t.streak.today : t.streak.week[weekday(day)]}: ${met ? t.streak.met : t.streak.notMet}`}
              >
                <span>{isToday ? t.streak.today : t.streak.week[weekday(day)]}</span>
                {met ? (
                  <Icon name="flame" size={30} className={styles.pawDone} />
                ) : (
                  <span className={cx(styles.weekEmpty, isToday && styles.weekToday)} />
                )}
              </div>
            )
          })}
        </div>
        <p className={styles.muted}>{t.streak.body}</p>
        <p className={styles.small}>{t.streak.longest(streakLongest)}</p>
      </div>
    </BottomSheet>
  )
}
