import type { ReactNode } from 'react'
import { Cat } from '@/components/ui'
import styles from './LearningHandoff.module.css'

export function LearningHandoff({
  title,
  detail,
  children,
}: {
  title: string
  detail?: string
  children: ReactNode
}) {
  return (
    <main className={styles.screen}>
      <div className={styles.body}>
        <Cat mood="cheer" size={170} label="" />
        <h1 className={styles.title}>{title}</h1>
        {detail && <p className={styles.detail}>{detail}</p>}
      </div>
      <div className={styles.foot}>{children}</div>
    </main>
  )
}
