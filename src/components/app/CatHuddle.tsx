import type { CSSProperties } from 'react'
import { Cat } from '@/components/ui'
import type { CatMood } from '@/domain/catGrowth'
import type { MascotId } from '@/domain/mascot'
import styles from './CatHuddle.module.css'

interface Pose {
  mascot: MascotId
  mood: CatMood
  size: number
  x: number
  y: number
  tilt: number
}

/**
 * Tiga kucing berkerumun membentuk segitiga: dua di belakang kiri dan kanan, Atum di depan tengah
 * menutupi badan keduanya. Posisi dalam piksel pada skala 1 (kotak 250 x 212).
 */
const POSES: Pose[] = [
  { mascot: 'miko', mood: 'idle', size: 150, x: -6, y: 0, tilt: 6 },
  { mascot: 'pungkuk', mood: 'idle', size: 150, x: 106, y: 4, tilt: -6 },
  { mascot: 'atum', mood: 'happy', size: 166, x: 42, y: 46, tilt: -2 },
]

export function CatHuddle({ label, scale = 1 }: { label: string; scale?: number }) {
  return (
    <div
      className={styles.huddle}
      role="img"
      aria-label={label}
      style={{ '--scale': scale } as CSSProperties}
    >
      {POSES.map((pose, order) => (
        <span
          key={pose.mascot}
          className={styles.cat}
          style={
            {
              left: pose.x * scale,
              top: pose.y * scale,
              '--tilt': `${pose.tilt}deg`,
              '--phase': `${order * -1.3}s`,
            } as CSSProperties
          }
        >
          <Cat
            mascot={pose.mascot}
            stage="remaja"
            mood={pose.mood}
            size={pose.size * scale}
            label=""
          />
        </span>
      ))}
    </div>
  )
}
