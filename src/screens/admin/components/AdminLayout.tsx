import { useState, type ReactNode } from 'react'
import { NavLink, useLocation } from 'react-router'
import { Segmented } from '@/components/app/Segmented'
import { Icon, Logo } from '@/components/ui'
import { cx } from '@/lib/cx'
import { DAYS_OPTIONS, type DashboardTheme, type DaysRange } from '@/services/adminDashboardTypes'
import { ADMIN_NAV_ITEMS } from '../adminContext'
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

  return (
    <div className={styles.shell}>
      {drawerOpen && (
        <button
          type="button"
          className={styles.drawerBackdrop}
          aria-label="Tutup menu"
          onClick={() => setDrawerOpen(false)}
        />
      )}

      <aside className={cx(styles.sidebar, drawerOpen && styles.sidebarOpen)} aria-label="Menu">
        <div>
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
                <Icon name={item.icon} size={20} />
                <span>{item.label}</span>
              </NavLink>
            ))}
          </nav>
        </div>

        <div className={styles.sideFoot}>
          <span className={styles.account} title={maskedEmail}>
            {maskedEmail}
          </span>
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
          <Logo size="sm" />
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

        <header className={styles.header}>
          <h1 className={styles.pageTitle}>{activeItem.label}</h1>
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
