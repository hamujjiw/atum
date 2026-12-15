import { useEffect, useState, type ReactNode } from 'react'
import { NavLink, useLocation } from 'react-router'
import { Segmented } from '@/components/app/Segmented'
import { Cat, Icon, Logo } from '@/components/ui'
import { cx } from '@/lib/cx'
import { DAYS_OPTIONS, type DashboardTheme, type DaysRange } from '@/services/adminDashboardTypes'
import { ADMIN_NAV_ITEMS, type AdminTone } from '../adminContext'
import styles from './AdminLayout.module.css'

interface AdminLayoutProps {
  maskedEmail: string
  days: DaysRange
  onDaysChange: (next: DaysRange) => void
  theme: DashboardTheme
  onThemeChange: (next: DashboardTheme) => void
  onSignOut: () => void
  children: ReactNode
}

const TONE_CLASS: Record<AdminTone, string> = {
  primary: styles.tonePrimary!,
  info: styles.toneInfo!,
  success: styles.toneSuccess!,
  warn: styles.toneWarn!,
  streak: styles.toneStreak!,
  accent: styles.toneAccent!,
  danger: styles.toneDanger!,
}

export function AdminLayout({
  maskedEmail,
  days,
  onDaysChange,
  theme,
  onThemeChange,
  onSignOut,
  children,
}: AdminLayoutProps) {
  const [drawerOpen, setDrawerOpen] = useState(false)
  const location = useLocation()
  const activeItem =
    ADMIN_NAV_ITEMS.find((item) =>
      item.to === '/' ? location.pathname === '/' : location.pathname.startsWith(item.to),
    ) ?? ADMIN_NAV_ITEMS[0]!

  const searchSuffix = `?hari=${days}`

  useEffect(() => {
    const activePill = document.querySelector(`.${styles.mobilePillOn}`)
    if (activePill instanceof HTMLElement) {
      activePill.scrollIntoView({ inline: 'center', block: 'nearest' })
    }
  }, [location.pathname])

  return (
    <div className={cx('mizutama', styles.shell)}>
      {drawerOpen && (
        <button
          type="button"
          className={styles.drawerBackdrop}
          aria-label="Tutup menu"
          onClick={() => setDrawerOpen(false)}
        />
      )}

      <aside className={cx(styles.sidebar, drawerOpen && styles.sidebarOpen)} aria-label="Menu">
        <div className={styles.sideTop}>
          <div className={styles.brandRow}>
            <Logo size="sm" />
            <span className={styles.badge}>Admin</span>
          </div>

          <nav className={styles.nav} aria-label="Navigasi Dashboard">
            {ADMIN_NAV_ITEMS.map((item) => (
              <NavLink
                key={item.to}
                to={`${item.to}${searchSuffix}`}
                end={item.to === '/'}
                className={({ isActive }) => cx(styles.navLink, isActive && styles.navActive)}
                onClick={() => setDrawerOpen(false)}
              >
                <span className={cx(styles.navIcon, TONE_CLASS[item.tone])} aria-hidden="true">
                  <Icon name={item.icon} size={18} />
                </span>
                <span>{item.label}</span>
              </NavLink>
            ))}
          </nav>
        </div>

        <div className={styles.sideFoot}>
          <div className={styles.accountCard}>
            <Cat mascot="atum" mood="happy" face size={30} animated={false} />
            <span className={styles.account} title={maskedEmail}>
              {maskedEmail}
            </span>
          </div>
          <Segmented<DashboardTheme>
            label="Tema tampilan"
            value={theme}
            options={[
              { value: 'light', label: 'Terang' },
              { value: 'dark', label: 'Gelap' },
            ]}
            onChange={onThemeChange}
          />
          <button type="button" className={styles.signOutBtn} onClick={onSignOut}>
            <Icon name="logOut" size={18} />
            <span>Keluar</span>
          </button>
        </div>
      </aside>

      <div className={styles.contentCol}>
        <div className={styles.mobileBar}>
          <div className={styles.mobileBrand}>
            <Logo size="sm" />
            <span className={styles.badge}>Admin</span>
          </div>
          <button
            type="button"
            className={styles.menuBtn}
            aria-expanded={drawerOpen}
            aria-label="Buka menu navigasi"
            onClick={() => setDrawerOpen((open) => !open)}
          >
            <Icon name={drawerOpen ? 'close' : 'settings'} size={18} />
            <span>Menu</span>
          </button>
        </div>

        <nav className={styles.mobileNav} aria-label="Pindah halaman">
          {ADMIN_NAV_ITEMS.map((item) => (
            <NavLink
              key={item.to}
              to={`${item.to}${searchSuffix}`}
              end={item.to === '/'}
              className={({ isActive }) => cx(styles.mobilePill, isActive && styles.mobilePillOn)}
            >
              <span className={cx(styles.mobilePillIcon, TONE_CLASS[item.tone])} aria-hidden="true">
                <Icon name={item.icon} size={15} />
              </span>
              <span>{item.label}</span>
            </NavLink>
          ))}
        </nav>

        <header className={styles.header}>
          <div className={styles.titleRow}>
            <span className={cx(styles.headerIcon, TONE_CLASS[activeItem.tone])} aria-hidden="true">
              <Icon name={activeItem.icon} size={20} />
            </span>
            <h1 className={styles.pageTitle}>{activeItem.label}</h1>
          </div>
          <Segmented<DaysRange>
            label="Rentang waktu"
            value={days}
            options={DAYS_OPTIONS.map((value) => ({ value, label: `${value} hari` }))}
            onChange={onDaysChange}
            className={styles.rangeSeg}
          />
        </header>

        <main className={styles.main}>{children}</main>
      </div>
    </div>
  )
}
