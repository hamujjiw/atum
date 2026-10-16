import { use, type ReactNode } from 'react'
import { Cat } from '@/components/ui'
import type { CatStage } from '@/domain/catGrowth'
import { useSpeaking } from '@/hooks/useSpeaking'
import { SpeakerMood } from './speakerMood'
import styles from './Exercises.module.css'

/** Kucing pembicara: mulutnya bergerak selama suara diputar, lalu senang atau sedih setelah diperiksa. */
export function SpeakerCat({ stage }: { stage: CatStage }) {
  const mood = use(SpeakerMood)
  const speaking = useSpeaking()
  return (
    <Cat
      stage={stage}
      mood={mood}
      talking={speaking && mood === 'idle'}
      size="var(--speaker-cat)"
      label=""
    />
  )
}

export function Speech({ stage, children }: { stage: CatStage; children: ReactNode }) {
  return (
    <div className={styles.speech}>
      <SpeakerCat stage={stage} />
      <div className={styles.bubble}>{children}</div>
    </div>
  )
}
