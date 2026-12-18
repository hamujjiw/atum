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
  lerp,
  renderPawFill,
} from './helpers'
import type { Costume25DBatch, Costume25DContext, Costume25DEntry, Costume25DSlots } from './types'

const GOLD_RICH_DEF = `
  <linearGradient id="gold-rich" x1="18%" y1="0%" x2="82%" y2="100%">
    <stop offset="0%" stop-color="#fff5c4" />
    <stop offset="45%" stop-color="#f6c752" />
    <stop offset="100%" stop-color="#c4851d" />
  </linearGradient>
`

const GOLD_GLOW_DEF = `
  <radialGradient id="gold-glow" cx="50%" cy="50%" r="50%">
    <stop offset="0%" stop-color="#fff7c8" stop-opacity="0.88" />
    <stop offset="50%" stop-color="#f7ca5a" stop-opacity="0.28" />
    <stop offset="100%" stop-color="#f7ca5a" stop-opacity="0" />
  </radialGradient>
`

const STD_TUBE_D =
  'M-10.2 -3.5 C-11.2 4.5 -10.8 9.2 -8.8 11.4 Q0 13.6 8.8 11.4 C10.8 9.2 11.2 4.5 10.2 -3.5 C9.4 -9.2 -9.4 -9.2 -10.2 -3.5 Z'
const FLARE_TUBE_D =
  'M-10.4 -3.5 C-12.4 5 -13.0 10.2 -10.6 12.6 Q0 14.8 10.0 12.0 C11.2 9.4 11.2 4.5 10.2 -3.5 C9.4 -9.2 -9.4 -9.2 -10.4 -3.5 Z'
const STD_OPEN_EDGE_D = 'M-9.8 3 C-10.4 7.5 -9.8 10 -8.8 11.4 C-9.2 13.5 -8 18.8 0 19.8'
const FLARE_OPEN_EDGE_D = 'M-10.4 3 C-11.4 7.8 -11.0 10.8 -9.6 12.6 C-9.2 14.4 -8 18.8 0 19.8'
const ROLL_CUFF_D =
  'M-10.4 7.0 Q0 9.4 10.4 7.0 C11.3 9.4 10.7 11.9 9.1 12.5 Q0 14.5 -9.1 12.5 C-10.7 11.9 -11.3 9.4 -10.4 7.0 Z'
const YATAI_ROLL_D =
  'M-11.5 7.4 Q0 10.0 10.6 7.0 C11.6 9.4 11.0 11.8 9.8 12.4 Q0 15.0 -10.6 12.8 C-11.9 11.8 -12.3 9.4 -11.5 7.4 Z'

const KOND_CROWN_D =
  'M-23.5 -9.5 C-27.5 -16.5 -32.0 -22.2 -30.5 -25.8 C-28.4 -30.6 -14.5 -33.2 0 -35.8 C14.5 -33.2 28.4 -30.6 30.5 -25.8 C32.0 -22.2 27.5 -16.5 23.5 -9.5 Q0 -5.6 -23.5 -9.5 Z'
const KOND_VISOR_D =
  'M-24.8 -1.2 Q0 3.0 24.8 -1.2 C26.6 2.8 22.0 7.2 13.5 9.6 Q0 13.2 -13.5 9.6 C-22.0 7.2 -26.6 2.8 -24.8 -1.2 Z'
const SEK_BERET_D =
  'M-24.5 1.2 C-31.2 -3.8 -31.8 -14.8 -22.5 -20.8 C-12.2 -27.2 8.5 -27.0 19.6 -20.6 C29.0 -15.2 29.8 -5.4 23.2 0.8 C15.2 4.6 -14.8 5.4 -24.5 1.2 Z'
const YATAI_BAND_D = 'M-24.2 -10.8 Q0 -6.4 24.2 -10.8 L24.8 -2.0 Q0 2.6 -24.8 -2.0 Z'

function roundedStarPath(rOut: number, rIn: number): string {
  const pts: [number, number][] = []
  for (let i = 0; i < 10; i++) {
    const a = ((i * 36 - 90) * Math.PI) / 180
    const r = i % 2 === 0 ? rOut : rIn
    pts.push([Math.cos(a) * r, Math.sin(a) * r])
  }
  let d = ''
  for (let i = 0; i < 10; i++) {
    const p0 = pts[(i + 9) % 10]
    const p1 = pts[i]
    const p2 = pts[(i + 1) % 10]
    if (!p0 || !p1 || !p2) continue
    const mx0 = (p0[0] + p1[0]) * 0.5
    const my0 = (p0[1] + p1[1]) * 0.5
    const mx1 = (p1[0] + p2[0]) * 0.5
    const my1 = (p1[1] + p2[1]) * 0.5
    d += `${i === 0 ? `M${f2(mx0)} ${f2(my0)}` : ''}Q${f2(p1[0])} ${f2(p1[1])} ${f2(mx1)} ${f2(my1)}`
  }
  return `${d}Z`
}

const POCKET_STAR_D = roundedStarPath(5.1, 3.0)

function crescentMoon(x: number, y: number, r: number, col: string, rot = -24, op = 0.94): string {
  const d = `M${f2(r * 0.35)} ${f2(-r * 0.94)} A${f2(r)} ${f2(r)} 0 1 0 ${f2(r * 0.35)} ${f2(r * 0.94)} A${f2(r * 0.72)} ${f2(r * 0.72)} 0 1 1 ${f2(r * 0.35)} ${f2(-r * 0.94)} Z`
  return `<path d="${d}" fill="${col}" opacity="${f2(op)}" transform="translate(${f(x)} ${f(y)}) rotate(${f(rot)})"/>`
}

function tinyAnchor(x: number, y: number, sc: number, rot = 0, stroke = INK, sw = 1.05): string {
  return `<g transform="translate(${f(x)} ${f(y)}) rotate(${f(rot)}) scale(${f2(sc)})">
    <path d="M0 -4.8 V4.2 M-2.8 -1.8 H2.8 M-4.6 1.2 C-4.2 3.8 -2.1 4.9 0 4.9 C2.1 4.9 4.2 3.8 4.6 1.2" fill="none" stroke="${stroke}" stroke-width="${f2(sw + 1.45)}" ${RL}/>
    <circle cx="0" cy="-5.8" r="1.5" fill="none" stroke="${stroke}" stroke-width="${f2(sw + 1.1)}"/>
    <path d="M0 -4.8 V4.2 M-2.8 -1.8 H2.8 M-4.6 1.2 C-4.2 3.8 -2.1 4.9 0 4.9 C2.1 4.9 4.2 3.8 4.6 1.2" fill="none" stroke="#f7c852" stroke-width="1.35" ${RL}/>
    <circle cx="0" cy="-5.8" r="1.5" fill="none" stroke="#f7c852" stroke-width="1.05"/>
    <path d="M-5.5 2.0 L-4.5 0.6 L-3.2 2.1 M5.5 2.0 L4.5 0.6 L3.2 2.1" fill="none" stroke="${stroke}" stroke-width="1.3" ${RL}/>
    <path d="M-5.4 2.0 L-4.5 0.7 L-3.3 2.0 M5.4 2.0 L4.5 0.7 L3.3 2.0" fill="none" stroke="#ffe58f" stroke-width="0.85" ${RL}/>
    <circle cx="0" cy="4.9" r="0.85" fill="#fff6cc"/>
  </g>`
}

function seigaihaFan(
  cx: number,
  cy: number,
  r: number,
  bgCol: string,
  arcCol: string,
  sw = 1.05,
): string {
  return `<g transform="translate(${f(cx)} ${f(cy)})">
    <path d="M${f2(-r)} 0 A${f2(r)} ${f2(r)} 0 0 1 ${f2(r)} 0 Z" fill="${bgCol}"/>
    <path d="M${f2(-r * 0.94)} 0 A${f2(r * 0.94)} ${f2(r * 0.94)} 0 0 1 ${f2(r * 0.94)} 0" fill="none" stroke="${arcCol}" stroke-width="${f2(sw)}"/>
    <path d="M${f2(-r * 0.6)} 0 A${f2(r * 0.6)} ${f2(r * 0.6)} 0 0 1 ${f2(r * 0.6)} 0" fill="none" stroke="${arcCol}" stroke-width="${f2(sw * 0.88)}"/>
    <path d="M${f2(-r * 0.28)} 0 A${f2(r * 0.28)} ${f2(r * 0.28)} 0 0 1 ${f2(r * 0.28)} 0" fill="none" stroke="${arcCol}" stroke-width="${f2(sw * 0.82)}"/>
  </g>`
}

const YATAI_HEM_WAVES = (() => {
  let out = ''
  for (let row = 0; row < 5; row++) {
    const wy = 208.5 + row * 4.6
    const xOff = row % 2 === 0 ? 0 : 7.0
    for (let wx = 34 + xOff; wx <= 206; wx += 14.0) {
      out += seigaihaFan(wx, wy, 7.2, '#132a47', '#fff8ea', 1.15)
    }
  }
  return out
})()

const KOND_BUTTONS: readonly (readonly [number, number])[] = [
  [109.5, 198.5],
  [130.5, 198.5],
  [109.5, 209.5],
  [130.5, 209.5],
]

const KOND_GLINTS: readonly (readonly [number, number, number, number, string])[] = [
  [26, 98, 0.4, 3.0, '#7dd3fc'],
  [214, 134, 2.7, 2.8, '#fde68a'],
]

const SEK_DOTS: readonly (readonly [number, number, number, number])[] = [
  [28, 128, 0.9, 2.3],
  [212, 86, 3.2, 2.1],
]

const PIY_BUTTONS: readonly (readonly [number, string])[] = [
  [192.0, '#fef3c7'],
  [203.0, '#fce7f3'],
  [214.0, '#e0f2fe'],
]

const PIY_POM_PUFFS: readonly (readonly [number, number, number])[] = [
  [-5.0, -1.8, 5.4],
  [0, -4.8, 5.8],
  [5.2, -1.6, 5.4],
  [3.6, 4.2, 5.2],
  [-3.4, 4.2, 5.2],
]

const PIY_STARS: readonly (readonly [number, number, number, number])[] = [
  [26, 92, 0.2, 4.2],
  [222, 132, 2.4, 3.6],
  [20, 166, 4.5, 3.0],
]

const PEL_SPARKS: readonly (readonly [number, number, number, number])[] = [
  [32, 118, 0.5, 3.8],
  [214, 92, 2.8, 3.2],
]

const YAT_STEAM: readonly (readonly [number, number, number, number])[] = [
  [28, 148, 0.05, 0.96],
  [210, 128, 0.55, 0.9],
]

type CustomCuffKind = 'conductor' | 'school' | 'pajama' | 'sailor' | 'yatai'

interface CustomSleeveConfig {
  sleeve: string
  weld?: string
  shade: string
  seam: string
  flare?: boolean
  cuffKind: CustomCuffKind
}

