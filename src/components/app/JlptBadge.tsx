import { cityJlptLevel } from '@/domain/city'
import styles from './JlptBadge.module.css'

export function JlptBadge({ city }: { city: string }) {
  const level = cityJlptLevel(city)
  if (!level) return null
  return (
    <span className={styles.badge} role="img" aria-label={`JLPT ${level}`}>
      {level}
    </span>
  )
}
