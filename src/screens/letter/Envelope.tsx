import { useId, type CSSProperties } from 'react'
import { Cat, Icon, PAW_PAD } from '@/components/ui'
import { PAW_TOES } from '@/components/ui/pawShape'
import type { LetterSender } from '@/domain/letters'
import { cx } from '@/lib/cx'
import { CityStamp } from './CityStamp'
import styles from './Envelope.module.css'

interface EnvelopeProps {
  sender: LetterSender
  /** Kota pengirim, untuk perangko dan cap pos; tanpa kota, perangkonya wajah pengirim. */
  place?: string
  /** Urutan buka: segel lepas, tutup berbalik, kertas naik. */
  opening?: boolean
  /** Goyangan kecil dengan jeda sampai amplop diketuk. */
  float?: boolean
  /** Sudah dibuka (di Profil): tanpa segel, tutup terbuka. */
  open?: boolean
  size?: number
  className?: string
}

const SEAL_POINTS = Array.from({ length: 14 }, (_, index) => {
  const angle = (index / 14) * Math.PI * 2
  const radius = index % 2 === 0 ? 24 : 21
  return `${(25 + Math.cos(angle) * radius).toFixed(1)},${(25 + Math.sin(angle) * radius).toFixed(1)}`
}).join(' ')

/**
 * Amplop dari SVG: hanya siluet luar yang bergaris (`--env-ink`), lipatan dibedakan lewat tiga nada krem,
 * dengan segel cap lilin berpaw dan perangko bergambar wajah pengirim.
 */
export function Envelope({
  sender,
  place,
  opening = false,
  float = false,
  open = false,
  size = 248,
  className,
}: EnvelopeProps) {
  const clip = useId()
  const band =
    sender === 'mochi'
      ? 'var(--letter-band-edge-mochi)'
      : `var(--letter-band-${sender === 'bersama' ? 'atum' : sender})`
  return (
    <span
      className={cx(
        styles.envelope,
        opening && styles.opening,
        open && styles.opened,
        float && styles.float,
        className,
      )}
      style={{ '--w': `${size}px`, '--band': band } as CSSProperties}
      aria-hidden="true"
    >
      <svg className={styles.back} viewBox="0 0 248 166" focusable="false">
        <rect x="2" y="2" width="244" height="162" rx="14" fill="var(--env-mid)" />
      </svg>
      <span className={styles.paper}>
        <span className={styles.paperBand} />
        <span className={styles.paperLines} />
      </span>
      <svg className={styles.front} viewBox="0 0 248 166" focusable="false">
        <clipPath id={clip}>
          <rect x="2" y="2" width="244" height="162" rx="14" />
        </clipPath>
        <g clipPath={`url(#${clip})`}>
          <path
            d="M2 16 L124 98 L246 16 V150 a14 14 0 0 1 -14 14 H16 a14 14 0 0 1 -14 -14 Z"
            fill="var(--env-light)"
          />
          <path d="M2 16 L124 100 L2 164 Z" fill="var(--env)" />
          <path d="M246 16 L124 100 L246 164 Z" fill="var(--env)" />
          <path d="M2 164 L124 90 L246 164 Z" fill="var(--env-mid)" />
        </g>
        <path
          d="M22 130 H72 M22 140 H56"
          stroke="var(--letter-edge)"
          strokeWidth="3"
          strokeLinecap="round"
        />
        <rect
          x="2"
          y="2"
          width="244"
          height="162"
          rx="14"
          fill="none"
          stroke="var(--env-ink)"
          strokeWidth="3.6"
        />
      </svg>
      <span className={styles.flap}>
        <svg viewBox="0 0 248 112" focusable="false">
          <path
            d="M16 2 H232 a14 14 0 0 1 13 19 L130 106 a10 10 0 0 1 -12 0 L3 21 a14 14 0 0 1 13 -19 Z"
            fill="var(--env-light)"
            stroke="var(--env-ink)"
            strokeWidth="3.6"
            strokeLinejoin="round"
          />
        </svg>
        <svg viewBox="0 0 248 112" focusable="false" className={styles.flapIn}>
          <path
            d="M16 2 H232 a14 14 0 0 1 13 19 L130 106 a10 10 0 0 1 -12 0 L3 21 a14 14 0 0 1 13 -19 Z"
            fill="var(--env-in)"
            stroke="var(--env-ink)"
            strokeWidth="3.6"
            strokeLinejoin="round"
          />
        </svg>
      </span>
      {place ? (
        <CityStamp place={place} className={styles.cityStamp} />
      ) : (
        <span className={styles.stamp}>
          <span className={styles.stampFace}>
            {sender === 'bersama' ? (
              <Icon name="user" size={22} />
            ) : (
              <Cat mascot={sender} face size={32} animated={false} label="" />
            )}
          </span>
        </span>
      )}
      <svg className={styles.seal} viewBox="0 0 50 50" focusable="false">
        <polygon
          points={SEAL_POINTS}
          fill="var(--color-primary)"
          stroke="var(--color-primary-dark)"
          strokeWidth="2"
          strokeLinejoin="round"
        />
        <circle
          cx="25"
          cy="25"
          r="16"
          fill="none"
          stroke="var(--letter-seal-ring)"
          strokeWidth="1.5"
        />
        <g transform="translate(13 13) scale(0.38)" fill="var(--letter-seal-ink)">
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
      </svg>
    </span>
  )
}
