import type { CSSProperties } from 'react'
import { cx } from '@/lib/cx'
import styles from './KpiCard.module.css'

export interface KpiItem {
  label: string
  value: string
  sub?: string
  tone?: 'default' | 'primary' | 'success' | 'warn' | 'danger'
  compact?: boolean
}

export function KpiGrid({ items }: { items: KpiItem[] }) {
  return (
    <section
      className={styles.grid}
      style={{ '--kpi-cols': items.length } as CSSProperties}
      aria-label="Ringkasan angka"
    >
      {items.map((item) => (
        <article key={item.label} className={styles.card}>
          <span className={styles.label}>{item.label}</span>
          <strong
            className={cx(
              styles.value,
              item.compact && styles.valueCompact,
              item.tone === 'primary' && styles.tonePrimary,
              item.tone === 'success' && styles.toneSuccess,
              item.tone === 'warn' && styles.toneWarn,
              item.tone === 'danger' && styles.toneDanger,
            )}
          >
            {item.value}
          </strong>
          {item.sub && <span className={styles.sub}>{item.sub}</span>}
        </article>
      ))}
    </section>
  )
}
