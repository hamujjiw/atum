import type { CatMood } from '@/domain/mascot'
import type { Wear } from '@/domain/costume'
import type { MascotId } from '@/domain/mascot'
import type { WearableOutfit } from '@/domain/outfit'
import type { CatLook } from '@/domain/catLook'
import { useCatLook, useMascot, useWear } from '@/hooks/useMascot'
import { cx } from '@/lib/cx'
import { t } from '@/strings'
import { CatRig } from './CatRig'
import styles from './Cat.module.css'

interface CatProps {
  mood?: CatMood
  /** Kucing tertentu. Tanpa ini, dipakai kucing yang diadopsi pengguna beserta aksesorinya. */
  mascot?: MascotId
  /** Aksesori tertentu, atau null tanpa aksesori. Tanpa ini, kucing pengguna memakai aksesori pilihannya. */
  wear?: Wear | null
  /** Pakaian obrolan sesuai tempat dan peran; menggantikan aksesori selama dipakai. */
  outfit?: WearableOutfit
  /** Warna bulu dan mata. Tanpa ini, kucing pengguna memakai pilihannya; null berarti warna asli. */
  look?: CatLook | null
  face?: boolean
  size?: number | string
  animated?: boolean
  /** Mulut bergerak seperti berbicara, misalnya selama suara diputar. */
  talking?: boolean
  /** Ikat kepala, dipakai halaman kombo saat kucing tanpa aksesori kepala. */
  headband?: boolean
  /** Penampilan khas kucing tuan rumah (layar tiba), dengan warna asli karakternya. */
  host?: boolean
  label?: string
  className?: string
}

export function Cat({
  mood = 'idle',
  mascot,
  wear,
  outfit,
  look,
  face = false,
  size = 120,
  animated = true,
  talking = false,
  headband = false,
  host = false,
  label,
  className,
}: CatProps) {
  const adopted = useMascot()
  const worn = useWear()
  const chosen = useCatLook()
  // Penampilan pilihan pengguna hanya untuk kucingnya sendiri; maskot yang disebut lewat `mascot` tampil asli.
  const applied = host ? null : look !== undefined ? look : mascot ? null : chosen
  return (
    <span className={cx(styles.cat, className)} style={{ width: size }}>
      <CatRig
        mascot={mascot ?? adopted}
        mood={mood}
        look={applied}
        alt={label ?? t.cat.mood[mood]}
        face={face}
        still={!animated}
        talking={talking}
        headband={headband}
        host={host}
        wear={wear !== undefined ? wear : mascot ? null : worn}
        outfit={outfit}
      />
    </span>
  )
}
