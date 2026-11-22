import { useId, useMemo } from 'react'
import type { CatMood, CatReaction } from '@/domain/mascot'
import { isDefaultLook, type CatLook } from '@/domain/catLook'
import type { SetId } from '@/domain/costume'
import type { MascotId } from '@/domain/mascot'
import type { WearableOutfit } from '@/domain/outfit'
import { rigs } from './catRigs'
import { applyLook } from './coatArt'
import { applySet } from './setArt'
import { applyHeadband, applyHostLook, applyOutfit } from './costumeArt'
import styles from './CatRig.module.css'

interface CatRigProps {
  mascot: MascotId
  mood: CatMood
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
 * Kucing SVG yang bagian tubuhnya digerakkan CSS. Set ditambahkan lebih dulu, lalu id di dalam SVG
 * diberi awalan per instans. Mode wajah memakai kotak pandang kepala dari atribut data-face-box.
 */
export function CatRig({
  mascot,
  mood,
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
  const prefix = `c${useId().replace(/[^a-zA-Z0-9]/g, '')}`
  const html = useMemo(() => {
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
    svg = svg
      .replace(/id="([^"]+)"/g, `id="${prefix}-$1"`)
      .replace(/url\(#([^)]+)\)/g, `url(#${prefix}-$1)`)
    if (face) {
      const box = /data-face-box="([^"]+)"/.exec(svg)?.[1]
      if (box) svg = svg.replace(/viewBox="[^"]+"/, `viewBox="${box}"`)
    }
    return svg
  }, [mascot, face, prefix, wear, outfit, headband, host, look])
  return (
    <span
      className={styles.rig}
      data-cat={mascot}
      data-mood={mood}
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
