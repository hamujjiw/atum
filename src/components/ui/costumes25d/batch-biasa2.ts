import {
  INK,
  PAW_SHAPE,
  RL,
  clamp,
  drawNightBackdropStars,
  f,
  f2,
  floorRing,
  fourStar,
  renderPawFill,
} from './helpers'
import type {
  Costume25DBatch,
  Costume25DContext,
  Costume25DEntry,
  Costume25DRimLight,
  Costume25DSlots,
} from './types'

const SLEEVE_TUBE_D =
  'M-10.2 -3.5 C-11.2 4.5 -10.8 9.2 -8.8 11.4 Q0 13.6 8.8 11.4 C10.8 9.2 11.2 4.5 10.2 -3.5 C9.4 -9.2 -9.4 -9.2 -10.2 -3.5 Z'
const SLEEVE_OPEN_EDGE_D = 'M-9.8 3 C-10.4 7.5 -9.8 10 -8.8 11.4 C-9.2 13.5 -8 18.8 0 19.8'
const ROLL_CUFF_D =
  'M-10.4 7.0 Q0 9.4 10.4 7.0 C11.2 9.2 10.6 11.6 9.0 12.2 Q0 14.3 -9.0 12.2 C-10.6 11.6 -11.2 9.2 -10.4 7.0 Z'

const KISS_DOME_D =
  'M-40 -2 C-50 -10 -48 -31 -27 -40 C-10 -47 12 -47 28 -39 C48 -29 49 -9 40 -1 Q0 9 -40 -2 Z'
const KISS_BRIM_D = 'M-36 0 Q0 9.5 36 0 C32 9 16 12.5 0 12.5 C-16 12.5 -32 9 -36 0 Z'

const ROTI_DOME_D =
  'M-44 -4 C-49 -22 -33 -42 0 -43 C33 -42 49 -22 44 -4 C42 2 24 6 0 6 C-24 6 -42 2 -44 -4 Z'
const ROTI_RIM_D = 'M-39 -1 Q0 7 39 -1 C39.5 4.2 31 8.0 0 8.8 C-31 8.0 -39.5 4.2 -39 -1 Z'

const POS_CROWN_D =
  'M-37 -2 L-41 -22 C-42 -34 -24 -42 0 -42 C24 -42 42 -34 41 -22 L37 -2 Q0 7 -37 -2 Z'
const POS_VISOR_D = 'M-39 -1 Q0 8 39 -1 C36 9.5 20 14.5 0 14.5 C-20 14.5 -36 9.5 -39 -1 Z'
const POS_BAG_BODY_D =
  'M-13 -9 H11 C15 -9 17.5 -4 17 5 C16.5 13 13 16.5 6 16.5 H-9 C-14.5 16.5 -17 12.5 -16.5 4 C-16 -4 -15 -9 -13 -9 Z'
const POS_BAG_FLAP_D =
  'M-14 -10 H12 C16 -10 17.5 -6 16.5 -1 C15 4.2 10 6.5 0 6.5 C-9.5 6.5 -14.5 4.2 -15.5 -1 C-16.5 -6 -16 -10 -14 -10 Z'

const TAI_CAP_D =
  'M-36 -2 C-39 -12 -42 -22 -36 -28 C-30 -35 -20 -36 -13 -32 C-7 -38 7 -38 13 -32 C20 -36 30 -35 36 -28 C42 -22 39 -12 36 -2 Q0 6 -36 -2 Z'

const BENTO_TOQUE_D =
  'M-34 -14 C-40 -26 -44 -36 -41 -44 C-50 -48 -49 -64 -34 -65 C-34 -78 -19 -83 -11 -74 C-8 -86 8 -86 11 -74 C19 -83 34 -78 34 -65 C49 -64 50 -48 41 -44 C44 -36 40 -26 34 -14 Q0 -8 -34 -14 Z'
const BENTO_BAND_D = 'M-36 -17 Q0 -10 36 -17 L35 -1 Q0 6 -35 -1 Z'
const BENTO_KERCHIEF_D = 'M-15 -3.5 Q0 2.0 15 -3.5 L12.5 2.5 Q0 8.2 -12.5 2.5 Z'
const BENTO_ONIGIRI_D =
  'M0 -11.5 C4.5 -11.5 11.5 -0.5 11.5 4.8 C11.5 8.8 7.5 9.8 0 9.8 C-7.5 9.8 -11.5 8.8 -11.5 4.8 C-11.5 -0.5 -4.5 -11.5 0 -11.5 Z'

const GOLD_RICH_DEF = `
  <linearGradient id="gold-rich" x1="18%" y1="0%" x2="82%" y2="100%">
    <stop offset="0%" stop-color="#fff5c4" />
    <stop offset="45%" stop-color="#f6c752" />
    <stop offset="100%" stop-color="#c4851d" />
  </linearGradient>
`

const GOLD_GLOW_DEF = `
  <radialGradient id="gold-glow" cx="50%" cy="50%" r="50%">
    <stop offset="0%" stop-color="#fff7c8" stop-opacity="0.90" />
    <stop offset="48%" stop-color="#f7ca5a" stop-opacity="0.30" />
    <stop offset="100%" stop-color="#f7ca5a" stop-opacity="0" />
  </radialGradient>
`

const SILVER_SHINE_DEF = `
  <linearGradient id="silver-shine" x1="14%" y1="0%" x2="86%" y2="100%">
    <stop offset="0%" stop-color="#ffffff" />
    <stop offset="42%" stop-color="#dce4ee" />
    <stop offset="76%" stop-color="#94a3b8" />
    <stop offset="100%" stop-color="#cbd5e1" />
  </linearGradient>
`

interface RollCuffConfig {
  sleeve: string
  cuff: string
  trim: string
  shade: string
  seam: string
  cuffButton?: string
  cuffStitch?: string
  sleeveStripe?: string
}

const KISS_SLEEVE: RollCuffConfig = {
  sleeve: '#fff9ef',
  cuff: '#fffdf8',
  trim: '#d8c5aa',
  shade: '#a68d70',
  seam: '#dfd0b8',
  cuffButton: '#e6b143',
}

const ROTI_SLEEVE: RollCuffConfig = {
  sleeve: '#fbf3e4',
  cuff: '#cf8246',
  trim: '#8f4a1a',
  shade: '#9e7d58',
  seam: '#dfd0b4',
  cuffStitch: '#f8dfc0',
}

const TAI_SLEEVE: RollCuffConfig = {
  sleeve: '#cf7c8f',
  cuff: '#fff8ea',
  trim: '#942943',
  shade: '#6e2839',
  seam: '#e6a5b4',
  sleeveStripe: '#a84f64',
}

function renderRollCuffArm(
  side: -1 | 1,
  ctx: Costume25DContext,
  cfg: RollCuffConfig,
): { isFar: boolean; ol: string; fill: string; seam: string } {
  const { yawRad, s, absS, shoulderHalf, breath, patActive, patElapsed, palette } = ctx
  const lift = side === -1 ? ctx.armLiftL : ctx.armLiftR
  const cosA = Math.cos(yawRad + ((side === -1 ? -88 : 88) * Math.PI) / 180)
  const ax = 120 + side * (shoulderHalf - 2.0) + s * 1.4
  const ay = 182 + breath * 0.8 - Math.max(0, lift) * 0.05
  const wave = patActive
    ? side === -1
      ? 42 + Math.sin(patElapsed * 17) * 14
      : -42 - Math.sin(patElapsed * 17 + 0.5) * 14
    : side * (-breath * 2.4) - s * 3.5 - side * clamp(lift, -20, 86)
  const rot = (side === -1 ? 40 : -40) + wave
  const isNear = cosA > 0.06
  const isFar = cosA < -0.06
  const edgeOp = isNear ? clamp((cosA - 0.14) * 1.35, 0, 0.28) : 0
  const armShade = isFar ? clamp((-cosA - 0.04) * 0.45, 0, 0.14) : isNear ? 0.04 + absS * 0.1 : 0
  const tf = `translate(${f(ax)} ${f(ay)}) rotate(${f(rot)})${side === -1 ? ' scale(-1 1)' : ''}`

  const ol = `<g transform="${tf}"><path d="${PAW_SHAPE}" fill="none" stroke="${INK}" stroke-width="7.2" ${RL}/><path d="${SLEEVE_TUBE_D}" fill="none" stroke="${INK}" stroke-width="7.2" ${RL}/><path d="${ROLL_CUFF_D}" fill="none" stroke="${INK}" stroke-width="7.2" ${RL}/></g>`

  const sleevePattern = cfg.sleeveStripe
    ? `<path d="M-5.2 -6.2 L-5.8 7.5 M0.4 -6.8 L0.2 8.2 M5.6 -6.0 L6.0 7.4" fill="none" stroke="${cfg.sleeveStripe}" stroke-width="1.6" opacity="0.52"/>`
    : ''

  const cuffHtml = `<path d="${ROLL_CUFF_D}" fill="${cfg.cuff}"/><path d="M-10.0 7.4 Q0 9.6 10.0 7.4" fill="none" stroke="${cfg.trim}" stroke-width="1.5" ${RL}/>${
    cfg.cuffStitch
      ? `<path d="M-8.8 10.4 Q0 12.4 8.8 10.4" fill="none" stroke="${cfg.cuffStitch}" stroke-width="1.0" stroke-dasharray="2.2 2.0" stroke-linecap="round"/>`
      : ''
  }${
    cfg.cuffButton
      ? `<circle cx="3.8" cy="10.4" r="1.45" fill="${cfg.cuffButton}" stroke="${INK}" stroke-width="0.95"/>`
      : ''
  }<path d="${ROLL_CUFF_D}" fill="none" stroke="${INK}" stroke-width="1.35" ${RL}/>`

  const fill = `<g transform="${tf}">${renderPawFill(palette, side)}<circle cx="-1" cy="-2" r="10.2" fill="${cfg.sleeve}"/><path d="${SLEEVE_TUBE_D}" fill="${cfg.sleeve}"/>${sleevePattern}${
    armShade ? `<path d="${SLEEVE_TUBE_D}" fill="${cfg.shade}" opacity="${f2(armShade)}"/>` : ''
  }${cuffHtml}${
    edgeOp > 0.04
      ? `<path d="${SLEEVE_OPEN_EDGE_D}" fill="none" stroke="${INK}" stroke-width="1.8" ${RL} opacity="${f2(edgeOp)}"/>`
      : ''
  }</g>`

  const sx1 = 120 + side * (shoulderHalf - 9.5) + s * 1.4
  const sx2 = 120 + side * (shoulderHalf + 2.5) + s * 1.4
  const seam = `<path d="M${f(sx1)} 174 Q${f((sx1 + sx2) * 0.5 - side * 1.5)} 183.5 ${f(sx2)} 188" fill="none" stroke="${cfg.seam}" stroke-width="1.2" stroke-linecap="round" opacity="0.6" />`
  return { isFar, ol, fill, seam }
}

function renderRollCuffPair(
  ctx: Costume25DContext,
  cfg: RollCuffConfig,
): Pick<Costume25DSlots, 'armOl' | 'armFar' | 'armNear'> {
  const left = renderRollCuffArm(-1, ctx, cfg)
  const right = renderRollCuffArm(1, ctx, cfg)
  return {
    armOl: left.ol + right.ol,
    armFar: (left.isFar ? left.fill : '') + (right.isFar ? right.fill : ''),
    armNear:
      (!left.isFar ? left.fill + left.seam : '') + (!right.isFar ? right.fill + right.seam : ''),
  }
}

function nightRimLight(
  night: boolean,
  s: number,
  surgeEnv: number,
  stroke: string,
): Costume25DRimLight | null {
  if (!night) return null
  return {
    stroke,
    strokeWidth: 3.2,
    transform: `translate(${f(s >= 0 ? -1.8 : 1.8)} -0.6)`,
    opacity: f2(0.18 + surgeEnv * 0.1),
  }
}

