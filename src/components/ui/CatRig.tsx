import { useEffect, useId, useMemo, useState } from 'react'
import type { CatExpression, CatFacing, CatMood, CatReaction, MascotId } from '@/domain/mascot'
import { isDefaultLook, type CatLook } from '@/domain/catLook'
import type { SetId } from '@/domain/costume'
import type { WearableOutfit } from '@/domain/outfit'
import { rigs } from './catRigs'
import { applyLook } from './coatArt'
import { applySet } from './setArt'
import { applyHeadband, applyHostLook, applyOutfit } from './costumeArt'
import { applyExpressionOverlay } from './catExpressions'
import { getLoadedCostume25D, HAS_COSTUME_25D, loadCostume25D } from './costumes25d/registry'
import type { Costume25DEntry } from './costumes25d/types'
import { CatRig2D } from './CatRig2D'
import styles from './CatRig.module.css'

const COSTUME_RETRY_MS = 2000

function useCostume25D(wear: SetId | null, enabled: boolean): Costume25DEntry | null {
  const target = enabled && wear && HAS_COSTUME_25D.has(wear) ? wear : null
  const cached = target ? getLoadedCostume25D(target) : null
  const [loaded, setLoaded] = useState<Costume25DEntry | null>(cached)

  useEffect(() => {
    if (!target || cached) return
    let cancelled = false
    let retry: number | undefined
    const load = (triesLeft: number) => {
      void loadCostume25D(target)
        .then((entry) => {
          if (!cancelled && entry) setLoaded(entry)
        })
        .catch(() => {
          if (!cancelled && triesLeft > 0) {
            retry = window.setTimeout(() => load(triesLeft - 1), COSTUME_RETRY_MS)
          }
        })
    }
    load(3)
    return () => {
      cancelled = true
      window.clearTimeout(retry)
    }
  }, [target, cached])

  if (!target) return null
  return cached ?? (loaded?.id === target ? loaded : null)
}

interface CatRigProps {
  mascot: MascotId
  mood: CatMood
  /** Ekspresi wajah khusus dari 16 ekspresi 2D anime; bila kosong mengikuti mood/reaction. */
  expression?: CatExpression
  /** Arah hadap ilustrasi 2D alami (depan, kiri, kanan). */
  facing?: CatFacing
  reaction?: CatReaction
  alt: string
  face: boolean
  still: boolean
  talking?: boolean
  /** Warna bulu dan mata; kosong berarti warna asli karakternya. */
  look?: CatLook | null
  /** Kostum satu set, atau null tanpa kostum. */
  wear: SetId | null
  /** Pakaian obrolan; kalau ada, menggantikan set. */
  outfit?: WearableOutfit | null
  /** Ikat kepala untuk kucing tanpa set. */
  headband?: boolean
  /** Penampilan khas kucing tuan rumah; menggantikan set dan pakaian. */
  host?: boolean
  /** Aktifkan geser sudut -18°..+18° dan ketuk elus pada `CatRig2D`. */
  interactive?: boolean
  /** Sudut tengok terkendali (derajat) pada `CatRig2D`. */
  yawDeg?: number
  /** Sinyal naik untuk memicu 1 reaksi elus pada `CatRig2D`. */
  petSignal?: number
  /** Callback ketukan elus dari panggung interaktif `CatRig2D` (menggantikan `triggerPat` bawaan). */
  onPet?: () => void
  /** Potong ruang topi kosong saat menampilkan kucing polos tanpa kostum. */
  tight?: boolean
}

const TIGHT_VIEWBOX = '6 24 228 212'

/**
 * Kucing SVG dua tingkat: maskot aktif dan set kostum 2.5D (termasuk pratinjau statis `still`)
 * memakai mesin `CatRig2D` dengan pemuatan batch malas; ikon wajah, pakaian obrolan/tuan rumah,
 * bulu panjang, dan set 2D lama tetap memakai rig SVG ringan dengan `applySet`.
 */
export function CatRig({
  mascot,
  mood,
  expression,
  facing = 'front',
  reaction,
  alt,
  face,
  still,
  talking = false,
  look = null,
  wear,
  outfit = null,
  headband = false,
  host = false,
  interactive = false,
  yawDeg,
  petSignal,
  onPet,
  tight = false,
}: CatRigProps) {
  const allow2DEngine = !face && !outfit && !host && look?.coat !== 'panjang'
  const costume25D = useCostume25D(wear, allow2DEngine)
  // Selama kostumnya dimuat, kucing bergerak tampil polos dengan mesin yang sama, bukan gambar lama. Contoh diam di
  // pembuat kucing (`tight`) juga memakai mesin ini.
  const plain2D = still ? tight && !wear : !wear || HAS_COSTUME_25D.has(wear)
  const use2DEngine = allow2DEngine && (Boolean(costume25D) || plain2D)
  const prefix = `c${useId().replace(/[^a-zA-Z0-9]/g, '')}`
  const html = useMemo(() => {
    if (use2DEngine) return ''
    const original = rigs[mascot] ?? ''
    const base = look && !isDefaultLook(look) ? applyLook(original, mascot, look) : original
    let svg = !base
      ? base
      : host
        ? applyHostLook(base, mascot, face)
        : outfit
          ? applyOutfit(base, outfit, face)
          : wear
            ? applySet(base, wear, face)
            : base
    if (headband && !host && !wear && !outfit && base) svg = applyHeadband(svg)
    if (svg && expression) svg = applyExpressionOverlay(svg, expression, mascot, look, talking)
    svg = svg
      .replace(/id="([^"]+)"/g, `id="${prefix}-$1"`)
      .replace(/url\(#([^)]+)\)/g, `url(#${prefix}-$1)`)
    if (face) {
      const box = /data-face-box="([^"]+)"/.exec(svg)?.[1]
      if (box) svg = svg.replace(/viewBox="[^"]+"/, `viewBox="${box}"`)
    } else if (tight && !wear && !outfit && !host && !headband) {
      svg = svg.replace(/viewBox="[^"]+"/, `viewBox="${TIGHT_VIEWBOX}"`)
    }
    return svg
  }, [
    use2DEngine,
    mascot,
    face,
    tight,
    prefix,
    wear,
    outfit,
    headband,
    host,
    look,
    expression,
    talking,
  ])

  if (use2DEngine) {
    return (
      <CatRig2D
        mascot={mascot}
        mood={mood}
        expression={expression}
        facing={facing}
        reaction={reaction}
        alt={alt}
        still={still}
        talking={talking}
        look={look}
        headband={headband}
        wear={wear}
        costume={costume25D}
        interactive={interactive}
        yawDeg={yawDeg}
        petSignal={petSignal}
        onPet={onPet}
        viewBox={tight && !costume25D && !headband ? TIGHT_VIEWBOX : undefined}
      />
    )
  }

  return (
    <span
      className={styles.rig}
      data-cat={mascot}
      data-mood={mood}
      data-expression={expression}
      data-facing={facing !== 'front' ? facing : undefined}
      data-reaction={reaction}
      data-face={face || undefined}
      data-still={still || undefined}
      data-talking={talking || undefined}
      role={alt ? 'img' : undefined}
      aria-label={alt || undefined}
      aria-hidden={alt ? undefined : true}
      dangerouslySetInnerHTML={{ __html: html }}
    />
  )
}
