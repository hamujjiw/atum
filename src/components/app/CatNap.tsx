import type { CSSProperties } from 'react'
import { Cat } from '@/components/ui'
import type { MascotId } from '@/domain/mascot'
import styles from './CatNap.module.css'

/** Tiga kucing tertidur berdempetan, saling bersandar. Kotak 172 x 112. */
const ROW: { mascot: MascotId; x: number; tilt: number; z: number }[] = [
  { mascot: 'miko', x: -24, tilt: 9, z: 1 },
  { mascot: 'ace', x: 66, tilt: -9, z: 1 },
  { mascot: 'atum', x: 21, tilt: 0, z: 2 },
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
          <Cat mascot={cat.mascot} stage="remaja" mood="sleep" size={130} label="" />
        </span>
      ))}
    </div>
  )
}