function cuteBow(
  x: number,
  y: number,
  sc: number,
  rot: number,
  fill: string,
  hi: string,
  knotCol: string,
  withTails = true,
): string {
  const tails = withTails
    ? `<path d="M-2 1.5 C-5.5 7 -8.5 11 -10 14.5 L-5.2 12.6 L-3.2 15.8 C-1.8 11 -0.6 7 0 2.5 Z" fill="${fill}" stroke="${INK}" stroke-width="1.5" ${RL}/><path d="M2 1.5 C5.5 7 8.5 11 10 14.5 L5.2 12.6 L3.2 15.8 C1.8 11 0.6 7 0 2.5 Z" fill="${fill}" stroke="${INK}" stroke-width="1.5" ${RL}/>`
    : ''
  return `<g transform="translate(${f(x)} ${f(y)}) rotate(${f(rot)}) scale(${f2(sc)})">${tails}<path d="M-1 0 C-7.5 -7.5 -16.5 -4.8 -14.2 2.2 C-12.4 7.6 -5 5.4 -1 0.8 Z" fill="${fill}" stroke="${INK}" stroke-width="1.7" ${RL}/><path d="M1 0 C7.5 -7.5 16.5 -4.8 14.2 2.2 C12.4 7.6 5 5.4 1 0.8 Z" fill="${fill}" stroke="${INK}" stroke-width="1.7" ${RL}/><path d="M-9.8 -1.8 Q-6.4 -2.8 -3.4 -0.8 M9.8 -1.8 Q6.4 -2.8 3.4 -0.8" fill="none" stroke="${hi}" stroke-width="1.35" stroke-linecap="round" opacity="0.72"/><ellipse cx="0" cy="0.3" rx="3.8" ry="3.4" fill="${knotCol || fill}" stroke="${INK}" stroke-width="1.55"/><circle cx="-0.9" cy="-0.8" r="0.95" fill="#ffffff" opacity="0.55"/></g>`
}

function taiyakiCharm(x: number, y: number, sc: number, rot: number, showTail = true): string {
  const tail = showTail
    ? `<path d="M7.5 -1.4 C11.8 -5.4 15.8 -6.6 16.2 -3.2 C16.5 -1.2 14.4 -0.2 13.0 0 C14.4 0.4 16.5 1.4 16.0 3.4 C15.4 6.6 11.4 5.4 7.5 1.6 Z" fill="url(#tai-cake)" stroke="${INK}" stroke-width="1.65" ${RL}/><path d="M9.6 -0.8 L13.8 -2.8 M9.8 0.2 L12.8 0.1 M9.6 1.0 L13.6 2.8" fill="none" stroke="#9e5614" stroke-width="0.95" stroke-linecap="round" opacity="0.72"/>`
    : ''
  return `<g transform="translate(${f(x)} ${f(y)}) rotate(${f(rot)}) scale(${f2(sc)})">${tail}<path d="M-11.5 0.2 C-10.2 -5.8 -3.8 -8.2 3.2 -5.8 C6.8 -4.5 9.2 -2.2 9.4 0.2 C9.2 2.6 6.8 4.8 3.2 6.0 C-3.8 8.2 -10.2 5.8 -11.5 0.2 Z" fill="url(#tai-cake)" stroke="${INK}" stroke-width="1.75" ${RL}/><path d="M-10.6 -0.4 C-9.2 0.2 -8.2 1.2 -8.0 2.0 C-9.4 2.2 -10.6 1.4 -11.2 0.2 Z" fill="#7d1832"/><path d="M-1.5 5.4 Q1.8 6.8 4.6 5.2 Q1.6 4.4 -1.5 5.4 Z" fill="#871c38" stroke="#590f23" stroke-width="0.55"/><circle cx="1.6" cy="5.4" r="0.55" fill="#f7a8bc" opacity="0.65"/><path d="M-3.2 -4.8 Q-5.2 0 -3.2 4.8" fill="none" stroke="#a65b16" stroke-width="1.15" stroke-linecap="round"/><path d="M-0.2 -3.4 C-1.4 -2.2 -1.4 -0.4 -0.2 0.6 M-0.2 0.6 C-1.4 1.6 -1.4 3.2 -0.2 4.0 M3.2 -2.6 C2.0 -1.6 2.0 0.2 3.2 1.0 M3.2 1.0 C2.0 2.0 2.0 3.2 3.2 3.8 M6.0 -1.4 C5.0 -0.6 5.0 0.8 6.0 1.6" fill="none" stroke="#a65b16" stroke-width="0.95" stroke-linecap="round" opacity="0.82"/><path d="M-6.4 -4.4 Q-1.5 -6.2 3.8 -4.0" fill="none" stroke="#fff6d6" stroke-width="1.45" stroke-linecap="round" opacity="0.72"/><circle cx="-6.8" cy="-1.3" r="1.25" fill="${INK}"/><circle cx="-7.1" cy="-1.6" r="0.38" fill="#ffffff"/></g>`
}

function backApronTies(s: number, backLagX: number, fillCol: string, edgeCol: string): string {
  const tx = 120 - s * 22 + backLagX * 0.45
  const lSc = clamp(0.82 + s * 0.36, 0.56, 1.08)
  const rSc = clamp(0.82 - s * 0.36, 0.56, 1.08)
  return `<g transform="translate(${f(tx)} 201)"><g transform="translate(-38 0) scale(${f2(lSc)} 1)"><path d="M0 -4 C-10 -8 -18 -5 -19 1 C-20 6 -12 9 0 5 Z" fill="${fillCol}" stroke="${INK}" stroke-width="2.4" ${RL}/><path d="M-15 1 Q-8 2 -2 1" fill="none" stroke="${edgeCol}" stroke-width="1.15" stroke-linecap="round" opacity="0.72"/></g><g transform="translate(38 0) scale(${f2(rSc)} 1)"><path d="M0 -4 C10 -8 18 -5 19 1 C20 6 12 9 0 5 Z" fill="${fillCol}" stroke="${INK}" stroke-width="2.4" ${RL}/><path d="M15 1 Q8 2 2 1" fill="none" stroke="${edgeCol}" stroke-width="1.15" stroke-linecap="round" opacity="0.72"/></g></g>`
}

const KISS_WISPS: readonly (readonly [number, number, number, number])[] = [
  [22, 140, 0.0, 0.95],
  [218, 122, 0.5, 0.85],
]

const ROTI_SUGAR: readonly (readonly [number, number, number])[] = [
  [-26, -24, 1.3],
  [-14, -33, 1.4],
  [2, -35, 1.2],
  [18, -30, 1.3],
  [29, -19, 1.2],
  [-32, -11, 1.1],
  [-18, -14, 1.25],
  [-4, -22, 1.35],
  [11, -18, 1.15],
  [22, -9, 1.2],
  [-9, -6, 1.05],
  [7, -6, 1.1],
]

const ROTI_SPARKS: readonly (readonly [number, number, number, number])[] = [
  [24, 118, 0.0, 4.5],
  [218, 108, 2.4, 3.9],
]

const TAI_STEAM: readonly (readonly [number, number, number, number])[] = [
  [22, 138, 0.0, 0.95],
  [218, 124, 0.48, 0.88],
]

const TAI_STRIPES = (() => {
  let out = ''
  for (let x = 44; x <= 196; x += 8) {
    out += `<line x1="${x}" y1="167" x2="${x}" y2="226" stroke="#a64b60" stroke-width="2.2" opacity="0.44"/>`
  }
  return out
})()

const BENTO_BUTTONS = (
  [
    [109, 189.5, '#68ba78'],
    [131, 189.5, '#f27852'],
    [109, 200.5, '#f27852'],
    [131, 200.5, '#68ba78'],
    [109, 211.5, '#68ba78'],
    [131, 211.5, '#f27852'],
  ] as const
)
  .map(
    ([bx, by, col]) =>
      `<circle cx="${bx}" cy="${by}" r="2.75" fill="${col}" stroke="${INK}" stroke-width="1.25"/><circle cx="${f(bx - 0.75)}" cy="${f(by - 0.75)}" r="0.72" fill="#ffffff" opacity="0.88"/>`,
  )
  .join('')

const BENTO_SPARKS: readonly (readonly [number, number, number, number, string, string])[] = [
  [24, 110, 0.0, 4.3, '#fff0c4', '#f27852'],
  [218, 96, 2.2, 3.8, '#e8faec', '#6ba375'],
]

const BIASA_BODY_OPTS = {
  neckOp: 0.26,
  rimBase: 0.07,
  rimAmp: 0.18,
  rimTop: 165,
  rimBot: 228,
} as const

