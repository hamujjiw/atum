import type { ReactNode } from 'react'
import { cx } from '@/lib/cx'
import styles from './ProgressRing.module.css'

interface ProgressRingProps {
  /** Nilai 0 sampai 1. */
  value: number
  size?: number
  strokeWidth?: number
  tone?: 'primary' | 'success' | 'warning'
  /** Isi jika cincin tidak didampingi teks yang menjelaskan progresnya. */
  label?: string
  children?: ReactNode
  className?: string
}

export function ProgressRing({
  value,
  size = 64,
  strokeWidth = 6,
  tone = 'primary',
  label,
  children,
  className,
}: ProgressRingProps) {
  const clamped = Math.min(1, Math.max(0, value))
  const radius = (size - strokeWidth) / 2
  const circumference = 2 * Math.PI * radius
  const center = size / 2

  return (
    <div
      className={cx(styles.ring, className)}
      style={{ width: size, height: size }}
      role={label ? 'progressbar' : undefined}
      aria-label={label}
      aria-valuemin={label ? 0 : undefined}
      aria-valuemax={label ? 100 : undefined}
      aria-valuenow={label ? Math.round(clamped * 100) : undefined}
    >
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} aria-hidden="true">
        <circle
          className={styles.track}
          cx={center}
          cy={center}
          r={radius}
          strokeWidth={strokeWidth}
          fill="none"
        />
        {clamped > 0 && (
          <circle
            className={cx(styles.arc, styles[tone])}
            cx={center}
            cy={center}
            r={radius}
            strokeWidth={strokeWidth}
            fill="none"
            strokeLinecap="round"
            strokeDasharray={circumference}
            strokeDashoffset={circumference * (1 - clamped)}
            transform={`rotate(-90 ${center} ${center})`}
          />
        )}
      </svg>
      {children && <div className={styles.center}>{children}</div>}
    </div>
  )
}
