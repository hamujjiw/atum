import type { ReactNode } from 'react'
import { PAW_PAD, PAW_TOES } from '@/components/ui/pawShape'
import styles from './TabIcons.module.css'

/** Paw dari bentuk yang sama dengan logo, digambar di dalam ikon 32 x 32. */
function PawAt({
  x,
  y,
  size,
  className,
}: {
  x: number
  y: number
  size: number
  className?: string
}) {
  return (
    <svg x={x} y={y} width={size} height={size} viewBox="6 9 52 50" className={className}>
      <path d={PAW_PAD} />
      {PAW_TOES.map((toe) => (
        <ellipse
          key={toe.cx}
          cx={toe.cx}
          cy={toe.cy}
          rx={toe.rx}
          ry={toe.ry}
          transform={`rotate(${toe.rotate} ${toe.cx} ${toe.cy})`}
        />
      ))}
    </svg>
  )
}

/*
 * Ikon tab: ubin bersudut bulat berwarna rata dengan tepi bawah tipis seperti tombol mochi atum, dan satu gambar
 * putih yang tebal di tengahnya. Keempatnya berukuran sama supaya terasa satu keluarga.
 */
function Tile({
  tone,
  children,
}: {
  tone: 'learn' | 'review' | 'kana' | 'words'
  children: ReactNode
}) {
  return (
    <svg viewBox="0 0 32 32" aria-hidden="true" className={styles.icon} data-tone={tone}>
      <rect x="2.5" y="4" width="27" height="26" rx="8.5" className={styles.edge} />
      <rect x="2.5" y="2" width="27" height="26" rx="8.5" className={styles.face} />
      {children}
    </svg>
  )
}

export function LearnIcon() {
  return (
    <Tile tone="learn">
      <PawAt x={6.4} y={5.6} size={19.2} className={styles.glyph} />
    </Tile>
  )
}

export function ReviewIcon() {
  return (
    <Tile tone="review">
      <path d="M22.6 17.2A7 7 0 1 1 19.6 9.6" className={styles.loop} />
      <path d="M16.4 6.2 23.4 7.4 20.6 13.6z" className={styles.loopHead} />
    </Tile>
  )
}

export function KanaIcon() {
  return (
    <Tile tone="kana">
      <text x="16" y="22.4" textAnchor="middle" lang="ja" className={styles.kanaGlyph}>
        あ
      </text>
    </Tile>
  )
}

export function WordsIcon() {
  return (
    <Tile tone="words">
      <path
        d="M14.3 7.6c.75-1.3 2.65-1.3 3.4 0l6 10.4c.8 1.45-.2 3.3-1.9 3.3H10.2c-1.7 0-2.7-1.85-1.9-3.3z"
        className={styles.glyph}
      />
      <rect x="12.7" y="15.2" width="6.6" height="6.1" rx="1" className={styles.nori} />
    </Tile>
  )
}
