import { Button } from '@/components/ui'
import { useAdminDemo } from '@/hooks/useAdmin'
import { useAppState } from '@/hooks/useAppState'
import { cx } from '@/lib/cx'
import { t } from '@/strings'
import styles from './Demo.module.css'

/**
 * Pengingat saat admin sedang memakai data demo. Memuat ulang halaman menyambungkan lagi akun dari server,
 * jadi progres akun kembali tanpa ikut tertimpa data demo.
 */
export function DemoReturn({ className }: { className?: string }) {
  const adminDemo = useAdminDemo()
  const { user } = useAppState()
  if (!adminDemo) return null
  return (
    <div className={cx(styles.return, className)} role="status">
      <span className={styles.returnText}>
        {t.settings.demoActive(user?.displayName ?? t.settings.demo)}
      </span>
      <Button variant="secondary" onClick={() => window.location.assign('/belajar')}>
        {t.settings.backToAccount}
      </Button>
    </div>
  )
}
