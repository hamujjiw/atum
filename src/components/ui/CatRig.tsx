import { useId, useMemo } from 'react'
import type { CatMood, CatStage } from '@/domain/catGrowth'
import { isDefaultLook, type CatLook } from '@/domain/catLook'
import type { CostumeId } from '@/domain/costume'
import type { MascotId } from '@/domain/mascot'
import type { WearableOutfit } from '@/domain/outfit'
import { rigs } from './catRigs'
import { applyLook } from './coatArt'
import { applyCostume, applyHeadband, applyHostLook, applyOutfit } from './costumeArt'
import styles from './CatRig.module.css'

interface CatRigProps {
  mascot: MascotId
  stage: CatStage
  mood: CatMood
  alt: string
  face: boolean
  still: boolean
  talking?: boolean
  /** Warna bulu dan mata; kosong berarti warna asli karakternya. */
  look?: CatLook | null
  costume: CostumeId | null
  /** Pakaian obrolan; kalau ada, menggantikan kostum. */
  outfit?: WearableOutfit | null
  /** Ikat kepala untuk kucing tanpa kostum. */
  headband?: boolean
  /** Penampilan khas kucing tuan rumah; menggantikan kostum dan pakaian. */
  host?: boolean
}

/**
 * Kucing SVG yang bagian tubuhnya digerakkan CSS. Kostum ditambahkan lebih dulu, lalu id di dalam SVG
 * diberi awalan per instans. Mode wajah memakai kotak pandang kepala dari atribut data-face-box.
 */
export function CatRig({
  mascot,
  stage,
  mood,
  alt,
  face,
  still,
  talking = false,
  look = null,
  costume,
  outfit = null,
  headband = false,
  host = false,
}: CatRigProps) {
  const prefix = `c${useId().replace(/[^a-zA-Z0-9]/g, '')}`
  const html = useMemo(() => {
    const original = rigs[`${mascot}-${stage}`] ?? ''
    const base = look && !isDefaultLook(look) ? applyLook(original, mascot, look) : original
    let svg = !base
      ? base
      : host
        ? applyHostLook(base, mascot, face)
        : outfit
          ? applyOutfit(base, outfit, face)
          : costume
            ? applyCostume(base, costume, face)
            : base
    if (headband && !host && !costume && !outfit && base) svg = applyHeadband(svg)
    svg = svg
      .replace(/id="([^"]+)"/g, `id="${prefix}-$1"`)
      .replace(/url\(#([^)]+)\)/g, `url(#${prefix}-$1)`)
    if (face) {
      const box = /data-face-box="([^"]+)"/.exec(svg)?.[1]
      if (box) svg = svg.replace(/viewBox="[^"]+"/, `viewBox="${box}"`)
    }
    return svg
  }, [mascot, stage, face, prefix, costume, outfit, headband, host, look])
  return (
    <span
      className={styles.rig}
      data-cat={mascot}
      data-costume={outfit || host ? undefined : (costume ?? undefined)}
      data-mood={mood}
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
