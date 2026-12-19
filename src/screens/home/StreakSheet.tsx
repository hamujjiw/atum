import { useNavigate } from 'react-router'
import { DailyGoalRing } from '@/components/app/DailyGoalRing'
import { EventBanner } from '@/components/app/EventBanner'
import { StreakFlame } from '@/components/app/StreakFlame'
import { BottomSheet, Button, Card, Cat, Icon, Paw } from '@/components/ui'
import { lastDays, weekday } from '@/domain/dates'
import { REST_MAX } from '@/domain/goals'
import { useAppState } from '@/hooks/useAppState'
import { useStats } from '@/hooks/useStats'
import { cx } from '@/lib/cx'
import { t } from '@/strings'
import styles from './StreakSheet.module.css'

export function StreakSheet({ open, onClose }: { open: boolean; onClose: () => void }) {
  const navigate = useNavigate()
  const { user } = useAppState()
  const {
    streak,
    streakLongest,
    restBank,
    restDaysToEarn,
    restDates,
    restedYesterday,
    today,
    goalDone,
    goal,
  } = useStats()
  const days = lastDays(today, 7)
  const restSet = new Set(restDates)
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
            <span className={styles.heroPaw}>
              <StreakFlame active={streak > 0} size={88} />
            </span>
            <div className={styles.count} role="img" aria-label={t.streak.title(streak)}>
              <strong className={cx(styles.number, streak <= 0 && styles.numberOff)}>
                {streak}
              </strong>
              <span className={styles.caption}>{t.summary.streakDays}</span>
            </div>
          </div>
          {restedYesterday ? (
            <p className={styles.status}>{t.streak.restedYesterday}</p>
          ) : (
            !studiedToday && <p className={styles.status}>{t.streak.studyToday}</p>
          )}
          <div className={styles.week} role="list">
            {days.map((day) => {
              const met = user?.history[day] !== undefined
              const rested = !met && restSet.has(day)
              const isToday = day === today
              const stateText = met ? t.streak.met : rested ? t.streak.rested : t.streak.notMet
              return (
                <div
                  key={day}
                  className={cx(styles.day, isToday && styles.today)}
                  role="listitem"
                  aria-current={isToday ? 'date' : undefined}
                  aria-label={`${isToday ? t.streak.today : t.streak.week[weekday(day)]}: ${stateText}`}
                  data-rest={rested || undefined}
                >
                  <span aria-hidden="true">{t.streak.week[weekday(day)]}</span>
                  <span
                    className={cx(styles.dayMark, met && styles.studied, rested && styles.rested)}
                    aria-hidden="true"
                  >
                    {met ? (
                      <Paw size={20} />
                    ) : rested ? (
                      <Cat face mood="sleep" size={26} animated={false} label="" />
                    ) : (
                      Number(day.slice(8))
                    )}
                  </span>
                </div>
              )
            })}
          </div>
          <Card className={styles.restCard}>
            <span className={styles.restIcon} aria-hidden="true">
              <Cat face mood="sleep" size={32} animated={false} label="" />
            </span>
            <p className={styles.restText}>
              {t.streak.restCard(restBank, REST_MAX, restDaysToEarn)}
            </p>
          </Card>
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
          <EventBanner variant="streak" onBeforeOpen={onClose} />
          <p className={styles.record}>
            <Icon name="trophy" size={18} />
            {t.streak.longest(streakLongest)}
          </p>
        </div>
      )}
    </BottomSheet>
  )
}
