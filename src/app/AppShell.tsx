import { useLayoutEffect } from 'react'
import { Outlet, useLocation } from 'react-router'
import { useTheme } from '@/hooks/useTheme'
import { isWideRoute } from './desktopLayout'
import styles from './AppShell.module.css'

export function AppShell() {
  const { pathname } = useLocation()
  useTheme()
  useLayoutEffect(() => {
    window.scrollTo(0, 0)
  }, [pathname])

  return (
    <div className={styles.shell} data-wide={isWideRoute(pathname) || undefined}>
      <Outlet />
    </div>
  )
}
