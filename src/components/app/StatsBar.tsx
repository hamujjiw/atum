import { Link } from 'react-router'
import { Cat, Logo, Paw, ProgressRing } from '@/components/ui'
import { useMascot } from '@/hooks/useMascot'
import { useRewardHold } from '@/hooks/useRewardHold'
import { useStats } from '@/hooks/useStats'
import { cx } from '@/lib/cx'
import { formatNumber, t } from '@/strings/id'
import styles from './App.module.css'

export function XpIcon() {
  return (
    <svg viewBox="0 0 32 32" aria-hidden="true" className={styles.statIcon}>
      <path d="M18.5 2 6 18.5h8.5L12.5 30 26 13h-9z" className={styles.bolt} />
    </svg>
  )
}

export function StatsBar({
  onStreak,
  showLogo = false,
}: {
  onStreak?: () => void
  showLogo?: boolean
}) {
  const stats = useStats()
  const { cat, goal, goalDone } = stats
  const hold = useRewardHold()
  const streak = stats.streak - hold.streak
  const xp = stats.xp - hold.xp
  const mascot = useMascot()
  const goalReached = goalDone >= goal
  const stage = t.cat.stageLong[cat.stage]
  return (
    <header className={styles.topbar}>
      {showLogo ? (
        <Logo size="sm" />
      ) : (
        <Link
          to="/profil"
          className={cx(styles.stat, styles.statCat)}
          aria-label={t.home.catLabel(t.mascots[mascot].name, stage, t.cat.age(cat.ageMonths))}
        >
          <Cat stage={cat.stage} face size={32} animated={false} label="" />
          {t.home.catShort(cat.ageMonths)}
        </Link>
      )}
      <div className={styles.statGroup}>
        <span
          className={styles.stat}
          role="img"
          aria-label={t.home.dailyGoalAria(Math.min(goalDone, goal), goal)}
        >
          <ProgressRing
            value={goalDone / Math.max(1, goal)}
            size={26}
            strokeWidth={5}
            tone={goalReached ? 'success' : 'streak'}
          />
        </span>
        <button
          type="button"
          className={cx(styles.stat, streak > 0 ? styles.statStreak : styles.statOff)}
          aria-label={t.home.streakLabel(streak)}
          data-reward-target="streak"
          onClick={onStreak}
        >
          <Paw size={26} />
          {streak}
        </button>
        <span
          className={cx(styles.stat, styles.statXp)}
          aria-label={t.home.xpLabel(xp)}
          data-reward-target="xp"
        >
          <XpIcon />
          {formatNumber(xp)}
        </span>
      </div>
    </header>
  )
}
