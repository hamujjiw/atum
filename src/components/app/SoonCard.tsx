import type { ReactNode } from 'react'
import { Cat, Icon } from '@/components/ui'
import { cx } from '@/lib/cx'
import styles from './SoonCard.module.css'

const MEDALLION_CLASS = {
  lg: styles.medallionLg,
  md: styles.medallionMd,
  sm: styles.medallionSm,
} as const

interface SoonCardProps {
  /** Judul status di bawah Atum tidur; dirender sebagai `<p>` (bukan `<h2>`) agar hierarki heading tetap rapi. */
  title: ReactNode
  band?: {
    label: string
    badge: string
  }
  size?: keyof typeof MEDALLION_CLASS
  /** Mode bersarang di dalam kartu lain: tanpa bayangan tepi bawah. */
  nested?: boolean
  as?: 'section' | 'div'
  'aria-label'?: string
}

/** Kartu stasiun matte dengan satu Atum tidur di medalion krem, untuk isi yang belum rilis. */
export function SoonCard({
  title,
  band,
  size = 'lg',
  nested = false,
  as: Tag = 'section',
  'aria-label': ariaLabel,
}: SoonCardProps) {
  return (
    <Tag className={cx(styles.card, nested && styles.nested)} aria-label={ariaLabel}>
      {band && (
        <div className={styles.band}>
          <span className={styles.route}>
            <span className={styles.routeDots} aria-hidden="true">
              <span className={cx(styles.routeDot, styles.routeDotMain)} />
              <span className={styles.routeDot} />
              <span className={styles.routeDot} />
            </span>
            <Icon name="lock" size={14} className={styles.routeLock} />
            <span>{band.label}</span>
          </span>
          <span className={styles.badge}>{band.badge}</span>
        </div>
      )}
      <div className={cx(styles.hero, nested && styles.heroCompact)}>
        <div className={cx(styles.medallion, MEDALLION_CLASS[size])} aria-hidden="true">
          <Cat
            mascot="atum"
            mood="sleep"
            wear={null}
            look={null}
            size="108%"
            label=""
            className={styles.mascot}
          />
        </div>
        <p className={cx(styles.title, nested && styles.titleCompact)}>{title}</p>
      </div>
    </Tag>
  )
}
