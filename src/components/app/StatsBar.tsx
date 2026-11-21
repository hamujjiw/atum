import { Link } from 'react-router'
import { Cat, Icon, Logo } from '@/components/ui'
import { useCatName } from '@/hooks/useMascot'
import { useRewardHold } from '@/hooks/useRewardHold'
import { useStats } from '@/hooks/useStats'
import { cx } from '@/lib/cx'
import { formatNumber, t } from '@/strings'
import { ShopButton } from './ShopButton'
import styles from './App.module.css'

export function XpIcon() {
  return <Icon name="bolt" size={26} className={styles.statIcon} />
}

export function StatsBar({
  onStreak,
  showLogo = false,
}: {
  onStreak?: () => void
  showLogo?: boolean
}) {
  const stats = useStats()
  const hold = useRewardHold()
  const streak = stats.streak - hold.streak
  const xp = stats.xp - hold.xp
  const catName = useCatName()
  return (
    <header className={styles.topbar}>
      {showLogo ? (
        <Link to="/profil" aria-label={t.nav.profile} data-reward-target="xp">
          <Logo size="sm" />
        </Link>
      ) : (
        <Link
          to="/profil"
          className={cx(styles.stat, styles.statCat)}
          aria-label={`${t.nav.profile}, ${t.home.catLabel(catName)}, ${t.home.xpLabel(xp)}`}
        >
          <span data-reward-target="xp">
            <Cat face size={32} animated={false} label="" />
          </span>
          <span>{t.nav.profile}</span>
        </Link>
      )}
      <div className={styles.statGroup}>
        <button
          type="button"
          className={cx(styles.stat, streak > 0 ? styles.statStreak : styles.statOff)}
          aria-label={t.home.streakLabel(streak)}
          onClick={onStreak}
        >
          <Icon name="flame" size={26} />
          <span className={styles.statText}>
            <span className={styles.statLabel}>{t.home.streakName}</span>
            <span data-reward-target="streak">{formatNumber(streak)}</span>
          </span>
        </button>
        <ShopButton />
      </div>
    </header>
  )
}
