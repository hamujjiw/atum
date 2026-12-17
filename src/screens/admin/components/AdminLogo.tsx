import { cx } from '@/lib/cx'
import { Paw } from '@/components/ui/Paw'
import styles from '@/components/ui/Logo.module.css'

/**
 * Logo ringan khusus Dashboard Admin agar tidak menarik `@/strings` (kamus lengkap aplikasi belajar)
 * ke dalam bundel `AdminDashboardApp`.
 */
export function AdminLogo({
  size = 'md',
  variant = 'wordmark',
}: {
  size?: 'sm' | 'md' | 'lg'
  variant?: 'wordmark' | 'icon'
}) {
  if (variant === 'icon') {
    return (
      <span className={cx(styles.icon, styles[size])} role="img" aria-label="atum">
        <Paw className={styles.iconPaw} />
      </span>
    )
  }
  return (
    <span className={cx(styles.logo, styles[size], styles.brand, styles.wordmark)}>
      <Paw className={styles.mark} />
      <span className={styles.word}>atum</span>
    </span>
  )
}
