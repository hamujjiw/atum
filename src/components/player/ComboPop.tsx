import { useEffect, useRef, useState, type CSSProperties } from 'react'
import { Cat, Jp } from '@/components/ui'
import type { CatStage } from '@/domain/catGrowth'
import type { ComboPage } from '@/domain/combo'
import type { CostumeId } from '@/domain/costume'
import { useCostume, useMascot } from '@/hooks/useMascot'
import { reducedMotion } from '@/lib/motion'
import { audioService } from '@/services'
import { t } from '@/strings/id'
import styles from './ComboPop.module.css'

/** Lama pop tampil sebelum menutup sendiri. */
const SHOW_MS: Record<ComboPage, number> = { 5: 1400, 10: 1700 }
const LEAVE_MS = 200

/** Tiga bintang kecil di sekitar lencana: posisi dalam persen lencana dan jedanya. */
const SPARKS = [
  { x: -6, y: -10, wait: 280 },
  { x: 104, y: 6, wait: 380 },
  { x: 88, y: 108, wait: 480 },
]

interface ComboPopProps {
  page: ComboPage
  stage: CatStage
  /** Kostum tertentu untuk halaman tinjauan. Tanpa ini, dipakai kostum pengguna. */
  costume?: CostumeId | null
  onDone: () => void
}

/**
 * Perayaan kombo 5 dan 10: kucing pengguna melompat masuk di bawah lencana emas, lalu pop menutup sendiri.
 * Soal berikutnya sudah tampil di belakangnya; ketuk di mana saja untuk menutup lebih cepat.
 */
export function ComboPop({ page, stage, costume: shown, onDone }: ComboPopProps) {
  const worn = useCostume()
  const costume = shown === undefined ? worn : shown
  const mascot = useMascot()
  const [leaving, setLeaving] = useState(false)
  const done = useRef(onDone)

  useEffect(() => {
    done.current = onDone
  })

  useEffect(() => {
    audioService.cue('combo')
  }, [])

  useEffect(() => {
    const timer = leaving
      ? window.setTimeout(() => done.current(), reducedMotion() ? 0 : LEAVE_MS)
      : window.setTimeout(() => setLeaving(true), SHOW_MS[page])
    return () => window.clearTimeout(timer)
  }, [leaving, page])

  return (
    <div
      className={styles.overlay}
      data-page={page}
      data-leaving={leaving || undefined}
      onClick={() => setLeaving(true)}
    >
      <p className="sr-only" role="status">
        {t.lesson.comboBurst(page)}
      </p>
      <div className={styles.pop} aria-hidden="true">
        <span className={styles.badge}>
          <Jp className={styles.word}>{t.comboPop.word[page]}</Jp>
          {t.lesson.comboBurst(page)}
          {SPARKS.map((spark, index) => (
            <span
              key={index}
              className={styles.spark}
              style={
                {
                  '--x': `${spark.x}%`,
                  '--y': `${spark.y}%`,
                  '--wait': `${spark.wait}ms`,
                } as CSSProperties
              }
            />
          ))}
        </span>
        <span className={styles.cat} data-stage={stage}>
          <span className={styles.jump}>
            <Cat
              mascot={mascot}
              costume={costume}
              stage={stage}
              mood="cheer"
              size="100%"
              headband={!costume}
              label=""
            />
          </span>
        </span>
      </div>
    </div>
  )
}
