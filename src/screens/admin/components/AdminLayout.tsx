import { useState, type ReactNode } from 'react'
import { NavLink, useLocation } from 'react-router'
import { Icon } from '@/components/ui/Icon'
import { Paw } from '@/components/ui/Paw'
import { cx } from '@/lib/cx'
import type { DaysRange } from '@/services/adminDashboardTypes'
import { ADMIN_NAV_ITEMS, type AdminTone } from '../adminContext'
import { AdminLogo } from './AdminLogo'
import { AdminSegmented } from './AdminSegmented'
import styles from './AdminLayout.module.css'

const DAYS_OPTIONS: readonly DaysRange[] = [7, 30, 90]

const TONE_CLASS: Record<AdminTone, string> = {
  primary: styles.tonePrimary!,
  info: styles.toneInfo!,
  success: styles.toneSuccess!,
  warn: styles.toneWarn!,
  streak: styles.toneStreak!,
  accent: styles.toneAccent!,
  danger: styles.toneDanger!,
}

interface AdminLayoutProps {
  days: DaysRange
  onDaysChange: (days: DaysRange) => void
  maskedEmail: string
  theme: 'light' | 'dark'
  onThemeChange: (theme: 'light' | 'dark') => void
  onSignOut: () => void
  children: ReactNode
}

export function AdminLayout({
  days,
  onDaysChange,
  maskedEmail,
  theme,
  onThemeChange,
  onSignOut,
  children,
}: AdminLayoutProps) {
  const [menuOpen, setMenuOpen] = useState(false)
  const location = useLocation()
  const activeItem =
    ADMIN_NAV_ITEMS.find((item) =>
      item.to === '/' ? location.pathname === '/' : location.pathname.startsWith(item.to),
    ) ?? ADMIN_NAV_ITEMS[0]!

  const searchSuffix = `?hari=${days}`

  return (
    <div className={cx('mizutama', styles.shell)}>
      <header className={styles.topBar}>
        <div className={styles.topInner}>
          <div className={styles.brandRow}>
            <AdminLogo size="sm" />
            <span className={styles.badge}>Admin</span>
          </div>

          <div className={styles.desktopUtils}>
            <AdminSegmented<'light' | 'dark'>
              label="Tema tampilan"
              value={theme}
              options={[
                { value: 'light', label: 'Terang' },
                { value: 'dark', label: 'Gelap' },
              ]}
              onChange={onThemeChange}
              className={styles.themeSeg}
            />
            <div className={styles.accountChip} title={maskedEmail}>
              <Paw size={18} />
              <span className={styles.accountText}>{maskedEmail}</span>
            </div>
            <button
              type="button"
              className={styles.signOutBtn}
              onClick={onSignOut}
              aria-label="Keluar"
            >
              <Icon name="logOut" size={16} />
              <span>Keluar</span>
            </button>
          </div>

          <button
            type="button"
            className={styles.mobileMenuBtn}
            aria-label="Buka menu navigasi"
            aria-expanded={menuOpen}
            onClick={() => setMenuOpen((open) => !open)}
          >
            <span className={cx(styles.tabIcon, TONE_CLASS[activeItem.tone])} aria-hidden="true">
              <Icon name={activeItem.icon} size={15} />
            </span>
            <span>{activeItem.label}</span>
            <Icon
              name={menuOpen ? 'close' : 'chevronRight'}
              size={15}
              className={menuOpen ? undefined : styles.chevronDown}
            />
          </button>
        </div>

        <div className={styles.navBar}>
          <nav className={styles.desktopNav} aria-label="Navigasi Dashboard">
            {ADMIN_NAV_ITEMS.map((item) => (
              <NavLink
                key={item.to}
                to={`${item.to}${searchSuffix}`}
                end={item.to === '/'}
                className={({ isActive }) => cx(styles.navTab, isActive && styles.navTabActive)}
              >
                <span className={cx(styles.tabIcon, TONE_CLASS[item.tone])} aria-hidden="true">
                  <Icon name={item.icon} size={15} />
                </span>
                <span>{item.label}</span>
              </NavLink>
            ))}
          </nav>
        </div>
      </header>

      {menuOpen && (
        <div className={styles.sheetOverlay}>
          <button
            type="button"
            className={styles.sheetBackdrop}
            aria-label="Tutup menu"
            onClick={() => setMenuOpen(false)}
          />
          <div className={styles.sheetPanel} role="dialog" aria-label="Menu navigasi">
            <nav className={styles.sheetNav} aria-label="Pindah halaman">
              {ADMIN_NAV_ITEMS.map((item) => (
                <NavLink
                  key={item.to}
                  to={`${item.to}${searchSuffix}`}
                  end={item.to === '/'}
                  className={({ isActive }) => cx(styles.sheetLink, isActive && styles.sheetLinkOn)}
                  onClick={() => setMenuOpen(false)}
                >
                  <span className={cx(styles.sheetIcon, TONE_CLASS[item.tone])} aria-hidden="true">
                    <Icon name={item.icon} size={17} />
                  </span>
                  <span>{item.label}</span>
                </NavLink>
              ))}
            </nav>

            <div className={styles.sheetFoot}>
              <div className={styles.accountChip} title={maskedEmail}>
                <Paw size={20} />
                <span className={styles.accountText}>{maskedEmail}</span>
              </div>
              <div className={styles.sheetFootRow}>
                <AdminSegmented<'light' | 'dark'>
                  label="Tema tampilan"
                  value={theme}
                  options={[
                    { value: 'light', label: 'Terang' },
                    { value: 'dark', label: 'Gelap' },
                  ]}
                  onChange={onThemeChange}
                  className={styles.sheetThemeSeg}
                />
                <button type="button" className={styles.signOutBtn} onClick={onSignOut}>
                  <Icon name="logOut" size={16} />
                  <span>Keluar</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      <div className={styles.pageWrap}>
        <div className={styles.pageHeader}>
          <div className={styles.titleRow}>
            <span className={cx(styles.headerIcon, TONE_CLASS[activeItem.tone])} aria-hidden="true">
              <Icon name={activeItem.icon} size={20} />
            </span>
            <h1 className={styles.pageTitle}>{activeItem.label}</h1>
          </div>
          {!activeItem.noRange && (
            <AdminSegmented<DaysRange>
              label="Rentang waktu"
              value={days}
              options={DAYS_OPTIONS.map((value) => ({ value, label: `${value} hari` }))}
              onChange={onDaysChange}
              className={styles.rangeSeg}
            />
          )}
        </div>

        <main className={styles.main}>{children}</main>
      </div>
    </div>
  )
}
