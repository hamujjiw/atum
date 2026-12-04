import { useEffect, useState } from 'react'
import { Button } from '@/components/ui'
import { PAW_PAD, PAW_TOES } from '@/components/ui/pawShape'
import { cx } from '@/lib/cx'
import { reducedMotion } from '@/lib/motion'
import { t } from '@/strings'
import styles from './StreakFlame.module.css'

const padFrames = [
  PAW_PAD,
  'M32 28.6C38.7 28.6 43.8 32.5 47.4 37.8 49.9 41.5 52 44.7 52 48.8 52 53.4 48.8 56.5 44.7 56.5 41.6 56.5 40 55 37.8 55 36.3 56.8 34.3 57.8 32 57.8S27.7 56.8 26.2 55C24 55 22.4 56.5 19.3 56.5 15.2 56.5 12 53.4 12 48.8 12 44.7 14.1 41.5 16.6 37.8 20.2 32.5 25.3 28.6 32 28.6z',
  'M32 30.8C38.3 30.8 43.2 34.1 46.7 39 49.1 42.3 51.1 45.2 51.1 49.2 51.1 53.6 48.2 56.5 44.3 56.5 41.4 56.5 40 55 37.8 55 36.3 56.8 34.3 57.8 32 57.8S27.7 56.8 26.2 55C24 55 22.6 56.5 19.7 56.5 15.8 56.5 12.9 53.6 12.9 49.2 12.9 45.2 14.9 42.3 17.3 39 20.8 34.1 25.7 30.8 32 30.8z',
  PAW_PAD,
].join(';')

/** Cap jejak paw asli ATUM dengan napas halus; durasi dan aturan gerak sama seperti nyala sebelumnya. */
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
        viewBox="4 8 56 54"
        width={size}
        height={size}
        aria-hidden="true"
        className={cx(styles.flame, celebrate && styles.locked, !active && styles.off)}
      >
        <g
          className={cx(
            !still && (increased || replay > 0) && styles.ignite,
            celebrate && styles.heroIgnite,
          )}
        >
          <path d={PAW_PAD}>
            {!still && active && (
              <animate
                attributeName="d"
                values={padFrames}
                dur="1.7s"
                repeatCount="indefinite"
                calcMode="spline"
                keyTimes="0;0.32;0.68;1"
                keySplines="0.4 0 0.6 1;0.4 0 0.6 1;0.4 0 0.6 1"
              />
            )}
          </path>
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
          {!still && !celebrate && (increased || replay > 0) && (
            <g className={styles.embers} stroke="none">
              <circle cx="9" cy="17" r="1.4" />
              <circle cx="55" cy="16" r="1.2" />
              <circle cx="32" cy="11.5" r="1.1" />
            </g>
          )}
        </g>
      </svg>
    </Button>
  )
}
