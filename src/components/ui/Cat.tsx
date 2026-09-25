import type { CatMood, CatStage } from '@/domain/catGrowth'
import type { MascotId } from '@/domain/mascot'
import { useMascot } from '@/hooks/useMascot'
import { cx } from '@/lib/cx'
import { t } from '@/strings/id'
import { CatRig } from './CatRig'
import styles from './Cat.module.css'

interface CatProps {
  stage: CatStage
  mood?: CatMood
  /** Kucing tertentu. Tanpa ini, dipakai kucing yang diadopsi pengguna. */
  mascot?: MascotId
  face?: boolean
  size?: number | string
  animated?: boolean
  label?: string
  className?: string
}

export function Cat({
  stage,
  mood = 'idle',
  mascot,
  face = false,
  size = 120,
  animated = true,
  label,
  className,
}: CatProps) {
  const adopted = useMascot()
  return (
    <span className={cx(styles.cat, className)} style={{ width: size }}>
      <CatRig
        mascot={mascot ?? adopted}
        stage={stage}
        mood={face ? 'idle' : mood}
        alt={label ?? t.cat.mood[mood]}
        face={face}
        still={!animated || face}
      />
    </span>
  )
}
