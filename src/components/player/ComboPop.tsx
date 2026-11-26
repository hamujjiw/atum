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

/** Lama pop perayaan tampil per tier sebelum memudar tenang dengan sendirinya. */
const SHOW_MS: Record<ComboTier, number> = { 1: 1280, 2: 1520, 3: 1850 }
const LEAVE_MS = 220

type ParticleKind = 'paw' | 'petal' | 'star'

interface ParticleSpec {
  dx: number
  dy: number
  rot: number
  scale: number
  wait: number
  kind: ParticleKind
}

/** Partikel per tier: Tier 1 kilau lembut, Tier 2 kelopak + percikan, Tier 3 burst simetris bintang & nikukyū. */
const TIER_PARTICLES: Record<ComboTier, readonly ParticleSpec[]> = {
  1: [
    { dx: -102, dy: -36, rot: -18, scale: 0.9, wait: 150, kind: 'paw' },
    { dx: 104, dy: -28, rot: 22, scale: 0.95, wait: 220, kind: 'star' },
    { dx: 84, dy: 42, rot: -14, scale: 0.78, wait: 290, kind: 'star' },
  ],
  2: [
    { dx: -124, dy: -46, rot: -26, scale: 1, wait: 110, kind: 'paw' },
    { dx: 126, dy: -42, rot: 28, scale: 1, wait: 150, kind: 'star' },
    { dx: -134, dy: 18, rot: -48, scale: 0.92, wait: 190, kind: 'petal' },
    { dx: 136, dy: 22, rot: 46, scale: 0.92, wait: 230, kind: 'petal' },
    { dx: -74, dy: -76, rot: 18, scale: 0.84, wait: 260, kind: 'star' },
    { dx: 78, dy: 64, rot: -20, scale: 0.86, wait: 300, kind: 'petal' },
  ],
  3: [
    { dx: 0, dy: -98, rot: 0, scale: 1.08, wait: 90, kind: 'paw' },
    { dx: -106, dy: -70, rot: -24, scale: 1.04, wait: 120, kind: 'star' },
    { dx: 106, dy: -70, rot: 24, scale: 1.04, wait: 120, kind: 'star' },
    { dx: -144, dy: -4, rot: -32, scale: 0.98, wait: 165, kind: 'paw' },
    { dx: 144, dy: -4, rot: 32, scale: 0.98, wait: 165, kind: 'paw' },
    { dx: -112, dy: 62, rot: -42, scale: 0.9, wait: 210, kind: 'petal' },
    { dx: 112, dy: 62, rot: 42, scale: 0.9, wait: 210, kind: 'petal' },
    { dx: 0, dy: 82, rot: 180, scale: 0.88, wait: 250, kind: 'star' },
  ],
}

/** Siluet tapak kucing nikukyū (肉球) ringan khas atum. */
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

function SparkShape({ kind }: { kind: ParticleKind }) {
  if (kind === 'paw') return <NikukyuIcon size={18} />
  if (kind === 'petal') {
    return (
      <svg viewBox="0 0 20 20" width={16} height={16} fill="currentColor" aria-hidden="true">
        <path d="M10 1.5C13.8 4.8 16.5 8.5 16.5 12.2 16.5 15.8 13.6 18.5 10 18.5 8.8 18.5 7.9 17.9 10 15.6 12.1 17.9 11.2 18.5 10 18.5 6.4 18.5 3.5 15.8 3.5 12.2 3.5 8.5 6.2 4.8 10 1.5Z" />
      </svg>
    )
  }
  return (
    <svg viewBox="0 0 20 20" width={17} height={17} fill="currentColor" aria-hidden="true">
      <path d="M10 1.2L12.3 7.7L18.8 10L12.3 12.3L10 18.8L7.7 12.3L1.2 10L7.7 7.7Z" />
    </svg>
  )
}

interface ComboBadgeProps {
  count: number
  /** Mode micro-burst ringan tanpa backdrop penuh (untuk kelipatan kombo di atas layar soal). */
  compact?: boolean
  className?: string
}

/**
 * Lencana pill kombo bertingkat (Tier 1 coral/amber, Tier 2 vermilion torii, Tier 3 emas koban).
 * Selalu `pointer-events: none` bila di-render mandiri agar tidak pernah menghalangi ketukan soal/tombol.
 */
