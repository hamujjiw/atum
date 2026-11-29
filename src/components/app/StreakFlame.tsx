import { useEffect, useState } from 'react'
import { Button } from '@/components/ui'
import { flamePath } from '@/components/ui/iconGlyphs'
import { cx } from '@/lib/cx'
import { reducedMotion } from '@/lib/motion'
import { t } from '@/strings'
import styles from './StreakFlame.module.css'

const frames = [
  flamePath,
  'M12.4 2.7q-.6 4.6 3.6 7.1c5.1 4.8 1.4 11.2-3.8 11.2S3.2 15.2 6.7 10.4q.3 2.6 2.4 2.4t3.3-10.1zM10.2 14.3v3.7h3.6v-3.7l-1.8 1.3z',
  'M11.5 1.5q.6 5.7 4.8 8.8c4.7 5.2.5 10.7-4.3 10.7S3 14.6 7.4 9.6q-.4 3.7 1.4 3.9t2.7-12zM9.9 13.8v4.2h4.2v-4.2l-2.1 1.6z',
  flamePath,
].join(';')

/** Bentuk dan lubang ikon asli dipertahankan; hanya kontur lidahnya yang melentur. */
export function StreakFlame({
  increased = false,
  active = true,
  size = 144,
  celebrate = false,
}: {
  increased?: boolean
  active?: boolean
  size?: number
  celebrate?: boolean
}) {
  const [replay, setReplay] = useState(0)
  const [still, setStill] = useState(reducedMotion)
  useEffect(() => {
    const media = window.matchMedia('(prefers-reduced-motion: reduce)')
    const update = () => setStill(media.matches)
    media.addEventListener('change', update)
    return () => media.removeEventListener('change', update)
  }, [])
  return (
    <Button
      variant="ghost"
      className={styles.button}
      style={{ width: size, height: size }}
      aria-label={t.summary.replayStreak}
      onClick={() => setReplay(replay + 1)}
      disabled={still || !active}
    >
      <svg
        key={replay}
        viewBox="0 0 24 24"
        width={size}
        height={size}
        aria-hidden="true"
        className={cx(styles.flame, !active && styles.off)}
      >
        {!still && celebrate && (increased || replay > 0) && (
          <g fill="none" stroke="currentColor" strokeWidth=".6" className={styles.burst}>
            <circle cx="12" cy="14" r="7" className={styles.wave} />
            <g className={styles.orbit}>
              <circle cx="12" cy="13" r="9" strokeDasharray="10 47" strokeWidth="1.2" />
              <circle cx="12" cy="13" r="6.5" strokeDasharray="5 36" strokeWidth=".8" />
            </g>
            <g className={styles.spray} fill="currentColor" stroke="none">
              {[0, 45, 90, 135, 180, 225, 270, 315].map((angle) => (
                <g key={angle} transform={`rotate(${angle} 12 14)`}>
                  <ellipse cx="12" cy="10" rx=".35" ry=".9" />
                  <circle cx="12.8" cy="8" r=".25" />
                </g>
              ))}
            </g>
            <g strokeLinecap="round" className={styles.rays}>
              <line x1="12" y1="1" x2="12" y2="4" />
              <line x1="22" y1="8" x2="19" y2="9" />
              <line x1="23" y1="18" x2="20" y2="17" />
              <line x1="2" y1="8" x2="5" y2="9" />
              <line x1="1" y1="18" x2="4" y2="17" />
              <line x1="5" y1="2" x2="7" y2="5" />
              <line x1="19" y1="2" x2="17" y2="5" />
            </g>
          </g>
        )}
        <g
          className={cx(
            !still && (increased || replay > 0) && styles.ignite,
            celebrate && styles.heroIgnite,
          )}
        >
          <path
            d={flamePath}
            fillRule="evenodd"
            stroke="currentColor"
            strokeWidth="1.2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            {!still && active && (
              <animate
                attributeName="d"
                values={frames}
                dur="1.7s"
                repeatCount="indefinite"
                calcMode="spline"
                keyTimes="0;0.32;0.68;1"
                keySplines="0.4 0 0.6 1;0.4 0 0.6 1;0.4 0 0.6 1"
              />
            )}
          </path>
          {!still && (increased || replay > 0) && (
            <g className={styles.embers} stroke="none">
              <circle cx="5" cy="13" r=".65" />
              <circle cx="18" cy="11" r=".55" />
              <circle cx="14" cy="7" r=".5" />
            </g>
          )}
        </g>
      </svg>
    </Button>
  )
}
