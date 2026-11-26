import { Outlet, useLocation } from 'react-router'
import { DesktopNav, DesktopRail } from '@/components/app/DesktopNav'
import { TabBar } from '@/components/app/TabBar'
import { KanaLockProvider } from '@/components/app/KanaLock'
import styles from './AppShell.module.css'

export function TabLayout() {
  const { pathname } = useLocation()
  const fullContent = pathname.startsWith('/lemari')
  return (
    <KanaLockProvider>
      <div className={styles.desk}>
        <DesktopNav />
        <div className={styles.main}>
          <div className={styles.content} data-full-content={fullContent || undefined}>
            <Outlet />
          </div>
          {!fullContent && <DesktopRail />}
        </div>
        <TabBar />
      </div>
    </KanaLockProvider>
  )
}
