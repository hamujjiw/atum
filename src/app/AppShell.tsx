import { Outlet } from 'react-router'
import styles from './AppShell.module.css'

/** Kolom tengah maksimal 480 px di layar lebar (PRD Bagian 6). */
export function AppShell() {
  return (
    <div className={styles.shell}>
      <Outlet />
    </div>
  )
}
