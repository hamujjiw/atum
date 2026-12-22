import { useState } from 'react'
import { Link, NavLink, useLocation, useNavigate } from 'react-router'
import { Button, Cat, Icon, Logo, Paw, ProgressRing } from '@/components/ui'
import { useAppState } from '@/hooks/useAppState'
import { useShopReady } from '@/hooks/useCloset'
import { useCatName } from '@/hooks/useMascot'
import { useRewardHold } from '@/hooks/useRewardHold'
import { useStats } from '@/hooks/useStats'
import { cx } from '@/lib/cx'
import { jelly } from '@/lib/jelly'
import { formatNumber, t } from '@/strings'
import { StreakSheet } from '@/screens/home/StreakSheet'
import { EventBanner } from './EventBanner'
import { EventButton } from './EventButton'
import { ShopButton, ShopIcon } from './ShopButton'
import { XpIcon } from './StatsBar'
import { NavItems } from './TabBar'
import styles from './Desktop.module.css'

function StatRow({ onStreak }: { onStreak: () => void }) {
  const stats = useStats()
  const hold = useRewardHold()
  const streak = stats.streak - hold.streak
  const xp = stats.xp - hold.xp
  const catName = useCatName()
  return (
    <div className={styles.statRow}>
      <Link to="/profil" className={styles.stat} aria-label={t.home.catLabel(catName)}>
        <Cat face size={30} animated={false} label="" />
      </Link>
      <button
        type="button"
        className={cx(styles.stat, streak > 0 ? styles.streak : styles.off)}
        aria-label={t.home.streakLabel(streak)}
        data-reward-target="streak"
        onClick={onStreak}
      >
        <Paw size={22} />
        {streak}
      </button>
      <span
        className={cx(styles.stat, styles.xp)}
        aria-label={t.home.xpLabel(xp)}
        data-reward-target="xp"
      >
        <XpIcon />
        {formatNumber(xp)}
      </span>
      <ShopButton />
      <EventButton />
    </div>
  )
}

/** Menu utama di desktop, di sisi kiri. Di HP disembunyikan CSS. */
export function DesktopNav() {
  const { dot } = useShopReady()
  const { pathname, search } = useLocation()
  const onShop = pathname.startsWith('/lemari') && search.includes('tab=toko')
  return (
    <nav className={styles.nav} aria-label={t.nav.label}>
      <Link to="/belajar" className={styles.brand}>
        <Logo size="md" />
      </Link>
      <div className={styles.items} data-tour="tab-bar">
        <NavItems
          itemClass={styles.item}
          activeClass={styles.itemActive}
          settingsInProfile={false}
          shopItem
          beforeProfile={
            <NavLink
              to="/lemari?tab=toko"
              data-tab="shop"
              className={cx(styles.item, onShop && styles.itemActive)}
              onClick={(event) => jelly(event.currentTarget)}
              onAnimationEnd={(event) => {
                if (event.animationName.includes('jelly'))
                  event.currentTarget.removeAttribute('data-jelly')
              }}
            >
              <span className={styles.shopIcon}>
                <ShopIcon size={28} className={styles.shopGlyph} />
                {dot && <span className={styles.shopDot} aria-hidden="true" />}
              </span>
              {t.shopButton.nav}
              {dot && <span className="sr-only">, {t.shopButton.ready.slice(2)}</span>}
            </NavLink>
          }
        />
      </div>
      <NavLink
        to="/pengaturan"
        data-tab="settings"
        className={({ isActive }) => cx(styles.item, isActive && styles.itemActive)}
        onClick={(event) => jelly(event.currentTarget)}
        onAnimationEnd={(event) => {
          if (event.animationName.includes('jelly'))
            event.currentTarget.removeAttribute('data-jelly')
        }}
      >
        <Icon name="settings" size={28} />
        {t.profile.settings}
      </NavLink>
    </nav>
  )
}

/** Panel kanan di desktop: statistik, target harian, ulangan, dan kucing (kecuali di Profil yang sudah memuatnya). */
export function DesktopRail({ showStats = true }: { showStats?: boolean }) {
  const [streakOpen, setStreakOpen] = useState(false)
  const navigate = useNavigate()
  const { pathname } = useLocation()
  const { auth } = useAppState()
  const stats = useStats()
  const catName = useCatName()
  const onProfile = pathname.startsWith('/profil') || pathname.startsWith('/lemari')
  const onEvent = pathname.startsWith('/event')
  const due = stats.due.length
  const goalReached = stats.goalDone >= stats.goal
  return (
    <>
      <aside className={styles.rail}>
        {showStats && <StatRow onStreak={() => setStreakOpen(true)} />}
        {!pathname.startsWith('/profil') && (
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
        )}
        {!pathname.startsWith('/profil') && !onEvent && <EventBanner variant="rail" />}
        {!pathname.startsWith('/ulangan') && (
          <section className={cx(styles.card, styles.column)}>
            <span className={styles.cardTitle}>{t.desktop.reviewTitle}</span>
            <span className={styles.muted}>{t.desktop.reviewBody(due)}</span>
            {due > 0 && (
              <Button variant="secondary" onClick={() => navigate('/ulangan/sesi')}>
                {t.desktop.reviewStart}
              </Button>
            )}
          </section>
        )}
        {!onProfile && !onEvent && (
          <section className={cx(styles.card, styles.column, styles.catCard)}>
            <span className={styles.catHalo}>
              <Cat size={112} className={styles.catFigure} label={t.cat.mood.idle} />
            </span>
            <span className={cx(styles.cardTitle, styles.catName)}>{catName}</span>
            <p className={cx(styles.muted, styles.catGreeting)}>{t.desktop.catGreeting}</p>
          </section>
        )}
        {auth.status !== 'linked' && !onProfile && (
          <section className={cx(styles.card, styles.column, styles.accountCard)}>
            <p className={cx(styles.muted, styles.accountHint)}>{t.login.subtitle}</p>
            <Button onClick={() => navigate('/masuk?mode=daftar&dari=%2Fbelajar')}>
              {t.profile.createAccount}
            </Button>
          </section>
        )}
      </aside>
      {showStats && <StreakSheet open={streakOpen} onClose={() => setStreakOpen(false)} />}
    </>
  )
}
