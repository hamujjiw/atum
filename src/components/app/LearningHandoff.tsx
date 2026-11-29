import type { ReactNode } from 'react'
import { Cat } from '@/components/ui'
import styles from './LearningHandoff.module.css'

export function LearningHandoff({
  title,
  detail,
  highlight,
  mood = 'cheer',
  children,
}: {
  title: string
  detail?: string
  highlight?: ReactNode
  mood?: 'cheer' | 'idle'
  children: ReactNode
}) {
  return (
    <main className={styles.screen}>
      <div className={styles.body}>
        <Cat mood={mood} size={170} label="" />
        <h1 className={styles.title}>{title}</h1>
        {highlight}
        {detail && <p className={styles.detail}>{detail}</p>}
      </div>
      <div className={styles.foot}>{children}</div>
    </main>
  )
}
