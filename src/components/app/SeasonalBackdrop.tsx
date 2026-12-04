import { useEffect, useId, useRef, type CSSProperties, type ReactNode } from 'react'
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

/** Bukit bergaris tempat kucing berdiri; isinya memudar ke latar halaman di bawah. */
export function SeasonalHill({ className }: { className?: string }) {
  const season = useJapanSeason()
  return (
    <svg
      className={cx(styles.vars, className)}
      data-tone={season}
      viewBox="0 0 400 200"
      preserveAspectRatio="none"
      aria-hidden="true"
    >
      <path d="M-20 44Q60 8 160 2T420 36V200H-20Z" fill="url(#season-hill)" />
      <path
        d="M-20 44Q60 8 160 2T420 36"
        fill="none"
        stroke="var(--season-ink)"
        strokeWidth="2.4"
        strokeLinecap="round"
        vectorEffect="non-scaling-stroke"
      />
      <defs>
        <linearGradient id="season-hill" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="var(--season-hill)" />
          <stop offset=".45" stopColor="var(--season-hill-2)" />
          <stop offset="1" stopColor="var(--season-hill-2)" stopOpacity="0" />
        </linearGradient>
      </defs>
    </svg>
  )
}

const MEADOW_MARKS = [
  { x: 74, y: 36, scale: 0.72 },
  { x: 186, y: 30, scale: 0.68 },
  { x: 326, y: 38, scale: 0.74 },
  { x: 204, y: 86, scale: 0.86 },
  { x: 76, y: 120, scale: 0.92 },
  { x: 324, y: 122, scale: 0.94 },
]

const NIGHT_STARS = [
  { x: 38, y: 34, r: 2.2 },
  { x: 96, y: 20, r: 1.6 },
  { x: 152, y: 46, r: 1.5 },
  { x: 274, y: 26, r: 1.8 },
  { x: 358, y: 92, r: 1.6 },
  { x: 54, y: 112, r: 1.7 },
]

const PROFILE_STARS = [
  { x: 92, y: 20, r: 1.5 },
  { x: 146, y: 38, r: 1.4 },
  { x: 256, y: 24, r: 1.7 },
  { x: 292, y: 54, r: 1.4 },
  { x: 74, y: 66, r: 1.6 },
]

function NightSky({ profile = false }: { profile?: boolean }) {
  const moonX = profile ? 28 : 346
  const moonY = profile ? 24 : 42
  const stars = profile ? PROFILE_STARS : NIGHT_STARS
  return (
    <svg
      className={cx(styles.nightSky, profile && styles.nightSkyProfile)}
      viewBox={profile ? '0 0 400 160' : '0 0 400 210'}
      preserveAspectRatio="xMidYMin slice"
      fill="none"
    >
      {/* Bintang halus dan bulan sabit lembut di langit malam. */}
      {stars.map((s) => (
        <circle
          key={`${s.x}-${s.y}`}
          cx={s.x}
          cy={s.y}
          r={s.r}
          fill="var(--season-star)"
          opacity=".86"
        />
      ))}
      {profile ? (
        <path
          d="M72 20L73.5 24L77.5 25.5L73.5 27L72 31L70.5 27L66.5 25.5L70.5 24Z"
          fill="var(--season-star)"
          opacity=".9"
        />
      ) : (
        <>
          <path
            d="M318 46L320 51L325 53L320 55L318 60L316 55L311 53L316 51Z"
            fill="var(--season-star)"
            opacity=".9"
          />
          <path
            d="M66 64L67.5 68L71.5 69.5L67.5 71L66 75L64.5 71L60.5 69.5L64.5 68Z"
            fill="var(--season-star)"
            opacity=".82"
          />
        </>
      )}
      <g transform={`translate(${moonX} ${moonY}) scale(${profile ? 0.78 : 1})`}>
        <circle r="22" fill="var(--season-moon)" opacity=".15" />
        <circle r="15" fill="var(--season-moon)" opacity=".12" />
        <path
          d="M4 -12A13 13 0 1 0 11 9A10 10 0 1 1 4 -12Z"
          fill="var(--season-moon)"
          stroke="var(--season-moon-edge)"
          strokeWidth="1.4"
          strokeLinejoin="round"
        />
      </g>
      {/* Opsi A: awan pita malam tipis melayang di dekat bulan sabit (tanpa garis tepi berat). */}
      {profile ? (
        <path
          d="M-6 44H68C74 44 77 40 76 36C75 32 70 30 64 32C60 25 49 24 42 29C36 25 24 27 20 34C10 33 2 37 -6 44Z"
          fill="var(--season-night-cloud)"
          opacity=".20"
        />
      ) : (
        <path
          d="M276 68H370C378 68 383 63 382 57C381 51 374 48 367 50C362 41 348 39 338 45C330 40 316 42 312 51C302 50 293 55 291 62C284 62 276 64 276 68Z"
          fill="var(--season-night-cloud)"
          opacity=".20"
        />
      )}
    </svg>
  )
}

