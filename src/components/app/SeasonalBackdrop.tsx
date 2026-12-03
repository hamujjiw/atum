import { useEffect, useRef, type CSSProperties, type ReactNode } from 'react'
import type { Season } from '@/domain/japanSeason'
import { useJapanSeason } from '@/hooks/useJapanSeason'
import { cx } from '@/lib/cx'
import styles from './SeasonalBackdrop.module.css'

/*
 * Pemandangan musim yang sederhana: langit bergradasi, ranting di pojok, partikel yang jatuh pelan, dan
 * (di Sambutan serta Profil) satu bukit bergaris dengan satu pohon. Semua bentuk bergaris tepi setebal garis
 * kucing supaya satu gaya dengan maskot. Warna hanya dari variabel musim di CSS.
 */

const BLOSSOM_PETAL = 'M0 1C-15-4-20-20-10-27L-3-25 0-31C13-28 15-10 0 1Z'
const MAPLE =
  'M0 15-10 23-11 9-29 8-23-1-37-19-16-15-17-30-7-22 0-47 7-22 17-30 16-15 37-19 23-1 29 8 11 9 10 23Z'

function Blossom({
  x,
  y,
  scale,
  turn = 0,
}: {
  x: number
  y: number
  scale: number
  turn?: number
}) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${turn}) scale(${scale})`}>
      {[0, 72, 144, 216, 288].map((angle) => (
        <path
          key={angle}
          transform={`rotate(${angle})`}
          d={BLOSSOM_PETAL}
          fill="var(--season-flora)"
          stroke="var(--season-ink)"
          strokeWidth="1.6"
        />
      ))}
      <circle r="4.5" fill="var(--season-flora-core)" />
    </g>
  )
}

function Maple({
  x,
  y,
  scale,
  turn = 0,
  tone = 'var(--season-flora)',
}: {
  x: number
  y: number
  scale: number
  turn?: number
  tone?: string
}) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${turn}) scale(${scale})`}>
      <path
        d={MAPLE}
        fill={tone}
        stroke="var(--season-ink)"
        strokeWidth="2.4"
        strokeLinejoin="round"
      />
      <path
        d="M0 32V-29M0 9-21-11M0 9 21-11"
        fill="none"
        stroke="var(--season-ink)"
        strokeWidth="1.6"
        opacity=".5"
      />
    </g>
  )
}

