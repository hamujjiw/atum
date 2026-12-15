import type { CSSProperties } from 'react'
import { Icon, type IconName } from '@/components/ui'
import { cx } from '@/lib/cx'
import type { AdminTone } from '../adminContext'
import styles from './KpiCard.module.css'

export interface KpiItem {
  label: string
  value: string
  sub?: string
  icon?: IconName
  tone?: 'default' | AdminTone
  featured?: boolean
  compact?: boolean
}

const ICON_TONE: Record<AdminTone, string> = {
  primary: styles.iconPrimary!,
  info: styles.iconInfo!,
  success: styles.iconSuccess!,
  warn: styles.iconWarn!,
  streak: styles.iconStreak!,
  accent: styles.iconAccent!,
  danger: styles.iconDanger!,
}

export function KpiGrid({ items }: { items: KpiItem[] }) {
  const hasLead = items.some((item) => item.featured) || items.length % 2 === 1

  return (
    <section
      className={cx(styles.grid, hasLead && styles.hasLead)}
      style={{ '--kpi-cols': items.length } as CSSProperties}
      data-count={items.length}
      aria-label="Ringkasan angka"
    >
      {items.map((item, idx) => {
        const isFeatured = Boolean(item.featured)
        const isLeadSpan = isFeatured || (idx === 0 && items.length % 2 === 1)
        const iconTone = item.tone && item.tone !== 'default' ? ICON_TONE[item.tone] : undefined

        return (
          <article
            key={item.label}
            className={cx(
              styles.card,
              isFeatured && styles.featured,
              isLeadSpan && styles.leadSpan,
            )}
          >
            <div className={styles.top}>
              <span className={styles.label}>{item.label}</span>
              {item.icon && (
                <span
                  className={cx(styles.iconChip, isFeatured ? styles.iconFeatured : iconTone)}
                  aria-hidden="true"
                >
                  <Icon name={item.icon} size={16} />
                </span>
              )}
            </div>
            <div className={styles.body}>
              <strong
                className={cx(
                  styles.value,
                  item.compact && styles.valueCompact,
                  !isFeatured && item.tone === 'primary' && styles.tonePrimary,
                  !isFeatured && item.tone === 'info' && styles.toneInfo,
                  !isFeatured && item.tone === 'success' && styles.toneSuccess,
                  !isFeatured && item.tone === 'warn' && styles.toneWarn,
                  !isFeatured && item.tone === 'streak' && styles.toneStreak,
                  !isFeatured && item.tone === 'accent' && styles.toneAccent,
                  !isFeatured && item.tone === 'danger' && styles.toneDanger,
                )}
              >
                {item.value}
              </strong>
              {item.sub && <span className={styles.sub}>{item.sub}</span>}
            </div>
          </article>
        )
      })}
    </section>
  )
}
