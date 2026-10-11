import { Link, NavLink, useLocation, useNavigate } from 'react-router'
import { Button, Cat, Icon, Logo, Paw, ProgressBar, ProgressRing } from '@/components/ui'
import { STAGE_LEVEL } from '@/domain/catGrowth'
import { useAppState } from '@/hooks/useAppState'
import { useMascot } from '@/hooks/useMascot'
import { useRewardHold } from '@/hooks/useRewardHold'
import { useStats } from '@/hooks/useStats'
import { cx } from '@/lib/cx'
import { formatNumber, t } from '@/strings/id'
import { XpIcon } from './StatsBar'
import { NavItems } from './TabBar'
import styles from './Desktop.module.css'

function StatRow() {
  const stats = useStats()
  const hold = useRewardHold()
  const { cat } = stats
  const streak = stats.streak - hold.streak
  const xp = stats.xp - hold.xp
  const mascot = useMascot()
  return (
    <div className={styles.statRow}>
      <Link
        to="/profil"
        className={styles.stat}
        aria-label={t.home.catLabel(
          t.mascots[mascot].name,
          t.cat.stageLong[cat.stage],
          t.cat.age(cat.ageMonths),
        )}
      >
        <Cat stage={cat.stage} face size={30} animated={false} label="" />
        {t.home.catShort(cat.ageMonths)}
      </Link>
      <span
        className={cx(styles.stat, streak > 0 ? styles.streak : styles.off)}
        aria-label={t.home.streakLabel(streak)}
        data-reward-target="streak"
      >
        <Paw size={24} />
        {streak}
      </span>
      <span
        className={cx(styles.stat, styles.xp)}
        aria-label={t.home.xpLabel(xp)}
        data-reward-target="xp"
      >
        <XpIcon />
        {formatNumber(xp)}
      </span>
    </div>
  )
}

/** Menu utama di desktop, di sisi kiri. Di HP disembunyikan CSS. */
export function DesktopNav() {
  return (
    <nav className={styles.nav} aria-label={t.nav.label}>
      <Link to="/belajar" className={styles.brand}>
        <Logo size="md" />
      </Link>
      <div className={styles.items}>
        <NavItems
          itemClass={styles.item}
          activeClass={styles.itemActive}
          settingsInProfile={false}
        />
      </div>
      <NavLink
        to="/pengaturan"
        className={({ isActive }) => cx(styles.item, isActive && styles.itemActive)}
      >
        <Icon name="settings" size={26} />
        {t.profile.settings}
      </NavLink>
    </nav>
  )
}

/** Panel kanan di desktop: statistik, target harian, ulangan, dan kucing (kecuali di Profil yang sudah memuatnya). */
export function DesktopRail() {
  const navigate = useNavigate()
  const { pathname } = useLocation()
  const { auth } = useAppState()
  const stats = useStats()
  const mascot = useMascot()
  const onProfile = pathname.startsWith('/profil') || pathname.startsWith('/lemari')
  const { cat } = stats
  const due = stats.due.length
  const goalReached = stats.goalDone >= stats.goal
  return (
    <aside className={styles.rail}>
      <StatRow />
      <section className={styles.card}>
        <ProgressRing
          value={stats.goalDone / Math.max(1, stats.goal)}
          size={56}
          strokeWidth={7}
          tone={goalReached ? 'success' : 'streak'}
        />
        <span className={styles.cardText}>
          <span className={styles.cardTitle}>{t.desktop.goalTitle}</span>
          <span className={styles.muted}>
            {goalReached ? t.desktop.goalDone : t.desktop.goalBody(stats.goalDone, stats.goal)}
          </span>
        </span>
      </section>
      <section className={cx(styles.card, styles.column)}>
        <span className={styles.cardTitle}>{t.desktop.reviewTitle}</span>
        <span className={styles.muted}>{t.desktop.reviewBody(due)}</span>
        {due > 0 && (
          <Button variant="secondary" onClick={() => navigate('/ulangan/sesi')}>
            {t.desktop.reviewStart}
          </Button>
        )}
      </section>
      {!onProfile && (
        <section className={cx(styles.card, styles.column, styles.catCard)}>
          <Cat stage={cat.stage} size={120} label={t.cat.stageLong[cat.stage]} />
          <span className={styles.cardTitle}>
            {t.profile.catTitle(
              t.mascots[mascot].name,
              t.cat.stageLong[cat.stage],
              t.cat.age(cat.ageMonths),
            )}
          </span>
          <span className={styles.levelChip}>{t.cat.level(cat.level)}</span>
          <ProgressBar
            value={cat.progressToLevel}
            tone="primary"
            label={t.cat.levelLabel(cat.level)}
          />
          <span className={styles.muted}>
            {t.cat.toNextLevel(formatNumber(cat.xpToLevel), cat.level + 1)}
            {cat.next
              ? ` · ${t.cat.stageAt(t.cat.stageLong[cat.next], STAGE_LEVEL[cat.next])}`
              : ` ${t.cat.maxStage}`}
          </span>
        </section>
      )}
      {auth.status !== 'linked' && !onProfile && (
        <section className={cx(styles.card, styles.column)}>
          <span className={styles.muted}>{t.profile.guestBody}</span>
          <Button onClick={() => navigate('/masuk?mode=daftar&dari=%2Fbelajar')}>
            {t.profile.createAccount}
          </Button>
        </section>
      )}
    </aside>
  )
}
