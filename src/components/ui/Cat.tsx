import type { CatMood, CatStage } from '@/domain/catGrowth'
import type { CostumeId } from '@/domain/costume'
import type { MascotId } from '@/domain/mascot'
import type { WearableOutfit } from '@/domain/outfit'
import { useCostume, useMascot } from '@/hooks/useMascot'
import { cx } from '@/lib/cx'
import { t } from '@/strings'
import { CatRig } from './CatRig'
import styles from './Cat.module.css'

interface CatProps {
  stage: CatStage
  mood?: CatMood
  /** Kucing tertentu. Tanpa ini, dipakai kucing yang diadopsi pengguna beserta kostumnya. */
  mascot?: MascotId
  /** Kostum tertentu, atau null tanpa kostum. Tanpa ini, kucing pengguna memakai kostum pilihannya. */
  costume?: CostumeId | null
  /** Pakaian obrolan sesuai tempat dan peran; menggantikan kostum selama dipakai. */
  outfit?: WearableOutfit
  face?: boolean
  size?: number | string
  animated?: boolean
  /** Mulut bergerak seperti berbicara, misalnya selama suara diputar. */
  talking?: boolean
  /** Ikat kepala, dipakai halaman kombo saat kucing tanpa kostum. */
  headband?: boolean
  label?: string
  className?: string
}

export function Cat({
  stage,
  mood = 'idle',
  mascot,
  costume,
  outfit,
  face = false,
  size = 120,
  animated = true,
  talking = false,
  headband = false,
  label,
  className,
}: CatProps) {
  const adopted = useMascot()
  const worn = useCostume()
  return (
    <span className={cx(styles.cat, className)} style={{ width: size }}>
      <CatRig
        mascot={mascot ?? adopted}
        stage={stage}
        mood={mood}
        alt={label ?? t.cat.mood[mood]}
        face={face}
        still={!animated}
        talking={talking}
        headband={headband}
        costume={costume !== undefined ? costume : mascot ? null : worn}
        outfit={outfit}
      />
    </span>
  )
}
