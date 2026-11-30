import { Card, ProgressBar } from '@/components/ui'
import styles from './CollectionProgress.module.css'

export function CollectionProgress({
  city,
  label,
  level,
  count,
  total,
}: {
  city: string
  label: string
  level?: string
  count: number
  total: number
}) {
  return (
    <Card className={styles.progress}>
      <div className={styles.caption}>
        <span>{city}</span>
        {level && <span className={styles.badge}>{level}</span>}
      </div>
      <ProgressBar
        className={styles.bar}
        value={count / Math.max(1, total)}
        tone="primary"
        label={`${city}: ${label}`}
      />
      <span className={styles.count} aria-hidden="true">
        {count} / {total}
      </span>
    </Card>
  )
}
