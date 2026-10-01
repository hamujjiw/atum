import type { CSSProperties } from 'react'
import { Cat } from '@/components/ui'
import type { MascotId } from '@/domain/mascot'
import styles from './CatNap.module.css'

/** Empat kucing tertidur berdempetan, saling bersandar. Kotak 188 x 112. */
const ROW: { mascot: MascotId; x: number; tilt: number; z: number }[] = [
  { mascot: 'miko', x: -22, tilt: 9, z: 1 },
  { mascot: 'ace', x: 88, tilt: -9, z: 1 },
  { mascot: 'mochi', x: 46, tilt: -4, z: 2 },
  { mascot: 'atum', x: 12, tilt: 3, z: 3 },
]

export function CatNap({ label }: { label: string }) {
  return (
    <div className={styles.nap} role="img" aria-label={label}>
      {ROW.map((cat, order) => (
        <span
          key={cat.mascot}
          className={styles.cat}
          style={
            {
              left: cat.x,
              zIndex: cat.z,
              '--tilt': `${cat.tilt}deg`,
              '--phase': `${order * -1.2}s`,
            } as CSSProperties
          }
        >
          <Cat mascot={cat.mascot} stage="remaja" mood="sleep" size={120} label="" />
        </span>
      ))}
    </div>
  )
}
