import { Icon, ProgressRing } from '@/components/ui'
import { useCountUp } from '@/hooks/useCountUp'
import { cx } from '@/lib/cx'
import { t } from '@/strings'
import styles from './DailyGoalRing.module.css'

export function DailyGoalRing({
  before = 0,
  done,
  target,
  reachedNow = false,
  size = 56,
  wait = 0,
  label = t.summary.goal(done, target),
}: {
  before?: number
  done: number
  target: number
  reachedNow?: boolean
  size?: number
  wait?: number
  label?: string
}) {
  const value = useCountUp(
    Math.min(100, (done / Math.max(1, target)) * 100),
    wait,
    700,
    Math.min(100, (before / Math.max(1, target)) * 100),
  )
  const reached = done >= target && value >= 100
  return (
    <ProgressRing
      value={value / 100}
      size={size}
      strokeWidth={size > 40 ? 10 : 5}
      tone={done >= target ? 'success' : 'streak'}
      label={label}
    >
      <span
        className={cx(
          styles.goalBolt,
          reached && styles.goalCharged,
          reached && reachedNow && styles.goalBuzz,
        )}
      >
        <Icon name="bolt" size={Math.min(32, size / 2)} />
      </span>
      {reached && (
        <span className={styles.goalCheck}>
          <Icon name="check" size={12} />
        </span>
      )}
    </ProgressRing>
  )
}
