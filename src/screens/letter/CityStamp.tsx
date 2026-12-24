import { cx } from '@/lib/cx'
import { cityPaper } from './cityPaper'
import styles from './CityStamp.module.css'

/** Perangko kota pengirim dengan cap pos; `mark` mematikan capnya untuk ukuran kecil. */
export function CityStamp({
  place,
  mark = true,
  className,
}: {
  place: string
  mark?: boolean
  className?: string
}) {
  return (
    <span className={cx(styles.stamp, className)} aria-hidden="true">
      <span className={styles.perf}>
        <svg
          viewBox="0 0 56 68"
          focusable="false"
          dangerouslySetInnerHTML={{ __html: cityPaper(place).stamp }}
        />
      </span>
      {mark && (
        <svg className={styles.mark} viewBox="0 0 92 46" focusable="false">
          <g fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
            <circle cx="23" cy="23" r="20" />
            <circle cx="23" cy="23" r="14.5" strokeWidth="1.4" />
            <path d="M46 14q6-4 12 0t12 0 12 0 8 0M47 23q6-4 12 0t12 0 12 0 7 0M46 32q6-4 12 0t12 0 12 0 8 0" />
          </g>
          <g fill="currentColor">
            <circle cx="16.6" cy="21" r="2.1" />
            <circle cx="20.8" cy="17.4" r="2.3" />
            <circle cx="25.6" cy="17.4" r="2.3" />
            <circle cx="29.6" cy="21" r="2.1" />
            <path d="M23.2 22c3 0 5.6 3 5.2 5.4-.4 2.2-2.8 1.8-5.2 1.8s-4.800.4-5.200-1.800c-.4-2.400 2.200-5.400 5.200-5.400Z" />
          </g>
        </svg>
      )}
    </span>
  )
}