function MeadowTree({ season }: { season: Season }) {
  if (season === 'winter')
    return (
      <g>
        <path
          d="M54 96V82H60V96Z"
          fill="var(--season-trunk)"
          stroke="var(--season-grass-ink)"
          strokeWidth="1.8"
          strokeLinejoin="round"
        />
        {[
          [20, 84, 24],
          [16, 68, 22],
          [12, 54, 20],
        ].map(([w, y, h]) => (
          <g key={y}>
            <path
              d={`M${57 - w!} ${y}Q57 ${y! + 3} ${57 + w!} ${y}L57 ${y! - h!}Z`}
              fill="var(--season-canopy)"
              stroke="var(--season-grass-ink)"
              strokeWidth="1.8"
              strokeLinejoin="round"
            />
            <path
              d={`M${57 - w! * 0.45} ${y! - h! * 0.56}L57 ${y! - h!}L${57 + w! * 0.45} ${y! - h! * 0.56}Q57 ${y! - h! * 0.48} ${57 - w! * 0.45} ${y! - h! * 0.56}Z`}
              fill="var(--season-snow)"
            />
          </g>
        ))}
      </g>
    )
  const blobs: [number, number, number][] =
    season === 'hanami'
      ? [
          [40, 62, 13],
          [57, 49, 15],
          [74, 61, 13],
          [57, 65, 13],
          [48, 53, 11],
        ]
      : season === 'summer'
        ? [
            [43, 60, 14],
            [57, 44, 17],
            [71, 60, 14],
            [57, 64, 14],
          ]
        : [
            [42, 64, 12],
            [52, 50, 14],
            [66, 52, 13],
            [73, 64, 11],
            [57, 66, 13],
          ]
  return (
    <g>
      <path
        d="M54 96L55 72H59L60 96Z"
        fill="var(--season-trunk)"
        stroke="var(--season-grass-ink)"
        strokeWidth="1.8"
        strokeLinejoin="round"
      />
      {blobs.map(([cx, cy, r]) => (
        <circle
          key={`o${cx}${cy}`}
          cx={cx}
          cy={cy}
          r={r}
          fill="var(--season-grass-ink)"
          stroke="var(--season-grass-ink)"
          strokeWidth="3.4"
        />
      ))}
      {blobs.map(([cx, cy, r]) => (
        <circle key={`f${cx}${cy}`} cx={cx} cy={cy} r={r} fill="var(--season-canopy)" />
      ))}
      <path
        d={season === 'summer' ? 'M47 43Q53 33 64 35' : 'M47 47Q52 38 62 39'}
        stroke="var(--season-canopy-light)"
        strokeWidth="3"
        strokeLinecap="round"
        fill="none"
      />
    </g>
  )
}

