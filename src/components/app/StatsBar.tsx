import { Link } from 'react-router'
import { Cat, Icon, Logo, Paw } from '@/components/ui'
import { useCatName } from '@/hooks/useMascot'
import { useRewardHold } from '@/hooks/useRewardHold'
import { useStats } from '@/hooks/useStats'
import { cx } from '@/lib/cx'
import { formatCompactNumber, formatNumber, t } from '@/strings'
import { EventButton } from './EventButton'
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
        <Link to="/profil" aria-label={t.nav.profile}>
          <Logo size="sm" />
        </Link>
      ) : (
        <Link
          to="/profil"
          className={cx(styles.stat, styles.statCat)}
          aria-label={`${t.nav.profile}, ${t.home.catLabel(catName)}`}
        >
          <Cat face size={32} animated={false} label="" />
        </Link>
      )}
      <div className={styles.statGroup}>
        <button
          type="button"
          className={cx(styles.stat, streak > 0 ? styles.statStreak : styles.statOff)}
          aria-label={t.home.streakLabel(streak)}
          onClick={onStreak}
        >
          <Paw size={24} />
          <span data-reward-target="streak">{formatNumber(streak)}</span>
        </button>
        <span
          className={cx(styles.stat, styles.statXp)}
          aria-label={t.home.xpLabel(xp)}
          title={t.home.xpLabel(xp)}
          data-reward-target="xp"
        >
          <XpIcon />
          {formatCompactNumber(xp)}
        </span>
        <ShopButton className={styles.statShop} />
        <EventButton className={styles.statEvent} />
      </div>
    </header>
  )
}
