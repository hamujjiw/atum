import { useId, useMemo } from 'react'
import type { CatMood, CatStage } from '@/domain/catGrowth'
import type { MascotId } from '@/domain/mascot'
import { rigs } from './catRigs'
import styles from './CatRig.module.css'

interface CatRigProps {
  mascot: MascotId
  stage: CatStage
  mood: CatMood
  alt: string
  face: boolean
  still: boolean
}

/**
 * Kucing SVG yang bagian tubuhnya digerakkan CSS. Id di dalam SVG diberi awalan per instans,
 * dan mode wajah memakai kotak pandang kepala dari atribut data-face-box.
 */
export function CatRig({ mascot, stage, mood, alt, face, still }: CatRigProps) {
  const prefix = `c${useId().replace(/[^a-zA-Z0-9]/g, '')}`
  const html = useMemo(() => {
    let svg = (rigs[`${mascot}-${stage}`] ?? '')
      .replace(/id="([^"]+)"/g, `id="${prefix}-$1"`)
      .replace(/url\(#([^)]+)\)/g, `url(#${prefix}-$1)`)
    if (face) {
      const box = /data-face-box="([^"]+)"/.exec(svg)?.[1]
      if (box) svg = svg.replace(/viewBox="[^"]+"/, `viewBox="${box}"`)
    }
    return svg
  }, [mascot, stage, face, prefix])
  return (
    <span
      className={styles.rig}
      data-cat={mascot}
      data-mood={mood}
      data-face={face || undefined}
      data-still={still || undefined}
      role={alt ? 'img' : undefined}
      aria-label={alt || undefined}
      aria-hidden={alt ? undefined : true}
      dangerouslySetInnerHTML={{ __html: html }}
    />
  )
}
