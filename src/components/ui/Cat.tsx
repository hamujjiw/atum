import type { CatExpression, CatFacing, CatMood, CatReaction, MascotId } from '@/domain/mascot'
import type { SetId } from '@/domain/costume'
import type { WearableOutfit } from '@/domain/outfit'
import type { CatLook } from '@/domain/catLook'
import { useCatLook, useMascot, useWear } from '@/hooks/useMascot'
import { cx } from '@/lib/cx'
import { t } from '@/strings'
import { CatRig } from './CatRig'
import styles from './Cat.module.css'

interface CatProps {
  mood?: CatMood
  /** Ekspresi wajah 2D anime tertentu; bila kosong mengikuti mood atau reaction. */
  expression?: CatExpression
  /** Arah hadap 2D alami (misalnya kiri/kanan saat dua kucing mengobrol). */
  facing?: CatFacing
  reaction?: CatReaction
  /** Kucing tertentu. Tanpa ini, dipakai kucing yang diadopsi pengguna beserta kostumnya. */
  mascot?: MascotId
  /** Set kostum tertentu, atau null tanpa kostum. Tanpa ini, kucing pengguna memakai set pilihannya. */
  wear?: SetId | null
  /** Pakaian obrolan sesuai tempat dan peran; menggantikan set selama dipakai. */
  outfit?: WearableOutfit
  /** Warna bulu dan mata. Tanpa ini, kucing pengguna memakai pilihannya; null berarti warna asli. */
  look?: CatLook | null
  face?: boolean
  size?: number | string
  animated?: boolean
  /** Mulut bergerak seperti berbicara, misalnya selama suara diputar. */
  talking?: boolean
  /** Ikat kepala, dipakai halaman kombo saat kucing tanpa set. */
  headband?: boolean
  /** Penampilan khas kucing tuan rumah (layar tiba), dengan warna asli karakternya. */
  host?: boolean
  /** Aktifkan geser sudut -18°..+18° dan ketuk elus di panggung pratinjau. */
  interactive?: boolean
  /** Sudut tengok terkendali (derajat) saat memakai mesin 2.5D. */
  yawDeg?: number
  /** Sinyal naik untuk memicu 1 reaksi elus saat memakai mesin 2.5D. */
  petSignal?: number
  /** Callback ketukan elus dari panggung interaktif `CatRig2D` (menggantikan `triggerPat` bawaan). */
  onPet?: () => void
  /** Bingkai lebih rapat tanpa ruang topi kosong (untuk pratinjau kucing tanpa kostum). */
  tight?: boolean
  label?: string
  className?: string
}

export function Cat({
  mood = 'idle',
  expression,
  facing = 'front',
  reaction,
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
  interactive = false,
  yawDeg,
  petSignal,
  onPet,
  tight = false,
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
        expression={expression}
        facing={facing}
        reaction={reaction}
        look={applied}
        alt={label ?? t.cat.mood[mood]}
        face={face}
        still={!animated}
        talking={talking}
        headband={headband}
        host={host}
        wear={wear !== undefined ? wear : mascot ? null : worn}
        outfit={outfit}
        interactive={interactive}
        yawDeg={yawDeg}
        petSignal={petSignal}
        onPet={onPet}
        tight={tight}
      />
    </span>
  )
}
