import type { ReactNode } from 'react'
import { PAW_TOES } from '@/components/ui/pawShape'
import styles from './TabIcons.module.css'

type Tone = 'learn' | 'review' | 'kana' | 'words'

/*
 * Bantalan paw tab: bentuk PAW_PAD resmi dengan sisi bawah dihaluskan (tanpa tiga lekuk) supaya tidak jadi gumpalan
 * di 24 sampai 30 px. Jari memakai PAW_TOES resmi apa adanya.
 */
const TAB_PAW_PAD =
  'M32 30C38.5 30 43.5 33.5 47 38.5C49.5 42 51.5 45 51.5 49C51.5 54 47.8 57.6 42.5 57.4C38.8 57.3 35.8 56.3 32 56.3C28.2 56.3 25.2 57.3 21.5 57.4C16.2 57.6 12.5 54 12.5 49C12.5 45 14.5 42 17 38.5C20.5 33.5 25.5 30 32 30z'

const ONIGIRI =
  'M14 3.4c1.9 0 2.9 1.1 4.1 3.1l5.4 9.4c1.9 3.3 1 7.4-3.2 7.6H7.7c-4.2-.2-5.1-4.3-3.2-7.6l5.4-9.4c1.2-2 2.2-3.1 4.1-3.1z'

/*
 * Ikon ilustrasi mini tanpa ubin: isian pastel keluarga warna tab, tepi bawah tebal dan garis luar lembut warna
 * --tab-x-edge (seperti tombol mochi), sorotan putih kecil, dan detail warna tua --tab-x-ink.
 */
function Frame({ tone, children }: { tone: Tone; children: ReactNode }) {
  return (
    <svg viewBox="0 0 28 28" aria-hidden="true" className={styles.icon} data-tone={tone}>
      {children}
    </svg>
  )
}

function PawShape({ className, dy = 0 }: { className?: string; dy?: number }) {
  return (
    <g className={className} transform={`translate(0 ${dy})`}>
      <path d={TAB_PAW_PAD} />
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
    </g>
  )
}

export function LearnIcon() {
  return (
    <Frame tone="learn">
      <svg x="2" y="2" width="24" height="24.5" viewBox="6 9 52 53" overflow="visible">
        <PawShape className={styles.depth} dy={3} />
        <PawShape className={styles.face} />
        <g className={styles.highlight}>
          {PAW_TOES.map((toe) => (
            <ellipse
              key={toe.cx}
              cx={toe.cx - 1.2}
              cy={toe.cy - 2.6}
              rx={toe.rx * 0.32}
              ry={toe.ry * 0.26}
              transform={`rotate(${toe.rotate} ${toe.cx} ${toe.cy})`}
            />
          ))}
          <ellipse cx="24.5" cy="36.5" rx="4.4" ry="2.3" transform="rotate(-28 24.5 36.5)" />
        </g>
      </svg>
    </Frame>
  )
}

export function ReviewIcon() {
  return (
    <Frame tone="review">
      <circle className={styles.depth} cx="14" cy="14.6" r="11" />
      <circle className={styles.face} cx="14" cy="13.2" r="11" />
      <ellipse
        className={styles.highlight}
        cx="9.6"
        cy="7.6"
        rx="3"
        ry="1.6"
        transform="rotate(-35 9.6 7.6)"
      />
      <path className={styles.detailLine} d="M14 7.8a5.4 5.4 0 1 1-5.4 5.4" />
      <path className={styles.detailLine} d="M6.4 13.1l2.2-2.3 2.2 2.3" />
    </Frame>
  )
}

export function KanaIcon() {
  return (
    <Frame tone="kana">
      <rect className={styles.depth} x="3" y="4.1" width="22" height="21.4" rx="7" />
      <rect className={styles.face} x="3" y="2.5" width="22" height="21.4" rx="7" />
      <ellipse
        className={styles.highlight}
        cx="8.4"
        cy="6.6"
        rx="2.8"
        ry="1.4"
        transform="rotate(-30 8.4 6.6)"
      />
      <text className={styles.detailText} x="14" y="18.6" textAnchor="middle" lang="ja">
        あ
      </text>
    </Frame>
  )
}

export function WordsIcon() {
  return (
    <Frame tone="words">
      <path className={styles.depth} transform="translate(0 1.6)" d={ONIGIRI} />
      <path className={styles.face} d={ONIGIRI} />
      <ellipse
        className={styles.highlight}
        cx="11.2"
        cy="8.4"
        rx="2.2"
        ry="1.2"
        transform="rotate(-55 11.2 8.4)"
      />
      <path className={styles.detailFill} d="M10.2 16.2h7.6v6.8h-7.6z" />
    </Frame>
  )
}