const kissaten: Costume25DEntry = {
  id: 'kissaten',
  ears: 'show',
  ringLight: '#7d4f34',
  ringDark: '#f3c998',
  patColors: ['#e63946', '#f4c762', '#f7e1c6'],
  defs: `
    <clipPath id="kiss-cap-clip"><path d="${KISS_DOME_D}" /></clipPath>
    ${GOLD_RICH_DEF}
    ${SILVER_SHINE_DEF}
    <radialGradient id="kiss-halo" cx="50%" cy="48%" r="52%">
      <stop offset="0%" stop-color="#fff4df" stop-opacity="0.46" />
      <stop offset="56%" stop-color="#d49b6a" stop-opacity="0.16" />
      <stop offset="100%" stop-color="#d49b6a" stop-opacity="0" />
    </radialGradient>
    <linearGradient id="kiss-mocha" x1="20%" y1="0%" x2="80%" y2="100%">
      <stop offset="0%" stop-color="#966547" />
      <stop offset="50%" stop-color="#6e442c" />
      <stop offset="100%" stop-color="#4a2b1a" />
    </linearGradient>
    <linearGradient id="kiss-espresso" x1="15%" y1="0%" x2="85%" y2="100%">
      <stop offset="0%" stop-color="#5c3825" />
      <stop offset="55%" stop-color="#3f2416" />
      <stop offset="100%" stop-color="#29160d" />
    </linearGradient>
    <linearGradient id="kiss-ivory" x1="0%" y1="0%" x2="0%" y2="100%">
      <stop offset="0%" stop-color="#fffef9" />
      <stop offset="68%" stop-color="#fbf3e4" />
      <stop offset="100%" stop-color="#ebdcc2" />
    </linearGradient>
    <linearGradient id="kiss-cherry" x1="15%" y1="0%" x2="85%" y2="100%">
      <stop offset="0%" stop-color="#f24b59" />
      <stop offset="52%" stop-color="#c92434" />
      <stop offset="100%" stop-color="#8c1220" />
    </linearGradient>
  `,
  render(ctx) {
    const {
      at,
      s,
      hCx,
      hTop,
      pitchPx,
      frontShift,
      frontScaleX,
      hatLagY,
      hatLagRot,
      propAng,
      backLagX,
      patElapsed,
      surgeEnv,
      night,
      makeBodySil,
      buildBody,
    } = ctx

    const aura = `${drawNightBackdropStars(at, s, night)}<ellipse class="glow-add" cx="${f(120 - s * 10)}" cy="122" rx="146" ry="134" fill="url(#kiss-halo)" opacity="${night ? '0.68' : '0.92'}"/>`
    const auraFloor = floorRing(night, '#7d4f34', '#f3c998')
    const headRimLight = nightRimLight(night, s, surgeEnv, '#f5cfa0')
    const back = backApronTies(s, backLagX, 'url(#kiss-espresso)', '#8c5d40')

    const sil = makeBodySil(54.5, 0.6)
    const body = buildBody(
      sil,
      `<path d="${sil}" fill="url(#kiss-ivory)"/>
      <g transform="translate(${f(frontShift)} 0) translate(120 196) scale(${f2(frontScaleX)} 1) translate(-120 -196)">
        <line x1="120" y1="170" x2="120" y2="188" stroke="#dfd0b8" stroke-width="1.4"/>
        <circle cx="120" cy="184" r="1.4" fill="#fffdf8" stroke="#b8a48a" stroke-width="0.9"/>
        <path d="M36 167 H88 L90 226 H36 Z" fill="url(#kiss-espresso)" stroke="${INK}" stroke-width="1.6"/>
        <path d="M204 167 H152 L150 226 H204 Z" fill="url(#kiss-espresso)" stroke="${INK}" stroke-width="1.6"/>
        <path d="M89 167 H99 L98 184 H89 Z" fill="url(#kiss-mocha)" stroke="${INK}" stroke-width="1.5" ${RL}/>
        <path d="M141 167 H151 L151 184 H142 Z" fill="url(#kiss-mocha)" stroke="${INK}" stroke-width="1.5" ${RL}/>
        <path d="M86 180 Q120 185 154 180 L160 199 Q120 205 80 199 Z" fill="url(#kiss-mocha)" stroke="${INK}" stroke-width="1.8" ${RL}/>
        <path d="M74 196 Q120 202 166 196 L171 226 H69 Z" fill="url(#kiss-mocha)" stroke="${INK}" stroke-width="1.85" ${RL}/>
        <path d="M89 183 Q120 187.5 151 183" fill="none" stroke="#e8cfb0" stroke-width="1.0" stroke-dasharray="2.6 2.2"/>
        <path d="M72 219 Q120 222.2 168 219" fill="none" stroke="#e8cfb0" stroke-width="1.15" stroke-dasharray="3.0 2.4"/>
        <g transform="translate(106 190.5)" opacity="0.88">
          <path d="M-3.5 -1.2 H3.5 C3.4 1.8 1.9 3.0 0 3.0 C-1.9 3.0 -3.4 1.8 -3.5 -1.2 Z" fill="#fff7e6" stroke="#3d2215" stroke-width="0.8"/>
          <path d="M3.3 -0.4 C5.0 -0.4 5.0 1.8 3.1 1.8" fill="none" stroke="#fff7e6" stroke-width="0.95" stroke-linecap="round"/>
          <path d="M-1.2 -2.6 Q-1.6 -3.8 -0.8 -4.4 M1.2 -2.6 Q0.8 -3.8 1.6 -4.4" fill="none" stroke="#f6c752" stroke-width="0.85" stroke-linecap="round"/>
        </g>
        <path d="M38 194 Q120 201 202 194 L202 200 Q120 207 38 200 Z" fill="url(#kiss-espresso)" stroke="${INK}" stroke-width="1.7"/>
        <rect x="115" y="198.2" width="10" height="6.8" rx="1.6" fill="url(#gold-rich)" stroke="${INK}" stroke-width="1.25"/>
        <rect x="117.4" y="200.0" width="5.2" height="3.2" rx="0.8" fill="#3b2215"/>
        <circle cx="93.5" cy="182.2" r="2.65" fill="url(#gold-rich)" stroke="${INK}" stroke-width="1.2"/>
        <circle cx="92.8" cy="181.5" r="0.7" fill="#fffbe6"/>
        <circle cx="146.5" cy="182.2" r="2.65" fill="url(#gold-rich)" stroke="${INK}" stroke-width="1.2"/>
        <circle cx="145.8" cy="181.5" r="0.7" fill="#fffbe6"/>
        <g transform="translate(139 206.5)">
          <path d="M-7.5 1 L-4.5 -8.5 L3.8 0.5 Z" fill="#fffdf8" stroke="${INK}" stroke-width="1.25" ${RL}/>
          <path d="M-5.2 -3.6 L-0.4 -2.2" stroke="#c92434" stroke-width="1.2" stroke-linecap="round"/>
          <g transform="translate(4.5 -4.2) rotate(18)">
            <line x1="0" y1="0" x2="0" y2="6" stroke="${INK}" stroke-width="2.4" stroke-linecap="round"/>
            <line x1="0" y1="0" x2="0" y2="6" stroke="url(#silver-shine)" stroke-width="1.2" stroke-linecap="round"/>
            <ellipse cx="0" cy="-2.2" rx="2.6" ry="3.8" fill="url(#silver-shine)" stroke="${INK}" stroke-width="1.15"/>
            <ellipse cx="-0.8" cy="-3.2" rx="0.75" ry="1.4" fill="#ffffff" opacity="0.88"/>
          </g>
          <path d="M-10.5 0 H10.5 C10.8 7.6 7.4 10.6 0 10.6 C-7.4 10.6 -10.8 7.6 -10.5 0 Z" fill="#5c3825" stroke="${INK}" stroke-width="1.45" ${RL}/>
          <path d="M-8.8 1.6 H8.8" fill="none" stroke="#e8cfb0" stroke-width="0.95" stroke-dasharray="2.4 2.0"/>
        </g>
      </g>`,
      '#24140c',
      BIASA_BODY_OPTS,
    )

    const colY = 176.5 + pitchPx * 0.18
    const bowX = 120 + frontShift * 0.72
    const collarFront = `<g transform="translate(${f(bowX)} ${f(colY)}) scale(${f2(frontScaleX)} 1)">
      <path d="M-21 -3.5 L-11 7.2 L0 1.2 L-16 -6.5 Z" fill="url(#kiss-ivory)" stroke="${INK}" stroke-width="1.85" ${RL}/>
      <path d="M21 -3.5 L11 7.2 L0 1.2 L16 -6.5 Z" fill="url(#kiss-ivory)" stroke="${INK}" stroke-width="1.85" ${RL}/>
    </g>${cuteBow(bowX, colY + 5.2, 0.96, propAng * 0.22, 'url(#kiss-cherry)', '#ffa8b0', '#b81d2c', true)}`

    const cx = hCx + s * 13
    const cy = hTop + 14 + hatLagY * 0.36
    const cRot = -5 + s * 5.0 + hatLagRot * 0.38
    const apexX = -1 + s * 8
    const pinX = 21 + s * 4.5
    const pinY = -10.5

    const hatCastShadow = {
      d: `M${f(cx - 42)} ${f(cy + 3)} Q${f(cx)} ${f(cy + 14)} ${f(cx + 42)} ${f(cy + 3)} Q${f(cx)} ${f(cy + 8)} ${f(cx - 42)} ${f(cy + 3)} Z`,
      opacity: '0.24',
    }

    const headFront = `<g transform="translate(${f(cx)} ${f(cy)}) rotate(${f(cRot)}) scale(${f2(frontScaleX)} 1)">
      <path d="${KISS_BRIM_D}" fill="none" stroke="${INK}" stroke-width="6.8" ${RL}/>
      <path d="${KISS_DOME_D}" fill="none" stroke="${INK}" stroke-width="6.8" ${RL}/>
      <ellipse cx="${f(apexX)}" cy="-44" rx="5.0" ry="3.2" fill="none" stroke="${INK}" stroke-width="6.2"/>
      <path d="${KISS_BRIM_D}" fill="url(#kiss-espresso)"/>
      <path d="M-24 4.8 Q-2 10.2 22 5.2" fill="none" stroke="#8c5f45" stroke-width="1.6" stroke-linecap="round" opacity="0.62"/>
      <path d="M-29 2.5 Q0 10.2 29 2.5" fill="none" stroke="#c99f77" stroke-width="0.85" stroke-dasharray="2.5 2.2" opacity="0.58"/>
      <g clip-path="url(#kiss-cap-clip)">
        <path d="${KISS_DOME_D}" fill="url(#kiss-mocha)"/>
        <path d="M${f(apexX)} -44 C${f(apexX - 20)} -34 -34 -18 -33 2 M${f(apexX)} -44 C${f(apexX - 9)} -30 -15 -14 -14 5 M${f(apexX)} -44 C${f(apexX + 9)} -30 15 -14 14 5 M${f(apexX)} -44 C${f(apexX + 20)} -34 34 -18 33 2" fill="none" stroke="#3d2215" stroke-width="1.5" opacity="0.72"/>
        <path d="M${f(apexX - 1.8)} -42 C${f(apexX - 21)} -32 -35.5 -16 -34.5 1 M${f(apexX - 1.4)} -42 C${f(apexX - 10.5)} -28 -16.5 -12 -15.5 4 M${f(apexX + 1.4)} -42 C${f(apexX + 10.5)} -28 16.5 -12 15.5 4" fill="none" stroke="#d4aa82" stroke-width="0.85" stroke-dasharray="2.4 2.2" opacity="0.55"/>
        <path d="M-32 -22 C-26 -34 -10 -40 8 -39" fill="none" stroke="#c99770" stroke-width="3.6" stroke-linecap="round" opacity="0.42"/>
        <path d="M16 -2 C30 -4 41 -12 45 -24 L50 8 H10 Z" fill="#2b170d" opacity="0.22"/>
      </g>
      <path d="${KISS_DOME_D}" fill="none" stroke="${INK}" stroke-width="2.0" ${RL}/>
      <path d="M-40 -4.8 Q0 5.4 40 -4.8 L39.2 1.2 Q0 10.8 -39.2 1.2 Z" fill="url(#kiss-espresso)" stroke="${INK}" stroke-width="1.8" ${RL}/>
      <path d="M-37 -1.6 Q0 8.0 37 -1.6" fill="none" stroke="#d9b082" stroke-width="0.95" stroke-dasharray="2.8 2.4" opacity="0.72"/>
      <ellipse cx="${f(apexX)}" cy="-44" rx="5.0" ry="3.2" fill="url(#kiss-espresso)" stroke="${INK}" stroke-width="1.5"/>
      <ellipse cx="${f(apexX - 1.2)}" cy="-45" rx="1.6" ry="0.8" fill="#a87654" opacity="0.72"/>
      <g transform="translate(${f(pinX)} ${f(pinY)}) rotate(18)">
        <ellipse cx="0" cy="0" rx="5.8" ry="4.0" fill="url(#gold-rich)" stroke="${INK}" stroke-width="1.45"/>
        <path d="M-4.6 0.4 C-1.8 -1.6 1.8 1.6 4.6 -0.4" fill="none" stroke="#4a2815" stroke-width="1.35" stroke-linecap="round"/>
        <ellipse cx="-1.9" cy="-1.6" rx="1.4" ry="0.7" fill="#fffdf0" opacity="0.88" transform="rotate(-18 -1.9 -1.6)"/>
        ${surgeEnv > 0.05 ? `<g opacity="${f2(surgeEnv)}">${fourStar(7.5, -5.5, 4.6 * (0.7 + 0.35 * Math.sin(patElapsed * 14)), '#fff7cf', '#d49424', 0.7, 0.95)}</g>` : ''}
      </g>
    </g>`

    const wCol = night ? '#f7e1c2' : '#fffaf0'
    const wEdge = night ? '#c9935f' : '#c9ae92'
    const orbitBack = KISS_WISPS.map(([wx, wy, ph, sc]) => {
      const u = (ph + at * 0.18) % 1
      const op = Math.sin(u * Math.PI) * (night ? 0.5 : 0.68) * (1 + surgeEnv * 0.25)
      const yy = wy - u * 34
      const xx = wx - s * 10 + Math.sin(u * Math.PI * 2 + ph * 6) * 4.0
      return `<g transform="translate(${f(xx)} ${f(yy)}) scale(${f2(sc)})" opacity="${f2(clamp(op, 0, 0.9))}"><path d="M0 12 C-6 6 -5 -1 1 -6 C6 -11 5 -17 0 -21" fill="none" stroke="${wEdge}" stroke-width="5.2" stroke-linecap="round" opacity="0.40"/><path d="M0 12 C-6 6 -5 -1 1 -6 C6 -11 5 -17 0 -21" fill="none" stroke="${wCol}" stroke-width="2.8" stroke-linecap="round"/></g>`
    }).join('')

    return {
      aura,
      auraFloor,
      back,
      ...body,
      ...renderRollCuffPair(ctx, KISS_SLEEVE),
      collarFront,
      headFront,
      orbitBack,
      hatCastShadow,
      headRimLight,
    }
  },
}

