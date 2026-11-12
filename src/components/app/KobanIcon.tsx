import type { ReactNode } from 'react'
import { PAW_PAD, PAW_TOES } from '@/components/ui/pawShape'
import { cx } from '@/lib/cx'
import styles from './KobanIcon.module.css'

/** Pusat gambar paw di pawShape (viewBox 6 10 52 50), dipindah ke tengah koin. */
const PAW_SCALE = 0.36
const PAW_MOVE = `translate(${16 - 32 * PAW_SCALE} ${20 - 35 * PAW_SCALE}) scale(${PAW_SCALE})`

function PawShape({ className }: { className?: string }) {
  return (
    <g className={className}>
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
      <path d={PAW_PAD} />
    </g>
  )
}

/** Koban (小判): koin emas oval yang dipegang maneki-neko, dengan paw kecil timbul di tengahnya. */
export function KobanIcon({ size = 20, className }: { size?: number; className?: string }) {
  return (
    <svg
      viewBox="0 0 32 40"
      width={(size * 32) / 40}
      height={size}
      aria-hidden="true"
      className={cx(styles.icon, className)}
    >
      <ellipse cx="16" cy="20" rx="13.5" ry="17.5" className={styles.coin} />
      <ellipse cx="16" cy="20" rx="10" ry="14" className={styles.rim} />
      <g transform={PAW_MOVE}>
        <g transform="translate(1.4 1.6)">
          <PawShape className={styles.pawShade} />
        </g>
        <PawShape className={styles.pawTop} />
      </g>
    </svg>
  )
}

/** Ikon koban diikuti jumlahnya, misalnya "1.240 koban". */
export function KobanAmount({
  children,
  size = 18,
  className,
}: {
  children: ReactNode
  size?: number
  className?: string
}) {
  return (
    <span className={cx(styles.amount, className)}>
      <KobanIcon size={size} />
      {children}
    </span>
  )
}
