import { useEffect, useState, type CSSProperties } from 'react'
import { createPortal } from 'react-dom'
import { Paw } from '@/components/ui'
import type { CostumeId } from '@/domain/costume'
import { cx } from '@/lib/cx'
import { reducedMotion } from '@/lib/motion'
import { audioService } from '@/services'
import { t } from '@/strings'
import { PuzzlePicture } from './CostumePuzzle'
import { BOARD_W, PUZZLE_VIEWBOX, puzzleGrid } from './puzzleShape'
import styles from './PuzzlePop.module.css'

/** Keping muncul, berbalik, melayang, lalu masuk ke tempatnya di papan dalam 2,3 detik (lihat CSS). */
const LAND_MS = 2300
/** Popup tampil sekitar 4,3 detik, lalu menghilang sendiri. */
const STAY_MS = 4300
const LEAVE_MS = 260
/** Ukuran keping saat melayang di atas papan, dan titik melayangnya. */
const HOVER_SIZE = 150
const HOVER_Y = 92
const SPARKS = 8

interface PuzzlePopProps {
  costume: CostumeId
  total: number
  /** Keping yang terpasang sesudah sesi ini, termasuk keping baru. */
  pieces: number[]
  /** Nomor keping baru. */
  fresh: number
  stage: number
  /** Jumlah keping yang didapat di sesi ini (kadang dua). */
  count?: number
  /** Jeda sebelum popup muncul, supaya ringkasan sempat tampil dulu. */
  wait?: number
}

/**
 * Popup keping puzzle di akhir sesi pelajaran, seperti peti keping di Duolingo: kartu kecil muncul, berbalik
 * memperlihatkan kepingnya, melayang sebentar, lalu papan kostum muncul dan keping masuk ke tempatnya.
 * Popup menutup sendiri; ketuk di mana saja untuk menutup lebih cepat.
 */
export function PuzzlePop({
  costume,
  total,
  pieces,
  fresh,
  stage,
  count = 1,
  wait = 1300,
}: PuzzlePopProps) {
  const [phase, setPhase] = useState<'wait' | 'show' | 'leave' | 'gone'>('wait')
  const [landed, setLanded] = useState(false)

  useEffect(() => {
    const still = reducedMotion()
    const timers = [
      window.setTimeout(() => {
        setPhase('show')
        if (still) setLanded(true)
      }, wait),
      window.setTimeout(() => {
        setLanded(true)
        if (!still) audioService.cue('correct')
      }, wait + LAND_MS),
      window.setTimeout(() => setPhase((now) => (now === 'show' ? 'leave' : now)), wait + STAY_MS),
    ]
    return () => timers.forEach((timer) => window.clearTimeout(timer))
  }, [wait])

  useEffect(() => {
    if (phase !== 'leave') return
    const timer = window.setTimeout(() => setPhase('gone'), reducedMotion() ? 0 : LEAVE_MS)
    return () => window.clearTimeout(timer)
  }, [phase])

  if (phase === 'wait' || phase === 'gone' || pieces.length < 1) return null

  const grid = puzzleGrid(total)
  const face = grid.faces[fresh] ?? ''
  const box = grid.boxes[fresh] ?? { x: 0, y: 0, w: 1, h: 1 }
  const [cx0, cy0] = grid.centers[fresh] ?? [0, 0]
  const placed = new Set(pieces.filter((piece) => piece !== fresh))
  const full = pieces.length >= total
  const flight = {
    '--dx': `${BOARD_W / 2 - cx0}px`,
    '--dy': `${HOVER_Y - cy0}px`,
    '--s': HOVER_SIZE / Math.max(box.w, box.h),
    transformOrigin: `${cx0}px ${cy0}px`,
  } as CSSProperties

  return createPortal(
    <div className={styles.pop} data-leaving={phase === 'leave' ? '' : undefined}>
      <button
        type="button"
        className={styles.scrim}
        aria-label={t.common.close}
        onClick={() => setPhase((now) => (now === 'show' ? 'leave' : now))}
      />
      <div className={styles.stage} role="status">
        <span className={styles.title}>
          {full && landed ? t.puzzle.complete : t.puzzle.title(count)}
        </span>
        <span className={styles.subtitle}>{t.puzzle.subtitle(stage)}</span>
        <div className={cx(styles.board, full && landed && styles.complete)}>
          <div className={styles.frame}>
            <PuzzlePicture costume={costume} />
            <svg viewBox={PUZZLE_VIEWBOX} className={styles.grid} aria-hidden="true">
              <path d={grid.gaps} className={styles.tray} />
              {grid.faces.map((d, index) => {
                const shown = index === fresh ? landed : placed.has(index)
                const tone =
                  index === fresh && landed
                    ? styles.edgeFresh
                    : shown
                      ? styles.edgeShown
                      : styles.edge
                return (
                  <g key={index}>
                    <path d={grid.edges[index]} className={tone} />
                    {!shown && (
                      <path d={d} className={index === fresh ? styles.slot : styles.missing} />
                    )}
                    {index === fresh && landed && <path d={d} className={styles.land} />}
                  </g>
                )
              })}
            </svg>
          </div>
          {!landed && (
            <>
              <span className={styles.shadow} aria-hidden="true" />
              <div className={styles.flight} style={flight} aria-hidden="true">
                <svg viewBox={PUZZLE_VIEWBOX} className={cx(styles.grid, styles.side)}>
                  <path d={grid.edges[fresh]} className={styles.edgeShown} />
                </svg>
                <div
                  className={cx(styles.front, styles.side)}
                  style={{ clipPath: `path('${face}')` }}
                >
                  <PuzzlePicture costume={costume} />
                </div>
                <svg viewBox={PUZZLE_VIEWBOX} className={cx(styles.grid, styles.side)}>
                  <path d={face} className={styles.pieceEdge} />
                </svg>
                <span
                  className={styles.back}
                  style={{ left: box.x, top: box.y, width: box.w, height: box.h }}
                >
                  <Paw size={Math.round(Math.min(box.w, box.h) * 0.55)} />
                </span>
              </div>
            </>
          )}
          {landed && (
            <span className={styles.sparks} style={{ left: cx0, top: cy0 }} aria-hidden="true">
              {Array.from({ length: SPARKS }, (_, index) => (
                <span
                  key={index}
                  style={{ '--angle': `${(360 / SPARKS) * index}deg` } as CSSProperties}
                />
              ))}
            </span>
          )}
        </div>
        <span className={cx(styles.count, landed && styles.countPop)} aria-hidden="true">
          {landed ? pieces.length : pieces.length - 1}/{total}
        </span>
        <span className="sr-only">{t.puzzle.alt(pieces.length, total)}</span>
      </div>
    </div>,
    document.body,
  )
}