const roti: Costume25DEntry = {
  id: 'roti',
  ears: 'show',
  ringLight: '#b86c2c',
  ringDark: '#fde09b',
  patColors: ['#f5c156', '#e07a5f', '#fff0c4'],
  defs: `
    <clipPath id="roti-hat-clip"><path d="${ROTI_DOME_D}" /></clipPath>
    ${GOLD_GLOW_DEF}
    <radialGradient id="roti-halo" cx="50%" cy="48%" r="52%">
      <stop offset="0%" stop-color="#fff7d9" stop-opacity="0.50" />
      <stop offset="56%" stop-color="#f2b857" stop-opacity="0.16" />
      <stop offset="100%" stop-color="#f2b857" stop-opacity="0" />
    </radialGradient>
    <radialGradient id="roti-melonpan" cx="38%" cy="28%" r="72%">
      <stop offset="0%" stop-color="#fde8ac" />
      <stop offset="38%" stop-color="#f7d07a" />
      <stop offset="76%" stop-color="#e39f41" />
      <stop offset="100%" stop-color="#c77a24" />
    </radialGradient>
    <linearGradient id="roti-crust" x1="0%" y1="0%" x2="0%" y2="100%">
      <stop offset="0%" stop-color="#cf8130" />
      <stop offset="58%" stop-color="#a85c1b" />
      <stop offset="100%" stop-color="#7d3f10" />
    </linearGradient>
    <linearGradient id="roti-apron" x1="18%" y1="0%" x2="82%" y2="100%">
      <stop offset="0%" stop-color="#d4894d" />
      <stop offset="52%" stop-color="#b5662e" />
      <stop offset="100%" stop-color="#8a461a" />
    </linearGradient>
    <linearGradient id="roti-linen" x1="0%" y1="0%" x2="0%" y2="100%">
      <stop offset="0%" stop-color="#fffcf4" />
      <stop offset="68%" stop-color="#f8edd9" />
      <stop offset="100%" stop-color="#e7d4b5" />
    </linearGradient>
    <linearGradient id="roti-terra" x1="15%" y1="0%" x2="85%" y2="100%">
      <stop offset="0%" stop-color="#e56f52" />
      <stop offset="55%" stop-color="#c44d33" />
      <stop offset="100%" stop-color="#8f321e" />
    </linearGradient>
  `,
  render(ctx) {
    const {
      at,
      s,
      hCx,
      hTop,
      pitchPx,
      frontShift,
      frontScaleX,
      hatLagY,
      hatLagRot,
      propAng,
      backLagX,
      patElapsed,
      surgeEnv,
      night,
      makeBodySil,
      buildBody,
    } = ctx

    const aura = `${drawNightBackdropStars(at, s, night)}<ellipse class="glow-add" cx="${f(120 - s * 10)}" cy="122" rx="146" ry="134" fill="url(#roti-halo)" opacity="${night ? '0.68' : '0.94'}"/>`
    const auraFloor = floorRing(night, '#b86c2c', '#fde09b')
    const headRimLight = nightRimLight(night, s, surgeEnv, '#fde09b')
    const back = backApronTies(s, backLagX, 'url(#roti-linen)', '#d6bfa0')

    const sil = makeBodySil(55, 0.6)
    const body = buildBody(
      sil,
      `<path d="${sil}" fill="url(#roti-linen)"/>
      <g transform="translate(${f(frontShift)} 0) translate(120 196) scale(${f2(frontScaleX)} 1) translate(-120 -196)">
        <path d="M74 176 V222 M84 174 V222 M156 174 V222 M166 176 V222" stroke="#e5d3b7" stroke-width="1.1" opacity="0.55"/>
        <path d="M90 167 H99 L98 183 H90 Z" fill="url(#roti-apron)" stroke="${INK}" stroke-width="1.45" ${RL}/>
        <path d="M141 167 H150 L150 183 H142 Z" fill="url(#roti-apron)" stroke="${INK}" stroke-width="1.45" ${RL}/>
        <path d="M88 180 Q120 184.5 152 180 L156 199 Q120 204 84 199 Z" fill="url(#roti-apron)" stroke="${INK}" stroke-width="1.8" ${RL}/>
        <path d="M68 197 Q120 203 172 197 L177 226 H63 Z" fill="url(#roti-apron)" stroke="${INK}" stroke-width="1.85" ${RL}/>
        <path d="M91 183 Q120 187 149 183" fill="none" stroke="#fce6c7" stroke-width="1.0" stroke-dasharray="2.5 2.1"/>
        <path d="M67 219 Q120 222.5 173 219" fill="none" stroke="#fce6c7" stroke-width="1.2" stroke-dasharray="3.0 2.4"/>
        <circle cx="94.5" cy="182" r="2.2" fill="#fff8ea" stroke="${INK}" stroke-width="1.1"/>
        <circle cx="145.5" cy="182" r="2.2" fill="#fff8ea" stroke="${INK}" stroke-width="1.1"/>
        <path d="M40 194.5 Q120 201.5 200 194.5 L200 200 Q120 207 40 200 Z" fill="url(#roti-linen)" stroke="${INK}" stroke-width="1.7"/>
        <g transform="translate(131 206)">
          <g transform="translate(-4.2 -4.8) rotate(-26)">
            <rect x="-3.4" y="-8.5" width="6.8" height="14.5" rx="3.4" fill="url(#roti-melonpan)" stroke="${INK}" stroke-width="1.35"/>
            <path d="M-1.8 -5.4 L1.8 -3.6 M-1.8 -2.0 L1.8 -0.2 M-1.8 1.2 L1.8 2.8" fill="none" stroke="#9e5316" stroke-width="1.05" stroke-linecap="round"/>
          </g>
          <g transform="translate(5.2 -4.5) rotate(22)">
            <ellipse cx="0" cy="-10.0" rx="2.9" ry="3.2" fill="none" stroke="${INK}" stroke-width="2.1"/>
            <ellipse cx="0" cy="-10.0" rx="2.9" ry="3.2" fill="none" stroke="#dce4ee" stroke-width="1.05"/>
            <ellipse cx="0" cy="-10.0" rx="1.2" ry="3.1" fill="none" stroke="#94a3b8" stroke-width="0.9"/>
            <rect x="-2.1" y="-6.8" width="4.2" height="11.2" rx="2.1" fill="#e8b878" stroke="${INK}" stroke-width="1.25"/>
          </g>
          <path d="M-12 0 H12 C12.4 7.8 8.6 11 0 11 C-8.6 11 -12.4 7.8 -12 0 Z" fill="#9c5120" stroke="${INK}" stroke-width="1.45" ${RL}/>
          <path d="M-10.2 1.5 H10.2" fill="none" stroke="#fce6c7" stroke-width="0.95" stroke-dasharray="2.4 2.0"/>
          <path d="M-4.5 6.8 Q0 5.6 4.5 4.4" fill="none" stroke="#f7d07a" stroke-width="1.0" stroke-linecap="round"/>
          <ellipse cx="-2.0" cy="4.8" rx="1.5" ry="0.85" fill="#f7d07a" transform="rotate(-38 -2.0 4.8)"/>
          <ellipse cx="1.0" cy="4.0" rx="1.5" ry="0.85" fill="#f7d07a" transform="rotate(-38 1.0 4.0)"/>
          <ellipse cx="-0.4" cy="7.2" rx="1.5" ry="0.85" fill="#f7d07a" transform="rotate(14 -0.4 7.2)"/>
          <ellipse cx="2.6" cy="6.4" rx="1.5" ry="0.85" fill="#f7d07a" transform="rotate(14 2.6 6.4)"/>
        </g>
        ${cuteBow(93, 200.5, 0.72, -10 + propAng * 0.22, 'url(#roti-linen)', '#ffffff', '#f5e4c8', true)}
      </g>`,
      '#4a260d',
      BIASA_BODY_OPTS,
    )

    const colY = 175 + pitchPx * 0.18
    const kerX = 120 + frontShift * 0.7
    const collarFront = `<g transform="translate(${f(kerX)} ${f(colY)}) scale(${f2(frontScaleX)} 1)">
      <path d="M-24 -4.5 Q0 2.5 24 -4.5 L20 3.2 Q0 10.5 -20 3.2 Z" fill="url(#roti-terra)" stroke="${INK}" stroke-width="1.85" ${RL}/>
      <path d="M-16 0.2 Q0 5.5 16 0.2" fill="none" stroke="#ffbdad" stroke-width="1.05" stroke-dasharray="2.4 2.6" stroke-linecap="round" opacity="0.72"/>
      <g transform="translate(8.5 5.2) rotate(${f(10 + propAng * 0.25)})">
        <path d="M-2 1 L-5.5 7.5 L0.2 5.6 Z M2 1 L6.2 8.2 L0.5 6.0 Z" fill="url(#roti-terra)" stroke="${INK}" stroke-width="1.45" ${RL}/>
        <ellipse cx="0" cy="0.4" rx="3.4" ry="2.8" fill="#e56f52" stroke="${INK}" stroke-width="1.45"/>
      </g>
    </g>`

    const cx = hCx + s * 12 + 1
    const cy = hTop + 12 + hatLagY * 0.38
    const cRot = 5 + s * 4.8 + hatLagRot * 0.4
    const gx = s * 9

    let gridLines = ''
    for (let i = -4; i <= 4; i++) {
      const bx = i * 16 + gx
      const d1 = `M${f(bx - 24)} -46 Q${f(bx - 2 + i * 2.2)} -20 ${f(bx + 24)} 10`
      const d2 = `M${f(bx + 24)} -46 Q${f(bx + 2 + i * 2.2)} -20 ${f(bx - 24)} 10`
      gridLines += `<path d="${d1}" fill="none" stroke="#9c5215" stroke-width="2.1" opacity="0.76"/>`
      gridLines += `<path d="${d1}" fill="none" stroke="#fff3c9" stroke-width="0.95" opacity="0.62" transform="translate(1.2 1.0)"/>`
      gridLines += `<path d="${d2}" fill="none" stroke="#9c5215" stroke-width="2.1" opacity="0.76"/>`
      gridLines += `<path d="${d2}" fill="none" stroke="#fff3c9" stroke-width="0.95" opacity="0.62" transform="translate(-1.2 1.0)"/>`
    }
    const sugarSpecs = ROTI_SUGAR.map(
      ([sx, sy, sr]) =>
        `<circle cx="${f(sx + gx * 0.65)}" cy="${sy}" r="${sr}" fill="#fffdf2" opacity="0.82"/>`,
    ).join('')

    const hatCastShadow = {
      d: `M${f(cx - 43)} ${f(cy + 2)} Q${f(cx)} ${f(cy + 12)} ${f(cx + 43)} ${f(cy + 2)} Q${f(cx)} ${f(cy + 6)} ${f(cx - 43)} ${f(cy + 2)} Z`,
      opacity: '0.22',
    }

    const headFront = `<g transform="translate(${f(cx)} ${f(cy)}) rotate(${f(cRot)}) scale(${f2(frontScaleX)} 1)">
      <path d="${ROTI_RIM_D}" fill="none" stroke="${INK}" stroke-width="6.8" ${RL}/>
      <path d="${ROTI_DOME_D}" fill="none" stroke="${INK}" stroke-width="6.8" ${RL}/>
      <path d="${ROTI_RIM_D}" fill="url(#roti-crust)"/>
      <path d="M-32 3.4 Q0 8.2 32 3.4" fill="none" stroke="#f2b866" stroke-width="1.2" stroke-linecap="round" opacity="0.58"/>
      <g clip-path="url(#roti-hat-clip)">
        <path d="${ROTI_DOME_D}" fill="url(#roti-melonpan)"/>
        ${gridLines}
        <path d="M-46 -6 C-34 3 34 3 46 -6 L46 10 H-46 Z" fill="#a85814" opacity="0.28"/>
        <path d="M-28 -25 C-20 -36 -2 -40 16 -36" fill="none" stroke="#fff7d6" stroke-width="4.2" stroke-linecap="round" opacity="0.58"/>
        ${sugarSpecs}
      </g>
      <path d="${ROTI_DOME_D}" fill="none" stroke="${INK}" stroke-width="2.1" ${RL}/>
      ${surgeEnv > 0.05 ? `<g opacity="${f2(surgeEnv)}">${fourStar(-30, -34, 4.8 * (0.75 + 0.3 * Math.sin(patElapsed * 13)), '#fff7cf', '#d98d24', 0.75, 0.95)}</g>` : ''}
    </g>`

    const orbitBack = ROTI_SPARKS.map(([gx0, gy0, ph, r]) => {
      const tw = 0.58 + 0.42 * Math.sin(at * 2.1 + ph)
      const yy = gy0 + Math.sin(at * 1.4 + ph) * 4.5
      const xx = gx0 - s * 10
      return `<g transform="translate(${f(xx)} ${f(yy)}) scale(${f2(tw)})" opacity="${f2(clamp((night ? 0.84 : 0.72) + surgeEnv * 0.2, 0, 1))}"><circle class="glow-add" cx="0" cy="0" r="${f(r * 2.0)}" fill="url(#gold-glow)"/>${fourStar(0, 0, r, '#fff5cc', '#e39d34', 0.8, 0.95)}</g>`
    }).join('')

    return {
      aura,
      auraFloor,
      back,
      ...body,
      ...renderRollCuffPair(ctx, ROTI_SLEEVE),
      collarFront,
      headFront,
      orbitBack,
      hatCastShadow,
      headRimLight,
    }
  },
}

