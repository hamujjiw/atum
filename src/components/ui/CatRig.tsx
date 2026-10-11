import { useId, useMemo } from 'react'
import type { CatMood, CatStage } from '@/domain/catGrowth'
import type { CostumeId } from '@/domain/costume'
import type { MascotId } from '@/domain/mascot'
import { rigs } from './catRigs'
import { applyCostume, applyHeadband } from './costumeArt'
import styles from './CatRig.module.css'

interface CatRigProps {
  mascot: MascotId
  stage: CatStage
  mood: CatMood
  alt: string
  face: boolean
  still: boolean
  talking?: boolean
  costume: CostumeId | null
  /** Ikat kepala untuk kucing tanpa kostum. */
  headband?: boolean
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
  costume,
  headband = false,
}: CatRigProps) {
  const prefix = `c${useId().replace(/[^a-zA-Z0-9]/g, '')}`
  const html = useMemo(() => {
    const base = rigs[`${mascot}-${stage}`] ?? ''
    let svg = costume && base ? applyCostume(base, costume, face) : base
    if (headband && !costume && base) svg = applyHeadband(svg)
    svg = svg
      .replace(/id="([^"]+)"/g, `id="${prefix}-$1"`)
      .replace(/url\(#([^)]+)\)/g, `url(#${prefix}-$1)`)
    if (face) {
      const box = /data-face-box="([^"]+)"/.exec(svg)?.[1]
      if (box) svg = svg.replace(/viewBox="[^"]+"/, `viewBox="${box}"`)
    }
    return svg
  }, [mascot, stage, face, prefix, costume, headband])
  return (
    <span
      className={styles.rig}
      data-cat={mascot}
      data-costume={costume ?? undefined}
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
