import type { CSSProperties } from 'react'
import { Cat } from '@/components/ui'
import type { CatMood } from '@/domain/catGrowth'
import type { MascotId } from '@/domain/mascot'
import styles from './CatPile.module.css'

interface Slot {
  mascot: MascotId
  mood: CatMood
  face: boolean
  size: number
  x: number
  y: number
  tilt: number
  /** Saat jatuh, dalam detik. */
  delay: number
  /** Saat tertimpa kucing di atasnya. */
  squish?: number
}

/**
 * Empat kucing berdempetan rapat, semuanya utuh: Miko dan Mochi berdiri di belakang dan kepalanya menyembul
 * di atas kepala Atum dan Ace. Mereka jatuh bergiliran lalu memantul. Posisi dalam piksel pada skala 1
 * (kotak 290 x 240).
 */
const SLOTS: Slot[] = [
  { mascot: 'miko', mood: 'idle', face: false, size: 190, x: 4, y: -36, tilt: -6, delay: 0.1 },
  { mascot: 'mochi', mood: 'idle', face: false, size: 190, x: 96, y: -36, tilt: 6, delay: 0.3 },
  { mascot: 'ace', mood: 'idle', face: false, size: 210, x: 96, y: 30, tilt: -5, delay: 0.5 },
  { mascot: 'atum', mood: 'happy', face: false, size: 210, x: -16, y: 30, tilt: 5, delay: 0.7 },
]

export function CatPile({ label, scale = 1 }: { label: string; scale?: number }) {
  return (
    <div
      className={styles.pile}
      role="img"
      aria-label={label}
      style={{ '--scale': scale } as CSSProperties}
    >
      {SLOTS.map((slot, order) => (
        <span
          key={slot.mascot}
          className={styles.slot}
          data-face={slot.face || undefined}
          style={
            {
              left: slot.x * scale,
              top: slot.y * scale,
              zIndex: order + 1,
              '--tilt': `${slot.tilt}deg`,
              '--delay': `${slot.delay}s`,
              '--squish': slot.squish === undefined ? undefined : `${slot.squish}s`,
            } as CSSProperties
          }
        >
          <span className={styles.drop}>
            <span className={styles.react} data-squish={slot.squish !== undefined || undefined}>
              <Cat
                mascot={slot.mascot}
                stage="remaja"
                mood={slot.mood}
                face={slot.face}
                size={slot.size * scale}
                label=""
              />
            </span>
          </span>
        </span>
      ))}
    </div>
  )
}
