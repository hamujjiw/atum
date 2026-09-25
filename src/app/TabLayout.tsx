import { Outlet } from 'react-router'
import { DesktopNav, DesktopRail } from '@/components/app/DesktopNav'
import { TabBar } from '@/components/app/TabBar'
import styles from './AppShell.module.css'

export function TabLayout() {
  return (
    <div className={styles.desk}>
      <DesktopNav />
      <div className={styles.main}>
        <div className={styles.content}>
          <Outlet />
        </div>
        <DesktopRail />
      </div>
      <TabBar />
    </div>
  )
}