export function ComboBadge({ count, compact = false, className }: ComboBadgeProps) {
  const tier: ComboTier = comboTierFor(count) ?? 1
  const particles = TIER_PARTICLES[tier]

  return (
    <div
      className={cx(styles.stage, compact && styles.compactStage, className)}
      data-tier={tier}
      aria-hidden="true"
    >
      {tier >= 2 && <span className={styles.ring} />}
      {tier === 3 && <span className={cx(styles.ring, styles.ringOuter)} />}

      <div className={styles.particles}>
        {particles.map((item, index) => (
          <span
            key={index}
            className={cx(styles.particle, styles[`particle_${item.kind}`])}
            style={
              {
                '--dx': `${item.dx}px`,
                '--dy': `${item.dy}px`,
                '--rot': `${item.rot}deg`,
                '--sc': item.scale,
                '--wait': `${item.wait}ms`,
              } as CSSProperties
            }
          >
            <SparkShape kind={item.kind} />
          </span>
        ))}
      </div>

      <div className={styles.badge}>
        <span className={styles.sheen} />
        <span className={styles.emblem}>
          <NikukyuIcon size={compact ? 16 : 20} />
        </span>
        <span className={styles.copy}>
          <span className={styles.topRow}>
            <Jp className={styles.word}>{t.comboPop.tierWord[tier]}</Jp>
            {!compact && <span className={styles.tag}>{t.comboPop.tierTag[tier]}</span>}
          </span>
          <span className={styles.mainRow}>
            <span className={styles.burstLabel}>{t.lesson.comboBurst(count)}</span>
          </span>
        </span>
        <span className={styles.countPill}>
          <span className={styles.countTimes}>×</span>
          <span className={styles.countNum}>{count}</span>
        </span>
      </div>
    </div>
  )
}

interface ComboPillProps {
  count: number
  atPercent: number
  className?: string
}

/**
 * Pil indikator kombo langsung di atas ujung bilah kemajuan latihan (`pointer-events: none`).
 * Berevolusi otomatis mengikuti Tier 1 (2–4×), Tier 2 (5–9×), dan Tier 3 (10×+).
 */
export function ComboPill({ count, atPercent, className }: ComboPillProps) {
  const tier = comboTierFor(count)
  if (!tier) return null

  return (
    <span
      className={cx(styles.pill, className)}
      data-tier={tier}
      style={{ '--at': `${Math.round(atPercent)}%` } as CSSProperties}
      aria-label={t.lesson.combo(count)}
    >
      <NikukyuIcon size={11} className={styles.pillIcon} />
      <span className={styles.pillText}>{t.lesson.comboLabel(count)}</span>
    </span>
  )
}

interface ComboPopProps {
  /** Mendukung angka kombo berapa saja (mis. 3, 5, 10, 15) untuk eskalasi 3 tier. */
  page: number
  /** Set tertentu untuk halaman tinjauan. Tanpa ini, dipakai set pengguna. */
  wear?: SetId | null
  onDone: () => void
}

/**
 * Perayaan kombo bertingkat: lencana washi organik + kucing melompat ceria sesuai eskalasi streak.
 * Seluruh elemen visual menggunakan `pointer-events: none` dan pendengar klik global untuk menutup cepat,
 * sehingga tidak pernah mengunci atau menghalangi interaksi pengguna.
 */
export function ComboPop({ page, wear: shown, onDone }: ComboPopProps) {
  const worn = useWear()
  const wear = shown === undefined ? worn : shown
  const tier: ComboTier = comboTierFor(page) ?? 1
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

  // Ketukan di mana saja pada layar menutup perayaan lebih cepat tanpa menghalangi klik elemen di bawahnya.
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
      data-leaving={leaving || undefined}
    >
      <p className="sr-only" role="status">
        {t.lesson.comboBurst(page)}
      </p>
      <div className={styles.halo} aria-hidden="true" />
      <div className={styles.pop} aria-hidden="true">
        <ComboBadge count={page} />
        <span className={styles.cat}>
          <span className={styles.jump}>
            <Cat
              wear={wear}
              mood={tier === 1 ? 'happy' : 'cheer'}
              reaction="combo"
              size="100%"
              headband={!wear}
              label=""
            />
          </span>
        </span>
      </div>
    </div>
  )
}
