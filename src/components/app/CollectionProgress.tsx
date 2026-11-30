import { Card, ProgressBar } from '@/components/ui'
import styles from './CollectionProgress.module.css'

export function CollectionProgress({
  label,
  level,
  count,
  total,
}: {
  label: string
  level?: string
  count: number
  total: number
}) {
  return (
    <Card className={styles.progress}>
      {level && <span className={styles.badge}>{level}</span>}
      <ProgressBar
        className={styles.bar}
        value={count / Math.max(1, total)}
        tone="primary"
        label={label}
      />
      <span className={styles.count} aria-hidden="true">
        {count} / {total}
      </span>
    </Card>
  )
}
