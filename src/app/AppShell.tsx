import { lazy, Suspense, useEffect, useLayoutEffect, useState, useSyncExternalStore } from 'react'
import { Outlet, useLocation } from 'react-router'
import { Splash } from '@/components/app/Splash'
import { FeedbackAsk } from '@/components/app/FeedbackAsk'
import { InstallIntroPrompt } from '@/components/app/InstallIntroPrompt'
import { ShareIntroPrompt } from '@/components/app/ShareIntroPrompt'
import { loadCostume25D } from '@/components/ui/costumes25d/registry'
import { useAppState } from '@/hooks/useAppState'
import { useWear } from '@/hooks/useMascot'
import { useTheme } from '@/hooks/useTheme'
import { flushStaleVoiceReload } from '@/lib/staleVoiceReload'
import { announcementInbox } from '@/services/announcementInbox'
import { isWideRoute } from './desktopLayout'
import { localeService } from '@/services'
import { homeTitle, pageTitles } from '@/strings/pageMeta'
import styles from './AppShell.module.css'

const ReminderPrompt =
  import.meta.env.MODE === 'mobile' ? lazy(() => import('@/components/app/ReminderPrompt')) : null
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

/** Pengunjung yang belum memilih bahasa (termasuk mesin pencari) tetap melihat judul beranda berbahasa Indonesia. */
function tabTitle(pathname: string): string {
  const { locale, explicitLocale } = localeService
  if (pathname === '/' || pathname === '/mulai') {
    return homeTitle[explicitLocale === null ? 'id' : locale]
  }
  return pageTitles[pathname]?.[locale] ?? 'atum'
}

export function AppShell() {
  const { pathname } = useLocation()
  useTheme()
  // Kostum yang dipakai dimuat selama layar logo, jadi kucingnya langsung berkostum di layar mana pun.
  const wear = useWear()
  useEffect(() => {
    if (wear) loadCostume25D(wear).catch(() => {})
  }, [wear])
  // Polling dipasang gerbang malas; beranda (atau tab Kana, tempat sesi kana kembali) ditahan sampai polling diisi.
  const [pollArmed, setPollArmed] = useState(false)
  const pollHeld = pollArmed && (pathname === '/belajar' || pathname === '/kana')
  useLayoutEffect(() => {
    flushStaleVoiceReload(pathname)
    window.scrollTo(0, 0)
    document.title = tabTitle(pathname)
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
          <FeedbackAsk />
          <InstallIntroPrompt />
          {ReminderPrompt && (
            <Suspense fallback={null}>
              <ReminderPrompt />
            </Suspense>
          )}
          <ShareIntroPrompt />
        </>
      )}
    </div>
  )
}