const CUSTOM_CUFF_HTML: Record<CustomCuffKind, string> = {
  conductor: `<path d="M-9.8 5.4 Q0 7.6 9.8 5.4 L8.8 11.4 Q0 13.6 -8.8 11.4 Z" fill="#132240"/><path d="M-9.6 6.8 Q0 9.0 9.6 6.8" fill="none" stroke="#f6c752" stroke-width="1.65" stroke-linecap="butt"/><path d="M-9.1 9.4 Q0 11.6 9.1 9.4" fill="none" stroke="#f6c752" stroke-width="1.5" stroke-linecap="butt"/><circle cx="5.2" cy="8.4" r="1.25" fill="url(#gold-rich)" stroke="${INK}" stroke-width="0.65"/><path d="M-8.8 11.4 Q0 13.6 8.8 11.4" fill="none" stroke="${INK}" stroke-width="1.25" ${RL}/>`,
  school: `<path d="M-9.7 6.2 Q0 8.4 9.7 6.2 L8.8 11.4 Q0 13.6 -8.8 11.4 Z" fill="#202945"/><path d="M-9.5 7.9 Q0 10.0 9.5 7.9" fill="none" stroke="#fffdf8" stroke-width="1.15" stroke-linecap="butt"/><path d="M-9.0 10.0 Q0 12.1 9.0 10.0" fill="none" stroke="#fffdf8" stroke-width="1.15" stroke-linecap="butt"/><path d="M-9.7 6.2 Q0 8.4 9.7 6.2" fill="none" stroke="${INK}" stroke-width="1.1" ${RL}/><path d="M-8.8 11.4 Q0 13.6 8.8 11.4" fill="none" stroke="${INK}" stroke-width="1.25" ${RL}/>`,
  pajama: `${fourStar(3.6, 2.2, 2.1, '#fef08a', 'none', 0, 0.92)}<path d="${ROLL_CUFF_D}" fill="#7f98e3"/><path d="M-10.1 7.2 Q0 9.6 10.1 7.2" fill="none" stroke="#fffaf0" stroke-width="1.85" ${RL}/><path d="M-9.0 12.1 Q0 14.1 9.0 12.1" fill="none" stroke="#fffaf0" stroke-width="1.35" ${RL}/><path d="${ROLL_CUFF_D}" fill="none" stroke="${INK}" stroke-width="1.3" ${RL}/>`,
  sailor: `<path d="M-9.8 5.6 Q0 7.8 9.8 5.6 L8.8 11.5 Q0 13.6 -8.8 11.5 Z" fill="#1b54c2"/><path d="M-9.6 7.0 Q0 9.1 9.6 7.0" fill="none" stroke="#ffffff" stroke-width="1.05" stroke-linecap="butt"/><path d="M-9.3 8.8 Q0 10.9 9.3 8.8" fill="none" stroke="#ffffff" stroke-width="1.05" stroke-linecap="butt"/><path d="M-9.0 10.5 Q0 12.6 9.0 10.5" fill="none" stroke="#ffffff" stroke-width="1.05" stroke-linecap="butt"/><path d="M-9.8 5.6 Q0 7.8 9.8 5.6" fill="none" stroke="${INK}" stroke-width="1.05" ${RL}/><path d="M-8.8 11.5 Q0 13.6 8.8 11.5" fill="none" stroke="${INK}" stroke-width="1.25" ${RL}/>`,
  yatai: `<path d="${YATAI_ROLL_D}" fill="url(#yat-cream)"/><path d="M-9.6 10.6 Q-6.4 8.2 -3.2 10.8 Q0 8.5 3.2 10.8 Q6.4 8.2 9.2 10.4" fill="none" stroke="#1e406b" stroke-width="1.35" ${RL}/><path d="M-10.2 12.2 Q0 14.4 9.2 11.9" fill="none" stroke="#d8c8ad" stroke-width="1.15" ${RL}/><path d="${YATAI_ROLL_D}" fill="none" stroke="${INK}" stroke-width="1.35" ${RL}/>`,
}

const CUSTOM_CUFF_OL: Partial<Record<CustomCuffKind, string>> = {
  pajama: `<path d="${ROLL_CUFF_D}" fill="none" stroke="${INK}" stroke-width="7.2" ${RL}/>`,
  yatai: `<path d="${YATAI_ROLL_D}" fill="none" stroke="${INK}" stroke-width="7.2" ${RL}/>`,
}

/**
 * Lengan mochi 46px dengan manset khusus (kondektur, sekolah, gulung piyama, pelaut 3 garis, gulung yatai)
 * sambil tetap mengikuti warna bulu/corak maskot aktif via `renderPawFill` dan `armLiftL`/`armLiftR`.
 */
function renderCustomSleeveArm(
  side: -1 | 1,
  ctx: Costume25DContext,
  lift: number,
  cfg: CustomSleeveConfig,
) {
  const { yawRad, s, absS, shoulderHalf, breath, patActive, patElapsed, palette } = ctx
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

  const tube = cfg.flare ? FLARE_TUBE_D : STD_TUBE_D
  const openEdge = cfg.flare ? FLARE_OPEN_EDGE_D : STD_OPEN_EDGE_D
  const olExtra = CUSTOM_CUFF_OL[cfg.cuffKind] ?? ''

  const ol = `<g transform="${tf}"><path d="${PAW_SHAPE}" fill="none" stroke="${INK}" stroke-width="7.2" ${RL}/><path d="${tube}" fill="none" stroke="${INK}" stroke-width="7.2" ${RL}/>${olExtra}</g>`
  const fill = `<g transform="${tf}">${renderPawFill(palette, side)}<circle cx="-1" cy="-2" r="10.2" fill="${cfg.weld ?? cfg.sleeve}"/><path d="${tube}" fill="${cfg.sleeve}"/>${
    armShade ? `<path d="${tube}" fill="${cfg.shade}" opacity="${f2(armShade)}"/>` : ''
  }${CUSTOM_CUFF_HTML[cfg.cuffKind]}${
    edgeOp > 0.04
      ? `<path d="${openEdge}" fill="none" stroke="${INK}" stroke-width="1.8" ${RL} opacity="${f2(edgeOp)}"/>`
      : ''
  }</g>`

  const sx1 = 120 + side * (shoulderHalf - 9.5) + s * 1.4
  const sx2 = 120 + side * (shoulderHalf + 2.5) + s * 1.4
  const seam = `<path d="M${f(sx1)} 174 Q${f((sx1 + sx2) * 0.5 - side * 1.5)} 183.5 ${f(sx2)} 188" fill="none" stroke="${cfg.seam}" stroke-width="1.2" stroke-linecap="round" opacity="0.6" />`
  return { isFar, ol, fill, seam }
}

function renderCustomSleevePair(
  ctx: Costume25DContext,
  cfg: CustomSleeveConfig,
): Pick<Costume25DSlots, 'armOl' | 'armFar' | 'armNear'> {
  const left = renderCustomSleeveArm(-1, ctx, ctx.armLiftL, cfg)
  const right = renderCustomSleeveArm(1, ctx, ctx.armLiftR, cfg)
  return {
    armOl: left.ol + right.ol,
    armFar: (left.isFar ? left.fill : '') + (right.isFar ? right.fill : ''),
    armNear:
      (!left.isFar ? left.fill + left.seam : '') + (!right.isFar ? right.fill + right.seam : ''),
  }
}

const KOND_SLEEVE: CustomSleeveConfig = {
  sleeve: '#1d325c',
  weld: '#1d325c',
  shade: '#0b1426',
  seam: '#3b578c',
  cuffKind: 'conductor',
}

const SEK_SLEEVE: CustomSleeveConfig = {
  sleeve: '#fbf5ea',
  weld: '#fbf5ea',
  shade: '#c9b89c',
  seam: '#dfd0b8',
  cuffKind: 'school',
}

const PIY_SLEEVE: CustomSleeveConfig = {
  sleeve: '#8ca3eb',
  weld: '#8ca3eb',
  shade: '#4c62ad',
  seam: '#b8c7f7',
  cuffKind: 'pajama',
}

const PEL_SLEEVE: CustomSleeveConfig = {
  sleeve: '#f7fbff',
  weld: '#f7fbff',
  shade: '#9dbde0',
  seam: '#c7dcf2',
  cuffKind: 'sailor',
}

const YAT_SLEEVE: CustomSleeveConfig = {
  sleeve: '#1a3659',
  weld: '#1a3659',
  shade: '#0a1729',
  seam: '#365a87',
  flare: true,
  cuffKind: 'yatai',
}