const pos: Costume25DEntry = {
  id: 'pos',
  ears: 'show',
  ringLight: '#3a7eb8',
  ringDark: '#93c5fd',
  patColors: ['#ef4444', '#60a5fa', '#fde68a'],
  sleeve: {
    sleeve: '#4ca2e3',
    weld: '#4ca2e3',
    cuff: '#2a75b8',
    trim: '#ffffff',
    trim2: '#ffffff',
    trimW: 1.8,
    cuffDot: 'url(#silver-shine)',
    shade: '#164675',
    seam: '#7cc2f5',
    seamOpacity: 0.6,
  },
  defs: `
    <clipPath id="pos-cap-clip"><path d="${POS_CROWN_D}" /></clipPath>
    ${GOLD_RICH_DEF}
    ${SILVER_SHINE_DEF}
    <radialGradient id="pos-halo" cx="50%" cy="48%" r="52%">
      <stop offset="0%" stop-color="#ffffff" stop-opacity="0.52" />
      <stop offset="58%" stop-color="#93c5fd" stop-opacity="0.18" />
      <stop offset="100%" stop-color="#93c5fd" stop-opacity="0" />
    </radialGradient>
    <linearGradient id="pos-red" x1="20%" y1="0%" x2="80%" y2="100%">
      <stop offset="0%" stop-color="#f54b42" />
      <stop offset="52%" stop-color="#d92924" />
      <stop offset="100%" stop-color="#a31715" />
    </linearGradient>
    <linearGradient id="pos-visor" x1="18%" y1="0%" x2="82%" y2="100%">
      <stop offset="0%" stop-color="#ad1e1b" />
      <stop offset="56%" stop-color="#821210" />
      <stop offset="100%" stop-color="#590909" />
    </linearGradient>
    <linearGradient id="pos-blue" x1="20%" y1="0%" x2="80%" y2="100%">
      <stop offset="0%" stop-color="#69baf5" />
      <stop offset="50%" stop-color="#4298de" />
      <stop offset="100%" stop-color="#276fb0" />
    </linearGradient>
    <linearGradient id="pos-leather" x1="18%" y1="0%" x2="82%" y2="100%">
      <stop offset="0%" stop-color="#d69557" />
      <stop offset="52%" stop-color="#b06d32" />
      <stop offset="100%" stop-color="#7d4719" />
    </linearGradient>
    <linearGradient id="pos-leather-hi" x1="18%" y1="0%" x2="82%" y2="100%">
      <stop offset="0%" stop-color="#e3a66b" />
      <stop offset="56%" stop-color="#c27e3f" />
      <stop offset="100%" stop-color="#945824" />
    </linearGradient>
  `,
  render(ctx) {
    const {
      at,
      s,
      c,
      hCx,
      hTop,
      pitchPx,
      breath,
      frontShift,
      frontScaleX,
      hatLagY,
      hatLagRot,
      propAng,
      backLagX,
      patElapsed,
      surgeEnv,
      night,
      makeBodySil,
      buildBody,
    } = ctx

    const aura = `${drawNightBackdropStars(at, s, night)}<ellipse class="glow-add" cx="${f(120 - s * 10)}" cy="122" rx="146" ry="134" fill="url(#pos-halo)" opacity="${night ? '0.62' : '0.92'}"/>`
    const auraFloor = floorRing(night, '#3a7eb8', '#93c5fd')
    const headRimLight = nightRimLight(night, s, surgeEnv, '#93c5fd')

    const bagBehind = s > 0.18
    const bagX = 120 + 54 * c + 10 * s + backLagX * 0.25
    const bagY = 205.5 + breath * 0.4
    const bagRot = -8 + propAng * 0.22 - s * 5
    const mailbagHtml = `<g transform="translate(${f(bagX)} ${f(bagY)}) rotate(${f(bagRot)})">
      <g transform="translate(8 -11) rotate(22)">
        <rect x="-7" y="-8.5" width="14" height="15" rx="1.6" fill="none" stroke="${INK}" stroke-width="5.8"/>
      </g>
      <path d="${POS_BAG_BODY_D}" fill="none" stroke="${INK}" stroke-width="6.2" ${RL}/>
      <path d="${POS_BAG_FLAP_D}" fill="none" stroke="${INK}" stroke-width="6.2" ${RL}/>
      <path d="${POS_BAG_BODY_D}" fill="url(#pos-leather)"/>
      <path d="M-12 12.5 Q0 15.2 12 12.5" fill="none" stroke="#f0c492" stroke-width="0.95" stroke-dasharray="2.4 2.0" opacity="0.72"/>
      <g transform="translate(8 -11) rotate(22)">
        <rect x="-7" y="-8.5" width="14" height="15" rx="1.6" fill="#ffffff" stroke="${INK}" stroke-width="1.35"/>
        <rect x="1.8" y="-6.4" width="3.6" height="4.2" rx="0.6" fill="#ef4444" stroke="#991b1b" stroke-width="0.55"/>
        <path d="M-4.6 -3.8 H0.2 M-4.6 -1.2 H3.8 M-4.6 1.2 H2.2" fill="none" stroke="#94a3b8" stroke-width="0.95" stroke-linecap="round"/>
      </g>
      <path d="${POS_BAG_FLAP_D}" fill="url(#pos-leather-hi)" stroke="${INK}" stroke-width="1.65" ${RL}/>
      <path d="M-12 -1.2 Q0 4.5 12 -1.2" fill="none" stroke="#f5cfa0" stroke-width="0.9" stroke-dasharray="2.4 2.0" opacity="0.75"/>
      <rect x="-2.4" y="1.2" width="4.8" height="11.2" rx="1.4" fill="#8f5422" stroke="${INK}" stroke-width="1.1"/>
      <rect x="-3.4" y="4.2" width="6.8" height="5.2" rx="1.2" fill="url(#gold-rich)" stroke="${INK}" stroke-width="1.15"/>
      <rect x="-1.6" y="5.6" width="3.2" height="2.4" rx="0.5" fill="#7d4719"/>
    </g>`

    const sil = makeBodySil(54, 0.6)
    const body = buildBody(
      sil,
      `<path d="${sil}" fill="url(#pos-blue)"/>
      <g transform="translate(${f(frontShift)} 0) translate(120 196) scale(${f2(frontScaleX)} 1) translate(-120 -196)">
        <path d="M107 167 H133 L120 189 Z" fill="#ffffff"/>
        <rect x="115.6" y="182" width="8.8" height="44" fill="#3284c9" stroke="#ffffff" stroke-width="1.35"/>
        <line x1="120" y1="184" x2="120" y2="225" stroke="${INK}" stroke-width="1.0" opacity="0.55"/>
        <circle cx="120" cy="191.5" r="2.65" fill="url(#silver-shine)" stroke="${INK}" stroke-width="1.2"/>
        <circle cx="119.3" cy="190.8" r="0.7" fill="#ffffff"/>
        <circle cx="120" cy="202.8" r="2.65" fill="url(#silver-shine)" stroke="${INK}" stroke-width="1.2"/>
        <circle cx="119.3" cy="202.1" r="0.7" fill="#ffffff"/>
        <circle cx="120" cy="214.0" r="2.65" fill="url(#silver-shine)" stroke="${INK}" stroke-width="1.2"/>
        <circle cx="119.3" cy="213.3" r="0.7" fill="#ffffff"/>
        <g transform="translate(141 190.5)">
          <rect x="-8.5" y="0" width="17" height="10.5" rx="2.0" fill="#2f80c4" stroke="${INK}" stroke-width="1.3"/>
          <path d="M-8.5 0 H8.5 L7.2 4.2 H-7.2 Z" fill="#52a8eb" stroke="${INK}" stroke-width="1.2" ${RL}/>
          <line x1="-6.8" y1="1.2" x2="6.8" y2="1.2" stroke="#ffffff" stroke-width="1.05"/>
          <circle cx="0" cy="3.0" r="1.15" fill="url(#silver-shine)"/>
        </g>
        <g transform="translate(94 207.5)">
          <rect x="-9.5" y="0" width="19" height="10.0" rx="2.0" fill="#2f80c4" stroke="${INK}" stroke-width="1.3"/>
          <path d="M-9.5 0 H9.5 L8.2 3.8 H-8.2 Z" fill="#52a8eb" stroke="${INK}" stroke-width="1.15" ${RL}/>
          <line x1="-7.5" y1="1.1" x2="7.5" y2="1.1" stroke="#ffffff" stroke-width="1.0"/>
        </g>
        <path d="M40 218.8 Q120 222.5 200 218.8" fill="none" stroke="#ffffff" stroke-width="2.1" stroke-linecap="round"/>
        <path d="M40 216.2 Q120 219.8 200 216.2" fill="none" stroke="#e63946" stroke-width="1.0" opacity="0.72"/>
        <path d="M76 166 L87 166 L186 220 L170 226 Z" fill="url(#pos-leather)" stroke="${INK}" stroke-width="1.75" ${RL}/>
        <path d="M81.5 167 L177 222.5" fill="none" stroke="#f5cfa0" stroke-width="1.0" stroke-dasharray="3.0 2.6" opacity="0.78"/>
        <path d="M78.8 168 L173 224.0" fill="none" stroke="#e8b074" stroke-width="1.2" opacity="0.42"/>
        <g transform="translate(104 182.0) rotate(30)">
          <rect x="-5.8" y="-3.8" width="11.6" height="7.6" rx="1.6" fill="url(#gold-rich)" stroke="${INK}" stroke-width="1.25"/>
          <rect x="-3.4" y="-1.9" width="6.8" height="3.8" rx="0.8" fill="#8f5422"/>
        </g>
      </g>`,
      '#12385c',
      { ...BIASA_BODY_OPTS, neckOp: 0.24, afterClip: bagBehind ? '' : mailbagHtml },
    )

    const colY = 175 + pitchPx * 0.18
    const colX = 120 + frontShift * 0.72
    const collarFront = `<g transform="translate(${f(colX)} ${f(colY)}) scale(${f2(frontScaleX)} 1)">
      <path d="M-23 -4 L-12 7.8 L0 1.4 L-17 -7.0 Z" fill="url(#pos-blue)" stroke="${INK}" stroke-width="1.85" ${RL}/>
      <path d="M-19.5 -2.8 L-11.5 5.4 L-2.8 0.8" fill="none" stroke="#ffffff" stroke-width="1.25" ${RL}/>
      <path d="M23 -4 L12 7.8 L0 1.4 L17 -7.0 Z" fill="url(#pos-blue)" stroke="${INK}" stroke-width="1.85" ${RL}/>
      <path d="M19.5 -2.8 L11.5 5.4 L2.8 0.8" fill="none" stroke="#ffffff" stroke-width="1.25" ${RL}/>
      <path d="M-3.0 1.5 H3.0 L2.2 6.8 L0 8.6 L-2.2 6.8 Z" fill="url(#pos-red)" stroke="${INK}" stroke-width="1.25" ${RL}/>
    </g>`

    const cx = hCx + s * 14
    const cy = hTop + 13 + hatLagY * 0.34
    const cRot = s * 4.5 + hatLagRot * 0.32
    const envX = s * 6.5

    const hatCastShadow = {
      d: `M${f(cx - 42)} ${f(cy + 4)} Q${f(cx)} ${f(cy + 15)} ${f(cx + 42)} ${f(cy + 4)} Q${f(cx)} ${f(cy + 8)} ${f(cx - 42)} ${f(cy + 4)} Z`,
      opacity: '0.24',
    }

    const headFront = `<g transform="translate(${f(cx)} ${f(cy)}) rotate(${f(cRot)}) scale(${f2(frontScaleX)} 1)">
      <path d="${POS_VISOR_D}" fill="none" stroke="${INK}" stroke-width="6.8" ${RL}/>
      <path d="${POS_CROWN_D}" fill="none" stroke="${INK}" stroke-width="6.8" ${RL}/>
      <path d="${POS_VISOR_D}" fill="url(#pos-visor)"/>
      <path d="M-24 5.2 Q-4 10.6 15 7.2" fill="none" stroke="#ff9d96" stroke-width="2.1" stroke-linecap="round" opacity="0.56"/>
      <path d="M-32 2.2 Q0 10.5 32 2.2" fill="none" stroke="#470606" stroke-width="1.2" opacity="0.62"/>
      <g clip-path="url(#pos-cap-clip)">
        <path d="${POS_CROWN_D}" fill="url(#pos-red)"/>
        <path d="M-40 -22 Q0 -29.5 40 -22 L44 -44 H-44 Z" fill="#ff665c" opacity="0.34"/>
        <path d="M-39 -22 Q0 -29 39 -22" fill="none" stroke="#b01a18" stroke-width="1.5" opacity="0.62"/>
        <path d="M-28 -32 Q-6 -39 20 -35" fill="none" stroke="#ffaba3" stroke-width="2.8" stroke-linecap="round" opacity="0.52"/>
        <path d="M${f(18 - s * 10)} -44 H46 V10 H${f(18 - s * 10)} Z" fill="#7d100e" opacity="0.16"/>
      </g>
      <path d="${POS_CROWN_D}" fill="none" stroke="${INK}" stroke-width="2.0" ${RL}/>
      <path d="M-37.6 -7.8 Q0 1.2 37.6 -7.8 L37.0 -2.4 Q0 6.6 -37.0 -2.4 Z" fill="#fffdf8" stroke="${INK}" stroke-width="1.6" ${RL}/>
      <circle cx="-30.5" cy="-4.0" r="2.0" fill="url(#gold-rich)" stroke="${INK}" stroke-width="1.05"/>
      <circle cx="30.5" cy="-4.0" r="2.0" fill="url(#gold-rich)" stroke="${INK}" stroke-width="1.05"/>
      <g transform="translate(${f(envX)} -20.5) rotate(${f(s * 2.5)})">
        <rect x="-11.5" y="-7.6" width="23" height="15.2" rx="2.0" fill="#ffffff" stroke="${INK}" stroke-width="1.8"/>
        <path d="M-11 7 L-3.6 0.4 M11 7 L3.6 0.4" fill="none" stroke="#cbd5e1" stroke-width="1.15" stroke-linecap="round"/>
        <path d="M-10.8 -7.0 L0 1.6 L10.8 -7.0 Z" fill="#f1f5f9"/>
        <path d="M-11.0 -7.0 L0 1.8 L11.0 -7.0" fill="none" stroke="${INK}" stroke-width="1.5" ${RL}/>
        <path d="M0 4.3 S-3.1 2.2 -3.1 0.4 A1.65 1.65 0 0 1 0 -0.4 A1.65 1.65 0 0 1 3.1 0.4 C3.1 2.2 0 4.3 0 4.3 Z" fill="#e62638" stroke="#8c101c" stroke-width="0.75"/>
        <circle cx="-0.9" cy="0.4" r="0.55" fill="#ffd1d6" opacity="0.85"/>
        ${surgeEnv > 0.05 ? `<g opacity="${f2(surgeEnv)}">${fourStar(14.5, -8.5, 4.8 * (0.72 + 0.32 * Math.sin(patElapsed * 14)), '#fff7cf', '#eab308', 0.7, 0.95)}${fourStar(-14.0, -5.5, 3.0, '#ffffff', '#60a5fa', 0.55, 0.9)}</g>` : ''}
      </g>
    </g>`

    const bU = (at * 0.24) % 1
    const bOp = Math.sin(bU * Math.PI) * (night ? 0.36 : 0.44)
    const tw = 0.6 + 0.4 * Math.sin(at * 2.2)
    const orbitBack = `<g transform="translate(${f(22 - s * 10 + bU * 14)} ${f(104 + Math.sin(at * 1.4) * 3)})" opacity="${f2(bOp)}"><path d="M-12 2 Q-2 -2 8 2 C12 3.5 14 -0.5 10 -2.2" fill="none" stroke="${night ? '#93c5fd' : '#7cb9e8'}" stroke-width="2.2" stroke-linecap="round"/></g><g transform="translate(${f(220 - s * 10)} ${f(98 + Math.sin(at * 1.6 + 1.2) * 4)}) scale(${f2(tw)})" opacity="${f2(night ? 0.76 : 0.62)}">${fourStar(0, 0, 3.6, '#fff8d6', '#60a5fa', 0.7, 0.9)}</g>`

    return {
      aura,
      auraFloor,
      back: bagBehind ? mailbagHtml : '',
      ...body,
      collarFront,
      headFront,
      orbitBack,
      hatCastShadow,
      headRimLight,
    }
  },
}

