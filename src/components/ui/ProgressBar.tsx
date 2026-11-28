import type { CSSProperties } from 'react'
import { cx } from '@/lib/cx'
import styles from './ProgressBar.module.css'

interface ProgressBarProps {
  value: number
  label: string
  valueText?: string
  tone?: 'success' | 'primary' | 'gold'
  /** Naikkan angkanya untuk memicu kilau & percikan ujung bar, misalnya setiap jawaban benar. */
  flash?: number
  /** Jumlah benar beruntun untuk eskalasi visual bar bergaya Duolingo (5+ oranye-emas, 10+ emas berkilau). */
  combo?: number
  /** Bagian pelajaran yang terpisah; tanpa ini tetap satu bilah. */
  segments?: number
  className?: string
}

type SparkSpec = {
  angle: number
  dist: number
  kind: 'ray' | 'dot' | 'star'
  tone: 'a' | 'b' | 'c'
  delay: number
  size: number
}

const BASE_SPARKS: readonly SparkSpec[] = [
  { angle: -72, dist: 22, kind: 'ray', tone: 'a', delay: 0, size: 9 },
  { angle: -34, dist: 26, kind: 'dot', tone: 'b', delay: 20, size: 5 },
  { angle: 0, dist: 28, kind: 'ray', tone: 'a', delay: 10, size: 10 },
  { angle: 34, dist: 26, kind: 'dot', tone: 'c', delay: 25, size: 5 },
  { angle: 72, dist: 22, kind: 'ray', tone: 'b', delay: 15, size: 9 },
  { angle: -110, dist: 19, kind: 'dot', tone: 'c', delay: 30, size: 4 },
]

const HOT_SPARKS: readonly SparkSpec[] = [
  { angle: -86, dist: 28, kind: 'ray', tone: 'a', delay: 0, size: 11 },
  { angle: -48, dist: 32, kind: 'star', tone: 'b', delay: 18, size: 9 },
  { angle: -16, dist: 34, kind: 'ray', tone: 'c', delay: 8, size: 12 },
  { angle: 16, dist: 34, kind: 'dot', tone: 'a', delay: 22, size: 6 },
  { angle: 48, dist: 32, kind: 'star', tone: 'b', delay: 16, size: 9 },
  { angle: 86, dist: 28, kind: 'ray', tone: 'a', delay: 10, size: 11 },
  { angle: -124, dist: 22, kind: 'dot', tone: 'c', delay: 28, size: 5 },
]

const EPIC_SPARKS: readonly SparkSpec[] = [
  { angle: -96, dist: 32, kind: 'ray', tone: 'a', delay: 0, size: 12 },
  { angle: -60, dist: 36, kind: 'star', tone: 'b', delay: 14, size: 11 },
  { angle: -26, dist: 38, kind: 'ray', tone: 'c', delay: 6, size: 13 },
  { angle: 0, dist: 40, kind: 'star', tone: 'a', delay: 12, size: 11 },
  { angle: 26, dist: 38, kind: 'ray', tone: 'b', delay: 18, size: 13 },
  { angle: 60, dist: 36, kind: 'star', tone: 'c', delay: 22, size: 11 },
  { angle: 96, dist: 32, kind: 'ray', tone: 'a', delay: 10, size: 12 },
  { angle: 128, dist: 24, kind: 'dot', tone: 'b', delay: 26, size: 5 },
]

export function ProgressBar({
  value,
  label,
  valueText,
  tone = 'success',
  flash = 0,
  combo = 0,
  segments = 1,
  className,
}: ProgressBarProps) {
  const clamped = Math.min(1, Math.max(0, value))
  const percent = Math.round(clamped * 100)
  const parts = Math.max(1, Math.round(segments))
  const level = combo >= 10 ? 'epic' : combo >= 5 ? 'hot' : 'base'
  const effectiveTone = level === 'epic' ? 'epic' : level === 'hot' ? 'hot' : tone
  const sparks = level === 'epic' ? EPIC_SPARKS : level === 'hot' ? HOT_SPARKS : BASE_SPARKS

  const fill = (fraction: number) => {
    const widthPct = Math.min(1, Math.max(0, fraction)) * 100
    return (
      <div
        className={cx(
          styles.fill,
          styles[effectiveTone],
          fraction <= 0 && styles.empty,
          level !== 'base' && styles.heated,
        )}
        style={{ width: `${widthPct}%` }}
      >
        <span className={styles.gloss} aria-hidden="true" />
        {level !== 'base' && <span className={styles.sheen} aria-hidden="true" />}
        {flash > 0 && <span key={flash} className={styles.flash} aria-hidden="true" />}
        {level !== 'base' && fraction > 0.04 && (
          <span className={styles.tipGlint} aria-hidden="true" />
        )}
      </div>
    )
  }

  return (
    <div
      className={cx(styles.root, parts > 1 && styles.segmented, className)}
      data-combo-level={level}
      role="progressbar"
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={percent}
      aria-valuetext={valueText}
    >
      {parts === 1 ? (
        <>
          <div className={styles.track}>{fill(clamped)}</div>
          {flash > 0 && clamped > 0 && (
            <span
              key={flash}
              className={styles.tipBurst}
              style={{ left: `clamp(14px, ${clamped * 100}%, 100%)` }}
              aria-hidden="true"
            >
              {sparks.map((spark, index) => (
                <span
                  key={index}
                  className={cx(
                    styles.spark,
                    styles[`spark_${spark.kind}`],
                    styles[`sparkTone_${spark.tone}`],
                  )}
                  style={
                    {
                      '--ang': `${spark.angle}deg`,
                      '--dist': `${spark.dist}px`,
                      '--sz': `${spark.size}px`,
                      '--wait': `${spark.delay}ms`,
                    } as CSSProperties
                  }
                />
              ))}
            </span>
          )}
        </>
      ) : (
        Array.from({ length: parts }, (_, index) => (
          <div className={styles.segment} key={index}>
            {fill(value * parts - index)}
          </div>
        ))
      )}
    </div>
  )
}