function Camellia({ x, y, scale }: { x: number; y: number; scale: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${scale})`}>
      {[0, 72, 144, 216, 288].map((angle) => (
        <circle
          key={angle}
          transform={`rotate(${angle})`}
          cy="-8"
          r="8"
          fill="var(--season-flora)"
          stroke="var(--season-ink)"
          strokeWidth="1.6"
        />
      ))}
      <circle r="5" fill="var(--season-flora-core)" />
    </g>
  )
}

/** Lonceng angin musim panas berbentuk kepala kucing, dengan tanzaku bercap paw. */
function CatChime() {
  return (
    <g transform="translate(236 196) scale(.8)">
      <g className={styles.chime}>
        <path d="M0-40V-10" stroke="var(--season-ink)" strokeWidth="1.6" />
        <path
          d="M-19 22Q-21 4-14-6L-15-16-6-10Q0-12 6-10L15-16 14-6Q21 4 19 22Z"
          fill="var(--color-surface)"
          stroke="var(--season-ink)"
          strokeWidth="2.2"
          strokeLinejoin="round"
        />
        <path d="M-12-9-13-14-8-11ZM12-9 13-14 8-11Z" fill="var(--season-blush)" />
        <path
          d="M-10 4Q-7 1-4 4M4 4Q7 1 10 4M-2 8Q0 10 2 8"
          stroke="var(--season-ink)"
          strokeWidth="1.8"
          fill="none"
          strokeLinecap="round"
        />
        <ellipse cx="-12" cy="10" rx="3" ry="1.8" fill="var(--season-blush)" />
        <ellipse cx="12" cy="10" rx="3" ry="1.8" fill="var(--season-blush)" />
        <path
          d="M-19 18Q0 24 19 18"
          stroke="var(--season-chime-band)"
          strokeWidth="2"
          fill="none"
        />
        <path d="M0 22V40" stroke="var(--season-ink)" strokeWidth="1.2" />
        <path
          d="M-7 40H7L5 74H-5Z"
          fill="var(--color-background)"
          stroke="var(--season-ink)"
          strokeWidth="1.4"
        />
        <g transform="translate(0 60) scale(.16)" fill="var(--color-primary)">
          <ellipse cx="-19" cy="-12" rx="5.4" ry="6.8" transform="rotate(-32 -19 -12)" />
          <ellipse cx="-7.5" cy="-22" rx="5.8" ry="7.4" />
          <ellipse cx="7.5" cy="-22" rx="5.8" ry="7.4" />
          <ellipse cx="19" cy="-12" rx="5.4" ry="6.8" transform="rotate(32 19 -12)" />
          <path d="M0-10C7-10 12-6 15-1 18 3 19 7 19 11 19 15 16 18 12 18 9 18 7 16 4 16 2 18 0 19 0 19S-2 18-4 16C-7 16-9 18-12 18-16 18-19 15-19 11-19 7-18 3-15-1-12-6-7-10 0-10Z" />
        </g>
      </g>
    </g>
  )
}

/** Kepingan salju enam lengan, garis biru supaya tetap terlihat di langit pucat. */
function Snowflake({
  x,
  y,
  scale,
  turn = 0,
}: {
  x: number
  y: number
  scale: number
  turn?: number
}) {
  return (
    <g
      transform={`translate(${x} ${y}) rotate(${turn}) scale(${scale})`}
      stroke="var(--season-flake)"
      strokeWidth="4"
      strokeLinecap="round"
      fill="none"
    >
      {[0, 60, 120].map((angle) => (
        <path
          key={angle}
          transform={`rotate(${angle})`}
          d="M0-24V24M-7-17 0-10 7-17M-7 17 0 10 7 17"
        />
      ))}
    </g>
  )
}

/**
 * Hiasan langit: dua ranting tipis yang melintang (kanan atas dan kiri di bawah logo) dengan bunga, daun, atau
 * salju musimnya, ditambah beberapa kelopak yang lepas melayang.
 */
type Spot = { x: number; y: number; scale: number; turn: number }

const TWIGS = [
  {
    stem: 'M430 30C380 44 340 34 300 50S236 72 196 66',
    shoots: 'M352 38Q340 18 326 14M268 60Q262 80 246 88',
    snow: 'M420 26C380 38 342 28 302 44S238 66 200 60',
    flora: [
      { x: 392, y: 36, scale: 0.5, turn: -10 },
      { x: 326, y: 16, scale: 0.42, turn: 20 },
      { x: 300, y: 48, scale: 0.56, turn: 5 },
      { x: 246, y: 88, scale: 0.4, turn: -25 },
      { x: 206, y: 64, scale: 0.46, turn: 30 },
    ],
  },
  {
    stem: 'M-30 258C10 270 50 286 100 280S176 262 214 272',
    shoots: 'M60 280Q66 300 82 306M146 270Q150 250 166 244',
    snow: 'M-20 252C14 262 52 278 100 272S174 256 210 266',
    flora: [
      { x: 14, y: 266, scale: 0.46, turn: 15 },
      { x: 82, y: 306, scale: 0.4, turn: -20 },
      { x: 112, y: 278, scale: 0.54, turn: 0 },
      { x: 166, y: 244, scale: 0.4, turn: 25 },
      { x: 210, y: 270, scale: 0.44, turn: -15 },
    ],
  },
]

const LOOSE: Spot[] = [
  { x: 52, y: 70, scale: 0.3, turn: -20 },
  { x: 368, y: 150, scale: 0.28, turn: 40 },
  { x: 24, y: 186, scale: 0.26, turn: 10 },
  { x: 318, y: 300, scale: 0.3, turn: -30 },
]

function SkyFlora({ season, index, ...spot }: Spot & { season: Season; index: number }) {
  if (season === 'winter') return <Camellia {...spot} scale={spot.scale * 1.1} />
  if (season === 'hanami') return <Blossom {...spot} scale={spot.scale * 1.15} />
  return (
    <Maple
      {...spot}
      scale={spot.scale * 0.85}
      tone={season === 'autumn' && index % 2 ? 'var(--season-flora-2)' : undefined}
    />
  )
}

function Loose({ season, ...spot }: Spot & { season: Season }) {
  if (season === 'winter') return <Snowflake {...spot} scale={spot.scale * 1.6} />
  if (season === 'hanami')
    return (
      <path
        transform={`translate(${spot.x} ${spot.y}) rotate(${spot.turn}) scale(${spot.scale * 1.6})`}
        d={BLOSSOM_PETAL}
        fill="var(--season-flora)"
        stroke="var(--season-ink)"
        strokeWidth="1.6"
      />
    )
  return <Maple {...spot} tone="var(--season-flora-2)" />
}

function SkyDecor({ season, className }: { season: Season; className: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 400 400"
      preserveAspectRatio="xMidYMin slice"
      fill="none"
    >
      {TWIGS.map((twig, row) => (
        <g
          key={twig.stem}
          className={row ? styles.lowTwig : undefined}
          transform={row ? 'translate(0 -26)' : undefined}
        >
          <g stroke="var(--season-branch)" strokeLinecap="round">
            <path d={twig.stem} strokeWidth="5" />
            <path d={twig.shoots} strokeWidth="2.6" />
          </g>
          {season === 'winter' && (
            <path d={twig.snow} stroke="var(--season-snow)" strokeWidth="5" strokeLinecap="round" />
          )}
          {twig.flora.map((spot, index) =>
            season === 'winter' && index % 2 ? null : (
              <SkyFlora key={spot.x} season={season} index={index} {...spot} />
            ),
          )}
        </g>
      ))}
      {LOOSE.map((spot) => (
        <Loose key={spot.x} season={season} {...spot} />
      ))}
      {season === 'summer' && (
        <g className={styles.skyChime} transform="translate(110 -96)">
          <path d="M236 132V164" stroke="var(--season-ink)" strokeWidth="1.6" />
          <CatChime />
        </g>
      )}
    </svg>
  )
}

const SPOTS = [
  { x: 320, y: 100, turn: -30, scale: 0.62 },
  { x: 286, y: 62, turn: -10, scale: 0.45 },
  { x: 252, y: 128, turn: 34, scale: 0.6 },
  { x: 200, y: 150, turn: -30, scale: 0.45 },
  { x: 156, y: 162, turn: 30, scale: 0.5 },
]

function BranchFlora({ season }: { season: Season }) {
  if (season === 'hanami')
    return SPOTS.map((spot) => <Blossom key={spot.x} {...spot} scale={spot.scale * 1.25} />)
  if (season === 'winter')
    return (
      <>
        <path
          d="M360 86Q330 98 300 104M250 118Q222 132 196 146"
          stroke="var(--season-snow)"
          strokeWidth="6"
          strokeLinecap="round"
          fill="none"
        />
        <Camellia x={300} y={118} scale={0.9} />
        <Camellia x={236} y={140} scale={0.75} />
        <Camellia x={180} y={158} scale={0.65} />
      </>
    )
  return (
    <>
      {SPOTS.map((spot, index) => (
        <Maple
          key={spot.x}
          {...spot}
          tone={season === 'autumn' && index % 2 ? 'var(--season-flora-2)' : undefined}
        />
      ))}
      {season === 'summer' && <CatChime />}
    </>
  )
}

function Branch({ season, className }: { season: Season; className: string }) {
  return (
    <svg className={className} viewBox="120 36 300 260" fill="none">
      <g stroke="var(--season-ink)" strokeLinecap="round">
        <path d="M430 60Q330 110 290 112T190 150Q160 162 140 164" strokeWidth="7" />
        <path d="M330 100Q312 70 290 58M262 120Q262 150 236 168" strokeWidth="3.6" />
      </g>
      <BranchFlora season={season} />
    </svg>
  )
}

/** Lingkaran bertumpuk yang tampil sebagai satu tajuk bergaris: garis tepi dulu, lalu isi di atasnya. */
function Canopy({ blobs }: { blobs: [number, number, number][] }) {
  const [x, y, r] = blobs[1]!
  return (
    <>
      {blobs.map(([cx, cy, cr]) => (
        <circle
          key={`e${cx}`}
          cx={cx}
          cy={cy}
          r={cr}
          fill="var(--season-ink)"
          stroke="var(--season-ink)"
          strokeWidth="4.8"
        />
      ))}
      {blobs.map(([cx, cy, cr]) => (
        <circle key={`f${cx}`} cx={cx} cy={cy} r={cr} fill="var(--season-canopy)" />
      ))}
      <path
        d={`M${x - r * 0.55} ${y - r * 0.1}Q${x - r * 0.45} ${y - r * 0.6} ${x + r * 0.05} ${y - r * 0.7}`}
        stroke="var(--season-canopy-light)"
        strokeWidth="5"
        strokeLinecap="round"
        fill="none"
      />
    </>
  )
}

const PINE_TIERS: [number, number, number][] = [
  [54, -16, 62],
  [44, -52, 56],
  [32, -86, 50],
]

export function SeasonalTree({ className }: { className?: string }) {
  const season = useJapanSeason()
  if (season === 'winter')
    return (
      <svg
        className={cx(styles.vars, className)}
        data-tone={season}
        viewBox="-58 -140 116 146"
        fill="none"
        aria-hidden="true"
      >
        <rect
          x="-6"
          y="-18"
          width="12"
          height="20"
          fill="var(--season-trunk)"
          stroke="var(--season-ink)"
          strokeWidth="2.4"
        />
        {PINE_TIERS.map(([w, y, h]) => (
          <g key={y}>
            <path
              d={`M${-w} ${y}Q0 ${y + 8} ${w} ${y}L0 ${y - h}Z`}
              fill="var(--season-canopy)"
              stroke="var(--season-ink)"
              strokeWidth="2.4"
              strokeLinejoin="round"
            />
            <path
              d={`M${-w * 0.42} ${y - h * 0.58}L0 ${y - h}L${w * 0.42} ${y - h * 0.58}Q${w * 0.18} ${y - h * 0.5} 0 ${y - h * 0.62} ${-w * 0.18} ${y - h * 0.5} ${-w * 0.42} ${y - h * 0.58}Z`}
              fill="var(--season-snow)"
            />
          </g>
        ))}
      </svg>
    )
  return (
    <svg
      className={cx(styles.vars, className)}
      data-tone={season}
      viewBox="-82 -188 184 192"
      fill="none"
      aria-hidden="true"
    >
      <path
        d="M-6 0-2-70H12L14 0Z"
        fill="var(--season-trunk)"
        stroke="var(--season-ink)"
        strokeWidth="2.4"
        strokeLinejoin="round"
      />
      <Canopy
        blobs={[
          [-38, -118, 40],
          [18, -138, 46],
          [62, -104, 36],
          [-6, -86, 40],
          [40, -74, 30],
        ]}
      />
    </svg>
  )
}

/**
 * Bukit berlapis tempat kucing duduk berjajar: dua bukit belakang yang lebih gelap, bukit depan bergaris, lalu
 * tanah yang menyambung ke bawah (di Sambutan, tombol berdiri di atasnya).
 */
export function SeasonalHill({ className }: { className?: string }) {
  const season = useJapanSeason()
  return (
    <div
      className={cx(styles.vars, styles.hillStack, className)}
      data-tone={season}
      aria-hidden="true"
    >
      <svg className={styles.crest} viewBox="0 0 400 100" preserveAspectRatio="none">
        <path d="M-20 22Q40 -2 120 18T260 60V100H-20Z" fill="var(--season-hill-far)" />
        <path d="M140 60Q300 -10 420 8V100H140Z" fill="var(--season-hill-far)" />
        <path d="M-20 44Q60 8 170 46V100H-20Z" fill="var(--season-hill-back)" />
        <path d="M236 52Q340 6 420 32V100H236Z" fill="var(--season-hill-back)" />
        <path d="M-20 90C20 34 80 24 200 24S380 34 420 90V100H-20Z" fill="var(--season-hill)" />
        <path
          d="M-20 90C20 34 80 24 200 24S380 34 420 90"
          fill="none"
          stroke="var(--season-ink)"
          strokeWidth="2.4"
          strokeLinecap="round"
          vectorEffect="non-scaling-stroke"
        />
      </svg>
      <div className={styles.ground} />
    </div>
  )
}

function Particle({ season }: { season: Season }) {
  if (season === 'winter') return <Snowflake x={40} y={40} scale={1.3} />
  if (season === 'hanami')
    return <path d="M40 54C28 46 28 30 40 24 52 30 52 46 40 54Z" fill="var(--season-flora)" />
  if (season === 'summer')
    return (
      <path
        d="M40 56Q22 46 26 26 46 28 40 56Z"
        fill="var(--season-canopy)"
        stroke="var(--season-ink)"
        strokeWidth="2"
      />
    )
  return <Maple x={40} y={44} scale={0.7} turn={20} />
}

/** Seluruh pemandangan di belakang isi: `full` (Sambutan, panel Masuk), `profile` (pita Profil), `splash` (pembuka). */
export function SeasonalBackdrop({
  variant = 'full',
  intro = false,
  children,
}: {
  variant?: 'full' | 'profile' | 'splash'
  /** Sambutan sedang memutar pembuka: ranting masuk menyusul logo. */
  intro?: boolean
  children?: ReactNode
}) {
  const season = useJapanSeason()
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

  const count = variant === 'profile' ? 3 : season === 'summer' ? 2 : season === 'winter' ? 8 : 4

  return (
    <div
      ref={backdrop}
      className={cx(styles.vars, styles.backdrop)}
      data-season={season}
      data-variant={variant}
      data-intro={intro || undefined}
      aria-hidden="true"
    >
      {variant === 'profile' && (
        <>
          <SeasonalHill className={styles.profileHill} />
          <SeasonalTree className={styles.profileTree} />
        </>
      )}
      {variant === 'full' && <SkyDecor season={season} className={cx(styles.sky)} />}
      {variant === 'profile' && (
        <Branch season={season} className={cx(styles.corner, styles.left)} />
      )}
      <div className={styles.drift} style={{ '--gap': `${88 / count}%` } as CSSProperties}>
        {Array.from({ length: count }, (_, index) => (
          <span key={index} className={styles.particle} style={{ '--i': index } as CSSProperties}>
            <svg viewBox="0 0 80 80" fill="none">
              <Particle season={season} />
            </svg>
          </span>
        ))}
      </div>
      {children}
    </div>
  )
}
