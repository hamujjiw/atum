import { cx } from '@/lib/cx'
import styles from './ProgressBar.module.css'

interface ProgressBarProps {
  value: number
  label: string
  valueText?: string
  tone?: 'success' | 'primary' | 'gold'
  /** Naikkan angkanya untuk menyapukan kilau di isian, misalnya setiap jawaban benar. */
  flash?: number
  /** Bagian pelajaran yang terpisah; tanpa ini tetap satu bilah. */
  segments?: number
  className?: string
}

export function ProgressBar({
  value,
  label,
  valueText,
  tone = 'success',
  flash = 0,
  segments = 1,
  className,
}: ProgressBarProps) {
  const percent = Math.round(Math.min(1, Math.max(0, value)) * 100)
  const parts = Math.max(1, Math.round(segments))
  const fill = (fraction: number) => (
    <div
      className={cx(styles.fill, styles[tone], fraction <= 0 && styles.empty)}
      style={{ width: `${Math.min(1, Math.max(0, fraction)) * 100}%` }}
    >
      {flash > 0 && <span key={flash} className={styles.flash} aria-hidden="true" />}
    </div>
  )
  return (
    <div
      className={cx(styles.track, parts > 1 && styles.segmented, className)}
      role="progressbar"
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={percent}
      aria-valuetext={valueText}
    >
      {parts === 1
        ? fill(percent / 100)
        : Array.from({ length: parts }, (_, index) => (
            <div className={styles.segment} key={index}>
              {fill(value * parts - index)}
            </div>
          ))}
    </div>
  )
}
