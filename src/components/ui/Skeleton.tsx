import type { CSSProperties } from 'react'
import { cx } from '@/lib/cx'
import styles from './Skeleton.module.css'

interface SkeletonProps {
  width?: CSSProperties['width']
  height?: CSSProperties['height']
  /** Bentuk lingkaran, misalnya untuk node peta. */
  circle?: boolean
  className?: string
}

/**
 * Kerangka abu-abu untuk status memuat (PRD Bagian 8, Status umum).
 * Wadah yang sedang memuat sebaiknya diberi `aria-busy`.
 */
export function Skeleton({
  width = '100%',
  height = 16,
  circle = false,
  className,
}: SkeletonProps) {
  return (
    <span
      className={cx(styles.skeleton, circle && styles.circle, className)}
      style={{ width, height: circle ? width : height }}
      aria-hidden="true"
    />
  )
}
