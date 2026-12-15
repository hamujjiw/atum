import { useEffect, useRef, useState, type CSSProperties } from 'react'
import { Cat, Jp } from '@/components/ui'
import { comboTierFor, type ComboTier } from '@/domain/combo'
import type { SetId } from '@/domain/costume'
import { useWear } from '@/hooks/useMascot'
import { cx } from '@/lib/cx'
import { reducedMotion } from '@/lib/motion'
import { audioService } from '@/services'
import { t } from '@/strings'
import styles from './ComboPop.module.css'

/** Lama perayaan tampil sebelum menutup otomatis (1350ms untuk 5×, 1650ms untuk 10×+). */
const SHOW_MS: Record<ComboTier, number> = { 1: 1250, 2: 1350, 3: 1650 }
const LEAVE_MS = 210

type ConfettiShape = 'ribbon' | 'dot' | 'paw'
type ConfettiTone = 'gold' | 'streak' | 'primary' | 'success' | 'accent'

interface ConfettiSpec {
  x0: number
  peakX: number
  peakY: number
  endX: number
  endY: number
  rot: number
  flip: number
  delay: number
  duration: number
  shape: ConfettiShape
  tone: ConfettiTone
}

const IMPACT_ANGLES = [-150, -118, -86, -54, -22, 16, 164, 198] as const

const CONFETTI_5: readonly ConfettiSpec[] = [
  {
    x0: -18,
    peakX: -96,
    peakY: -138,
    endX: -134,
    endY: 18,
    rot: -210,
    flip: 360,
    delay: 110,
    duration: 920,
    shape: 'ribbon',
    tone: 'gold',
  },
  {
    x0: 18,
    peakX: 98,
    peakY: -142,
    endX: 136,
    endY: 22,
    rot: 225,
    flip: -360,
    delay: 120,
    duration: 940,
    shape: 'ribbon',
    tone: 'streak',
  },
  {
    x0: -8,
    peakX: -62,
    peakY: -168,
    endX: -88,
    endY: -4,
    rot: -160,
    flip: 280,
    delay: 140,
    duration: 900,
    shape: 'dot',
    tone: 'success',
  },
  {
    x0: 10,
    peakX: 66,
    peakY: -164,
    endX: 92,
    endY: -2,
    rot: 175,
    flip: -280,
    delay: 150,
    duration: 920,
    shape: 'dot',
    tone: 'primary',
  },
  {
    x0: -26,
    peakX: -124,
    peakY: -94,
    endX: -158,
    endY: 56,
    rot: -240,
    flip: 320,
    delay: 165,
    duration: 960,
    shape: 'paw',
    tone: 'streak',
  },
  {
    x0: 26,
    peakX: 124,
    peakY: -98,
    endX: 156,
    endY: 54,
    rot: 235,
    flip: -320,
    delay: 175,
    duration: 960,
    shape: 'paw',
    tone: 'gold',
  },
  {
    x0: -14,
    peakX: -40,
    peakY: -154,
    endX: -56,
    endY: 12,
    rot: 190,
    flip: 300,
    delay: 195,
    duration: 880,
    shape: 'ribbon',
    tone: 'primary',
  },
  {
    x0: 14,
    peakX: 44,
    peakY: -150,
    endX: 62,
    endY: 16,
    rot: -185,
    flip: -300,
    delay: 205,
    duration: 880,
    shape: 'ribbon',
    tone: 'success',
  },
  {
    x0: -32,
    peakX: -112,
    peakY: -56,
    endX: -142,
    endY: 88,
    rot: -140,
    flip: 240,
    delay: 225,
    duration: 940,
    shape: 'dot',
    tone: 'gold',
  },
  {
    x0: 32,
    peakX: 112,
    peakY: -58,
    endX: 144,
    endY: 86,
    rot: 150,
    flip: -240,
    delay: 235,
    duration: 940,
    shape: 'dot',
    tone: 'accent',
  },
]