const taiyaki: Costume25DEntry = {
  id: 'taiyaki',
  ears: 'show',
  ringLight: '#8f2e47',
  ringDark: '#f4b6c6',
  patColors: ['#b53b57', '#f6c462', '#f9c6d3'],
  defs: `
    <clipPath id="tai-cap-clip"><path d="${TAI_CAP_D}" /></clipPath>
    <radialGradient id="tai-halo" cx="50%" cy="48%" r="52%">
      <stop offset="0%" stop-color="#fff0f4" stop-opacity="0.48" />
      <stop offset="58%" stop-color="#e091a8" stop-opacity="0.16" />
      <stop offset="100%" stop-color="#e091a8" stop-opacity="0" />
    </radialGradient>
    <linearGradient id="tai-caramel" x1="20%" y1="0%" x2="80%" y2="100%">
      <stop offset="0%" stop-color="#e8a966" />
      <stop offset="52%" stop-color="#c97b36" />
      <stop offset="100%" stop-color="#96511c" />
    </linearGradient>
    <linearGradient id="tai-azuki" x1="15%" y1="0%" x2="85%" y2="100%">
      <stop offset="0%" stop-color="#bd3f5c" />
      <stop offset="52%" stop-color="#8f243e" />
      <stop offset="100%" stop-color="#5e1226" />
    </linearGradient>
    <linearGradient id="tai-tunic" x1="0%" y1="0%" x2="0%" y2="100%">
      <stop offset="0%" stop-color="#db8d9e" />
      <stop offset="58%" stop-color="#c26c80" />
      <stop offset="100%" stop-color="#9e4d60" />
    </linearGradient>
    <linearGradient id="tai-cream" x1="0%" y1="0%" x2="0%" y2="100%">
      <stop offset="0%" stop-color="#fffdf6" />
      <stop offset="70%" stop-color="#f8edd8" />
      <stop offset="100%" stop-color="#e8d6b7" />
    </linearGradient>
    <linearGradient id="tai-cake" x1="15%" y1="0%" x2="85%" y2="100%">
      <stop offset="0%" stop-color="#fae09e" />
      <stop offset="48%" stop-color="#eab152" />
      <stop offset="100%" stop-color="#c47722" />
    </linearGradient>
  `,
  render(ctx) {
    const {
      at,
      s,
      hCx,
      hTop,
      pitchPx,
      frontShift,
      frontScaleX,
      hatLagY,
      hatLagRot,
      propAng,
      backLagX,
      patActive,
      patElapsed,
      surgeEnv,
      night,
      makeBodySil,
      buildBody,
    } = ctx

    const aura = `${drawNightBackdropStars(at, s, night)}<ellipse class="glow-add" cx="${f(120 - s * 10)}" cy="122" rx="146" ry="134" fill="url(#tai-halo)" opacity="${night ? '0.68' : '0.94'}"/>`
    const auraFloor = floorRing(night, '#8f2e47', '#f4b6c6')
    const headRimLight = nightRimLight(night, s, surgeEnv, '#f7c1d0')
    const back = backApronTies(s, backLagX, 'url(#tai-azuki)', '#f2a2b6')

    const sil = makeBodySil(55, 0.6)
    const body = buildBody(
      sil,
      `<path d="${sil}" fill="url(#tai-tunic)"/>
      <g transform="translate(${f(frontShift)} 0) translate(120 196) scale(${f2(frontScaleX)} 1) translate(-120 -196)">
        ${TAI_STRIPES}
        <path d="M90 167 H98.5 L97.5 183 H90 Z" fill="url(#tai-cream)" stroke="${INK}" stroke-width="1.45" ${RL}/>
        <path d="M141.5 167 H150 L150 183 H142.5 Z" fill="url(#tai-cream)" stroke="${INK}" stroke-width="1.45" ${RL}/>
        <path d="M88 180 Q120 185.5 152 180 L156 199 Q120 204 84 199 Z" fill="url(#tai-cream)" stroke="${INK}" stroke-width="1.8" ${RL}/>
        <path d="M67 197 Q120 203 173 197 L178 226 H62 Z" fill="url(#tai-cream)" stroke="${INK}" stroke-width="1.85" ${RL}/>
        <path d="M65 217.8 Q120 221.4 175 217.8 L176 222.2 Q120 225.8 64 222.2 Z" fill="url(#tai-azuki)"/>
        <path d="M70 214.8 Q120 218.2 170 214.8" fill="none" stroke="#c96f84" stroke-width="1.4" stroke-dasharray="1.5 4.2" stroke-linecap="round"/>
        <path d="M40 194.5 Q120 201.5 200 194.5 L200 200 Q120 207 40 200 Z" fill="url(#tai-azuki)" stroke="${INK}" stroke-width="1.7"/>
        <path d="M46 197.2 Q120 204 194 197.2" fill="none" stroke="#f7d6df" stroke-width="0.85" opacity="0.58"/>
        <g transform="translate(131 205.5)">
          <g transform="translate(0.2 -6.2) rotate(78)">${taiyakiCharm(0, 0, 0.62, 0, false)}</g>
          <path d="M-6.4 -5.2 L5.8 -4.2 L4.4 2.2 L-5.2 2.2 Z" fill="#fffaf0" stroke="${INK}" stroke-width="1.2" ${RL}/>
          <path d="M-5.6 -2.2 L5.0 -1.4" fill="none" stroke="#b53b57" stroke-width="1.15" stroke-linecap="round"/>
          <path d="M-11.5 0 H11.5 C11.8 7.5 8.2 10.6 0 10.6 C-8.2 10.6 -11.8 7.5 -11.5 0 Z" fill="#f7ebd4" stroke="${INK}" stroke-width="1.45" ${RL}/>
          <path d="M-10.2 0.8 H10.2" stroke="#9c304a" stroke-width="1.5" stroke-linecap="round"/>
          <path d="M-8.8 3.2 H8.8" fill="none" stroke="#c9b495" stroke-width="0.9" stroke-dasharray="2.2 2.0"/>
        </g>
        ${cuteBow(92, 200.5, 0.72, -12 + propAng * 0.24, 'url(#tai-azuki)', '#f49cb2', '#7d1b34', true)}
      </g>`,
      '#4d1a26',
      BIASA_BODY_OPTS,
    )

    const colY = 175 + pitchPx * 0.18
    const colX = 120 + frontShift * 0.72
    const collarFront = `<g transform="translate(${f(colX)} ${f(colY)}) scale(${f2(frontScaleX)} 1)">
      <path d="M-23 -4 C-22 6 -9 9 0 2 C-8 -2 -15 -6 -23 -4 Z" fill="url(#tai-cream)" stroke="${INK}" stroke-width="1.8" ${RL}/>
      <path d="M23 -4 C22 6 9 9 0 2 C8 -2 15 -6 23 -4 Z" fill="url(#tai-cream)" stroke="${INK}" stroke-width="1.8" ${RL}/>
      <path d="M-19 0.5 C-16 4.8 -8 6 -3 3 M19 0.5 C16 4.8 8 6 3 3" fill="none" stroke="#b53b57" stroke-width="1.0" stroke-linecap="round"/>
      <circle cx="0" cy="3.2" r="2.8" fill="url(#tai-azuki)" stroke="${INK}" stroke-width="1.3"/>
      <circle cx="-0.7" cy="2.5" r="0.7" fill="#ffd1dc" opacity="0.75"/>
    </g>`

    const cx = hCx + s * 13 - 1
    const cy = hTop + 13 + hatLagY * 0.36
    const cRot = -3 + s * 4.6 + hatLagRot * 0.38
    const bowBob = patActive ? Math.sin(patElapsed * 16) * 8 * surgeEnv : 0
    const plX = s * 6

    const hatCastShadow = {
      d: `M${f(cx - 39)} ${f(cy + 2)} Q${f(cx)} ${f(cy + 11)} ${f(cx + 39)} ${f(cy + 2)} Q${f(cx)} ${f(cy + 6)} ${f(cx - 39)} ${f(cy + 2)} Z`,
      opacity: '0.22',
    }

    const headFront = `<g transform="translate(${f(cx)} ${f(cy)}) rotate(${f(cRot)}) scale(${f2(frontScaleX)} 1)">
      <path d="${TAI_CAP_D}" fill="none" stroke="${INK}" stroke-width="6.8" ${RL}/>
      <path d="M-37 -8 Q0 0 37 -8 L36.4 -1 Q0 7 -36.4 -1 Z" fill="none" stroke="${INK}" stroke-width="6.4" ${RL}/>
      <g clip-path="url(#tai-cap-clip)">
        <path d="${TAI_CAP_D}" fill="url(#tai-caramel)"/>
        <path d="M${f(-13 + plX)} -32 C${f(-16 + plX * 0.8)} -22 ${f(-18 + plX * 0.6)} -14 ${f(-18 + plX * 0.5)} -4 M${f(13 + plX)} -32 C${f(16 + plX * 0.8)} -22 ${f(18 + plX * 0.6)} -14 ${f(18 + plX * 0.5)} -4" fill="none" stroke="#854414" stroke-width="1.65" stroke-linecap="round" opacity="0.62"/>
        <path d="M${f(-28 + plX)} -29 C${f(-31 + plX * 0.8)} -20 ${f(-31 + plX * 0.6)} -12 ${f(-30 + plX * 0.5)} -4 M${f(28 + plX)} -29 C${f(31 + plX * 0.8)} -20 ${f(31 + plX * 0.6)} -12 ${f(30 + plX * 0.5)} -4" fill="none" stroke="#854414" stroke-width="1.35" stroke-linecap="round" opacity="0.48"/>
        <path d="M-8 -33 Q0 -35.5 8 -33 M-30 -27 Q-23 -32 -16 -30 M16 -30 Q23 -32 30 -27" fill="none" stroke="#ffe0b5" stroke-width="2.2" stroke-linecap="round" opacity="0.62"/>
        <path d="M-40 -11 Q0 -3 40 -11 L40 6 H-40 Z" fill="#6b320d" opacity="0.22"/>
      </g>
      <path d="${TAI_CAP_D}" fill="none" stroke="${INK}" stroke-width="2.0" ${RL}/>
      <path d="M-37 -8 Q0 0 37 -8 L36.4 -1 Q0 7 -36.4 -1 Z" fill="url(#tai-azuki)" stroke="${INK}" stroke-width="1.8" ${RL}/>
      <path d="M-35 -6.2 Q0 1.6 35 -6.2 M-34.5 -2.6 Q0 5.0 34.5 -2.6" fill="none" stroke="#ffe3be" stroke-width="0.85" opacity="0.72"/>
      ${taiyakiCharm(-10 + s * 6, -17.5, 0.96, -10 + s * 3, true)}
      ${cuteBow(28 + s * 4.5, -5.2 - Math.abs(bowBob) * 0.25, 0.78, 14 + propAng * 0.28 + bowBob, 'url(#tai-azuki)', '#f49cb2', '#7d1b34', true)}
    </g>`

    const sCol = night ? '#ffebd6' : '#fffaf2'
    const sEdge = night ? '#e8a2b2' : '#d9b5bf'
    const bobY = patActive ? -Math.sin(patElapsed * 10) * 4 * surgeEnv : 0
    const orbitBack = TAI_STEAM.map(([sx, sy, ph, sc]) => {
      const u = (ph + at * 0.2) % 1
      const op = Math.sin(u * Math.PI) * (night ? 0.52 : 0.72) * (1 + surgeEnv * 0.22)
      const yy = sy - u * 34 + bobY
      const xx = sx - s * 10 + Math.sin(u * Math.PI * 2 + ph * 6) * 4.2
      return `<g transform="translate(${f(xx)} ${f(yy)}) scale(${f2(sc)})" opacity="${f2(clamp(op, 0, 0.92))}"><path d="M0 12 C-6.5 6.5 -5.5 -1 1 -6 C6.5 -11 5.5 -17.5 0 -21.5" fill="none" stroke="${sEdge}" stroke-width="5.6" stroke-linecap="round" opacity="0.44"/><path d="M0 12 C-6.5 6.5 -5.5 -1 1 -6 C6.5 -11 5.5 -17.5 0 -21.5" fill="none" stroke="${sCol}" stroke-width="3.0" stroke-linecap="round"/></g>`
    }).join('')

    return {
      aura,
      auraFloor,
      back,
      ...body,
      ...renderRollCuffPair(ctx, TAI_SLEEVE),
      collarFront,
      headFront,
      orbitBack,
      hatCastShadow,
      headRimLight,
    }
  },
}

