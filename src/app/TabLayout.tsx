import { useState } from 'react'
import { Outlet, useLocation } from 'react-router'
import { DesktopNav, DesktopRail } from '@/components/app/DesktopNav'
import { EventSheetProvider } from '@/components/app/EventSheetProvider'
import { StatsBar } from '@/components/app/StatsBar'
import { TabTour } from '@/components/app/TabTour'
import { TabBar } from '@/components/app/TabBar'
import { KanaLockProvider } from '@/components/app/KanaLock'
import { StreakSheet } from '@/screens/home/StreakSheet'
import styles from './AppShell.module.css'

export function TabLayout() {
  const { pathname: rawPathname } = useLocation()
  const pathname = rawPathname.replace(/\/+$/, '').toLowerCase()
  const [streakOpen, setStreakOpen] = useState(false)
  const fullContent = pathname.startsWith('/lemari')
  const tabStats = ['/ulangan', '/kana', '/kata', '/peringkat'].includes(pathname)
  const railStats = !tabStats && pathname !== '/belajar' && pathname !== '/profil'
  return (
    <KanaLockProvider>
      <EventSheetProvider>
        <div className={styles.desk}>
          <DesktopNav />
          <div className={styles.main}>
            <div className={styles.content} data-full-content={fullContent || undefined}>
              {tabStats && <StatsBar onStreak={() => setStreakOpen(true)} />}
              <Outlet />
            </div>
            {!fullContent && <DesktopRail showStats={railStats} />}
          </div>
          <TabBar />
        </div>
        <TabTour pathname={pathname} />
        {tabStats && <StreakSheet open={streakOpen} onClose={() => setStreakOpen(false)} />}
      </EventSheetProvider>
    </KanaLockProvider>
  )
}
