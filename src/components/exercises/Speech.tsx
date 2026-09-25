import type { ReactNode } from 'react'
import { Cat } from '@/components/ui'
import type { CatStage } from '@/domain/catGrowth'
import styles from './Exercises.module.css'

export function Speech({ stage, children }: { stage: CatStage; children: ReactNode }) {
  return (
    <div className={styles.speech}>
      <Cat stage={stage} size={84} label="" />
      <div className={styles.bubble}>{children}</div>
    </div>
  )
}
