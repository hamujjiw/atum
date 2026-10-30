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

/** Tiap bentuk digambar dua kali: tepi gelap sedikit di bawah, lalu mukanya, seperti tombol atum. */
export function LearnIcon() {
  return (
    <svg viewBox="0 0 32 32" aria-hidden="true" className={styles.icon}>
      <g transform="rotate(-20 8 22)">
        <PawAt x={1.5} y={17} size={13} className={styles.learnBackEdge} />
        <PawAt x={1.5} y={15.8} size={13} className={styles.learnBack} />
      </g>
      <g transform="rotate(14 20 11)">
        <PawAt x={9.5} y={2.4} size={20} className={styles.learnEdge} />
        <PawAt x={9.5} y={0.6} size={20} className={styles.learn} />
        <ellipse
          cx="17.6"
          cy="13.6"
          rx="2.6"
          ry="1.3"
          className={styles.gloss}
          transform="rotate(-20 17.6 13.6)"
        />
      </g>
    </svg>
  )
}

const LOOP = 'M27 17.4A11 11 0 1 1 21.6 6.8'

export function ReviewIcon() {
  return (
    <svg viewBox="0 0 32 32" aria-hidden="true" className={styles.icon}>
      <path d={LOOP} className={styles.loopEdge} transform="translate(0 1.4)" />
      <path d={LOOP} className={styles.loop} />
      <path d="M18.6 2.8 27.4 5.4 21.4 12.2z" className={styles.loopHead} />
      <PawAt x={9} y={10.6} size={14} className={styles.reviewPawEdge} />
      <PawAt x={9} y={9.4} size={14} className={styles.reviewPaw} />
    </svg>
  )
}

const BEAN_TOES = [
  { cx: 5.6, cy: 12.4, rx: 2.9, ry: 3.5, rotate: -30 },
  { cx: 11.6, cy: 6.6, rx: 3.1, ry: 3.8, rotate: -10 },
  { cx: 20.4, cy: 6.6, rx: 3.1, ry: 3.8, rotate: 10 },
  { cx: 26.4, cy: 12.4, rx: 2.9, ry: 3.5, rotate: 30 },
]
const BEAN_PAD =
  'M16 11.6c5 0 8.6 2.6 11 6.2 1.6 2.4 2.6 4.3 2.6 6.6 0 3-2.1 5-4.9 5-2 0-3-1-4.6-1-1 1.2-2.4 1.8-4.1 1.8s-3.1-.6-4.1-1.8c-1.6 0-2.6 1-4.6 1-2.8 0-4.9-2-4.9-5 0-2.3 1-4.2 2.6-6.6 2.4-3.6 6-6.2 11-6.2z'

/** Paw lebar yang bantalannya cukup untuk satu huruf. */
function Bean({ className, transform }: { className?: string; transform?: string }) {
  return (
    <g className={className} transform={transform}>
      {BEAN_TOES.map((toe) => (
        <ellipse
          key={toe.cx}
          cx={toe.cx}
          cy={toe.cy}
          rx={toe.rx}
          ry={toe.ry}
          transform={`rotate(${toe.rotate} ${toe.cx} ${toe.cy})`}
        />
      ))}
      <path d={BEAN_PAD} />
    </g>
  )
}

export function KanaIcon() {
  return (
    <svg viewBox="0 0 32 32" aria-hidden="true" className={styles.icon}>
      <Bean className={styles.kanaEdge} transform="translate(0 1.5)" />
      <Bean className={styles.kana} />
      <ellipse
        cx="10.4"
        cy="5.2"
        rx="1.1"
        ry="0.7"
        className={styles.gloss}
        transform="rotate(-30 10.4 5.2)"
      />
      <text x="16" y="26" textAnchor="middle" lang="ja" className={styles.kanaGlyph}>
        あ
      </text>
    </svg>
  )
}

export function WordsIcon() {
  return (
    <svg viewBox="0 0 32 32" aria-hidden="true" className={styles.icon}>
      <rect x="3.5" y="5" width="23" height="25.5" rx="6" className={styles.cardEdge} />
      <rect x="3.5" y="3.5" width="23" height="25" rx="6" className={styles.card} />
      <path
        d="M13.4 9.6c.7-1.3 2.5-1.3 3.2 0l6 10.8c.8 1.4-.2 3.2-1.8 3.2H9.2c-1.6 0-2.6-1.8-1.8-3.2z"
        className={styles.rice}
      />
      <rect x="11.6" y="17.6" width="6.8" height="6" rx="1.1" className={styles.nori} />
      <circle cx="25.4" cy="7" r="5.6" className={styles.sticker} />
      <PawAt x={21.6} y={3.2} size={7.6} className={styles.stickerPaw} />
    </svg>
  )
}
