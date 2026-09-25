import { cx } from '@/lib/cx'
import { t } from '@/strings/id'
import { Paw } from './Paw'
import styles from './Logo.module.css'

interface LogoProps {
  size?: 'sm' | 'md' | 'lg'
  tone?: 'brand' | 'white'
  variant?: 'wordmark' | 'stacked' | 'icon'
  className?: string
}

export function Logo({ size = 'md', tone = 'brand', variant = 'wordmark', className }: LogoProps) {
  if (variant === 'icon') {
    return (
      <span className={cx(styles.icon, styles[size], className)} role="img" aria-label={t.app.name}>
        <Paw className={styles.iconPaw} />
      </span>
    )
  }

  return (
    <span className={cx(styles.logo, styles[size], styles[tone], styles[variant], className)}>
      <Paw className={styles.mark} />
      <span className={styles.word}>{t.app.name}</span>
    </span>
  )
}
