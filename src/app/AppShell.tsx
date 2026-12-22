import { lazy, Suspense, useLayoutEffect, useState, useSyncExternalStore } from 'react'
import { Outlet, useLocation } from 'react-router'
import { Splash } from '@/components/app/Splash'
import { FeedbackAsk } from '@/components/app/FeedbackAsk'
import { FeedPrompt } from '@/components/app/FeedPrompt'
import { InstallIntroPrompt } from '@/components/app/InstallIntroPrompt'
import { ShareIntroPrompt } from '@/components/app/ShareIntroPrompt'
import { useAppState } from '@/hooks/useAppState'
import { useTheme } from '@/hooks/useTheme'
import { flushStaleVoiceReload } from '@/lib/staleVoiceReload'
import { announcementInbox } from '@/services/announcementInbox'
import { isWideRoute } from './desktopLayout'
import styles from './AppShell.module.css'

const PollGate = lazy(() => import('@/components/app/PollGate'))
const AnnouncementPrompt = lazy(() => import('@/components/app/AnnouncementPrompt'))

/** Pengumuman admin untuk akun ini; popupnya baru dimuat kalau memang ada. */
function AnnouncementSlot() {
  const { auth } = useAppState()
  const inbox = useSyncExternalStore(announcementInbox.subscribe, announcementInbox.get)
  if (!inbox || auth.status !== 'linked' || auth.uid !== inbox.uid) return null
  return (
    <Suspense fallback={null}>
      <AnnouncementPrompt
        key={inbox.announcement.id}
        uid={inbox.uid}
        announcement={inbox.announcement}
      />
    </Suspense>
  )
}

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
          <AnnouncementSlot />
          <FeedPrompt />
          <FeedbackAsk />
          <InstallIntroPrompt />
          <ShareIntroPrompt />
        </>
      )}
    </div>
  )
}