// 1. Kondektur Shinkansen
const kondektur: Costume25DEntry = {
  id: 'kondektur',
  ears: 'show',
  ringLight: '#3b6ea5',
  ringDark: '#7dd3fc',
  patColors: ['#2dd4bf', '#f6c752', '#60a5fa'],
  defs: `
    ${GOLD_RICH_DEF}
    ${GOLD_GLOW_DEF}
    <clipPath id="kond-crown-clip"><path id="kond-crown-clip-path" d="" /></clipPath>
    <clipPath id="kond-visor-clip"><path id="kond-visor-clip-path" d="" /></clipPath>
    <radialGradient id="kond-halo" cx="50%" cy="48%" r="52%">
      <stop offset="0%" stop-color="#ffffff" stop-opacity="0.52" />
      <stop offset="58%" stop-color="#93c5fd" stop-opacity="0.16" />
      <stop offset="100%" stop-color="#93c5fd" stop-opacity="0" />
    </radialGradient>
    <linearGradient id="kond-navy" x1="20%" y1="0%" x2="80%" y2="100%">
      <stop offset="0%" stop-color="#2b4578" />
      <stop offset="50%" stop-color="#1b2f57" />
      <stop offset="100%" stop-color="#101d38" />
    </linearGradient>
    <linearGradient id="kond-navy-deep" x1="0%" y1="0%" x2="0%" y2="100%">
      <stop offset="0%" stop-color="#1b2c4f" />
      <stop offset="100%" stop-color="#0d1629" />
    </linearGradient>
    <linearGradient id="kond-visor" x1="15%" y1="0%" x2="85%" y2="100%">
      <stop offset="0%" stop-color="#2a3954" />
      <stop offset="45%" stop-color="#131c2e" />
      <stop offset="100%" stop-color="#090e18" />
    </linearGradient>
    <linearGradient id="kond-white" x1="25%" y1="0%" x2="75%" y2="100%">
      <stop offset="0%" stop-color="#ffffff" />
      <stop offset="68%" stop-color="#f2f6fb" />
      <stop offset="100%" stop-color="#d8e2ef" />
    </linearGradient>
    <linearGradient id="kond-tie" x1="0%" y1="0%" x2="0%" y2="100%">
      <stop offset="0%" stop-color="#38bdf8" />
      <stop offset="55%" stop-color="#0284c7" />
      <stop offset="100%" stop-color="#0369a1" />
    </linearGradient>
    <linearGradient id="kond-ticket" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#99f6e4" />
      <stop offset="55%" stop-color="#5eead4" />
      <stop offset="100%" stop-color="#2dd4bf" />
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
      patActive,
      patElapsed,
      surgeEnv,
      night,
      makeBodySil,
      buildBody,
    } = ctx

    const aura = `${drawNightBackdropStars(at, s, night)}<ellipse class="glow-add" cx="${f(120 - s * 10)}" cy="122" rx="146" ry="132" fill="url(#kond-halo)" opacity="${night ? '0.46' : '0.88'}"/>`
    const auraFloor = floorRing(night, '#3b6ea5', '#7dd3fc')
    const arms = renderCustomSleevePair(ctx, KOND_SLEEVE)

    const sil = makeBodySil(55.5)
    const ticketPop = patActive ? -Math.sin(clamp(patElapsed / 0.5, 0, 1) * Math.PI) * 2.4 : 0
    const buttons = KOND_BUTTONS.map(
      ([bx, by]) => `
        <circle cx="${bx}" cy="${by}" r="3.2" fill="url(#gold-rich)" stroke="${INK}" stroke-width="1.25"/>
        <circle cx="${bx - 1.0}" cy="${by - 1.0}" r="0.95" fill="#fffdf0" opacity="0.92"/>
      `,
    ).join('')
    const body = buildBody(
      sil,
      `<path d="${sil}" fill="url(#kond-navy)"/>
      <g transform="translate(${f(frontShift)} 0) translate(120 196) scale(${f2(frontScaleX)} 1) translate(-120 -196)">
        <path d="M88 184 Q86 202 84 223 M152 184 Q154 202 156 223" fill="none" stroke="#101c36" stroke-width="1.25" opacity="0.58"/>
        <path d="M120 194 V224" stroke="#0d172e" stroke-width="1.45" opacity="0.72"/>
        <path d="M122.2 194 V224" stroke="#3c5b94" stroke-width="0.9" opacity="0.45"/>
        <path d="M36 218 Q120 222.5 204 218" fill="none" stroke="#0c1529" stroke-width="1.7" opacity="0.65"/>
        <g transform="translate(89 178.0) rotate(-10)">
          <path d="M-8.2 -2.6 H5.4 L8.6 0 L5.4 2.6 H-8.2 Z" fill="url(#gold-rich)" stroke="${INK}" stroke-width="1.25" ${RL}/>
          <circle cx="4.2" cy="0" r="1.15" fill="#fff7cc" stroke="#9e6712" stroke-width="0.5"/>
        </g>
        <g transform="translate(151 178.0) rotate(10)">
          <path d="M8.2 -2.6 H-5.4 L-8.6 0 L-5.4 2.6 H8.2 Z" fill="url(#gold-rich)" stroke="${INK}" stroke-width="1.25" ${RL}/>
          <circle cx="-4.2" cy="0" r="1.15" fill="#fff7cc" stroke="#9e6712" stroke-width="0.5"/>
        </g>
        <path d="M100 169 H140 L120 195.5 Z" fill="#ffffff"/>
        <path d="M106 169 L120 189 L134 169" fill="none" stroke="#d8e3f0" stroke-width="1.15"/>
        <path d="M117.2 178.5 H122.8 L124.8 189.2 L120 194.8 L115.2 189.2 Z" fill="url(#kond-tie)" stroke="${INK}" stroke-width="1.3" ${RL}/>
        <path d="M116.8 183.2 L123.0 181.2 M115.8 187.4 L124.0 185.0 M117.0 191.0 L123.0 189.2" fill="none" stroke="#fde68a" stroke-width="1.2" stroke-linecap="round"/>
        <path d="M101 169 L120 195.5 L110 193 L103 184 L96 184 L91 170 Z" fill="#274070" stroke="${INK}" stroke-width="1.65" ${RL}/>
        <path d="M139 169 L120 195.5 L130 193 L137 184 L144 184 L149 170 Z" fill="#274070" stroke="${INK}" stroke-width="1.65" ${RL}/>
        <path d="M98 172 L114 191 M142 172 L126 191" fill="none" stroke="#4f72b0" stroke-width="1.0" stroke-linecap="round" opacity="0.58"/>
        <circle cx="101.5" cy="180.5" r="1.35" fill="url(#gold-rich)"/>
        ${buttons}
        <g transform="translate(142.5 190)">
          <g transform="translate(0 ${f(ticketPop)}) rotate(13)">
            <path d="M-5.8 -8.2 H5.8 V-4.2 A1.5 1.5 0 0 0 5.8 -1.2 V2.0 H-5.8 V-1.2 A1.5 1.5 0 0 0 -5.8 -4.2 Z" fill="url(#kond-ticket)" stroke="${INK}" stroke-width="1.35" ${RL}/>
            <line x1="-3.4" y1="-5.6" x2="3.4" y2="-5.6" stroke="#0f766e" stroke-width="1.0" stroke-linecap="round"/>
            <line x1="-3.4" y1="-3.4" x2="1.8" y2="-3.4" stroke="#0f766e" stroke-width="0.9" stroke-dasharray="1.8 1.2" stroke-linecap="round"/>
          </g>
          <path d="M-7.8 -0.2 H7.8 V6.0 C7.8 7.8 6.4 8.8 4.6 8.8 H-4.6 C-6.4 8.8 -7.8 7.8 -7.8 6.0 Z" fill="#17294d" stroke="${INK}" stroke-width="1.45" ${RL}/>
          <rect x="-8.0" y="-1.2" width="16.0" height="2.8" rx="0.9" fill="#253d6b" stroke="${INK}" stroke-width="1.2"/>
          <line x1="-6.2" y1="0.2" x2="6.2" y2="0.2" stroke="#f6c752" stroke-width="0.85" opacity="0.85"/>
        </g>
        <path d="M90 212 H102.5 V215.2 H90 Z" fill="#17294d" stroke="${INK}" stroke-width="1.15" ${RL} opacity="0.85"/>
      </g>`,
      '#0a1224',
      { neckOp: 0.24, rimBase: 0.07, rimTop: 165, rimBot: 228 },
    )

    const colX = 120 + frontShift * 0.72
    const colY = 176.5 + pitchPx * 0.16
    const collarFront = `<g transform="translate(${f(colX)} ${f(colY)}) scale(${f2(frontScaleX)} 1)">
      <path d="M-15.5 -2.2 L-2.8 1.4 L-6.4 7.0 L-17.2 1.2 Z" fill="#ffffff" stroke="${INK}" stroke-width="1.65" ${RL}/>
      <path d="M15.5 -2.2 L2.8 1.4 L6.4 7.0 L17.2 1.2 Z" fill="#ffffff" stroke="${INK}" stroke-width="1.65" ${RL}/>
      <path d="M-3.4 -0.4 H3.4 L2.6 4.4 H-2.6 Z" fill="url(#kond-tie)" stroke="${INK}" stroke-width="1.45" ${RL}/>
      <circle cx="-0.9" cy="1.1" r="0.7" fill="#bae6fd" opacity="0.9"/>
    </g>`

    const hx = hCx + s * 15
    const hy = hTop + 10.5 + hatLagY * 0.38
    const hRot = s * 3.6 + hatLagRot * 0.36
    const hatCastShadow = {
      d: `M${f(hx - 27)} ${f(hy + 2)} Q${f(hx)} ${f(hy + 17)} ${f(hx + 27)} ${f(hy + 2)} Q${f(hx)} ${f(hy + 11)} ${f(hx - 27)} ${f(hy + 2)} Z`,
      opacity: '0.24',
    }

    const gleamX = -9 + s * 6.5
    const emblemGlow =
      surgeEnv > 0.02
        ? `<g transform="translate(0 -13.5)" opacity="${f2(surgeEnv)}">${fourStar(-10, -4, 4.6, '#fff8cc', '#e5a422', 0.7, 0.95)}${fourStar(10, -2, 3.6, '#ffffff', '#38bdf8', 0.65, 0.9)}</g>`
        : ''
    const headFront = `<g transform="translate(${f(hx)} ${f(hy)}) rotate(${f(hRot)}) scale(${f2(frontScaleX)} 1)">
      <g clip-path="url(#kond-crown-clip)">
        <path d="${KOND_CROWN_D}" fill="url(#kond-white)"/>
        <path d="M-30 -16 Q0 -11 30 -16 L28 -7 Q0 -3 -28 -7 Z" fill="#cbd7e6" opacity="0.58"/>
        <path d="M-24 -27.5 Q-10 -31.8 0 -33.2 Q10 -31.8 24 -27.5" fill="none" stroke="#ffffff" stroke-width="3.0" stroke-linecap="round" opacity="0.95"/>
        <path d="M-29 -24.5 Q0 -19.8 29 -24.5" fill="none" stroke="#b9c8dc" stroke-width="1.2" opacity="0.65"/>
        <path d="M0 -35.8 V-20.5" stroke="#dce5f0" stroke-width="1.0" opacity="0.72"/>
      </g>
      <path d="${KOND_CROWN_D}" fill="none" stroke="${INK}" stroke-width="2.65" ${RL}/>
      <path d="M-23.8 -9.8 Q0 -5.8 23.8 -9.8 L24.6 -1.0 Q0 3.2 -24.6 -1.0 Z" fill="url(#kond-navy-deep)" stroke="${INK}" stroke-width="2.2" ${RL}/>
      <path d="M-23.6 -5.2 Q0 -1.2 23.6 -5.2" fill="none" stroke="#f6c752" stroke-width="2.3" stroke-linecap="butt"/>
      <path d="M-23.4 -6.0 Q0 -2.0 23.4 -6.0" fill="none" stroke="#fff6cc" stroke-width="0.65" opacity="0.8"/>
      <g clip-path="url(#kond-visor-clip)">
        <path d="${KOND_VISOR_D}" fill="url(#kond-visor)"/>
        <path d="M${f(gleamX - 9)} 3.2 Q${f(gleamX)} 6.8 ${f(gleamX + 10)} 4.4" fill="none" stroke="#ffffff" stroke-width="3.0" stroke-linecap="round" opacity="0.62"/>
        <circle cx="${f(gleamX + 14.5)}" cy="3.8" r="1.3" fill="#ffffff" opacity="0.52"/>
        <path d="M-22 6.8 Q0 11.4 22 6.8" fill="none" stroke="#536b96" stroke-width="1.15" opacity="0.48"/>
      </g>
      <path d="${KOND_VISOR_D}" fill="none" stroke="${INK}" stroke-width="2.55" ${RL}/>
      <path d="M-22.2 -1.2 Q0 2.9 22.2 -1.2" fill="none" stroke="#f6c752" stroke-width="1.45" stroke-linecap="round"/>
      <circle cx="-22.4" cy="-1.2" r="2.0" fill="url(#gold-rich)" stroke="${INK}" stroke-width="1.05"/>
      <circle cx="22.4" cy="-1.2" r="2.0" fill="url(#gold-rich)" stroke="${INK}" stroke-width="1.05"/>
      <g transform="translate(0 -12.6)">
        <path d="M-11.2 -2.0 C-8.4 -4.2 -4.8 -3.8 -2.2 -1.6 L-2.8 1.6 C-5.8 1.8 -8.6 1.0 -10.4 -0.4 Z" fill="url(#gold-rich)" stroke="${INK}" stroke-width="1.15" ${RL}/>
        <path d="M11.2 -2.0 C8.4 -4.2 4.8 -3.8 2.2 -1.6 L2.8 1.6 C5.8 1.8 8.6 1.0 10.4 -0.4 Z" fill="url(#gold-rich)" stroke="${INK}" stroke-width="1.15" ${RL}/>
        <circle cx="0" cy="-0.4" r="3.4" fill="url(#gold-rich)" stroke="${INK}" stroke-width="1.25"/>
        <circle cx="0" cy="-0.1" r="1.35" fill="#17294d"/>
        <circle cx="-1.3" cy="-1.7" r="0.55" fill="#fffdf0"/>
        <circle cx="0" cy="-2.1" r="0.55" fill="#fffdf0"/>
        <circle cx="1.3" cy="-1.7" r="0.55" fill="#fffdf0"/>
      </g>
      ${emblemGlow}
    </g>`

    const orbitBack = KOND_GLINTS.map(([gx, gy, ph, r, col]) => {
      const op = (0.34 + 0.28 * Math.sin(at * 2.1 + ph)) * (night ? 0.9 : 0.72)
      return fourStar(gx - s * 10, gy + Math.sin(at * 1.3 + ph) * 3.5, r, '#ffffff', col, 0.75, op)
    }).join('')

    let orbitFront = ''
    if (patActive && patElapsed < 0.75) {
      const pu = clamp(patElapsed / 0.75, 0, 1)
      const op = Math.sin(pu * Math.PI)
      const sc = 0.6 + 0.55 * Math.sin(Math.min(1, pu * 1.6) * Math.PI * 0.5)
      orbitFront = `<g transform="translate(${f(154 + frontShift * 0.7 + pu * 6)} ${f(174 - pu * 10)}) scale(${f2(sc)})" opacity="${f2(op)}">
        <circle class="glow-add" cx="0" cy="0" r="8" fill="url(#gold-glow)"/>
        ${fourStar(0, 0, 5.2, '#fff9d6', '#e09f1f', 0.85, 1)}
      </g>`
    }

    return {
      aura,
      auraFloor,
      ...arms,
      ...body,
      collarFront,
      headFront,
      orbitBack,
      orbitFront,
      hatCastShadow,
      clipPaths: {
        'kond-crown-clip-path': KOND_CROWN_D,
        'kond-visor-clip-path': KOND_VISOR_D,
      },
    }
  },
}

// 2. Seragam Sekolah
const sekolah: Costume25DEntry = {
  id: 'sekolah',
  ears: 'show',
  ringLight: '#9f4a5c',
  ringDark: '#fda4af',
  patColors: ['#f04d63', '#f6c752', '#f9a8d4'],
  defs: `
    ${GOLD_RICH_DEF}
    <clipPath id="sek-beret-clip"><path id="sek-beret-clip-path" d="" /></clipPath>
    <radialGradient id="sek-halo" cx="50%" cy="48%" r="52%">
      <stop offset="0%" stop-color="#fff4e8" stop-opacity="0.48" />
      <stop offset="58%" stop-color="#f5b8c2" stop-opacity="0.16" />
      <stop offset="100%" stop-color="#f5b8c2" stop-opacity="0" />
    </radialGradient>
    <linearGradient id="sek-berry" x1="20%" y1="0%" x2="80%" y2="100%">
      <stop offset="0%" stop-color="#b83b5c" />
      <stop offset="52%" stop-color="#8c2440" />
      <stop offset="100%" stop-color="#5e1529" />
    </linearGradient>
    <linearGradient id="sek-berry-deep" x1="0%" y1="0%" x2="0%" y2="100%">
      <stop offset="0%" stop-color="#781d36" />
      <stop offset="100%" stop-color="#4a1020" />
    </linearGradient>
    <linearGradient id="sek-cream" x1="20%" y1="0%" x2="80%" y2="100%">
      <stop offset="0%" stop-color="#fffef9" />
      <stop offset="68%" stop-color="#f9f2e4" />
      <stop offset="100%" stop-color="#e8dcc6" />
    </linearGradient>
    <linearGradient id="sek-navy" x1="20%" y1="0%" x2="80%" y2="100%">
      <stop offset="0%" stop-color="#313d61" />
      <stop offset="52%" stop-color="#202945" />
      <stop offset="100%" stop-color="#13192c" />
    </linearGradient>
    <linearGradient id="sek-ribbon" x1="15%" y1="0%" x2="85%" y2="100%">
      <stop offset="0%" stop-color="#f04d63" />
      <stop offset="52%" stop-color="#cc273f" />
      <stop offset="100%" stop-color="#96162a" />
    </linearGradient>
    <linearGradient id="sek-ribbon-deep" x1="0%" y1="0%" x2="0%" y2="100%">
      <stop offset="0%" stop-color="#ba2037" />
      <stop offset="100%" stop-color="#7a1020" />
    </linearGradient>
    <linearGradient id="sek-randoseru" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#d94252" />
      <stop offset="58%" stop-color="#ad2434" />
      <stop offset="100%" stop-color="#7a1521" />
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
      night,
      makeBodySil,
      buildBody,
    } = ctx

    const aura = `${drawNightBackdropStars(at, s, night)}<ellipse class="glow-add" cx="${f(120 - s * 10)}" cy="122" rx="146" ry="132" fill="url(#sek-halo)" opacity="${night ? '0.50' : '0.90'}"/>`
    const auraFloor = floorRing(night, '#9f4a5c', '#fda4af')
    const arms = renderCustomSleevePair(ctx, SEK_SLEEVE)

    const rx = 120 - s * 22 + backLagX * 0.48
    const rL = clamp(0.84 + s * 0.36, 0.6, 1.12)
    const rR = clamp(0.84 - s * 0.36, 0.6, 1.12)
    const back = `<g transform="translate(${f(rx)} 193)">
      <g transform="translate(-42.5 0) scale(${f2(rL)} 1)">
        <rect x="-15" y="-17" width="22" height="33" rx="7.5" fill="url(#sek-randoseru)" stroke="${INK}" stroke-width="2.7"/>
        <path d="M-11 -12.0 C-11 -3 -11 5 -11 11.5" fill="none" stroke="#f7c8d0" stroke-width="1.05" stroke-dasharray="2.4 2.2" stroke-linecap="round" opacity="0.76"/>
        <circle cx="-11.5" cy="12.5" r="1.5" fill="url(#gold-rich)" stroke="${INK}" stroke-width="0.65"/>
      </g>
      <g transform="translate(42.5 0) scale(${f2(rR)} 1)">
        <rect x="-7" y="-17" width="22" height="33" rx="7.5" fill="url(#sek-randoseru)" stroke="${INK}" stroke-width="2.7"/>
        <path d="M11 -12.0 C11 -3 11 5 11 11.5" fill="none" stroke="#f7c8d0" stroke-width="1.05" stroke-dasharray="2.4 2.2" stroke-linecap="round" opacity="0.76"/>
        <circle cx="11.5" cy="12.5" r="1.5" fill="url(#gold-rich)" stroke="${INK}" stroke-width="0.65"/>
      </g>
    </g>`

    const sil = makeBodySil(57.2)
    const body = buildBody(
      sil,
      `<path d="${sil}" fill="url(#sek-cream)"/>
      <g transform="translate(${f(frontShift)} 0) translate(120 196) scale(${f2(frontScaleX)} 1) translate(-120 -196)">
        <path d="M36 205.5 Q120 211 204 205.5 L206 226 H34 Z" fill="url(#sek-navy)" stroke="${INK}" stroke-width="1.8" ${RL}/>
        <path d="M68 207.5 L64 225 M84 208.5 L81 225 M100 209.2 L98 225 M116 209.6 L115 225 M132 209.5 L133 225 M148 208.8 L150 225 M164 207.8 L167 225" stroke="#0d1120" stroke-width="1.45" opacity="0.78"/>
        <path d="M76 208.2 L73 225 M92 209.0 L90 225 M108 209.5 L107 225 M124 209.6 L124.5 225 M140 209.2 L141.5 225 M156 208.4 L158.5 225" stroke="#3c4a75" stroke-width="0.9" opacity="0.42"/>
        <path d="M38 219.8 Q120 224.2 202 219.8" fill="none" stroke="#455585" stroke-width="1.05" opacity="0.45"/>
        <path d="M84 170 Q79 181 82 192" fill="none" stroke="${INK}" stroke-width="4.4" stroke-linecap="round"/>
        <path d="M84 170 Q79 181 82 192" fill="none" stroke="#bd2a3b" stroke-width="2.4" stroke-linecap="round"/>
        <path d="M156 170 Q161 181 158 192" fill="none" stroke="${INK}" stroke-width="4.4" stroke-linecap="round"/>
        <path d="M156 170 Q161 181 158 192" fill="none" stroke="#bd2a3b" stroke-width="2.4" stroke-linecap="round"/>
        <path d="M80 170 H102 L120 194 L138 170 H160 L165 186 C165.8 189.2 163.4 191.2 159.6 191.8 L134 194.2 L120 198.2 L106 194.2 L80.4 191.8 C76.6 191.2 74.2 189.2 75 186 Z" fill="url(#sek-navy)" stroke="${INK}" stroke-width="1.95" ${RL}/>
        <path d="M82.4 172 L78.4 185.6 C78.0 187.4 79.4 188.6 81.8 188.9 L106.5 191.2 L120 195.0 L133.5 191.2 L158.2 188.9 C160.6 188.6 162.0 187.4 161.6 185.6 L157.6 172" fill="none" stroke="#fffdf8" stroke-width="1.55" ${RL}/>
        <path d="M85.8 172.5 L82.2 184.4 C82.0 185.6 82.9 186.2 84.4 186.4 L107.2 188.5 L120 192.0 L132.8 188.5 L155.6 186.4 C157.1 186.2 158.0 185.6 157.8 184.4 L154.2 172.5" fill="none" stroke="#fffdf8" stroke-width="1.15" ${RL}/>
        <path d="M103 170 H137 L120 191.5 Z" fill="#ffffff" stroke="${INK}" stroke-width="1.1" ${RL}/>
        <path d="M140.5 196.2 H152.0 V201.4 C152.0 202.8 150.8 203.6 149.4 203.6 H143.1 C141.7 203.6 140.5 202.8 140.5 201.4 Z" fill="#f3e8d4" stroke="${INK}" stroke-width="1.2" ${RL}/>
        <circle cx="146.2" cy="199.8" r="1.1" fill="#c9952c"/>
      </g>`,
      '#a39278',
      { neckOp: 0.2, rimBase: 0.06, rimTop: 165, rimBot: 228 },
    )

    const colX = 120 + frontShift * 0.72
    const colY = 185.5 + pitchPx * 0.16
    const tailSway = propAng * 0.34
    const tailKick = patActive
      ? Math.sin(patElapsed * 18) * 10.5 * (1 - clamp(patElapsed / 1.1, 0, 1) * 0.55)
      : Math.sin(at * 2.0) * 1.4
    const collarFront = `<g transform="translate(${f(colX)} ${f(colY)}) scale(${f2(frontScaleX)} 1)">
      <g transform="translate(-2.5 2.5) rotate(${f(tailSway + tailKick)})">
        <path d="M-2.2 0 L-12.8 16.5 L-6.2 14.0 L-2.6 18.8 L2.6 1.5 Z" fill="url(#sek-ribbon-deep)" stroke="${INK}" stroke-width="1.85" ${RL}/>
        <path d="M-2.8 3.2 L-8.0 13.0" fill="none" stroke="#ff94a3" stroke-width="1.1" stroke-linecap="round" opacity="0.52"/>
      </g>
      <g transform="translate(2.5 2.5) rotate(${f(tailSway - tailKick)})">
        <path d="M2.2 0 L12.8 16.5 L6.2 14.0 L2.6 18.8 L-2.6 1.5 Z" fill="url(#sek-ribbon-deep)" stroke="${INK}" stroke-width="1.85" ${RL}/>
        <path d="M2.8 3.2 L8.0 13.0" fill="none" stroke="#ff94a3" stroke-width="1.1" stroke-linecap="round" opacity="0.52"/>
      </g>
      <path d="M-1.5 0 C-8.5 -10.8 -22.5 -8.8 -21.2 1.4 C-20.0 10.6 -8.8 9.2 -1.5 1.8 Z" fill="url(#sek-ribbon)" stroke="${INK}" stroke-width="2.0" ${RL}/>
      <path d="M1.5 0 C8.5 -10.8 22.5 -8.8 21.2 1.4 C20.0 10.6 8.8 9.2 1.5 1.8 Z" fill="url(#sek-ribbon)" stroke="${INK}" stroke-width="2.0" ${RL}/>
      <path d="M-13.8 -3.0 Q-9.0 -4.8 -4.8 -1.4 M13.8 -3.0 Q9.0 -4.8 4.8 -1.4" fill="none" stroke="#ff9ead" stroke-width="1.5" stroke-linecap="round" opacity="0.62"/>
      <path d="M-12.5 1.8 Q-7.5 1.2 -4.0 0.6 M12.5 1.8 Q7.5 1.2 4.0 0.6" fill="none" stroke="#6e0e1d" stroke-width="1.35" stroke-linecap="round" opacity="0.72"/>
      <path d="M-11.2 4.6 Q-7.0 3.2 -3.8 1.6 M11.2 4.6 Q7.0 3.2 3.8 1.6" fill="none" stroke="#6e0e1d" stroke-width="1.05" stroke-linecap="round" opacity="0.52"/>
      <rect x="-4.6" y="-4.4" width="9.2" height="9.2" rx="3.4" fill="url(#sek-ribbon)" stroke="${INK}" stroke-width="1.9"/>
      <path d="M-2.2 -1.8 Q0 -2.8 2.2 -1.8" fill="none" stroke="#ffa8b5" stroke-width="1.25" stroke-linecap="round" opacity="0.75"/>
      <path d="M-2.4 2.4 Q0 3.2 2.4 2.4" fill="none" stroke="#6e0e1d" stroke-width="0.95" stroke-linecap="round" opacity="0.6"/>
    </g>`

    const hx = hCx + s * 15 - 3
    const hy = hTop + 9.0 + hatLagY * 0.4
    const hRot = -12 + s * 4.4 + hatLagRot * 0.42
    const hatCastShadow = {
      d: `M${f(hx - 25)} ${f(hy + 1)} Q${f(hx)} ${f(hy + 11)} ${f(hx + 25)} ${f(hy - 2)} Q${f(hx)} ${f(hy + 5)} ${f(hx - 25)} ${f(hy + 1)} Z`,
      opacity: '0.20',
    }

    const headFront = `<g transform="translate(${f(hx)} ${f(hy)}) rotate(${f(hRot)}) scale(${f2(frontScaleX)} 1)">
      <path d="M-1.5 -24.5 C-1.8 -29.2 1.2 -31.6 3.6 -30.2 C5.2 -29.2 4.2 -26.2 2.2 -24.4 Z" fill="url(#sek-berry-deep)" stroke="${INK}" stroke-width="2.1" ${RL}/>
      <path d="M-21.5 -0.2 Q0 4.8 21.2 -0.4 L19.8 3.6 Q0 8.0 -19.8 3.6 Z" fill="url(#sek-berry-deep)" stroke="${INK}" stroke-width="2.2" ${RL}/>
      <g clip-path="url(#sek-beret-clip)">
        <path d="${SEK_BERET_D}" fill="url(#sek-berry)"/>
        <path d="M-29 -3.5 C-16 1.8 14 2.0 27 -4.0 L28 6.0 H-30 Z" fill="#4a1020" opacity="0.46"/>
        <path d="M-19.5 -16.8 C-10.5 -22.8 6.5 -23.0 15.8 -18.2" fill="none" stroke="#e37c96" stroke-width="4.0" stroke-linecap="round" opacity="0.44"/>
        <path d="M-16.0 -10.5 Q-4.0 -7.2 8.5 -11.0" fill="none" stroke="#61152a" stroke-width="1.5" stroke-linecap="round" opacity="0.48"/>
        <path d="M-22.5 -9.0 Q-18.0 -12.5 -12.5 -11.8" fill="none" stroke="#61152a" stroke-width="1.25" stroke-linecap="round" opacity="0.42"/>
      </g>
      <path d="${SEK_BERET_D}" fill="none" stroke="${INK}" stroke-width="2.75" ${RL}/>
      ${fourStar(14.5, -6.2, 3.6, 'url(#gold-rich)', INK, 0.95, 1)}
    </g>`

    const orbitBack = SEK_DOTS.map(([gx, gy, ph, r]) => {
      const op = (0.28 + 0.24 * Math.sin(at * 1.9 + ph)) * (night ? 0.85 : 0.65)
      return `<circle cx="${f(gx - s * 10)}" cy="${f(gy + Math.sin(at * 1.2 + ph) * 3)}" r="${r}" fill="#fde68a" opacity="${f2(op)}"/>`
    }).join('')

    return {
      aura,
      auraFloor,
      back,
      ...arms,
      ...body,
      collarFront,
      headFront,
      orbitBack,
      hatCastShadow,
      clipPaths: { 'sek-beret-clip-path': SEK_BERET_D },
    }
  },
}

