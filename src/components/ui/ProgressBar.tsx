import { cx } from '@/lib/cx'
import styles from './ProgressBar.module.css'

interface ProgressBarProps {
  value: number
  label: string
  tone?: 'success' | 'primary' | 'gold'
  /** Naikkan angkanya untuk menyapukan kilau di isian, misalnya setiap jawaban benar. */
  flash?: number
  className?: string
}

export function ProgressBar({
  value,
  label,
  tone = 'success',
  flash = 0,
  className,
}: ProgressBarProps) {
  const percent = Math.round(Math.min(1, Math.max(0, value)) * 100)
  return (
    <div
      className={cx(styles.track, className)}
      role="progressbar"
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={percent}
    >
      <div
        className={cx(styles.fill, styles[tone], percent === 0 && styles.empty)}
        style={{ width: `${percent}%` }}
      >
        {flash > 0 && <span key={flash} className={styles.flash} aria-hidden="true" />}
      </div>
    </div>
  )
}
