import { useEffect, useState, type CSSProperties } from 'react'
import { createPortal } from 'react-dom'
import { Cat, Icon } from '@/components/ui'
import { PIECE_ORDER, PUZZLE_PIECES, type CostumeId } from '@/domain/costume'
import { useStats } from '@/hooks/useStats'
import { cx } from '@/lib/cx'
import { reducedMotion } from '@/lib/motion'
import { audioService } from '@/services'
import { t } from '@/strings/id'
import { PUZZLE_COLS, PUZZLE_PATHS, PUZZLE_VIEWBOX } from './puzzleShape'
import styles from './PuzzlePop.module.css'

/** Keping mendarat 1,2 detik setelah popup muncul (jeda 300 ms + terbang 900 ms di CSS). */
const LAND_MS = 1200
/** Popup tampil sekitar 3,4 detik, lalu menghilang sendiri. */
const STAY_MS = 3400
const LEAVE_MS = 260
const SIZE = 72
const SPARKS = 8

interface PuzzlePopProps {
  costume: CostumeId
  /** Jumlah keping sesudah sesi ini, termasuk keping baru. */
  pieces: number
  unitCode: string
  /** Jeda sebelum popup muncul, supaya ringkasan sempat tampil dulu. */
  wait?: number
}

function Picture({ costume }: { costume: CostumeId }) {
  const { cat } = useStats()
  return (
    <div className={cx(styles.picture, 'mizutama')}>
      <Cat stage={cat.stage} costume={costume} animated={false} size="56%" label="" />
    </div>
  )
}

/**
 * Popup di akhir sesi pelajaran: keping puzzle baru terbang ke tempatnya di gambar kostum, lalu popup
 * menutup sendiri. Ketuk di mana saja untuk menutup lebih cepat.
 */
export function PuzzlePop({ costume, pieces, unitCode, wait = 1300 }: PuzzlePopProps) {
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

  if (phase === 'wait' || phase === 'gone' || pieces < 1) return null

  const newest = PIECE_ORDER[pieces - 1] ?? 0
  const placed = new Set<number>(PIECE_ORDER.slice(0, pieces - 1))
  const cx0 = (newest % PUZZLE_COLS) * SIZE + SIZE / 2
  const cy0 = Math.floor(newest / PUZZLE_COLS) * SIZE + SIZE / 2
  const full = pieces >= PUZZLE_PIECES
  const flight = {
    '--from-x': `${144 - cx0}px`,
    '--from-y': `${300 - cy0}px`,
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
      <div className={styles.card} role="status">
        <span className={styles.badge} aria-hidden="true">
          <Icon name="puzzle" size={24} strokeWidth={2.4} />
        </span>
        <span className={styles.title}>{full && landed ? t.puzzle.complete : t.puzzle.title}</span>
        <span className={styles.subtitle}>{t.puzzle.subtitle(unitCode)}</span>
        <div className={cx(styles.board, full && landed && styles.complete)}>
          <div className={styles.frame}>
            <Picture costume={costume} />
            <svg viewBox={PUZZLE_VIEWBOX} className={styles.grid} aria-hidden="true">
              {PUZZLE_PATHS.map((d, index) => {
                if (index === newest) {
                  return landed ? (
                    <path key={index} d={d} className={styles.land} />
                  ) : (
                    <path key={index} d={d} className={styles.slot} />
                  )
                }
                return (
                  <path
                    key={index}
                    d={d}
                    className={placed.has(index) ? styles.edge : styles.missing}
                  />
                )
              })}
            </svg>
          </div>
          {!landed && (
            <div className={styles.flight} style={flight} aria-hidden="true">
              <div className={styles.piece} style={{ clipPath: `path('${PUZZLE_PATHS[newest]}')` }}>
                <Picture costume={costume} />
              </div>
              <svg viewBox={PUZZLE_VIEWBOX} className={styles.grid}>
                <path d={PUZZLE_PATHS[newest]} className={styles.pieceEdge} />
              </svg>
            </div>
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
          {landed ? pieces : pieces - 1}/{PUZZLE_PIECES}
        </span>
        <span className="sr-only">{t.puzzle.alt(pieces)}</span>
      </div>
    </div>,
    document.body,
  )
}