function MeadowClover({
  x,
  y,
  scale,
  turn,
}: {
  x: number
  y: number
  scale: number
  turn: number
}) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${turn}) scale(${scale})`}>
      <path d="M0 1V10" stroke="var(--season-grass-ink)" strokeWidth="1.6" strokeLinecap="round" />
      <circle
        cx="-4.2"
        cy="-1.5"
        r="4"
        fill="var(--season-clover)"
        stroke="var(--season-grass-ink)"
        strokeWidth="1.5"
      />
      <circle
        cx="4.2"
        cy="-1.5"
        r="4"
        fill="var(--season-clover)"
        stroke="var(--season-grass-ink)"
        strokeWidth="1.5"
      />
      <circle
        cx="0"
        cy="-6.2"
        r="4"
        fill="var(--season-clover)"
        stroke="var(--season-grass-ink)"
        strokeWidth="1.5"
      />
    </g>
  )
}

function MeadowBloom({ x, y, scale }: { x: number; y: number; scale: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${scale})`}>
      {[0, 72, 144, 216, 288].map((a) => (
        <circle
          key={a}
          transform={`rotate(${a})`}
          cy="-4.6"
          r="3.4"
          fill="var(--season-bloom)"
          stroke="var(--season-grass-ink)"
          strokeWidth="1.3"
        />
      ))}
      <circle r="2.6" fill="var(--season-flora-core)" />
    </g>
  )
}

/**
 * Padang bercakrawala lurus untuk Sambutan & Profil: awan siang duduk rata di garis cakrawala (malam: awan pita
 * lembut melayang Opsi A), pohon kecil di kiri, semak kecil di cakrawala, serta padang satu gradasi halus yang
 * memudar ke latar halaman dengan tanda rumput dan paling banyak 2 semanggi/bunga kecil.
 */
