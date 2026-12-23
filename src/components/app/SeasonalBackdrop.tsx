import { useEffect, useRef, type CSSProperties } from 'react'
import { useSeasonScene } from '@/hooks/useSeasonScene'
import { useSceneNight } from '@/hooks/useSceneNight'
import { cx } from '@/lib/cx'
import { seasonArt, type ScenePart } from './season/art'
import styles from './SeasonalBackdrop.module.css'

function Art({
  part,
  className,
  style,
}: {
  part: ScenePart
  className?: string
  style?: CSSProperties
}) {
  const { season, night } = useSeasonScene()
  const art = seasonArt(season, night, part)
  if (!art) return null
  return (
    <span
      className={cx(styles.art, className)}
      style={style}
      dangerouslySetInnerHTML={{ __html: art }}
    />
  )
}

const DRIFT = ['drift0', 'drift1', 'drift2', 'drift3'] as const

function Drift() {
  return (
    <div className={styles.drift}>
      {DRIFT.map((part, index) => (
        <span key={part} className={styles.fall} style={{ '--i': index } as CSSProperties}>
          <Art part={part} className={styles.sway} />
        </span>
      ))}
    </div>
  )
}

function Bough() {
  return (
    <div className={styles.bough}>
      <Art part="pendant" className={styles.pendant} />
      <Art part="pendantSmall" className={cx(styles.pendant, styles.pendantSmall)} />
      <Art part="bough" />
    </div>
  )
}

function Fireworks() {
  return (
    <>
      <Art part="firework" className={styles.firework} />
      <Art part="fireworkSmall" className={cx(styles.firework, styles.fireworkSmall)} />
    </>
  )
}

/** Padang tempat kucing Sambutan duduk: datar di HP, bukit yang memudar di desktop. */
export function SeasonalMeadow({ className }: { className?: string }) {
  return (
    <div
      className={cx(styles.meadow, className)}
      data-night={useSceneNight() || undefined}
      aria-hidden="true"
    >
      <div className={styles.ground} />
      <Art part="horizon" className={styles.horizon} />
      <Art part="left" className={styles.left} />
      <Art part="right" className={styles.right} />
      <Fireworks />
      <Art part="hill" className={styles.hill} />
      <Art part="fallen" className={styles.fallen} />
      <Art part="tree" className={styles.tree} />
      <div className={styles.treat}>
        <Art part="reeds" className={cx(styles.treatReeds, styles.reeds)} />
        <Art part="treat" />
      </div>
    </div>
  )
}

/** Gundukan rumput atau salju di garis potong badan kucing. */
export function GrassTuft({ className }: { className?: string }) {
  return <Art part="tuft" className={className} />
}

/** Pemandangan di belakang isi: `full` (panel Masuk), `meadow` (Sambutan), `profile` (pita Profil), `splash` (pembuka). */
export function SeasonalBackdrop({
  variant = 'full',
  intro = false,
}: {
  variant?: 'full' | 'meadow' | 'profile' | 'splash'
  /** Sambutan sedang memutar pembuka: dahan masuk menyusul logo. */
  intro?: boolean
}) {
  const { season, night, style } = useSeasonScene()
  const backdrop = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const element = backdrop.current
    if (!element) return
    let visible = true
    const pause = () => {
      element.dataset.paused = String(document.hidden || !visible)
    }
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry) return
      visible = entry.isIntersecting
      pause()
    })
    observer.observe(element)
    document.addEventListener('visibilitychange', pause)
    pause()
    return () => {
      observer.disconnect()
      document.removeEventListener('visibilitychange', pause)
    }
  }, [])

  return (
    <div
      ref={backdrop}
      className={styles.backdrop}
      style={style}
      data-season={season}
      data-night={night || undefined}
      data-variant={variant}
      data-intro={intro || undefined}
      aria-hidden="true"
    >
      <Art part="moon" className={styles.moon} />
      <Art part="stars" className={styles.stars} />
      <Art part="twinkle" className={cx(styles.stars, styles.twinkle)} />
      {variant === 'profile' && (
        <>
          <Art part="cloudNear" className={cx(styles.cloud, styles.cloudNear)} />
          <Art part="cloudFar" className={cx(styles.cloud, styles.cloudFar)} />
          <Art part="land" className={styles.land} />
          <Art part="offeringReeds" className={cx(styles.land, styles.reeds)} />
          <Art part="offering" className={styles.land} />
        </>
      )}
      <div className={styles.paper} />
      {variant !== 'meadow' && <Fireworks />}
      {variant === 'profile' ? (
        <Art part="fireflies" className={cx(styles.land, styles.fireflies)} />
      ) : (
        <Bough />
      )}
      <Drift />
    </div>
  )
}