const CONFETTI_10: readonly ConfettiSpec[] = [
  ...CONFETTI_5,
  {
    x0: 0,
    peakX: -16,
    peakY: -192,
    endX: -28,
    endY: -18,
    rot: 280,
    flip: 420,
    delay: 95,
    duration: 1080,
    shape: 'paw',
    tone: 'gold',
  },
  {
    x0: 0,
    peakX: 20,
    peakY: -188,
    endX: 34,
    endY: -14,
    rot: -270,
    flip: -420,
    delay: 105,
    duration: 1080,
    shape: 'ribbon',
    tone: 'streak',
  },
  {
    x0: -22,
    peakX: -146,
    peakY: -124,
    endX: -182,
    endY: 42,
    rot: -310,
    flip: 450,
    delay: 185,
    duration: 1120,
    shape: 'ribbon',
    tone: 'accent',
  },
  {
    x0: 22,
    peakX: 148,
    peakY: -128,
    endX: 184,
    endY: 44,
    rot: 315,
    flip: -450,
    delay: 195,
    duration: 1120,
    shape: 'ribbon',
    tone: 'gold',
  },
  {
    x0: -12,
    peakX: -82,
    peakY: -182,
    endX: -114,
    endY: 26,
    rot: 260,
    flip: 380,
    delay: 290,
    duration: 1080,
    shape: 'paw',
    tone: 'primary',
  },
  {
    x0: 12,
    peakX: 84,
    peakY: -178,
    endX: 118,
    endY: 30,
    rot: -255,
    flip: -380,
    delay: 305,
    duration: 1080,
    shape: 'paw',
    tone: 'success',
  },
  {
    x0: -28,
    peakX: -136,
    peakY: -78,
    endX: -170,
    endY: 92,
    rot: -220,
    flip: 340,
    delay: 340,
    duration: 1100,
    shape: 'ribbon',
    tone: 'success',
  },
  {
    x0: 28,
    peakX: 136,
    peakY: -76,
    endX: 172,
    endY: 94,
    rot: 230,
    flip: -340,
    delay: 355,
    duration: 1100,
    shape: 'ribbon',
    tone: 'streak',
  },
]

/** Siluet tapak kucing nikukyū (肉球) crisp khas atum. */
export function NikukyuIcon({ size = 16, className }: { size?: number; className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      width={size}
      height={size}
      fill="currentColor"
      className={className}
      aria-hidden="true"
      focusable="false"
    >
      <ellipse cx="6.2" cy="9.2" rx="2.1" ry="2.8" transform="rotate(-24 6.2 9.2)" />
      <ellipse cx="10.1" cy="6.2" rx="2.15" ry="2.95" transform="rotate(-8 10.1 6.2)" />
      <ellipse cx="13.9" cy="6.2" rx="2.15" ry="2.95" transform="rotate(8 13.9 6.2)" />
      <ellipse cx="17.8" cy="9.2" rx="2.1" ry="2.8" transform="rotate(24 17.8 9.2)" />
      <path d="M12 10.6c2.8 0 5.1 1.5 6.4 3.8.8 1.4 1.2 2.5 1.2 3.9 0 1.9-1.4 3.1-3.1 3.1-1.2 0-2.1-.6-3-.6-.6.6-1.5.9-1.5.9s-.9-.3-1.5-.9c-.9 0-1.8.6-3 .6-1.7 0-3.1-1.2-3.1-3.1 0-1.4.4-2.5 1.2-3.9 1.3-2.3 3.6-3.8 6.4-3.8z" />
    </svg>
  )
}

interface ComboPopProps {
  /** Angka kombo beruntun (mis. 5, 10, 15). */
  page: number
  /** Set kostum tertentu untuk halaman tinjauan. Tanpa ini, dipakai set pengguna. */
  wear?: SetId | null
  onDone: () => void
}

