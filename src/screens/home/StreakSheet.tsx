import { useNavigate } from 'react-router'
import { DailyGoalRing } from '@/components/app/DailyGoalRing'
import { StreakFlame } from '@/components/app/StreakFlame'
import { BottomSheet, Button, Card, Icon } from '@/components/ui'
import { lastDays, weekday } from '@/domain/dates'
import { useAppState } from '@/hooks/useAppState'
import { useStats } from '@/hooks/useStats'
import { cx } from '@/lib/cx'
import { t } from '@/strings'
import styles from './StreakSheet.module.css'

export function StreakSheet({ open, onClose }: { open: boolean; onClose: () => void }) {
  const navigate = useNavigate()
  const { user } = useAppState()
  const { streak, streakLongest, today, goalDone, goal } = useStats()
  const days = lastDays(today, 7)
  const studiedToday = user?.history[today] !== undefined

  return (
    <BottomSheet
      open={open}
      onClose={onClose}
      title={t.streak.heading}
      footer={
        <Button
          block
          onClick={() => {
            onClose()
            navigate('/belajar')
          }}
        >
          {t.streak.keepLearning}
        </Button>
      }
    >
      {open && (
        <div className={styles.body}>
          <div className={styles.hero}>
            <StreakFlame active={streak > 0} size={112} />
            <div className={styles.count} role="img" aria-label={t.streak.title(streak)}>
              <strong className={styles.number}>{streak}</strong>
              <span className={styles.caption}>{t.summary.streakDays}</span>
            </div>
          </div>
          <p className={styles.status}>
            {studiedToday ? t.streak.studiedToday : t.streak.studyToday}
          </p>
          <div className={styles.week} role="list">
            {days.map((day) => {
              const met = user?.history[day] !== undefined
              const isToday = day === today
              return (
                <div
                  key={day}
                  className={cx(styles.day, isToday && styles.today)}
                  role="listitem"
                  aria-current={isToday ? 'date' : undefined}
                  aria-label={`${isToday ? t.streak.today : t.streak.week[weekday(day)]}: ${met ? t.streak.met : t.streak.notMet}`}
                >
                  <span aria-hidden="true">{t.streak.week[weekday(day)]}</span>
                  <span className={cx(styles.dayMark, met && styles.studied)} aria-hidden="true">
                    {met ? <Icon name="flame" size={24} /> : Number(day.slice(8))}
                  </span>
                </div>
              )
            })}
          </div>
          <Card className={cx(styles.goal, goalDone >= goal && styles.goalDone)}>
            <DailyGoalRing
              done={goalDone}
              target={goal}
              wait={250}
              label={t.home.dailyGoalAria(goalDone, goal)}
            />
            <div className={styles.goalText}>
              <strong>{goalDone >= goal ? t.summary.targetDone : t.desktop.goalTitle}</strong>
              <span className={styles.caption}>{t.desktop.goalBody(goalDone, goal)}</span>
            </div>
          </Card>
          <p className={styles.record}>
            <Icon name="trophy" size={18} />
            {t.streak.longest(streakLongest)}
          </p>
        </div>
      )}
    </BottomSheet>
  )
}