const bento: Costume25DEntry = {
  id: 'bento',
  ears: 'show',
  ringLight: '#4f8559',
  ringDark: '#a7dfb2',
  patColors: ['#74b882', '#ff8c66', '#ffe082'],
  // Topi koki tinggi (toque) dapat naik hingga ~y=-54 saat lompat/elus + squash-stretch;
  // tambah ruang atas persegi terpusat di x=120 sambil menjaga garis kaki dekat 242.3.
  viewBox: '-32 -60 304 304',
  sleeve: {
    sleeve: '#fffaf0',
    weld: '#fffaf0',
    cuff: '#78b082',
    trim: '#4b7d54',
    trimW: 1.5,
    cuffDot: '#f27852',
    shade: '#9e8f78',
    seam: '#dfd2bc',
    seamOpacity: 0.6,
  },
  defs: `
    <clipPath id="bento-toque-clip"><path d="${BENTO_TOQUE_D}" /></clipPath>
    <clipPath id="bento-band-clip"><path d="${BENTO_BAND_D}" /></clipPath>
    <clipPath id="bento-kerchief-clip"><path d="${BENTO_KERCHIEF_D}" /></clipPath>
    <clipPath id="bento-onigiri-clip"><path d="${BENTO_ONIGIRI_D}" /></clipPath>
    <radialGradient id="bento-halo" cx="50%" cy="48%" r="52%">
      <stop offset="0%" stop-color="#ffffff" stop-opacity="0.54" />
      <stop offset="58%" stop-color="#95cca0" stop-opacity="0.18" />
      <stop offset="100%" stop-color="#95cca0" stop-opacity="0" />
    </radialGradient>
    <linearGradient id="bento-white" x1="22%" y1="0%" x2="78%" y2="100%">
      <stop offset="0%" stop-color="#ffffff" />
      <stop offset="68%" stop-color="#f6f9f6" />
      <stop offset="100%" stop-color="#e0e8e1" />
    </linearGradient>
    <linearGradient id="bento-cream" x1="18%" y1="0%" x2="82%" y2="100%">
      <stop offset="0%" stop-color="#fffef9" />
      <stop offset="66%" stop-color="#f9f0e1" />
      <stop offset="100%" stop-color="#eadbc2" />
    </linearGradient>
    <linearGradient id="bento-sage" x1="15%" y1="0%" x2="85%" y2="100%">
      <stop offset="0%" stop-color="#96c99e" />
      <stop offset="54%" stop-color="#6ba375" />
      <stop offset="100%" stop-color="#487851" />
    </linearGradient>
    <linearGradient id="bento-nori" x1="0%" y1="0%" x2="0%" y2="100%">
      <stop offset="0%" stop-color="#274231" />
      <stop offset="60%" stop-color="#182b1f" />
      <stop offset="100%" stop-color="#0e1a12" />
    </linearGradient>
  `,
  render(ctx) {
    const {
      at,
      s,
      hCx,
      hTop,
      pitchPx,
      frontShift,
      frontScaleX,
      hatLagY,
      hatLagRot,
      propAng,
      patActive,
      patElapsed,
      surgeEnv,
      night,
      makeBodySil,
      buildBody,
    } = ctx

    const aura = `${drawNightBackdropStars(at, s, night)}<ellipse class="glow-add" cx="${f(120 - s * 10)}" cy="122" rx="146" ry="134" fill="url(#bento-halo)" opacity="${night ? '0.64' : '0.94'}"/>`
    const auraFloor = floorRing(night, '#4f8559', '#a7dfb2')
    const headRimLight = nightRimLight(night, s, surgeEnv, '#b5e3be')

    const sil = makeBodySil(54.5, 0.6)
    const body = buildBody(
      sil,
      `<path d="${sil}" fill="url(#bento-cream)"/>
      <g transform="translate(${f(frontShift)} 0) translate(120 196) scale(${f2(frontScaleX)} 1) translate(-120 -196)">
        <path d="M98 168 H138 L136.5 226 H103.5 Z" fill="#fffdf8"/>
        <path d="M100 168 L103.5 226 M138 168 L136.5 226" fill="none" stroke="#6ba375" stroke-width="1.45" opacity="0.82"/>
        <path d="M136.5 168 L135 226" fill="none" stroke="${INK}" stroke-width="1.35" opacity="0.72"/>
        <path d="M138.2 169 L137.0 226" fill="none" stroke="#d8c8ae" stroke-width="2.0" opacity="0.55"/>
        <path d="M88 172 L100 184 M152 172 L138 184" fill="none" stroke="#e2d3b9" stroke-width="1.25" stroke-linecap="round"/>
        ${BENTO_BUTTONS}
        <path d="M40 218.5 Q120 222.2 200 218.5 L200 222.6 Q120 226.2 40 222.6 Z" fill="url(#bento-sage)"/>
        <path d="M40 216.2 Q120 219.8 200 216.2" fill="none" stroke="#f27852" stroke-width="0.9" stroke-dasharray="2.4 2.4" opacity="0.72"/>
        <g transform="translate(148 206)">
          <path d="M-7.2 1 L-4.8 -8.2 L2.8 0.5 Z" fill="#e84a48" stroke="${INK}" stroke-width="1.2" ${RL}/>
          <circle cx="-4.2" cy="-4.0" r="0.7" fill="#fff5f5"/>
          <circle cx="-1.8" cy="-2.2" r="0.7" fill="#fff5f5"/>
          <line x1="0.8" y1="1.5" x2="3.8" y2="-11.5" stroke="${INK}" stroke-width="3.0" stroke-linecap="round"/>
          <line x1="0.8" y1="1.5" x2="3.8" y2="-11.5" stroke="#f79eb3" stroke-width="1.6" stroke-linecap="round"/>
          <line x1="3.4" y1="1.5" x2="8.2" y2="-10.2" stroke="${INK}" stroke-width="3.0" stroke-linecap="round"/>
          <line x1="3.4" y1="1.5" x2="8.2" y2="-10.2" stroke="#ffd873" stroke-width="1.6" stroke-linecap="round"/>
          <path d="M-8.8 0 H8.8 C9.0 7.0 6.2 9.8 0 9.8 C-6.2 9.8 -9.0 7.0 -8.8 0 Z" fill="#fffaf0" stroke="${INK}" stroke-width="1.35" ${RL}/>
          <path d="M-7.6 0.8 H7.6" stroke="#6ba375" stroke-width="1.6" stroke-linecap="round"/>
        </g>
      </g>`,
      '#6e604b',
      BIASA_BODY_OPTS,
    )

    const colY = 176.2 + pitchPx * 0.18
    const colX = 120 + frontShift * 0.72
    const collarFront = `<g transform="translate(${f(colX)} ${f(colY)}) scale(${f2(frontScaleX)} 1)">
      <path d="M-23 -4.5 Q0 1.8 23 -4.5 L20.5 3.8 Q0 10.5 -20.5 3.8 Z" fill="url(#bento-cream)" stroke="${INK}" stroke-width="1.8" ${RL}/>
      <path d="M-21 -2.2 Q0 3.6 21 -2.2 M-18.8 2.2 Q0 8.2 18.8 2.2" fill="none" stroke="#6ba375" stroke-width="1.05"/>
      <g clip-path="url(#bento-kerchief-clip)">
        <path d="${BENTO_KERCHIEF_D}" fill="#82bd8c"/>
        <path d="M-12 -5 V10 M-7 -5 V10 M-2 -5 V10 M3 -5 V10 M8 -5 V10 M13 -5 V10" stroke="#4d8257" stroke-width="2.0" opacity="0.58"/>
        <path d="M-16 0 H16 M-16 4 H16" stroke="#d8f2dc" stroke-width="1.8" opacity="0.68"/>
      </g>
      <path d="${BENTO_KERCHIEF_D}" fill="none" stroke="${INK}" stroke-width="1.4" ${RL}/>
      <g transform="translate(0 5.8) rotate(${f(propAng * 0.25)})">
        <path d="M-1.5 1 L-5.8 7.5 L-0.4 5.5 Z M1.5 1 L5.8 7.5 L0.4 5.5 Z" fill="#6ba375" stroke="${INK}" stroke-width="1.35" ${RL}/>
        <ellipse cx="0" cy="0.4" rx="3.4" ry="2.8" fill="#8ec798" stroke="${INK}" stroke-width="1.4"/>
      </g>
    </g>`

    const cx = hCx + s * 13
    const cy = hTop + 12 + hatLagY * 0.44
    const cRot = s * 5.0 + hatLagRot * 0.44
    const bounceWave = patActive ? Math.sin(patElapsed * 12) * surgeEnv : 0
    const tSx = frontScaleX * (1 - bounceWave * 0.045)
    const tSy = 1 + bounceWave * 0.055
    const ps = s * 7.5
    const oniX = s * 6.5

    const hatCastShadow = {
      d: `M${f(cx - 38)} ${f(cy + 1)} Q${f(cx)} ${f(cy + 10)} ${f(cx + 38)} ${f(cy + 1)} Q${f(cx)} ${f(cy + 5)} ${f(cx - 38)} ${f(cy + 1)} Z`,
      opacity: '0.22',
    }

    const headFront = `<g transform="translate(${f(cx)} ${f(cy)}) rotate(${f(cRot)}) scale(${f2(tSx)} ${f2(tSy)})">
      <path d="${BENTO_TOQUE_D}" fill="none" stroke="${INK}" stroke-width="6.8" ${RL}/>
      <path d="${BENTO_BAND_D}" fill="none" stroke="${INK}" stroke-width="6.8" ${RL}/>
      <g clip-path="url(#bento-toque-clip)">
        <path d="${BENTO_TOQUE_D}" fill="url(#bento-white)"/>
        <path d="M-38 -20 Q0 -12 38 -20 L38 -8 H-38 Z" fill="#cad6cc" opacity="0.62"/>
        <path d="M${f(-24 + ps * 0.7)} -15 C${f(-29 + ps * 0.85)} -34 ${f(-33 + ps)} -50 ${f(-33 + ps)} -64" fill="none" stroke="#c5d2c7" stroke-width="3.2" stroke-linecap="round"/>
        <path d="M${f(-24 + ps * 0.7)} -15 C${f(-29 + ps * 0.85)} -34 ${f(-33 + ps)} -50 ${f(-33 + ps)} -64" fill="none" stroke="#8da190" stroke-width="1.25" stroke-linecap="round"/>
        <path d="M${f(-12 + ps * 0.75)} -13 C${f(-13 + ps * 0.9)} -34 ${f(-12 + ps)} -54 ${f(-11 + ps)} -73" fill="none" stroke="#c5d2c7" stroke-width="3.2" stroke-linecap="round"/>
        <path d="M${f(-12 + ps * 0.75)} -13 C${f(-13 + ps * 0.9)} -34 ${f(-12 + ps)} -54 ${f(-11 + ps)} -73" fill="none" stroke="#8da190" stroke-width="1.25" stroke-linecap="round"/>
        <path d="M${f(12 + ps * 0.75)} -13 C${f(13 + ps * 0.9)} -34 ${f(12 + ps)} -54 ${f(11 + ps)} -73" fill="none" stroke="#c5d2c7" stroke-width="3.2" stroke-linecap="round"/>
        <path d="M${f(12 + ps * 0.75)} -13 C${f(13 + ps * 0.9)} -34 ${f(12 + ps)} -54 ${f(11 + ps)} -73" fill="none" stroke="#8da190" stroke-width="1.25" stroke-linecap="round"/>
        <path d="M${f(24 + ps * 0.7)} -15 C${f(29 + ps * 0.85)} -34 ${f(33 + ps)} -50 ${f(33 + ps)} -64" fill="none" stroke="#c5d2c7" stroke-width="3.2" stroke-linecap="round"/>
        <path d="M${f(24 + ps * 0.7)} -15 C${f(29 + ps * 0.85)} -34 ${f(33 + ps)} -50 ${f(33 + ps)} -64" fill="none" stroke="#8da190" stroke-width="1.25" stroke-linecap="round"/>
        <path d="M${f(ps * 0.75)} -13 V-68" fill="none" stroke="#d3ded5" stroke-width="2.0" stroke-linecap="round" opacity="0.72"/>
        <path d="M-40 -52 C-41 -58 -36 -61 -31 -60 M-27 -70 C-24 -75 -18 -76 -14 -72 M-5 -78 C-2 -81 3 -81 6 -77" fill="none" stroke="#ffffff" stroke-width="2.6" stroke-linecap="round" opacity="0.95"/>
      </g>
      <path d="${BENTO_TOQUE_D}" fill="none" stroke="${INK}" stroke-width="2.0" ${RL}/>
      <g clip-path="url(#bento-band-clip)">
        <path d="${BENTO_BAND_D}" fill="url(#bento-sage)"/>
        <path d="M-38 -11.8 Q0 -4.8 38 -11.8 L38 -6.2 Q0 0.8 -38 -6.2 Z" fill="#fffdf6"/>
        <path d="M-38 -11.8 Q0 -4.8 38 -11.8 M-38 -6.2 Q0 0.8 38 -6.2" fill="none" stroke="#46754f" stroke-width="0.95"/>
      </g>
      <path d="${BENTO_BAND_D}" fill="none" stroke="${INK}" stroke-width="1.9" ${RL}/>
      <g transform="translate(${f(oniX)} -7.2) rotate(${f(s * 2.5)})">
        <g clip-path="url(#bento-onigiri-clip)">
          <path d="${BENTO_ONIGIRI_D}" fill="#ffffff"/>
          <path d="M-12 5 Q0 9 12 5 L12 11 H-12 Z" fill="#e6ede7"/>
          <path d="M-6.4 1.6 Q0 0.6 6.4 1.6 L6.0 10.2 H-6.0 Z" fill="url(#bento-nori)" stroke="${INK}" stroke-width="1.15"/>
          <circle cx="-2.4" cy="5.0" r="0.55" fill="#3a6148" opacity="0.72"/>
          <circle cx="2.6" cy="6.2" r="0.55" fill="#3a6148" opacity="0.72"/>
        </g>
        <path d="${BENTO_ONIGIRI_D}" fill="none" stroke="${INK}" stroke-width="1.75" ${RL}/>
        <circle cx="-3.2" cy="-2.2" r="1.05" fill="#2B2427"/>
        <circle cx="3.2" cy="-2.2" r="1.05" fill="#2B2427"/>
        <ellipse cx="-5.5" cy="-0.6" rx="1.45" ry="0.82" fill="#ff9eb5" opacity="0.85"/>
        <ellipse cx="5.5" cy="-0.6" rx="1.45" ry="0.82" fill="#ff9eb5" opacity="0.85"/>
        <path d="M-1.1 -1.1 Q0 -0.1 1.1 -1.1" fill="none" stroke="${INK}" stroke-width="0.95" stroke-linecap="round"/>
        <ellipse cx="-2.6" cy="-6.8" rx="1.0" ry="0.55" fill="#dfe8e1" transform="rotate(-24 -2.6 -6.8)"/>
        <ellipse cx="2.8" cy="-6.2" rx="0.95" ry="0.5" fill="#dfe8e1" transform="rotate(24 2.8 -6.2)"/>
      </g>
    </g>`

    const orbitBack = BENTO_SPARKS.map(([bx, by, ph, r, fill, st]) => {
      const tw = 0.58 + 0.42 * Math.sin(at * 2.1 + ph)
      const yy = by + Math.sin(at * 1.4 + ph) * 4.5
      const xx = bx - s * 10
      return `<g transform="translate(${f(xx)} ${f(yy)}) scale(${f2(tw)})" opacity="${f2(clamp((night ? 0.84 : 0.74) + surgeEnv * 0.2, 0, 1))}">${fourStar(0, 0, r, fill, st, 0.8, 0.95)}</g>`
    }).join('')

    return {
      aura,
      auraFloor,
      ...body,
      collarFront,
      headFront,
      orbitBack,
      hatCastShadow,
      headRimLight,
    }
  },
}

export const BATCH_BIASA2: Costume25DBatch = {
  kissaten,
  roti,
  pos,
  taiyaki,
  bento,
}
