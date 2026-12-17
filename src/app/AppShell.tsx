import { useLayoutEffect } from 'react'
import { Outlet, useLocation } from 'react-router'
import { Splash } from '@/components/app/Splash'
import { FeedbackAsk } from '@/components/app/FeedbackAsk'
import { FeedPrompt } from '@/components/app/FeedPrompt'
import { useTheme } from '@/hooks/useTheme'
import { flushStaleVoiceReload } from '@/lib/staleVoiceReload'
import { isWideRoute } from './desktopLayout'
import styles from './AppShell.module.css'

export function AppShell() {
  const { pathname } = useLocation()
  useTheme()
  useLayoutEffect(() => {
    flushStaleVoiceReload(pathname)
    window.scrollTo(0, 0)
  }, [pathname])

  return (
    <div className={styles.shell} data-wide={isWideRoute(pathname) || undefined}>
      <Splash />
      <Outlet />
      <FeedPrompt />
      <FeedbackAsk />
    </div>
  )
}