// 3. Piyama Bintang
const piyama: Costume25DEntry = {
  id: 'piyama',
  ears: 'show',
  ringLight: '#6e79bf',
  ringDark: '#c7d2fe',
  patColors: ['#fde68a', '#c4b5fd', '#93c5fd'],
  defs: `
    ${GOLD_GLOW_DEF}
    <clipPath id="nightcap-clip"><path id="nightcap-clip-path" d="" /></clipPath>
    <radialGradient id="piy-halo" cx="50%" cy="46%" r="52%">
      <stop offset="0%" stop-color="#ffffff" stop-opacity="0.52" />
      <stop offset="56%" stop-color="#c4b5fd" stop-opacity="0.18" />
      <stop offset="100%" stop-color="#c4b5fd" stop-opacity="0" />
    </radialGradient>
    <linearGradient id="piy-blue" x1="20%" y1="0%" x2="80%" y2="100%">
      <stop offset="0%" stop-color="#a8bcf5" />
      <stop offset="52%" stop-color="#879fe8" />
      <stop offset="100%" stop-color="#6982d1" />
    </linearGradient>
    <linearGradient id="piy-lavender" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#d5c8fc" />
      <stop offset="58%" stop-color="#b8a8f5" />
      <stop offset="100%" stop-color="#9b89e3" />
    </linearGradient>
    <linearGradient id="piy-cream" x1="20%" y1="0%" x2="80%" y2="100%">
      <stop offset="0%" stop-color="#fffef9" />
      <stop offset="68%" stop-color="#f7f0e1" />
      <stop offset="100%" stop-color="#e5dac3" />
    </linearGradient>
    <linearGradient id="piy-star" x1="20%" y1="0%" x2="80%" y2="100%">
      <stop offset="0%" stop-color="#fffbe0" />
      <stop offset="55%" stop-color="#fde68a" />
      <stop offset="100%" stop-color="#f0c44d" />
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
      makeHeadPath,
      makeBodySil,
      buildBody,
    } = ctx

    const aura = `${drawNightBackdropStars(at, s, night)}<ellipse class="glow-add" cx="${f(120 - s * 10)}" cy="120" rx="146" ry="132" fill="url(#piy-halo)" opacity="${night ? '0.62' : '0.90'}"/>`
    const auraFloor = floorRing(night, '#6e79bf', '#c7d2fe')
    const headRimLight = night
      ? {
          d: makeHeadPath(0),
          stroke: '#c7d2fe',
          strokeWidth: 3.2,
          transform: `translate(${f(s >= 0 ? -1.8 : 1.8)} -0.6)`,
          opacity: f2(0.2 + surgeEnv * 0.1),
        }
      : null
    const arms = renderCustomSleevePair(ctx, PIY_SLEEVE)

    const sil = makeBodySil(56.4)
    const buttons = PIY_BUTTONS.map(
      ([by, bCol]) => `
        <circle cx="120" cy="${by}" r="2.9" fill="${bCol}" stroke="${INK}" stroke-width="1.2"/>
        <circle cx="119.0" cy="${by}" r="0.48" fill="${INK}" opacity="0.72"/>
        <circle cx="121.0" cy="${by}" r="0.48" fill="${INK}" opacity="0.72"/>
      `,
    ).join('')
    const body = buildBody(
      sil,
      `<path d="${sil}" fill="url(#piy-blue)"/>
      <g transform="translate(${f(frontShift)} 0) translate(120 196) scale(${f2(frontScaleX)} 1) translate(-120 -196)">
        <path d="M84 180 Q76 194 78 212 M156 180 Q164 194 162 212" fill="none" stroke="#c8d6fc" stroke-width="3.2" stroke-linecap="round" opacity="0.45"/>
        ${crescentMoon(89, 193, 4.4, '#fef08a', -26, 0.94)}
        ${fourStar(101.5, 207.5, 3.6, '#fff8c7', 'none', 0, 0.94)}
        ${fourStar(81.5, 211.5, 2.7, '#fde68a', 'none', 0, 0.88)}
        ${crescentMoon(153, 212, 4.0, '#fef08a', 22, 0.94)}
        ${fourStar(137, 185.5, 2.8, '#fff8c7', 'none', 0, 0.9)}
        ${fourStar(160.5, 196.5, 2.6, '#fde68a', 'none', 0, 0.86)}
        <circle cx="96" cy="183.5" r="1.2" fill="#fffbe0" opacity="0.82"/>
        <circle cx="106.5" cy="197.5" r="1.15" fill="#e0e7ff" opacity="0.8"/>
        <circle cx="133.5" cy="215.5" r="1.15" fill="#fffbe0" opacity="0.82"/>
        <circle cx="94.5" cy="216.5" r="1.1" fill="#e0e7ff" opacity="0.78"/>
        <path d="M36 218.2 Q120 222.8 204 218.2" fill="none" stroke="#fffaf0" stroke-width="2.1" stroke-linecap="round"/>
        <path d="M36 216.5 Q120 221.0 204 216.5" fill="none" stroke="#576ec2" stroke-width="0.9" opacity="0.45"/>
        <rect x="115.2" y="170" width="9.6" height="55" fill="#7d96e3"/>
        <line x1="115.2" y1="170" x2="115.2" y2="225" stroke="#fffaf0" stroke-width="1.5"/>
        <line x1="124.8" y1="170" x2="124.8" y2="225" stroke="#fffaf0" stroke-width="1.5"/>
        <line x1="114.0" y1="170" x2="114.0" y2="225" stroke="${INK}" stroke-width="0.85" opacity="0.45"/>
        <line x1="126.0" y1="170" x2="126.0" y2="225" stroke="${INK}" stroke-width="0.85" opacity="0.45"/>
        ${buttons}
        <g transform="translate(142.5 198.5)">
          <path d="M-8.2 -6.4 H8.2 V2.8 C8.2 5.8 5.8 7.8 0 7.8 C-5.8 7.8 -8.2 5.8 -8.2 2.8 Z" fill="#7c94e0" stroke="${INK}" stroke-width="1.4" ${RL}/>
          <path d="M-7.6 -5.2 H7.6" fill="none" stroke="#fffaf0" stroke-width="2.1" stroke-linecap="round"/>
          <path d="${POCKET_STAR_D}" fill="url(#piy-star)" stroke="${INK}" stroke-width="0.9" ${RL} transform="translate(0 1.3)"/>
          <path d="M-1.9 1.3 Q-1.15 2.1 -0.4 1.3 M0.4 1.3 Q1.15 2.1 1.9 1.3" fill="none" stroke="${INK}" stroke-width="0.72" stroke-linecap="round"/>
        </g>
      </g>`,
      '#4559a3',
      { neckOp: 0.2, rimBase: 0.06, rimTop: 165, rimBot: 228 },
    )

    const colX = 120 + frontShift * 0.72
    const colY = 176.5 + pitchPx * 0.16
    const collarFront = `<g transform="translate(${f(colX)} ${f(colY)}) scale(${f2(frontScaleX)} 1)">
      <path d="M-2.2 0.2 C-8.8 -2.8 -19.2 -3.6 -22.5 0.6 C-25.2 4.2 -19.8 10.6 -10.8 10.8 C-5.8 10.9 -2.2 8.2 -0.6 4.4 Z" fill="url(#piy-blue)" stroke="${INK}" stroke-width="1.95" ${RL}/>
      <path d="M2.2 0.2 C8.8 -2.8 19.2 -3.6 22.5 0.6 C25.2 4.2 19.8 10.6 10.8 10.8 C5.8 10.9 2.2 8.2 0.6 4.4 Z" fill="url(#piy-blue)" stroke="${INK}" stroke-width="1.95" ${RL}/>
      <path d="M-20.8 2.2 C-22.4 5.0 -18.0 9.0 -10.8 9.2 C-6.6 9.3 -3.8 7.4 -2.2 4.6" fill="none" stroke="#fffaf0" stroke-width="1.6" stroke-linecap="round"/>
      <path d="M20.8 2.2 C22.4 5.0 18.0 9.0 10.8 9.2 C6.6 9.3 3.8 7.4 2.2 4.6" fill="none" stroke="#fffaf0" stroke-width="1.6" stroke-linecap="round"/>
      <circle cx="0" cy="4.2" r="2.2" fill="#fef3c7" stroke="${INK}" stroke-width="1.15"/>
    </g>`

    const hx = hCx + s * 15 - 2
    const hy = hTop + 9.5 + hatLagY * 0.44
    const hRot = -4 + s * 3.4 + hatLagRot * 0.42
    const patBounce = patActive
      ? Math.sin(patElapsed * 15) * 9.5 * (1 - clamp(patElapsed / 1.1, 0, 1) * 0.6)
      : 0
    const droopY = clamp(Math.sin(at * 1.9) * 2.8 + hatLagY * 0.55 - patBounce, -10, 10)
    const droopX = clamp(Math.cos(at * 1.45) * 2.2 + propAng * 0.32 - s * 4.0, -7, 11)
    const tipX = 78 + droopX
    const tipY = -14 + droopY
    const coneD = `M-24.5 -3.5 C-25.5 -22.5 -10.5 -41.5 12.5 -44.5 C36.0 -47.5 62.0 -42.5 ${f(tipX + 4)} ${f(tipY - 12)} C${f(tipX + 6)} ${f(tipY - 5)} ${f(tipX + 3)} ${f(tipY + 1)} ${f(tipX)} ${f(tipY)} C${f(tipX - 6)} ${f(tipY + 2)} ${f(tipX - 11)} ${f(tipY - 3)} ${f(tipX - 12)} ${f(tipY - 10)} C53.5 -31.8 34.5 -32.2 24.5 -3.5 Q0 1.2 -24.5 -3.5 Z`

    const hatCastShadow = {
      d: `M${f(hx - 27)} ${f(hy + 2)} Q${f(hx)} ${f(hy + 12)} ${f(hx + 27)} ${f(hy + 2)} Q${f(hx)} ${f(hy + 6)} ${f(hx - 27)} ${f(hy + 2)} Z`,
      opacity: '0.18',
    }

    const capScX = lerp(1, frontScaleX, 0.45)
    const pomRot = propAng * 0.45 + Math.sin(at * 2.1) * 5
    const pomOl = PIY_POM_PUFFS.map(
      ([px, py, pr]) =>
        `<circle cx="${px}" cy="${py}" r="${pr}" fill="none" stroke="${INK}" stroke-width="4.4"/>`,
    ).join('')
    const pomFill = PIY_POM_PUFFS.map(
      ([px, py, pr]) => `<circle cx="${px}" cy="${py}" r="${pr}" fill="url(#piy-cream)"/>`,
    ).join('')

    const headFront = `<g transform="translate(${f(hx)} ${f(hy)}) rotate(${f(hRot)})">
      <g transform="scale(${f2(capScX)} 1)">
        <g clip-path="url(#nightcap-clip)">
          <path d="${coneD}" fill="url(#piy-blue)"/>
          <path d="M-32 -14 Q0 -26 30 -11 L32 -2 Q0 -16 -32 -4 Z" fill="url(#piy-lavender)"/>
          <path d="M-24 -30 Q8 -40 38 -25 L35 -16 Q8 -30 -26 -20 Z" fill="url(#piy-lavender)"/>
          <path d="M18 -48 C34 -42 46 -32 52 -16 L43 -13 C38 -26 28 -35 12 -42 Z" fill="url(#piy-lavender)"/>
          <path d="M48 -46 C62 -36 ${f(tipX - 2)} ${f(tipY - 20)} ${f(tipX + 6)} ${f(tipY - 6)} L${f(tipX - 4)} ${f(tipY + 2)} C${f(tipX - 10)} ${f(tipY - 12)} 54 -28 40 -38 Z" fill="url(#piy-lavender)"/>
          ${fourStar(-10, -18, 2.5, '#fffbe0', 'none', 0, 0.92)}
          ${fourStar(10, -29, 2.8, '#fef08a', 'none', 0, 0.92)}
          ${fourStar(38, -32, 2.4, '#fffbe0', 'none', 0, 0.88)}
          <path d="M22 -8 C28 -20 42 -26 ${f(tipX - 12)} ${f(tipY - 8)}" fill="none" stroke="#5368b5" stroke-width="3.2" stroke-linecap="round" opacity="0.42"/>
          <path d="M-18 -20 C-10 -32 6 -39 24 -40" fill="none" stroke="#e4ecff" stroke-width="3.0" stroke-linecap="round" opacity="0.62"/>
        </g>
        <path d="${coneD}" fill="none" stroke="${INK}" stroke-width="2.7" ${RL}/>
        <path d="M-26.8 -5.4 Q0 -0.2 26.8 -5.4 C29.6 -1.8 29.2 4.6 25.4 7.0 Q0 11.8 -25.4 7.0 C-29.2 4.6 -29.6 -1.8 -26.8 -5.4 Z" fill="url(#piy-cream)" stroke="${INK}" stroke-width="2.7" ${RL}/>
        <path d="M-24.0 4.8 Q0 9.4 24.0 4.8" fill="none" stroke="#dfd2b8" stroke-width="2.2" stroke-linecap="round"/>
        <path d="M-23.2 -2.8 Q0 2.0 23.2 -2.8" fill="none" stroke="#ffffff" stroke-width="2.0" stroke-linecap="round" opacity="0.78"/>
        <path d="M-19.5 -3.0 L-20.0 5.6 M-13.0 -1.8 L-13.2 6.8 M-6.5 -1.1 L-6.6 7.4 M0 -0.8 V7.6 M6.5 -1.1 L6.6 7.4 M13.0 -1.8 L13.2 6.8 M19.5 -3.0 L20.0 5.6" fill="none" stroke="#d4c4a8" stroke-width="1.2" stroke-linecap="round"/>
        ${fourStar(-16.2, 2.0, 2.3, '#f0c44d', 'none', 0, 0.9)}
      </g>
      <g transform="translate(${f(tipX * capScX)} ${f(tipY)}) rotate(${f(pomRot)})">
        ${pomOl}
        ${pomFill}
        <circle cx="0" cy="0" r="5.6" fill="url(#piy-cream)"/>
        <path d="M-5.2 3.8 Q0 7.2 5.4 3.6" fill="none" stroke="#dfd2b8" stroke-width="1.8" stroke-linecap="round"/>
        <circle cx="-2.6" cy="-3.4" r="1.5" fill="#ffffff" opacity="0.88"/>
      </g>
    </g>`

    const orbitBack = PIY_STARS.map(([gx, gy, ph, r]) => {
      const tw = 0.65 + 0.35 * Math.sin(at * 2.2 + ph)
      const yy = gy + Math.sin(at * 1.25 + ph) * 4.5
      const xx = gx - s * 10
      const op = (night ? 0.92 : 0.78) * (0.82 + surgeEnv * 0.18)
      return `<g transform="translate(${f(xx)} ${f(yy)}) scale(${f2(tw)})" opacity="${f2(op)}">
        <circle class="glow-add" cx="0" cy="0" r="${f(r * 2.1)}" fill="url(#gold-glow)" opacity="${night ? '0.88' : '0.45'}"/>
        ${fourStar(0, 0, r, '#fff9d6', '#e6b840', 0.75, 0.98)}
      </g>`
    }).join('')

    return {
      aura,
      auraFloor,
      ...arms,
      ...body,
      collarFront,
      headFront,
      orbitBack,
      hatCastShadow,
      headRimLight,
      clipPaths: { 'nightcap-clip-path': coneD },
    }
  },
}

// 4. Pelaut
const pelaut: Costume25DEntry = {
  id: 'pelaut',
  ears: 'show',
  ringLight: '#2563eb',
  ringDark: '#7dd3fc',
  patColors: ['#ff7354', '#38bdf8', '#fde68a'],
  defs: `
    ${GOLD_RICH_DEF}
    <radialGradient id="pel-halo" cx="50%" cy="46%" r="52%">
      <stop offset="0%" stop-color="#ffffff" stop-opacity="0.56" />
      <stop offset="56%" stop-color="#7dd3fc" stop-opacity="0.18" />
      <stop offset="100%" stop-color="#7dd3fc" stop-opacity="0" />
    </radialGradient>
    <linearGradient id="pel-white" x1="20%" y1="0%" x2="80%" y2="100%">
      <stop offset="0%" stop-color="#ffffff" />
      <stop offset="70%" stop-color="#f4f9ff" />
      <stop offset="100%" stop-color="#dceaf8" />
    </linearGradient>
    <linearGradient id="pel-royal" x1="20%" y1="0%" x2="80%" y2="100%">
      <stop offset="0%" stop-color="#2c70eb" />
      <stop offset="52%" stop-color="#1b54c2" />
      <stop offset="100%" stop-color="#11388a" />
    </linearGradient>
    <linearGradient id="pel-royal-deep" x1="0%" y1="0%" x2="0%" y2="100%">
      <stop offset="0%" stop-color="#1847a6" />
      <stop offset="100%" stop-color="#0d2a69" />
    </linearGradient>
    <linearGradient id="pel-coral" x1="15%" y1="0%" x2="85%" y2="100%">
      <stop offset="0%" stop-color="#ff8a6b" />
      <stop offset="52%" stop-color="#f5603d" />
      <stop offset="100%" stop-color="#cc3f21" />
    </linearGradient>
    <linearGradient id="pel-coral-deep" x1="0%" y1="0%" x2="0%" y2="100%">
      <stop offset="0%" stop-color="#e34f2d" />
      <stop offset="100%" stop-color="#a83016" />
    </linearGradient>
    <linearGradient id="pel-buoy-red" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#f85b4c" />
      <stop offset="100%" stop-color="#c93024" />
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

    const aura = `${drawNightBackdropStars(at, s, night)}<ellipse class="glow-add" cx="${f(120 - s * 10)}" cy="120" rx="146" ry="132" fill="url(#pel-halo)" opacity="${night ? '0.48' : '0.90'}"/>`
    const auraFloor = floorRing(night, '#2563eb', '#7dd3fc')
    const arms = renderCustomSleevePair(ctx, PEL_SLEEVE)

    const buoyX = 67 - s * 16 + backLagX * 0.45
    const buoyY = 202.5
    const buoyRot = -14 + Math.sin(at * 1.6) * 2.5 + propAng * 0.2
    const back = `<g transform="translate(${f(buoyX)} ${f(buoyY)}) rotate(${f(buoyRot)})">
      <path d="M-12.5 0 Q-11.2 -11.2 0 -12.5 Q11.2 -11.2 12.5 0 Q11.2 11.2 0 12.5 Q-11.2 11.2 -12.5 0" fill="none" stroke="#efe2c4" stroke-width="1.9"/>
      <path fill-rule="evenodd" d="M0 -12.2 A12.2 12.2 0 1 0 0 12.2 A12.2 12.2 0 1 0 0 -12.2 Z M0 -5.6 A5.6 5.6 0 1 1 0 5.6 A5.6 5.6 0 1 1 0 -5.6 Z" fill="url(#pel-white)"/>
      <path d="M-3.6 -11.6 A12.2 12.2 0 0 1 3.6 -11.6 L1.7 -5.3 A5.6 5.6 0 0 0 -1.7 -5.3 Z" fill="url(#pel-buoy-red)"/>
      <path d="M-3.6 11.6 A12.2 12.2 0 0 0 3.6 11.6 L1.7 5.3 A5.6 5.6 0 0 1 -1.7 5.3 Z" fill="url(#pel-buoy-red)"/>
      <path d="M-11.6 -3.6 A12.2 12.2 0 0 0 -11.6 3.6 L-5.3 1.7 A5.6 5.6 0 0 1 -5.3 -1.7 Z" fill="url(#pel-buoy-red)"/>
      <path d="M11.6 -3.6 A12.2 12.2 0 0 1 11.6 3.6 L5.3 1.7 A5.6 5.6 0 0 0 5.3 -1.7 Z" fill="url(#pel-buoy-red)"/>
      <circle cx="0" cy="0" r="12.2" fill="none" stroke="${INK}" stroke-width="2.4"/>
      <circle cx="0" cy="0" r="5.6" fill="none" stroke="${INK}" stroke-width="1.9"/>
    </g>`

    const sil = makeBodySil(55.4)
    const body = buildBody(
      sil,
      `<path d="${sil}" fill="url(#pel-white)"/>
      <g transform="translate(${f(frontShift)} 0) translate(120 196) scale(${f2(frontScaleX)} 1) translate(-120 -196)">
        <path d="M98 197 L96 213 M142 197 L144 213" fill="none" stroke="#c6daf0" stroke-width="1.25" stroke-linecap="round" opacity="0.72"/>
        <path d="M36 212.5 Q120 218.2 204 212.5 L206 226 H34 Z" fill="url(#pel-royal)" stroke="${INK}" stroke-width="1.7" ${RL}/>
        <path d="M38 216.2 Q120 221.8 202 216.2" fill="none" stroke="#ffffff" stroke-width="1.25" opacity="0.92"/>
        <path d="M38 219.4 Q120 224.8 202 219.4" fill="none" stroke="#ff8a6b" stroke-width="1.05" opacity="0.88"/>
        <path d="M103 170 H137 L120 193 Z" fill="#ffffff"/>
        <path d="M105 174 H135 M108 178.5 H132 M111.5 183 H128.5 M115.5 187.5 H124.5" stroke="#1b54c2" stroke-width="1.6" stroke-linecap="butt"/>
        <path d="M80 170 H103 L120 194 L137 170 H160 L164.5 187.5 C165.0 190.5 162.8 192.5 159.0 193.0 L132.5 195.8 L120 199.5 L107.5 195.8 L81.0 193.0 C77.2 192.5 75.0 190.5 75.5 187.5 Z" fill="url(#pel-royal)" stroke="${INK}" stroke-width="1.95" ${RL}/>
        <path d="M82.0 171.8 L78.2 187.2 C77.9 188.9 79.2 190.1 81.5 190.4 L107.6 193.2 L120 196.7 L132.4 193.2 L158.5 190.4 C160.8 190.1 162.1 188.9 161.8 187.2 L158.0 171.8" fill="none" stroke="#ffffff" stroke-width="1.15" ${RL}/>
        <path d="M84.6 172.2 L81.2 186.0 C81.0 187.2 81.9 188.0 83.4 188.2 L108.1 190.8 L120 194.2 L131.9 190.8 L156.6 188.2 C158.1 188.0 159.0 187.2 158.8 186.0 L155.4 172.2" fill="none" stroke="#ffffff" stroke-width="1.05" ${RL}/>
        <path d="M87.2 172.6 L84.2 184.8 C84.0 185.6 84.7 186.1 85.8 186.2 L108.6 188.6 L120 191.8 L131.4 188.6 L154.2 186.2 C155.3 186.1 156.0 185.6 155.8 184.8 L152.8 172.6" fill="none" stroke="#ffffff" stroke-width="1.0" ${RL}/>
        ${tinyAnchor(120, 206.8, 0.86, 0)}
        <circle cx="98" cy="206.5" r="1.5" fill="url(#gold-rich)" stroke="${INK}" stroke-width="0.65"/>
        <circle cx="142" cy="206.5" r="1.5" fill="url(#gold-rich)" stroke="${INK}" stroke-width="0.65"/>
      </g>`,
      '#7fa4cc',
      { neckOp: 0.18, rimBase: 0.05, rimTop: 165, rimBot: 228 },
    )

    const colX = 120 + frontShift * 0.72
    const colY = 184.5 + pitchPx * 0.16
    const scarfBob = patActive
      ? Math.sin(patElapsed * 17) * 9.0 * (1 - clamp(patElapsed / 1.1, 0, 1) * 0.55)
      : Math.sin(at * 2.2) * 1.6
    const scarfSway = propAng * 0.3
    const collarFront = `<g transform="translate(${f(colX)} ${f(colY)}) scale(${f2(frontScaleX)} 1)">
      <path d="M-19.5 -4.2 Q0 2.6 19.5 -4.2 L16.2 0.8 Q0 5.6 -16.2 0.8 Z" fill="url(#pel-coral-deep)" stroke="${INK}" stroke-width="1.65" ${RL}/>
      <g transform="translate(-2.2 3.0) rotate(${f(scarfSway + scarfBob)})">
        <path d="M-2.2 0 C-7.2 5.2 -12.6 9.8 -14.8 14.2 L-8.0 13.8 C-5.0 10.6 -1.5 6.8 1.6 1.5 Z" fill="url(#pel-coral)" stroke="${INK}" stroke-width="1.8" ${RL}/>
        <path d="M-3.5 3.6 Q-7.8 8.0 -10.8 11.8" fill="none" stroke="#fff7ed" stroke-width="1.05" stroke-linecap="round" opacity="0.82"/>
      </g>
      <g transform="translate(2.2 3.0) rotate(${f(scarfSway - scarfBob)})">
        <path d="M2.2 0 C7.2 5.2 12.6 9.8 14.8 14.2 L8.0 13.8 C5.0 10.6 1.5 6.8 -1.6 1.5 Z" fill="url(#pel-coral)" stroke="${INK}" stroke-width="1.8" ${RL}/>
        <path d="M3.5 3.6 Q7.8 8.0 10.8 11.8" fill="none" stroke="#fff7ed" stroke-width="1.05" stroke-linecap="round" opacity="0.82"/>
      </g>
      <path d="M-1.2 1.2 C-7.8 -6.6 -18.2 -4.8 -16.6 3.0 C-15.2 9.4 -6.6 8.2 -1.2 2.8 Z" fill="url(#pel-coral)" stroke="${INK}" stroke-width="1.9" ${RL}/>
      <path d="M1.2 1.2 C7.8 -6.6 18.2 -4.8 16.6 3.0 C15.2 9.4 6.6 8.2 1.2 2.8 Z" fill="url(#pel-coral)" stroke="${INK}" stroke-width="1.9" ${RL}/>
      <path d="M-11.2 -0.6 Q-7.2 -1.8 -3.8 0.4 M11.2 -0.6 Q7.2 -1.8 3.8 0.4" fill="none" stroke="#ffc4b3" stroke-width="1.4" stroke-linecap="round" opacity="0.72"/>
      <circle cx="0" cy="2.0" r="4.2" fill="url(#pel-coral-deep)" stroke="${INK}" stroke-width="1.8"/>
      <circle cx="0" cy="2.0" r="1.5" fill="url(#gold-rich)"/>
    </g>`

    const hx = hCx + s * 15
    const hy = hTop + 9.5 + hatLagY * 0.4
    const hRot = 5 + s * 4.0 + hatLagRot * 0.38
    const ribFlut =
      Math.sin(at * 3.0) * 3.8 + propAng * 0.36 + (patActive ? Math.sin(patElapsed * 16) * 10 : 0)
    const hatCastShadow = {
      d: `M${f(hx - 23)} ${f(hy + 1)} Q${f(hx)} ${f(hy + 10)} ${f(hx + 23)} ${f(hy + 1)} Q${f(hx)} ${f(hy + 5)} ${f(hx - 23)} ${f(hy + 1)} Z`,
      opacity: '0.18',
    }

    const headFront = `<g transform="translate(${f(hx)} ${f(hy)}) rotate(${f(hRot)}) scale(${f2(frontScaleX)} 1)">
      <g transform="translate(-20.5 -10.5)">
        <g transform="rotate(${f(ribFlut)})">
          <path d="M0 -1.5 C-7.5 -6.5 -14.0 -11.5 -20.5 -12.0 L-16.8 -8.2 L-19.5 -4.2 C-12.5 -4.4 -6.8 -0.4 0 2.5 Z" fill="url(#pel-royal)" stroke="${INK}" stroke-width="1.95" ${RL}/>
          <path d="M-3.5 -2.2 Q-10.2 -6.8 -16.0 -8.2" fill="none" stroke="#93c5fd" stroke-width="0.95" stroke-linecap="round" opacity="0.72"/>
        </g>
        <g transform="rotate(${f(ribFlut * 0.78 - 8)})">
          <path d="M0 1.2 C-7.8 0.2 -14.8 -2.8 -21.2 -1.2 L-17.0 2.0 L-19.0 6.0 C-12.2 4.8 -6.5 5.4 0 4.8 Z" fill="url(#pel-royal-deep)" stroke="${INK}" stroke-width="1.85" ${RL}/>
        </g>
      </g>
      <path d="M-21.5 -17.5 C-18.5 -27.8 -9.5 -31.8 0 -31.8 C9.5 -31.8 18.5 -27.8 21.5 -17.5 Q0 -14.0 -21.5 -17.5 Z" fill="#e6f0fa" stroke="${INK}" stroke-width="2.5" ${RL}/>
      <path d="M-12.5 -26.5 Q0 -30.2 12.5 -26.5" fill="none" stroke="#ffffff" stroke-width="2.4" stroke-linecap="round" opacity="0.9"/>
      <path d="M-20.8 1.2 C-24.2 -5.5 -29.2 -13.0 -28.8 -17.8 C-28.4 -21.6 -24.0 -23.0 -18.5 -22.2 Q0 -19.2 18.5 -22.2 C24.0 -23.0 28.4 -21.6 28.8 -17.8 C29.2 -13.0 24.2 -5.5 20.8 1.2 Q0 5.4 -20.8 1.2 Z" fill="url(#pel-white)" stroke="${INK}" stroke-width="2.7" ${RL}/>
      <path d="M-25.5 -17.2 Q0 -13.8 25.5 -17.2" fill="none" stroke="#c3d9f0" stroke-width="1.5" stroke-linecap="round"/>
      <path d="M-24.0 -13.8 Q0 -10.5 24.0 -13.8" fill="none" stroke="#d5e6f7" stroke-width="1.05" stroke-dasharray="2.4 2.0" stroke-linecap="round"/>
      <path d="M-11.5 -19.2 L-10.2 -6.5 M0 -19.0 V-5.2 M11.5 -19.2 L10.2 -6.5" fill="none" stroke="#c9def2" stroke-width="1.05" opacity="0.72"/>
      <path d="M-22.0 -19.8 Q-8.0 -17.6 6.0 -18.6" fill="none" stroke="#ffffff" stroke-width="2.4" stroke-linecap="round" opacity="0.88"/>
      <path d="M-21.6 -6.2 Q0 -2.2 21.6 -6.2 L20.6 1.2 Q0 5.4 -20.6 1.2 Z" fill="url(#pel-royal)" stroke="${INK}" stroke-width="2.15" ${RL}/>
      <path d="M-20.5 -3.6 Q0 0.4 20.5 -3.6" fill="none" stroke="#93c5fd" stroke-width="0.95" opacity="0.65"/>
      ${tinyAnchor(0, -10.5, 1.05, 0, INK, 1.1)}
    </g>`

    const orbitBack = PEL_SPARKS.map(([gx, gy, ph, r]) => {
      const tw = 0.68 + 0.32 * Math.sin(at * 2.1 + ph)
      const op = (night ? 0.85 : 0.72) * (0.85 + surgeEnv * 0.15)
      return `<g transform="translate(${f(gx - s * 10)} ${f(gy + Math.sin(at * 1.4 + ph) * 3.8)}) scale(${f2(tw)})" opacity="${f2(op)}">
        ${fourStar(0, 0, r, '#ffffff', '#38bdf8', 0.85, 0.95)}
      </g>`
    }).join('')

    return {
      aura,
      auraFloor,
      back,
      ...arms,
      ...body,
      collarFront,
      headFront,
      orbitBack,
      hatCastShadow,
    }
  },
}