export function SeasonalMeadow({
  className,
  compact = false,
}: {
  className?: string
  /** Varian ringkas untuk pita Profil (160px): properti mengapit kucing di tengah tanpa menabrak tombol pojok kanan. */
  compact?: boolean
}) {
  const season = useJapanSeason()
  const maskId = useId()
  const gradId = `${maskId}-grad`
  return (
    <div
      className={cx(styles.vars, styles.meadow, className)}
      data-tone={season}
      aria-hidden="true"
    >
      <svg
        className={styles.skyline}
        viewBox="0 0 400 96"
        preserveAspectRatio="xMidYMax slice"
        fill="none"
      >
        {/* Mode terang: awan duduk rata di cakrawala (kiri berhenti sebelum batang pohon, kanan berlapis lembut). */}
        <g className={styles.dayOnly}>
          <path
            className={styles.leftCloud}
            d="M-16 98V58C-6 46 8 44 20 52C28 42 44 44 48 60C50 68 49 82 48 98Z"
            fill="var(--season-cloud)"
            stroke="var(--season-cloud-line)"
            strokeWidth="1.6"
            strokeLinejoin="round"
          />
          <path
            d={
              compact
                ? 'M246 98C246 84 260 72 276 74C284 58 308 50 328 58C344 46 376 48 394 64C404 60 414 68 418 80V98Z'
                : 'M218 98C216 80 230 66 248 68C254 50 276 40 296 48C308 26 342 18 366 34C384 22 408 30 418 48V98Z'
            }
            fill="var(--season-cloud)"
            stroke="var(--season-cloud-line)"
            strokeWidth="1.6"
            strokeLinejoin="round"
          />
          <path
            d={
              compact
                ? 'M268 98C276 84 296 78 316 82C334 70 364 68 386 80C400 76 412 82 418 90V98Z'
                : 'M244 98C252 80 272 74 292 78C308 62 338 58 360 70C378 62 402 68 418 82V98Z'
            }
            fill="var(--season-cloud-shade)"
            opacity=".65"
          />
        </g>
        {/* Mode gelap (Opsi A): awan pita malam tipis melayang semi-transparan, tanpa garis tepi berat. */}
        <g className={styles.nightOnly}>
          <path
            d="M-12 36H104C112 36 116 31 114 25C112 20 105 18 98 20C93 11 79 9 70 15C62 8 46 9 40 19C30 17 20 22 18 29H-12Z"
            fill="var(--season-night-cloud)"
            opacity=".15"
          />
          <path
            d={
              compact
                ? 'M252 64H410V48C398 42 382 44 374 52C364 40 340 38 326 48C316 42 298 45 292 55C280 54 270 59 268 64Z'
                : 'M234 58H412V38C400 32 384 34 376 42C366 28 342 25 328 35C318 29 298 32 292 44C278 43 268 49 266 56H234Z'
            }
            fill="var(--season-night-cloud)"
            opacity=".18"
          />
          <path
            d={
              compact
                ? 'M284 64H410V56C396 51 378 54 366 59C350 53 326 55 312 61H284Z'
                : 'M268 58H412V48C398 43 380 46 368 52C352 45 328 47 314 54H268Z'
            }
            fill="var(--season-star)"
            opacity=".09"
          />
        </g>
        {/* Pohon kecil jauh di kiri, berdiri utuh di atas garis cakrawala. */}
        <g className={styles.meadowTree}>
          <MeadowTree season={season} />
        </g>
        {/* Semak kecil (di Profil digeser ke kanan supaya mengapit kucing di tengah). */}
        <g transform={compact ? 'translate(132 0)' : undefined}>
          <path
            d="M174 96C174 86 184 80 194 83C200 75 214 76 218 85C224 85 229 90 229 96Z"
            fill="var(--season-bush)"
            stroke="var(--season-grass-ink)"
            strokeWidth="1.8"
            strokeLinejoin="round"
          />
        </g>
      </svg>

      <div className={styles.meadowGround}>
        <svg
          className={styles.meadowField}
          viewBox={compact ? '0 0 400 84' : '0 0 400 280'}
          preserveAspectRatio="xMidYMin slice"
          fill="none"
        >
          <defs>
            <linearGradient id={gradId} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="white" stopOpacity="1" />
              <stop offset={compact ? '.48' : '.46'} stopColor="white" stopOpacity="1" />
              <stop offset={compact ? '.96' : '.68'} stopColor="white" stopOpacity="0" />
            </linearGradient>
            <mask id={maskId}>
              <rect width="400" height={compact ? 84 : 280} fill={`url(#${gradId})`} />
            </mask>
          </defs>
          <g mask={`url(#${maskId})`}>
            {compact ? (
              <>
                {season !== 'winter' &&
                  [
                    { x: 42, y: 24, scale: 0.78 },
                    { x: 108, y: 38, scale: 0.84 },
                    { x: 294, y: 26, scale: 0.8 },
                    { x: 356, y: 40, scale: 0.86 },
                  ].map((mark) => (
                    <g
                      key={`${mark.x}-${mark.y}`}
                      transform={`translate(${mark.x} ${mark.y}) scale(${mark.scale})`}
                      stroke="var(--season-mark)"
                      strokeWidth="1.9"
                      strokeLinecap="round"
                      opacity=".75"
                    >
                      <path d="M-5 5L-7 -1M0 5L0 -2M5 5L7 -1" />
                    </g>
                  ))}
                {season === 'hanami' && (
                  <>
                    <MeadowBloom x={78} y={38} scale={0.82} />
                    <MeadowBloom x={326} y={34} scale={0.84} />
                  </>
                )}
                {season === 'summer' && (
                  <>
                    <MeadowClover x={76} y={36} scale={0.86} turn={-10} />
                    <MeadowBloom x={328} y={34} scale={0.82} />
                  </>
                )}
                {season === 'autumn' && (
                  <>
                    <MeadowBloom x={76} y={36} scale={0.82} />
                    <MeadowClover x={328} y={36} scale={0.86} turn={12} />
                  </>
                )}
              </>
            ) : (
              <>
                {/* Tanda rumput 3 goresan tipis di area aman (tidak tembus ke lencana Gratis/tombol). */}
                {season !== 'winter' &&
                  MEADOW_MARKS.map((mark) => (
                    <g
                      key={`${mark.x}-${mark.y}`}
                      transform={`translate(${mark.x} ${mark.y}) scale(${mark.scale})`}
                      stroke="var(--season-mark)"
                      strokeWidth="1.9"
                      strokeLinecap="round"
                      opacity=".75"
                    >
                      <path d="M-5 5L-7 -1M0 5L0 -2M5 5L7 -1" />
                    </g>
                  ))}

                {/* Paling banyak 2 semanggi atau bunga kecil di area aman (winter bersih salju). */}
                {season === 'hanami' && (
                  <>
                    <MeadowBloom x={80} y={82} scale={0.86} />
                    <MeadowBloom x={322} y={102} scale={0.94} />
                  </>
                )}
                {season === 'summer' && (
                  <>
                    <MeadowClover x={82} y={106} scale={0.92} turn={-10} />
                    <MeadowBloom x={322} y={88} scale={0.88} />
                  </>
                )}
                {season === 'autumn' && (
                  <>
                    <MeadowBloom x={80} y={88} scale={0.86} />
                    <MeadowClover x={320} y={106} scale={0.92} turn={12} />
                  </>
                )}
              </>
            )}
          </g>
        </svg>
      </div>
    </div>
  )
}

