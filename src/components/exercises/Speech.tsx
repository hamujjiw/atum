import { use, type ReactNode } from 'react'
import { Cat } from '@/components/ui'
import { useSpeaking } from '@/hooks/useSpeaking'
import { SpeakerMood } from './speakerMood'
import styles from './Exercises.module.css'

/** Kucing pembicara: mulutnya bergerak selama suara diputar, lalu senang atau sedih setelah diperiksa. */
export function SpeakerCat() {
  const mood = use(SpeakerMood)
  const speaking = useSpeaking()
  return (
    <Cat
      mood={mood}
      reaction={mood === 'happy' ? 'correct' : mood === 'sad' ? 'wrong' : undefined}
      animated={mood === 'idle'}
      talking={speaking && mood === 'idle'}
      size="var(--speaker-cat)"
      label=""
    />
  )
}

export function Speech({ children }: { children: ReactNode }) {
  return (
    <div className={styles.speech}>
      <SpeakerCat />
      <div className={styles.bubble}>{children}</div>
    </div>
  )
}
