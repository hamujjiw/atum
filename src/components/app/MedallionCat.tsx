import { Cat } from '@/components/ui'
import type { ComponentProps } from 'react'
import styles from './MedallionCat.module.css'

/** Kucing di medalion matte berbayangan lantai, gaya yang sama dengan polling dan Feed Atum. */
export function MedallionCat({
  size,
  mascot,
}: {
  size: 'large' | 'medium' | 'small'
  /** Kosong berarti kucing pengguna dengan kostum yang sedang dipakai. */
  mascot?: ComponentProps<typeof Cat>['mascot']
}) {
  return (
    <div className={styles.medallion} data-size={size} aria-hidden="true">
      <Cat
        mood="idle"
        expression="happy"
        mascot={mascot}
        size="102%"
        label=""
        className={styles.cat}
      />
    </div>
  )
}