/**
 * Perayaan milestone kombo bergaya Duolingo: karakter kucing atum sebagai bintang utama
 * dengan lompatan squash-and-stretch, tipografi kinetik 3D tajam, garis ledakan, dan konfeti parabolik.
 * Nol aura blur, selalu `pointer-events: none` + ketuk di mana saja untuk lewati cepat.
 */
export function ComboPop({ page, wear: shown, onDone }: ComboPopProps) {
  const worn = useWear()
  const wear = shown === undefined ? worn : shown
  const tier: ComboTier = comboTierFor(page) ?? 2
  const mega = page >= 10
  const confetti = mega ? CONFETTI_10 : CONFETTI_5
  const [leaving, setLeaving] = useState(false)
  const done = useRef(onDone)

  useEffect(() => {
    done.current = onDone
  })

  useEffect(() => {
    audioService.cue('combo')
  }, [])

  useEffect(() => {
    const timer = leaving
      ? window.setTimeout(() => done.current(), reducedMotion() ? 0 : LEAVE_MS)
      : window.setTimeout(() => setLeaving(true), SHOW_MS[tier])
    return () => window.clearTimeout(timer)
  }, [leaving, tier])

  // Ketuk di mana saja menutup perayaan lebih cepat tanpa memblokir elemen di bawahnya.
  useEffect(() => {
    if (leaving) return
    let armed = false
    const arm = window.setTimeout(() => {
      armed = true
    }, 60)
    const dismiss = () => {
      if (armed) setLeaving(true)
    }
    window.addEventListener('pointerdown', dismiss, { passive: true })
    return () => {
      window.clearTimeout(arm)
      window.removeEventListener('pointerdown', dismiss)
    }
  }, [leaving])

  return (
    <div
      className={styles.overlay}
      data-page={page}
      data-tier={tier}
      data-mega={mega || undefined}
      data-leaving={leaving || undefined}
    >
      <p className="sr-only" role="status">
        {t.comboPop.inARow(page)}
      </p>

      <div className={styles.stage} aria-hidden="true">
        <div className={styles.callout}>
          <div className={styles.calloutRow}>
            <span className={styles.bigCount}>{page}</span>
            <div className={styles.calloutCopy}>
              <Jp className={styles.jpWord}>{t.comboPop.tierWord[tier]}</Jp>
              <span className={styles.headline}>{t.comboPop.inARow(page)}</span>
            </div>
          </div>
          <span className={styles.bubbleTail} />
        </div>

        <div className={styles.catArena}>
          <div className={styles.impactLines}>
            {IMPACT_ANGLES.map((angle, index) => (
              <span
                key={angle}
                className={cx(styles.ray, index % 2 === 1 && styles.rayAlt)}
                style={{ '--ang': `${angle}deg` } as CSSProperties}
              />
            ))}
          </div>

          <div className={styles.confettiField}>
            {confetti.map((piece, index) => (
              <span
                key={index}
                className={cx(
                  styles.confetti,
                  styles[`shape_${piece.shape}`],
                  styles[`tone_${piece.tone}`],
                )}
                style={
                  {
                    '--x0': `${piece.x0}px`,
                    '--px': `${piece.peakX}px`,
                    '--py': `${piece.peakY}px`,
                    '--ex': `${piece.endX}px`,
                    '--ey': `${piece.endY}px`,
                    '--rot': `${piece.rot}deg`,
                    '--flip': `${piece.flip}deg`,
                    '--delay': `${piece.delay}ms`,
                    '--dur': `${piece.duration}ms`,
                  } as CSSProperties
                }
              >
                {piece.shape === 'paw' && <NikukyuIcon size={14} />}
              </span>
            ))}
          </div>

          <span className={styles.groundShadow} />

          <span className={styles.catWrap}>
            <Cat
              wear={wear}
              mood="cheer"
              expression="starry"
              reaction="combo"
              size="100%"
              headband={!wear}
              label=""
            />
          </span>
        </div>
      </div>
    </div>
  )
}
