import { lazy, Suspense, useLayoutEffect, useState } from 'react'
import { Outlet, useLocation } from 'react-router'
import { Splash } from '@/components/app/Splash'
import { FeedbackAsk } from '@/components/app/FeedbackAsk'
import { FeedPrompt } from '@/components/app/FeedPrompt'
import { ShareIntroPrompt } from '@/components/app/ShareIntroPrompt'
import { useTheme } from '@/hooks/useTheme'
import { flushStaleVoiceReload } from '@/lib/staleVoiceReload'
import { isWideRoute } from './desktopLayout'
import styles from './AppShell.module.css'

const PollGate = lazy(() => import('@/components/app/PollGate'))

export function AppShell() {
  const { pathname } = useLocation()
  useTheme()
  // Polling dipasang gerbang malas; beranda (atau tab Kana, tempat sesi kana kembali) ditahan sampai polling diisi.
  const [pollArmed, setPollArmed] = useState(false)
  const pollHeld = pollArmed && (pathname === '/belajar' || pathname === '/kana')
  useLayoutEffect(() => {
    flushStaleVoiceReload(pathname)
    window.scrollTo(0, 0)
  }, [pathname])

  return (
    <div className={styles.shell} data-wide={isWideRoute(pathname) || undefined}>
      <Splash />
      <Suspense fallback={null}>
        <PollGate held={pollHeld} onArmed={setPollArmed} />
      </Suspense>
      {!pollHeld && (
        <>
          <Outlet />
          <FeedPrompt />
          <FeedbackAsk />
          <ShareIntroPrompt />
        </>
      )}
    </div>
  )
}
