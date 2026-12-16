import { useId, useMemo } from 'react'
import type { CatExpression, CatFacing, CatMood, CatReaction, MascotId } from '@/domain/mascot'
import { isDefaultLook, type CatLook } from '@/domain/catLook'
import type { SetId } from '@/domain/costume'
import type { WearableOutfit } from '@/domain/outfit'
import { rigs } from './catRigs'
import { applyLook } from './coatArt'
import { applySet } from './setArt'
import { applyHeadband, applyHostLook, applyOutfit } from './costumeArt'
import { applyExpressionOverlay } from './catExpressions'
import { CatRig2D } from './CatRig2D'
import styles from './CatRig.module.css'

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
}

/**
 * Kucing SVG dua tingkat: maskot hero aktif memakai mesin 2D anime murni (`CatRig2D`),
 * sedangkan ikon wajah, pratinjau statis, dan set kostum penuh tetap memakai rig SVG ringan
 * dengan lapisan 16 ekspresi wajah yang sama supaya kostum 100% terjaga tanpa beban CPU berlebih.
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
}: CatRigProps) {
  const use2DEngine = !face && !still && !wear && !outfit && !host && look?.coat !== 'panjang'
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
    }
    return svg
  }, [use2DEngine, mascot, face, prefix, wear, outfit, headband, host, look, expression, talking])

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
