import { useId, type ReactNode } from 'react'
import { cx } from '@/lib/cx'
import styles from './KobanIcon.module.css'

export function KobanIcon({
  size = 20,
  className,
  shimmer = false,
}: {
  size?: number
  className?: string
  shimmer?: boolean
}) {
  const clip = useId()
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
      <path
        d="M12 12h8M12 17h8M12 22h8M12 27h8"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
      />
      {shimmer && (
        <>
          <defs>
            <clipPath id={clip}>
              <ellipse cx="16" cy="20" rx="12.5" ry="16.5" />
            </clipPath>
          </defs>
          <g clipPath={`url(#${clip})`}>
            <path className={styles.glint} d="M-13-5h5l30 50h-5Z" stroke="none" />
          </g>
        </>
      )}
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