/** Jumput bilah rumput tipis di garis potong badan kucing (winter: garis undakan salju lembut, tanpa kotak latar). */
export function GrassTuft({ className }: { className?: string }) {
  const season = useJapanSeason()
  if (season === 'winter')
    return (
      <svg
        className={cx(styles.vars, styles.tuftSvg, className)}
        data-tone={season}
        viewBox="0 0 120 22"
        fill="none"
        aria-hidden="true"
      >
        <path
          d="M10 17Q34 10 58 15Q84 10 110 17"
          stroke="var(--season-tuft)"
          strokeWidth="2.4"
          strokeLinecap="round"
        />
        <path
          d="M28 19Q60 14 92 19"
          stroke="var(--season-tuft)"
          strokeWidth="1.6"
          strokeLinecap="round"
          opacity=".48"
        />
      </svg>
    )
  return (
    <svg
      className={cx(styles.vars, styles.tuftSvg, className)}
      data-tone={season}
      viewBox="0 0 120 22"
      fill="none"
      aria-hidden="true"
    >
      <g stroke="var(--season-tuft)" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
        <path d="M16 17L12 9M22 18L21 7M29 17L32 10" />
        <path d="M51 18L48 9M59 19L60 6M67 18L70 9" />
        <path d="M89 17L87 10M97 18L98 7M104 17L108 9" />
      </g>
    </svg>
  )
}

function Particle({ season }: { season: Season }) {
  if (season === 'winter')
    return (
      <circle
        cx="40"
        cy="40"
        r="9"
        fill="var(--season-snow)"
        stroke="var(--season-ink)"
        strokeOpacity=".35"
        strokeWidth="2"
      />
    )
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

/** Seluruh pemandangan di belakang isi: `full` (panel Masuk), `meadow` (Sambutan), `profile` (pita Profil), `splash` (pembuka). */
export function SeasonalBackdrop({
  variant = 'full',
  intro = false,
  children,
}: {
  variant?: 'full' | 'meadow' | 'profile' | 'splash'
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

  const count = variant === 'profile' ? 3 : season === 'summer' ? 2 : 4

  return (
    <div
      ref={backdrop}
      className={cx(styles.vars, styles.backdrop)}
      data-season={season}
      data-variant={variant}
      data-intro={intro || undefined}
      aria-hidden="true"
    >
      {variant === 'meadow' && <NightSky />}
      {variant === 'profile' && (
        <>
          <NightSky profile />
          <SeasonalMeadow className={styles.profileMeadow} compact />
        </>
      )}
      {variant === 'full' && <Branch season={season} className={cx(styles.corner)} />}
      <div className={styles.drift}>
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
