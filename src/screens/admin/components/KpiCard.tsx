import { Cat, Icon, type IconName } from '@/components/ui'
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
  wide?: boolean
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
  return (
    <section className={styles.grid} aria-label="Ringkasan angka">
      {items.map((item) => {
        const isFeatured = Boolean(item.featured)
        const isWide = isFeatured || Boolean(item.wide)
        const iconTone = item.tone && item.tone !== 'default' ? ICON_TONE[item.tone] : undefined

        return (
          <article
            key={item.label}
            className={cx(styles.card, isFeatured && styles.featured, isWide && styles.wide)}
          >
            {isFeatured ? (
              <div className={styles.heroInner}>
                <div className={styles.heroLeft}>
                  <span className={styles.label}>{item.label}</span>
                  <strong className={cx(styles.value, item.compact && styles.valueCompact)}>
                    {item.value}
                  </strong>
                  {item.sub && <span className={styles.sub}>{item.sub}</span>}
                </div>
                <div className={styles.heroMascot} aria-hidden="true">
                  <Cat mascot="atum" mood="happy" face size={46} animated={false} />
                </div>
              </div>
            ) : (
              <>
                <div className={styles.top}>
                  <span className={styles.label}>{item.label}</span>
                  {item.icon && (
                    <span className={cx(styles.iconChip, iconTone)} aria-hidden="true">
                      <Icon name={item.icon} size={15} />
                    </span>
                  )}
                </div>
                <div className={styles.body}>
                  <strong
                    className={cx(
                      styles.value,
                      item.compact && styles.valueCompact,
                      item.tone === 'primary' && styles.tonePrimary,
                      item.tone === 'info' && styles.toneInfo,
                      item.tone === 'success' && styles.toneSuccess,
                      item.tone === 'warn' && styles.toneWarn,
                      item.tone === 'streak' && styles.toneStreak,
                      item.tone === 'accent' && styles.toneAccent,
                      item.tone === 'danger' && styles.toneDanger,
                    )}
                  >
                    {item.value}
                  </strong>
                  {item.sub && <span className={styles.sub}>{item.sub}</span>}
                </div>
              </>
            )}
          </article>
        )
      })}
    </section>
  )
}