// 5. Penjaga Yatai Hakata
const yatai: Costume25DEntry = {
  id: 'yatai',
  ears: 'show',
  ringLight: '#b85a36',
  ringDark: '#fdba74',
  patColors: ['#e06d44', '#f6c752', '#f7b299'],
  defs: `
    <clipPath id="yatai-band-clip"><path id="yatai-band-clip-path" d="" /></clipPath>
    <radialGradient id="yat-halo" cx="50%" cy="48%" r="52%">
      <stop offset="0%" stop-color="#fff1d1" stop-opacity="0.46" />
      <stop offset="58%" stop-color="#f2a96b" stop-opacity="0.16" />
      <stop offset="100%" stop-color="#f2a96b" stop-opacity="0" />
    </radialGradient>
    <linearGradient id="yat-indigo" x1="20%" y1="0%" x2="80%" y2="100%">
      <stop offset="0%" stop-color="#274b78" />
      <stop offset="52%" stop-color="#183354" />
      <stop offset="100%" stop-color="#0e2038" />
    </linearGradient>
    <linearGradient id="yat-cap" x1="22%" y1="0%" x2="78%" y2="100%">
      <stop offset="0%" stop-color="#315a8c" />
      <stop offset="50%" stop-color="#1c3a61" />
      <stop offset="100%" stop-color="#10233d" />
    </linearGradient>
    <linearGradient id="yat-cream" x1="0%" y1="0%" x2="0%" y2="100%">
      <stop offset="0%" stop-color="#fffdf8" />
      <stop offset="70%" stop-color="#f7efe0" />
      <stop offset="100%" stop-color="#e3d5bd" />
    </linearGradient>
    <linearGradient id="yat-terra" x1="15%" y1="0%" x2="85%" y2="100%">
      <stop offset="0%" stop-color="#e0744a" />
      <stop offset="54%" stop-color="#c45630" />
      <stop offset="100%" stop-color="#91381b" />
    </linearGradient>
    <linearGradient id="yat-wood" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#f7dba3" />
      <stop offset="52%" stop-color="#d9a55b" />
      <stop offset="100%" stop-color="#a6722d" />
    </linearGradient>
    <linearGradient id="yat-coral" x1="0%" y1="0%" x2="0%" y2="100%">
      <stop offset="0%" stop-color="#ed6a4f" />
      <stop offset="100%" stop-color="#c24229" />
    </linearGradient>
  `,
  render(ctx) {
    const {
      at,
      s,
      hCx,
      hTop,
      frontShift,
      frontScaleX,
      hatLagY,
      hatLagRot,
      propAng,
      patActive,
      patElapsed,
      surgeEnv,
      night,
      makeHeadPath,
      makeBodySil,
      buildBody,
    } = ctx

    const aura = `${drawNightBackdropStars(at, s, night)}<ellipse class="glow-add" cx="${f(120 - s * 10)}" cy="122" rx="146" ry="132" fill="url(#yat-halo)" opacity="${night ? '0.62' : '0.90'}"/>`
    const auraFloor = floorRing(night, '#b85a36', '#fdba74')
    const headRimLight = night
      ? {
          d: makeHeadPath(0),
          stroke: '#fdba74',
          strokeWidth: 3.2,
          transform: `translate(${f(s >= 0 ? -1.8 : 1.8)} -0.6)`,
          opacity: f2(0.18 + surgeEnv * 0.1),
        }
      : null
    const arms = renderCustomSleevePair(ctx, YAT_SLEEVE)

    const steamCol = night ? '#ffefd1' : '#fffaf0'
    const steamEdge = night ? '#f5be7d' : '#d6bea0'
    const back = YAT_STEAM.map(([sx, sy, ph, sc]) => {
      const u = (ph + at * 0.21) % 1
      const op = Math.sin(u * Math.PI) * (night ? 0.54 : 0.72)
      const yy = sy - u * 34
      const xx = sx - s * 11 + Math.sin(u * Math.PI * 2 + ph * 6) * 4.0
      return `<g transform="translate(${f(xx)} ${f(yy)}) scale(${f2(sc)})" opacity="${f2(op)}">
        <path d="M0 13 C-6 7 -5 0 1 -5 C6 -10 5 -17 0 -21" fill="none" stroke="${steamEdge}" stroke-width="5.8" stroke-linecap="round" opacity="0.42"/>
        <path d="M0 13 C-6 7 -5 0 1 -5 C6 -10 5 -17 0 -21" fill="none" stroke="${steamCol}" stroke-width="3.4" stroke-linecap="round"/>
      </g>`
    }).join('')

    const sil = makeBodySil(56.6)
    const cordWig = propAng * 0.22 + (patActive ? Math.sin(patElapsed * 16) * 5.5 : 0)
    const body = buildBody(
      sil,
      `<path d="${sil}" fill="url(#yat-indigo)"/>
      <g transform="translate(${f(frontShift)} 0) translate(120 196) scale(${f2(frontScaleX)} 1) translate(-120 -196)">
        <path d="M62 182 H178 M58 190 H182" stroke="#355d8f" stroke-width="1.05" stroke-dasharray="4 5" opacity="0.34"/>
        <g>${YATAI_HEM_WAVES}</g>
        <path d="M102 169 H138 L120 191.5 Z" fill="#ffffff"/>
        <path d="M148 169 L115 196 L124 196 L156 169 Z" fill="url(#yat-cream)" stroke="${INK}" stroke-width="1.8" ${RL}/>
        <path d="M145 170 L118 193" fill="none" stroke="#23446e" stroke-width="1.05" opacity="0.5"/>
        <path d="M92 169 L125 196 L116 196 L84 169 Z" fill="url(#yat-cream)" stroke="${INK}" stroke-width="1.8" ${RL}/>
        <path d="M95 170 L122 193" fill="none" stroke="#23446e" stroke-width="1.05" opacity="0.5"/>
        <g transform="translate(103.5 182) rotate(36)">
          <rect x="-3.3" y="-3.3" width="6.6" height="6.6" rx="1.2" fill="url(#yat-coral)" stroke="${INK}" stroke-width="0.9"/>
          <path d="M-1.5 -0.8 H1.5 M0 -1.8 V1.8 M-1.4 1.2 H1.4" stroke="#fff8eb" stroke-width="0.85" stroke-linecap="round"/>
        </g>
        <g transform="translate(136.5 180.5) rotate(-36)">
          <rect x="-2.9" y="-2.9" width="5.8" height="5.8" rx="1.1" fill="url(#yat-coral)" stroke="${INK}" stroke-width="0.85"/>
          <path d="M-1.2 0 H1.2 M0 -1.3 V1.3" stroke="#fff8eb" stroke-width="0.8" stroke-linecap="round"/>
        </g>
        <path d="M93 197 Q120 201.5 147 197 L149.5 225 H90.5 Z" fill="url(#yat-terra)" stroke="${INK}" stroke-width="1.95" ${RL}/>
        <path d="M93 216.2 Q120 219.2 147 216.2" fill="none" stroke="#fff8ea" stroke-width="1.65" stroke-linecap="round"/>
        <path d="M93 219.2 Q120 222.2 147 219.2" fill="none" stroke="#fff8ea" stroke-width="1.0" stroke-dasharray="2.4 1.8" opacity="0.88"/>
        <g transform="translate(120 209.5)">
          <circle cx="0" cy="0" r="4.6" fill="none" stroke="#fff8ea" stroke-width="1.25" opacity="0.92"/>
          <path d="M-2.6 0.8 Q-1.3 -1.2 0 0.8 Q1.3 -1.2 2.6 0.8" fill="none" stroke="#fff8ea" stroke-width="1.1" stroke-linecap="round"/>
          <circle cx="0" cy="-2.0" r="0.7" fill="#fff8ea"/>
        </g>
        <g transform="translate(139.5 198) rotate(${f(16 + cordWig * 0.28)})">
          <line x1="0" y1="3.5" x2="1.2" y2="-10.5" stroke="${INK}" stroke-width="3.6" stroke-linecap="round"/>
          <line x1="0" y1="3.5" x2="1.2" y2="-10.5" stroke="url(#yat-wood)" stroke-width="2.0" stroke-linecap="round"/>
          <ellipse cx="1.6" cy="-12.0" rx="4.6" ry="3.3" fill="url(#yat-wood)" stroke="${INK}" stroke-width="1.5"/>
          <ellipse cx="1.6" cy="-12.2" rx="2.9" ry="1.8" fill="#8f5c1e" opacity="0.62"/>
          <path d="M-1.2 -13.6 Q1.2 -14.6 3.4 -13.5" fill="none" stroke="#fff5dc" stroke-width="0.9" stroke-linecap="round" opacity="0.85"/>
        </g>
        <g transform="translate(100.5 198.2) rotate(${f(-5 + cordWig * 0.16)})">
          <path d="M-5.2 -0.5 H5.2 L5.8 11.8 C5.8 13.0 4.6 13.8 0 13.8 C-4.6 13.8 -5.8 13.0 -5.8 11.8 Z" fill="url(#yat-cream)" stroke="${INK}" stroke-width="1.55" ${RL}/>
          <line x1="-4.4" y1="8.8" x2="4.4" y2="8.8" stroke="#1e406b" stroke-width="1.35" stroke-linecap="round"/>
          <line x1="-4.5" y1="11.0" x2="4.5" y2="11.0" stroke="#d95c38" stroke-width="1.05" stroke-linecap="round"/>
        </g>
        <path d="M36 193.5 Q120 202.2 204 193.5 L205 199.4 Q120 208.0 35 199.4 Z" fill="url(#yat-cream)" stroke="${INK}" stroke-width="1.9" ${RL}/>
        <path d="M74 196.2 L78 201.4 M86 197.4 L90 202.6 M98 198.4 L102 203.6 M136 203.6 L140 198.4 M148 202.6 L152 197.4 M160 201.4 L164 196.2" stroke="#cbbba0" stroke-width="1.1" stroke-linecap="round"/>
        <g transform="translate(120 201.2) rotate(${f(cordWig * 0.35)})">
          <path d="M-2.2 1.2 Q-8.8 4.4 -11.5 8.2 M2.2 1.2 Q8.8 4.4 11.5 8.2" fill="none" stroke="${INK}" stroke-width="4.2" stroke-linecap="round"/>
          <path d="M-2.2 1.2 Q-8.8 4.4 -11.5 8.2 M2.2 1.2 Q8.8 4.4 11.5 8.2" fill="none" stroke="#fffdf8" stroke-width="2.3" stroke-linecap="round"/>
          <circle cx="-11.8" cy="8.6" r="1.45" fill="#fffdf8" stroke="${INK}" stroke-width="0.9"/>
          <circle cx="11.8" cy="8.6" r="1.45" fill="#fffdf8" stroke="${INK}" stroke-width="0.9"/>
          <ellipse cx="0" cy="0" rx="5.4" ry="3.8" fill="url(#yat-cream)" stroke="${INK}" stroke-width="1.75"/>
          <path d="M-2.5 -1.0 Q0 1.2 2.5 -1.0" fill="none" stroke="#c7b699" stroke-width="1.1" stroke-linecap="round"/>
        </g>
      </g>`,
      '#0a1626',
      { neckOp: 0.24, rimBase: 0.07, rimTop: 165, rimBot: 228 },
    )

    const hx = hCx + s * 15 - 1
    const hy = hTop + 10.0 + hatLagY * 0.38
    const hRot = -5 + s * 3.8 + hatLagRot * 0.38
    const hatCastShadow = {
      d: `M${f(hx - 26)} ${f(hy + 1)} Q${f(hx)} ${f(hy + 13)} ${f(hx + 26)} ${f(hy + 1)} Q${f(hx)} ${f(hy + 7)} ${f(hx - 26)} ${f(hy + 1)} Z`,
      opacity: '0.22',
    }

    let bandWaves = ''
    const waveShift = s * 9.0
    for (let row = 0; row < 4; row++) {
      const wy = -7.2 + row * 3.1
      const xOff = row % 2 === 0 ? 0 : 4.6
      for (let wx = -42 + xOff; wx <= 42; wx += 9.2) {
        bandWaves += seigaihaFan(wx + waveShift, wy, 4.8, '#fffdf8', '#1b3b63', 0.92)
      }
    }

    const headFront = `<g transform="translate(${f(hx)} ${f(hy)}) rotate(${f(hRot)}) scale(${f2(frontScaleX)} 1)">
      <path d="M-24.2 -10.2 C-27.8 -16.2 -24.5 -23.5 -14.2 -25.8 C-5.5 -27.8 5.5 -27.8 14.2 -25.8 C24.5 -23.5 27.8 -16.2 24.2 -10.2 Q0 -5.8 -24.2 -10.2 Z" fill="url(#yat-cap)" stroke="${INK}" stroke-width="2.7" ${RL}/>
      <path d="M-12.5 -25.6 C-15.2 -19.8 -14.8 -14.2 -12.6 -9.0 M0 -26.8 V-8.0 M12.5 -25.6 C15.2 -19.8 14.8 -14.2 12.6 -9.0" fill="none" stroke="#0d1e36" stroke-width="1.2" opacity="0.62"/>
      <path d="M-18.8 -19.2 C-12.5 -23.6 -2.0 -25.0 9.5 -23.8" fill="none" stroke="#5d8ec7" stroke-width="2.8" stroke-linecap="round" opacity="0.40"/>
      <ellipse cx="0" cy="-26.8" rx="3.4" ry="2.2" fill="#183354" stroke="${INK}" stroke-width="1.7"/>
      <circle cx="-0.9" cy="-27.2" r="0.7" fill="#6b9cd4" opacity="0.75"/>
      <g clip-path="url(#yatai-band-clip)">
        <path d="${YATAI_BAND_D}" fill="#fffdf8"/>
        ${bandWaves}
      </g>
      <path d="${YATAI_BAND_D}" fill="none" stroke="${INK}" stroke-width="2.2" ${RL}/>
      <rect x="16.2" y="-8.8" width="5.4" height="5.2" rx="1.1" fill="url(#yat-coral)" stroke="${INK}" stroke-width="1.1"/>
      <line x1="17.6" y1="-6.2" x2="20.2" y2="-6.2" stroke="#fff8eb" stroke-width="0.9" stroke-linecap="round"/>
      <path d="M-21.5 -2.0 Q0 2.4 21.5 -2.0 C22.8 1.2 18.0 4.6 10.5 6.4 Q0 8.8 -10.5 6.4 C-18.0 4.6 -22.8 1.2 -21.5 -2.0 Z" fill="url(#yat-indigo)" stroke="${INK}" stroke-width="2.55" ${RL}/>
      <path d="M-16.5 1.8 Q0 5.6 16.5 1.8" fill="none" stroke="#4f7db5" stroke-width="1.05" stroke-dasharray="2.4 2.0" stroke-linecap="round" opacity="0.72"/>
      <path d="M-13.5 -0.2 Q-4.0 2.0 5.0 1.4" fill="none" stroke="#85b2e3" stroke-width="1.35" stroke-linecap="round" opacity="0.35"/>
    </g>`

    return {
      aura,
      auraFloor,
      back,
      ...arms,
      ...body,
      headFront,
      hatCastShadow,
      headRimLight,
      clipPaths: { 'yatai-band-clip-path': YATAI_BAND_D },
    }
  },
}

export const BATCH_BIASA1: Costume25DBatch = {
  kondektur,
  sekolah,
  piyama,
  pelaut,
  yatai,
}
