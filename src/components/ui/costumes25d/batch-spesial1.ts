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
import type { Costume25DBatch, Costume25DContext, Costume25DEntry, Costume25DSlots } from './types'

const EBOSHI_D =
  'M-22 2 C-24 -12 -19 -28 -6 -37 C4 -44 18 -40 22 -28 C25 -19 18 -13 18 -5 C18 -1 22 0 22 2 Q0 8 -22 2 Z'
const FUDE_TIP_D =
  'M95 -10.5 C106 -14.8 122 -12.6 136 -4.8 L146 0 L136 4.8 C122 12.6 106 14.8 95 10.5 Z'
const EAR_POCKET_D = 'M-19 12 C-20 -10 -10 -31 0 -35 C10 -31 20 -10 19 12 Q0 18 -19 12 Z'
const ROLL_CUFF_D =
  'M-10.3 7.2 Q0 9.6 10.3 7.2 C11.2 9.4 10.6 11.8 9.0 12.4 Q0 14.4 -9.0 12.4 C-10.6 11.8 -11.2 9.4 -10.3 7.2 Z'

const CLOUD_PUFFS: readonly (readonly [number, number, number])[] = [
  [-7.4, 9.8, 4.3],
  [-2.4, 11.0, 4.7],
  [2.8, 11.0, 4.7],
  [7.6, 9.6, 4.2],
]

const AWAN_FLOOR_PUFFS: readonly (readonly [number, number, number])[] = [
  [-40, 2.5, 11.5],
  [-21, -0.8, 13.8],
  [0, -2.0, 15.6],
  [21, -0.8, 13.8],
  [40, 2.5, 11.5],
]

const AWAN_RUFF: readonly (readonly [number, number, number])[] = [
  [-36, -3, 10.5],
  [-21, 1.5, 11.2],
  [-6, 3.8, 11.5],
  [9, 3.8, 11.5],
  [24, 1.5, 11.2],
  [38, -3, 10.2],
]

const AWAN_PUFF_SPECS: readonly (readonly [number, number, number])[] = [
  [-156, 0.99, 19.5],
  [-134, 1.0, 21.5],
  [-112, 0.99, 22.0],
  [-90, 0.98, 22.5],
  [-68, 0.99, 22.0],
  [-46, 1.0, 21.5],
  [-24, 0.99, 19.5],
  [-4, 1.0, 20.5],
  [16, 1.0, 21.0],
  [36, 0.98, 19.0],
  [56, 0.94, 16.5],
  [124, 0.94, 16.5],
  [144, 0.98, 19.0],
  [164, 1.0, 21.0],
  [184, 1.0, 20.5],
]

const NINJA_LEAVES: readonly (readonly [number, number, number, number, number, number])[] = [
  [-118, 0.08, 0.09, 16, 0.96, 0.6],
  [122, 0.44, 0.085, 14, 0.88, 2.4],
  [-26, 0.78, 0.1, 12, 0.78, 4.2],
]

const NINJA_MOON_MOTES: readonly (readonly [number, number, number, number])[] = [
  [120 - 132, 138, 0.4, 2.1],
  [120 + 136, 72, 2.9, 1.8],
]

const KIMONO_GLINTS: readonly (readonly [number, number, number, number])[] = [
  [120 - 118, 68, 0.0, 5.0],
  [120 + 124, 92, 2.2, 4.4],
  [120 - 104, 168, 4.4, 3.8],
]

const RAMEN_STEAM: readonly (readonly [number, number, number, number])[] = [
  [24, 152, 0.0, 1.0],
  [214, 146, 0.34, 0.94],
  [198, 86, 0.68, 0.82],
]

const BATCH_BODY_OPTS = {
  neckOp: 0.26,
  rimBase: 0.07,
  rimAmp: 0.18,
  rimTop: 165,
  rimBot: 228,
} as const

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

type CustomSleeveStyle = 'cloudCuff' | 'flare' | 'tekko' | 'furisode' | 'stripedCuff'

interface CustomSleeveCfg {
  sleeve: string
  weld?: string
  cuff: string
  trim?: string
  shade: string
  seam: string
  style: CustomSleeveStyle
}

const AWAN_SLEEVE: CustomSleeveCfg = {
  sleeve: '#eef8ff',
  weld: '#eef8ff',
  cuff: '#ffffff',
  trim: '#a8d8fa',
  shade: '#6fa9d8',
  seam: '#b4dcf9',
  style: 'cloudCuff',
}

const KALI_SLEEVE: CustomSleeveCfg = {
  sleeve: '#252834',
  weld: '#252834',
  cuff: '#181a24',
  trim: '#f2c14e',
  shade: '#0d0e14',
  seam: '#494e63',
  style: 'flare',
}

const NINJA_SLEEVE: CustomSleeveCfg = {
  sleeve: '#262f4b',
  weld: '#262f4b',
  cuff: '#181e30',
  trim: '#cbd5e1',
  shade: '#0e121f',
  seam: '#485680',
  style: 'tekko',
}

const KIMONO_SLEEVE: CustomSleeveCfg = {
  sleeve: '#df4a3a',
  weld: '#df4a3a',
  cuff: '#fff9ed',
  trim: '#f5c752',
  shade: '#871c16',
  seam: '#f57d69',
  style: 'furisode',
}

const RAMEN_SLEEVE: CustomSleeveCfg = {
  sleeve: '#23365e',
  weld: '#23365e',
  cuff: '#fffaf0',
  trim: '#d9382c',
  shade: '#0f192e',
  seam: '#405b8f',
  style: 'stripedCuff',
}

function renderCustomSleeveArm(
  side: -1 | 1,
  ctx: Costume25DContext,
  cfg: CustomSleeveCfg,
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

  const isWide = cfg.style === 'flare' || cfg.style === 'furisode'
  const tube =
    cfg.style === 'furisode'
      ? 'M-10.4 -3.5 C-13.2 4.8 -13.8 10.4 -11.0 13.0 Q0 15.2 10.2 12.0 C11.2 9.4 11.2 4.5 10.2 -3.5 C9.4 -9.2 -9.4 -9.2 -10.4 -3.5 Z'
      : cfg.style === 'flare'
        ? 'M-10.4 -3.5 C-12.4 5 -13.0 10.2 -10.6 12.6 Q0 14.8 10.0 12.0 C11.2 9.4 11.2 4.5 10.2 -3.5 C9.4 -9.2 -9.4 -9.2 -10.4 -3.5 Z'
        : 'M-10.2 -3.5 C-11.2 4.5 -10.8 9.2 -8.8 11.4 Q0 13.6 8.8 11.4 C10.8 9.2 11.2 4.5 10.2 -3.5 C9.4 -9.2 -9.4 -9.2 -10.2 -3.5 Z'

  const openEdge = isWide
    ? 'M-10.4 3 C-11.4 7.8 -11.0 10.8 -9.6 12.6 C-9.2 14.4 -8 18.8 0 19.8'
    : 'M-9.8 3 C-10.4 7.5 -9.8 10 -8.8 11.4 C-9.2 13.5 -8 18.8 0 19.8'

  const olExtra =
    cfg.style === 'cloudCuff'
      ? CLOUD_PUFFS.map(
          ([cx, cy, r]) =>
            `<circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="${INK}" stroke-width="7.2"/>`,
        ).join('')
      : cfg.style === 'stripedCuff'
        ? `<path d="${ROLL_CUFF_D}" fill="none" stroke="${INK}" stroke-width="7.2" ${RL}/>`
        : ''

  const ol = `<g transform="${tf}"><path d="${PAW_SHAPE}" fill="none" stroke="${INK}" stroke-width="7.2" ${RL}/><path d="${tube}" fill="none" stroke="${INK}" stroke-width="7.2" ${RL}/>${olExtra}</g>`

  let cuffHtml = ''
  switch (cfg.style) {
    case 'cloudCuff':
      cuffHtml = `${CLOUD_PUFFS.map(
        ([cx, cy, r]) => `<circle cx="${cx}" cy="${cy}" r="${r}" fill="#ffffff"/>`,
      ).join(
        '',
      )}<path d="M-11.0 10.6 Q-7.4 14.2 -3.2 13.4 Q0 16.0 3.4 13.4 Q7.4 14.2 11.0 10.4" fill="none" stroke="#b9dffb" stroke-width="2.2" ${RL}/><path d="M-11.1 10.8 Q-7.4 14.6 -3.2 13.8 Q0 16.4 3.4 13.8 Q7.4 14.6 11.1 10.6" fill="none" stroke="${INK}" stroke-width="1.25" ${RL}/><path d="M-7.2 7.2 Q-2.4 5.8 2.6 7.0 Q6.2 6.0 8.6 7.8" fill="none" stroke="#d5ecfd" stroke-width="1.2" stroke-linecap="round"/>`
      break
    case 'tekko':
      cuffHtml = `<path d="M-10.2 1.8 Q0 4.2 10.2 1.8 L8.8 11.8 Q0 13.8 -8.8 11.8 Z" fill="#151b2c" stroke="${INK}" stroke-width="1.25" ${RL}/><path d="M-9.6 3.6 L-0.4 7.0 M-9.2 6.8 L-0.8 10.2 M-9.2 6.8 L-0.4 3.6 M-8.8 10.2 L-0.8 7.0" fill="none" stroke="#e03643" stroke-width="1.85" stroke-linecap="round"/><path d="M-10.2 1.8 Q0 4.2 10.2 1.8" fill="none" stroke="#cbd5e1" stroke-width="1.45" ${RL}/><path d="M0.2 3.2 Q5.4 3.2 9.4 1.8 L8.3 10.4 Q4.6 11.8 -0.2 11.4 Z" fill="url(#ninja-silver)" stroke="${INK}" stroke-width="1.25" ${RL}/><path d="M2.4 4.2 L5.8 9.8 M4.8 3.8 L7.4 8.0" fill="none" stroke="#ffffff" stroke-width="1.3" opacity="0.72"/><circle cx="2.0" cy="4.8" r="0.75" fill="#475569"/><circle cx="1.6" cy="9.8" r="0.75" fill="#475569"/><path d="M-8.8 11.0 Q0 13.0 8.8 11.0 L8.2 13.4 Q0 15.2 -8.2 13.4 Z" fill="url(#ninja-crimson)" stroke="${INK}" stroke-width="1.15" ${RL}/><rect x="-1.4" y="10.8" width="6.8" height="4.8" rx="1.8" fill="url(#ninja-silver)" stroke="${INK}" stroke-width="1.15"/><line x1="0.4" y1="12.0" x2="3.2" y2="14.4" stroke="#ffffff" stroke-width="1.0" opacity="0.75"/>`
      break
    case 'stripedCuff':
      cuffHtml = `<path d="${ROLL_CUFF_D}" fill="#fffaf0"/><path d="M-6.2 8.0 L-5.2 12.8 M-0.6 8.6 L0.2 13.4 M5.0 8.2 L5.8 12.8" fill="none" stroke="#d9382c" stroke-width="2.6" stroke-linecap="butt"/><path d="M-10.0 7.4 Q0 9.6 10.0 7.4" fill="none" stroke="#d8cfc0" stroke-width="1.4" ${RL}/><path d="${ROLL_CUFF_D}" fill="none" stroke="${INK}" stroke-width="1.35" ${RL}/>`
      break
    case 'furisode':
      cuffHtml = `<path d="M-10.4 12.2 Q0 14.4 9.8 11.6 L9.0 13.8 Q0 16.0 -9.0 13.8 Z" fill="#fff9ed" stroke="${INK}" stroke-width="1.15" ${RL}/><path d="M-11.8 9.2 Q0 11.6 10.5 8.8 L10.2 12.0 Q0 14.8 -11.0 13.0 Z" fill="#b82c24"/><path d="M-11.8 9.2 Q0 11.6 10.5 8.8" fill="none" stroke="#f5c752" stroke-width="1.7" ${RL}/><path d="M-11.0 13.0 Q0 14.8 10.2 12.0" fill="none" stroke="${INK}" stroke-width="1.25" ${RL}/><g transform="translate(2.2 2.2) scale(0.75)"><circle cx="0" cy="-2.2" r="1.4" fill="#fff8ec"/><circle cx="2.1" cy="-0.7" r="1.4" fill="#fff8ec"/><circle cx="1.3" cy="1.8" r="1.4" fill="#fff8ec"/><circle cx="-1.3" cy="1.8" r="1.4" fill="#fff8ec"/><circle cx="-2.1" cy="-0.7" r="1.4" fill="#fff8ec"/><circle cx="0" cy="0" r="1.0" fill="#f7c852"/></g>`
      break
    case 'flare':
      cuffHtml = `<path d="M-9.8 12.0 Q0 14.2 9.4 11.6 L8.8 13.4 Q0 15.4 -8.8 13.4 Z" fill="#fff8ea" stroke="${INK}" stroke-width="1.1" ${RL}/><path d="M-11.2 9.0 Q0 11.4 10.3 8.8 L10.0 12.0 Q0 14.8 -10.6 12.6 Z" fill="${cfg.cuff}"/>${
        cfg.trim
          ? `<path d="M-11.2 9.0 Q0 11.4 10.3 8.8" fill="none" stroke="${cfg.trim}" stroke-width="1.8" ${RL}/>`
          : ''
      }<path d="M-10.6 12.6 Q0 14.8 10.0 12.0" fill="none" stroke="${INK}" stroke-width="1.2" ${RL}/>`
      break
  }

  const fill = `<g transform="${tf}">${renderPawFill(palette, side)}<circle cx="-1" cy="-2" r="10.2" fill="${cfg.weld ?? cfg.sleeve}"/><path d="${tube}" fill="${cfg.sleeve}"/>${
    armShade ? `<path d="${tube}" fill="${cfg.shade}" opacity="${f2(armShade)}"/>` : ''
  }${cuffHtml}${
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
  cfg: CustomSleeveCfg,
): Pick<Costume25DSlots, 'armOl' | 'armFar' | 'armNear'> {
  const left = renderCustomSleeveArm(-1, ctx, cfg)
  const right = renderCustomSleeveArm(1, ctx, cfg)
  return {
    armOl: left.ol + right.ol,
    armFar: (left.isFar ? left.fill : '') + (right.isFar ? right.fill : ''),
    armNear:
      (!left.isFar ? left.fill + left.seam : '') + (!right.isFar ? right.fill + right.seam : ''),
  }
}

function makeRoundedSil(shoulderHalf: number, absS: number, hemBase: number): string {
  const hemW = hemBase * (1 - 0.1 * absS)
  return `M${f(120 - shoulderHalf)} 172 C${f(120 - shoulderHalf - 2)} 190 ${f(120 - hemW)} 204 ${f(120 - hemW)} 214 C${f(120 - hemW)} 220 ${f(120 - 30)} 222 120 222 C${f(120 + 30)} 222 ${f(120 + hemW)} 220 ${f(120 + hemW)} 214 C${f(120 + hemW)} 204 ${f(120 + shoulderHalf + 2)} 190 ${f(120 + shoulderHalf)} 172 Z`
}

function umeBlossom(
  x: number,
  y: number,
  sc: number,
  petalCol: string,
  centerCol = '#f7c852',
  rot = 0,
): string {
  let pts = ''
  for (let i = 0; i < 5; i++) {
    const a = ((i * 72 - 90) * Math.PI) / 180
    pts += `<circle cx="${f2(Math.cos(a) * 2.5)}" cy="${f2(Math.sin(a) * 2.5)}" r="1.85" fill="${petalCol}"/>`
  }
  return `<g transform="translate(${f(x)} ${f(y)}) rotate(${f(rot)}) scale(${f2(sc)})">${pts}<circle cx="0" cy="0" r="1.25" fill="${centerCol}"/></g>`
}

function camelliaBlossom(fx: number, fy: number, scX: number, scY: number, rot: number): string {
  let outer = ''
  let inner = ''
  for (let i = 0; i < 5; i++) {
    outer += `<g transform="rotate(${i * 72 - 12})">
      <path d="M0 -1 C-5.4 -2.2 -7.4 -9.2 -3.4 -12.6 Q0 -14.2 3.4 -12.6 C7.4 -9.2 5.4 -2.2 0 -1 Z" fill="url(#kimono-coral)" stroke="${INK}" stroke-width="1.65" ${RL}/>
      <path d="M0 -2.4 C-2.4 -4.0 -3.0 -8.2 0 -10.6 C3.0 -8.2 2.4 -4.0 0 -2.4 Z" fill="#ffb8a8" opacity="0.34"/>
    </g>`
    inner += `<g transform="rotate(${i * 72 + 24})">
      <path d="M0 -0.8 C-3.6 -1.8 -4.8 -6.4 -2.0 -8.4 Q0 -9.4 2.0 -8.4 C4.8 -6.4 3.6 -1.8 0 -0.8 Z" fill="#fff9ef" stroke="${INK}" stroke-width="1.3" ${RL}/>
      <path d="M0 -1.8 C-1.4 -3.2 -1.6 -5.8 0 -6.8 C1.6 -5.8 1.4 -3.2 0 -1.8 Z" fill="#f7b7aa" opacity="0.58"/>
    </g>`
  }
  let pollen = ''
  for (let i = 0; i < 6; i++) {
    const a = (i * 60 * Math.PI) / 180
    pollen += `<circle cx="${f2(Math.cos(a) * 2.3)}" cy="${f2(Math.sin(a) * 2.3)}" r="1.2" fill="#ffe680" stroke="#9e6712" stroke-width="0.45"/>`
  }
  return `<g transform="translate(${f(fx)} ${f(fy)}) rotate(${f(rot)}) scale(${f2(scX)} ${f2(scY)})">
    <g transform="translate(-8 -5) rotate(-54)">
      <path d="M0 0 C-4.8 -4.0 -5.2 -12.6 0 -16.2 C5.2 -12.6 4.8 -4.0 0 0 Z" fill="url(#kimono-leaf)" stroke="${INK}" stroke-width="1.7" ${RL}/>
      <path d="M0 -2 V-12.5" stroke="#effbf1" stroke-width="1.1" stroke-linecap="round" opacity="0.72"/>
    </g>
    <g transform="translate(8 5) rotate(126)">
      <path d="M0 0 C-4.4 -3.8 -4.8 -11.6 0 -14.8 C4.8 -11.6 4.4 -3.8 0 0 Z" fill="url(#kimono-leaf)" stroke="${INK}" stroke-width="1.7" ${RL}/>
      <path d="M0 -2 V-11.2" stroke="#effbf1" stroke-width="1.05" stroke-linecap="round" opacity="0.72"/>
    </g>
    ${outer}
    ${inner}
    <circle cx="0" cy="0" r="3.4" fill="#d98f1e" stroke="${INK}" stroke-width="1.1"/>
    ${pollen}
    <circle cx="0" cy="0" r="1.3" fill="#fff8d6"/>
  </g>`
}

function narutomakiPin(x: number, y: number, r: number, rot: number): string {
  let d = ''
  const lobes = 10
  for (let i = 0; i < lobes; i++) {
    const a0 = (i / lobes) * Math.PI * 2
    const am = ((i + 0.5) / lobes) * Math.PI * 2
    const a1 = ((i + 1) / lobes) * Math.PI * 2
    const ri = r * 0.88
    const ro = r * 1.12
    const x0 = Math.cos(a0) * ri
    const y0 = Math.sin(a0) * ri
    const xm = Math.cos(am) * ro
    const ym = Math.sin(am) * ro
    const x1 = Math.cos(a1) * ri
    const y1 = Math.sin(a1) * ri
    d += (i === 0 ? `M${f2(x0)} ${f2(y0)}` : '') + `Q${f2(xm)} ${f2(ym)} ${f2(x1)} ${f2(y1)}`
  }
  d += 'Z'
  return `<g transform="translate(${f(x)} ${f(y)}) rotate(${f(rot)})">
    <path d="${d}" fill="url(#ramen-cream)" stroke="${INK}" stroke-width="2.0" ${RL}/>
    <path d="M0.3 -0.2 C1.8 -0.4 2.3 1.4 0.8 2.2 C-1.4 3.2 -3.4 1.2 -2.8 -1.4 C-2.1 -4.4 1.6 -5.4 4.0 -3.4 C5.6 -2.0 5.4 0.8 4.0 2.4" fill="none" stroke="#f06e8c" stroke-width="1.95" stroke-linecap="round"/>
    <ellipse cx="-2.4" cy="-3.0" rx="2.0" ry="1.0" fill="#ffffff" opacity="0.82" transform="rotate(-32 -2.4 -3.0)"/>
  </g>`
}

function roundedStarPath(rOut: number, rIn: number): string {
  const starPt = (idx: number): readonly [number, number] => {
    const k = ((idx % 10) + 10) % 10
    const a = ((k * 36 - 90) * Math.PI) / 180
    const r = k % 2 === 0 ? rOut : rIn
    return [Math.cos(a) * r, Math.sin(a) * r]
  }
  let d = ''
  for (let i = 0; i < 10; i++) {
    const [x0, y0] = starPt(i + 9)
    const [x1, y1] = starPt(i)
    const [x2, y2] = starPt(i + 1)
    const mx0 = (x0 + x1) * 0.5
    const my0 = (y0 + y1) * 0.5
    const mx1 = (x1 + x2) * 0.5
    const my1 = (y1 + y2) * 0.5
    d += (i === 0 ? `M${f2(mx0)} ${f2(my0)}` : '') + `Q${f2(x1)} ${f2(y1)} ${f2(mx1)} ${f2(my1)}`
  }
  return `${d}Z`
}

const SLEEP_STAR_D = roundedStarPath(18.5, 9.8)

const awan: Costume25DEntry = {
  id: 'awan',
  ears: 'hide',
  hideShadow: true,
  hover: 4,
  ringLight: '#4fa8e0',
  ringDark: '#bae6fd',
  patColors: ['#93c5fd', '#fde68a', '#fbcfe8'],
  viewBox: '-48 -62 336 336',
  defs: `
    ${GOLD_RICH_DEF}
    ${GOLD_GLOW_DEF}
    <radialGradient id="awan-halo" cx="50%" cy="46%" r="52%">
      <stop offset="0%" stop-color="#ffffff" stop-opacity="0.58" />
      <stop offset="56%" stop-color="#bae6fd" stop-opacity="0.22" />
      <stop offset="100%" stop-color="#bae6fd" stop-opacity="0" />
    </radialGradient>
    <linearGradient id="awan-cloud-outer" x1="25%" y1="0%" x2="75%" y2="100%">
      <stop offset="0%" stop-color="#ffffff" />
      <stop offset="58%" stop-color="#eef8ff" />
      <stop offset="100%" stop-color="#c9e6fc" />
    </linearGradient>
    <linearGradient id="awan-cloud-front" x1="20%" y1="0%" x2="80%" y2="100%">
      <stop offset="0%" stop-color="#ffffff" />
      <stop offset="70%" stop-color="#f5fbff" />
      <stop offset="100%" stop-color="#d8eefc" />
    </linearGradient>
    <linearGradient id="awan-lining" x1="0%" y1="0%" x2="0%" y2="100%">
      <stop offset="0%" stop-color="#bfe2fc" />
      <stop offset="100%" stop-color="#8cc4f0" />
    </linearGradient>
    <linearGradient id="awan-body" x1="20%" y1="0%" x2="80%" y2="100%">
      <stop offset="0%" stop-color="#ffffff" />
      <stop offset="56%" stop-color="#edf7ff" />
      <stop offset="100%" stop-color="#cde9fd" />
    </linearGradient>
    <linearGradient id="awan-sky" x1="0%" y1="0%" x2="0%" y2="100%">
      <stop offset="0%" stop-color="#b4defc" />
      <stop offset="100%" stop-color="#80c2f2" />
    </linearGradient>
    <linearGradient id="awan-rainbow" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#ffb8d1" />
      <stop offset="36%" stop-color="#ffe794" />
      <stop offset="70%" stop-color="#a8f0dc" />
      <stop offset="100%" stop-color="#a8d8fa" />
    </linearGradient>
    <linearGradient id="awan-floor-puff" x1="0%" y1="0%" x2="0%" y2="100%">
      <stop offset="0%" stop-color="#ffffff" stop-opacity="0.92" />
      <stop offset="68%" stop-color="#e3f3fe" stop-opacity="0.88" />
      <stop offset="100%" stop-color="#badffb" stop-opacity="0.84" />
    </linearGradient>
    <linearGradient id="awan-star" x1="20%" y1="0%" x2="80%" y2="100%">
      <stop offset="0%" stop-color="#fff8cc" />
      <stop offset="48%" stop-color="#ffd563" />
      <stop offset="100%" stop-color="#e59e24" />
    </linearGradient>
  `,
  render(ctx) {
    const {
      at,
      s,
      absS,
      hCx,
      headRx,
      hBot,
      headYOff,
      headScaleX,
      pitchPx,
      frontShift,
      frontScaleX,
      shoulderHalf,
      hatLagY,
      propAng,
      backLagX,
      patActive,
      surgeEnv,
      shSc,
      night,
      makeHeadPath,
      buildBody,
    } = ctx

    const aura = `${drawNightBackdropStars(at, s, night)}<ellipse class="glow-add" cx="${f(120 - s * 10)}" cy="118" rx="154" ry="140" fill="url(#awan-halo)" opacity="${night ? '0.42' : '0.88'}"/>`
    const headRimLight = night
      ? {
          stroke: '#bae6fd',
          strokeWidth: 3.2,
          transform: `translate(${f(s >= 0 ? -1.8 : 1.8)} -0.6)`,
          opacity: f2(0.18 + surgeEnv * 0.1),
        }
      : null

    const fpFill = night ? '#c8e4fa' : 'url(#awan-floor-puff)'
    const fpStroke = night ? '#7dd3fc' : '#8bc8f0'
    const auraFloor = `
      <ellipse cx="120" cy="227" rx="${f(88 * (0.94 + shSc * 0.06))}" ry="10.5" fill="none" stroke="${night ? '#bae6fd' : '#4fa8e0'}" stroke-width="1.2" stroke-dasharray="4 5" opacity="${night ? '0.28' : '0.24'}" />
      <g transform="translate(120 227) scale(${f2(shSc)} ${f2(0.56 * shSc)})" opacity="${night ? '0.52' : '0.94'}">
        <ellipse cx="0" cy="6" rx="58" ry="11" fill="${night ? '#38bdf8' : '#7cc2f2'}" opacity="${night ? '0.22' : '0.26'}"/>
        ${AWAN_FLOOR_PUFFS.map(([px, py, pr]) => `<circle cx="${px}" cy="${py}" r="${pr}" fill="none" stroke="${fpStroke}" stroke-width="3.2" opacity="0.72"/>`).join('')}
        <ellipse cx="0" cy="3.5" rx="46" ry="9.5" fill="none" stroke="${fpStroke}" stroke-width="3.2" opacity="0.72"/>
        ${AWAN_FLOOR_PUFFS.map(([px, py, pr]) => `<circle cx="${px}" cy="${py}" r="${pr}" fill="${fpFill}"/>`).join('')}
        <ellipse cx="0" cy="3.5" rx="45" ry="9.2" fill="${fpFill}"/>
        <path d="M-36 6 Q0 12 36 6" fill="none" stroke="${night ? '#7dd3fc' : '#b2dcf9'}" stroke-width="3.4" stroke-linecap="round" opacity="0.65"/>
      </g>`

    const bx = -s * 14 + backLagX * 0.5
    const back = `<g transform="translate(${f(120 + bx)} 192)">
      <circle cx="-48" cy="14" r="14" fill="#d9eefe" stroke="${INK}" stroke-width="3.2"/>
      <circle cx="48" cy="14" r="14" fill="#d9eefe" stroke="${INK}" stroke-width="3.2"/>
      <circle cx="-38" cy="4" r="12" fill="#e9f6ff" stroke="${INK}" stroke-width="2.8"/>
      <circle cx="38" cy="4" r="12" fill="#e9f6ff" stroke="${INK}" stroke-width="2.8"/>
    </g>`

    const bW = shoulderHalf
    const hemW = 60 * (1 - 0.1 * absS)
    const sil = `M${f(120 - bW)} 172 C${f(120 - bW - 2)} 190 ${f(120 - hemW - 1)} 203 ${f(120 - hemW)} 211 C${f(120 - hemW)} 221 ${f(120 - hemW * 0.54)} 225 ${f(120 - hemW * 0.36)} 220.4 C${f(120 - hemW * 0.24)} 225 ${f(120 - hemW * 0.06)} 223.5 120 218.8 C${f(120 + hemW * 0.06)} 223.5 ${f(120 + hemW * 0.24)} 225 ${f(120 + hemW * 0.36)} 220.4 C${f(120 + hemW * 0.54)} 225 ${f(120 + hemW)} 221 ${f(120 + hemW)} 211 C${f(120 + hemW + 1)} 203 ${f(120 + bW + 2)} 190 ${f(120 + bW)} 172 Z`
    const body = buildBody(
      sil,
      `<path d="${sil}" fill="url(#awan-body)"/>
      <g transform="translate(${f(frontShift)} 0) translate(120 196) scale(${f2(frontScaleX)} 1) translate(-120 -196)">
        <path d="M54 205 Q120 214 186 205 L188 226 H52 Z" fill="url(#awan-sky)"/>
        <path d="M58 212 Q120 220 182 212" fill="none" stroke="#ffb8d1" stroke-width="2.2" opacity="0.85"/>
        <path d="M58 214.6 Q120 222.6 182 214.6" fill="none" stroke="#ffe794" stroke-width="2.2" opacity="0.90"/>
        <path d="M58 217.2 Q120 225.2 182 217.2" fill="none" stroke="#a8f0dc" stroke-width="2.2" opacity="0.85"/>
        <path d="M54 170 H186 L184 200 C179 211 163 214 153 206 C145 216 128 216 120 206 C112 216 95 216 87 206 C77 214 61 211 56 200 Z" fill="url(#awan-cloud-front)" stroke="${INK}" stroke-width="1.9" ${RL}/>
        <path d="M62 204 C69 210 80 209 86 203 M91 205 C98 212 111 212 118 204 M122 204 C129 212 142 212 149 205 M154 203 C160 209 171 210 178 204" fill="none" stroke="#b8dffb" stroke-width="2.6" stroke-linecap="round" opacity="0.78"/>
        <path d="M84 185 Q76 192 78 200 M156 185 Q164 192 162 200" fill="none" stroke="#ffffff" stroke-width="3.4" stroke-linecap="round" opacity="0.82"/>
        ${fourStar(96, 198, 2.8, '#f6c752', 'none', 0, 0.92)}
        ${fourStar(144, 198, 2.8, '#f6c752', 'none', 0, 0.92)}
      </g>`,
      '#5ea3dc',
      { ...BATCH_BODY_OPTS, neckOp: 0.18, rimBase: 0.05 },
    )

    const colX = 120 + frontShift * 0.68
    const collarFront = `
      <g transform="translate(120 ${f(176 + pitchPx * 0.18)})">
        ${AWAN_RUFF.map(([rx, ry, rr]) => `<circle cx="${f(rx * (1 - 0.1 * absS))}" cy="${ry}" r="${rr}" fill="none" stroke="${INK}" stroke-width="4.4"/>`).join('')}
        ${AWAN_RUFF.map(([rx, ry, rr]) => `<circle cx="${f(rx * (1 - 0.1 * absS))}" cy="${ry}" r="${rr}" fill="url(#awan-cloud-front)"/>`).join('')}
        <path d="M-36 3.5 Q-20 11 -6 11.5 Q9 12 24 10.5 Q34 8 40 3" fill="none" stroke="#b9dffb" stroke-width="2.4" stroke-linecap="round" opacity="0.72"/>
      </g>
      <g transform="translate(${f(colX)} ${f(183 + pitchPx * 0.18)})">
        <g transform="rotate(${f(propAng * 0.25)})">
          <path d="M-2 2 C-6 8 -10 13 -12 17 L-6.5 14.5 L-4 18.5 C-2.5 13 -1 8 0 3 Z" fill="url(#awan-rainbow)" stroke="${INK}" stroke-width="1.6" ${RL}/>
          <path d="M2 2 C6 8 10 13 12 17 L6.5 14.5 L4 18.5 C2.5 13 1 8 0 3 Z" fill="url(#awan-rainbow)" stroke="${INK}" stroke-width="1.6" ${RL}/>
        </g>
        <path d="M0 0 C-7 -8 -17 -5.5 -14.5 1.8 C-12.5 7.5 -5 5.2 0 0 Z" fill="url(#awan-rainbow)" stroke="${INK}" stroke-width="1.75" ${RL}/>
        <path d="M0 0 C7 -8 17 -5.5 14.5 1.8 C12.5 7.5 5 5.2 0 0 Z" fill="url(#awan-rainbow)" stroke="${INK}" stroke-width="1.75" ${RL}/>
        <path d="M-9.5 -2.2 Q-6.2 -3.4 -3.2 -1.2 M9.5 -2.2 Q6.2 -3.4 3.2 -1.2" fill="none" stroke="#ffffff" stroke-width="1.4" stroke-linecap="round" opacity="0.75"/>
        <circle cx="0" cy="0" r="3.9" fill="url(#gold-rich)" stroke="${INK}" stroke-width="1.55"/>
        <circle cx="-1.1" cy="-1.1" r="1.15" fill="#fffdf0" opacity="0.9"/>
      </g>`

    const hx = hCx
    const hy = 122 + headYOff + pitchPx * 0.25
    const ringRx = headRx + 11.5
    const ringRy = 62
    const outerPuffs: (readonly [number, number, number])[] = AWAN_PUFF_SPECS.map(
      ([deg, rm, r]) => {
        const a = (deg * Math.PI) / 180
        const px = hx + Math.cos(a) * ringRx * rm - s * 2.5
        const py = hy - 7 + Math.sin(a) * ringRy * rm
        return [px, py, r * (1 - 0.04 * absS)]
      },
    )
    const earPuffs: readonly (readonly [number, number, number])[] = [
      [hx - 46 * headScaleX + s * 6, hy - 80 + hatLagY * 0.28, 16.2],
      [hx + 46 * headScaleX + s * 6, hy - 80 + hatLagY * 0.28, 16.2],
    ]
    const hoodCore = `M${f(hx - ringRx)} ${f(hy)} C${f(hx - ringRx)} ${f(hy - 50)} ${f(hx - ringRx * 0.56)} ${f(hy - 72)} ${f(hx)} ${f(hy - 72)} C${f(hx + ringRx * 0.56)} ${f(hy - 72)} ${f(hx + ringRx)} ${f(hy - 50)} ${f(hx + ringRx)} ${f(hy)} C${f(hx + ringRx)} ${f(hy + 44)} ${f(hx + ringRx * 0.62)} ${f(hy + 58)} ${f(hx)} ${f(hy + 58)} C${f(hx - ringRx * 0.62)} ${f(hy + 58)} ${f(hx - ringRx)} ${f(hy + 44)} ${f(hx - ringRx)} ${f(hy)} Z`
    const inCx = hx + s * 6.5
    const inRx = headRx + 6.8
    const hoodInner = `M${f(inCx - inRx)} ${f(hy + 2)} C${f(inCx - inRx)} ${f(hy - 42)} ${f(inCx - inRx * 0.56)} ${f(hy - 67)} ${f(inCx)} ${f(hy - 67)} C${f(inCx + inRx * 0.56)} ${f(hy - 67)} ${f(inCx + inRx)} ${f(hy - 42)} ${f(inCx + inRx)} ${f(hy + 2)} C${f(inCx + inRx)} ${f(hy + 44)} ${f(inCx + inRx * 0.64)} ${f(hBot + 2)} ${f(inCx)} ${f(hBot + 2)} C${f(inCx - inRx * 0.64)} ${f(hBot + 2)} ${f(inCx - inRx)} ${f(hy + 44)} ${f(inCx - inRx)} ${f(hy + 2)} Z`

    const hoodBackOl = `
      ${earPuffs.map(([px, py, r]) => `<circle cx="${f(px)}" cy="${f(py)}" r="${f(r)}" fill="none" stroke="${INK}" stroke-width="7.2"/>`).join('')}
      ${outerPuffs.map(([px, py, r]) => `<circle cx="${f(px)}" cy="${f(py)}" r="${f(r)}" fill="none" stroke="${INK}" stroke-width="7.2"/>`).join('')}
      <path d="${hoodCore}" fill="none" stroke="${INK}" stroke-width="7.2" ${RL}/>`

    const headBack = `
      ${earPuffs.map(([px, py, r]) => `<circle cx="${f(px)}" cy="${f(py)}" r="${f(r)}" fill="url(#awan-cloud-outer)"/>`).join('')}
      ${outerPuffs.map(([px, py, r]) => `<circle cx="${f(px)}" cy="${f(py)}" r="${f(r)}" fill="url(#awan-cloud-outer)"/>`).join('')}
      <path d="${hoodCore}" fill="url(#awan-cloud-outer)"/>
      <path d="M${f(hx - ringRx - 6)} ${f(hy + 22)} Q${f(hx - ringRx - 2)} ${f(hy + 40)} ${f(hx - ringRx + 14)} ${f(hy + 44)}" fill="none" stroke="#b5dcf9" stroke-width="4.2" stroke-linecap="round" opacity="0.65"/>
      <path d="M${f(hx + ringRx + 6)} ${f(hy + 22)} Q${f(hx + ringRx + 2)} ${f(hy + 40)} ${f(hx + ringRx - 14)} ${f(hy + 44)}" fill="none" stroke="#b5dcf9" stroke-width="4.2" stroke-linecap="round" opacity="0.65"/>
      ${earPuffs.map(([px, py]) => `<circle cx="${f(px)}" cy="${f(py + 1.5)}" r="7.2" fill="#d9eefe" opacity="0.82"/><ellipse cx="${f(px - 4.5)}" cy="${f(py - 7.5)}" rx="4.2" ry="2.2" fill="#ffffff" opacity="0.88" transform="rotate(-24 ${f(px - 4.5)} ${f(py - 7.5)})"/>`).join('')}
      <path d="${hoodInner}" fill="url(#awan-lining)" stroke="${INK}" stroke-width="2.4" ${RL}/>
      <path d="${hoodInner}" fill="none" stroke="#e6f4ff" stroke-width="1.3" stroke-dasharray="4 5" opacity="0.62"/>
      <path d="${makeHeadPath(0)}" fill="none" stroke="${INK}" stroke-width="6.8" ${RL}/>`

    const hatCastShadow = {
      d: `M${f(hx - 74)} ${f(hy - 32)} Q${f(hx + s * 6)} ${f(hy - 52)} ${f(hx + 74)} ${f(hy - 32)} L${f(hx + 74)} ${f(hy - 72)} L${f(hx - 74)} ${f(hy - 72)} Z`,
      opacity: '0.14',
    }

    const bpx = (u: number) => hx + u * headScaleX + s * 7.0
    const bpy = (v: number) => hy + v + hatLagY * 0.14
    const browScallop = `M${f(bpx(-78))} ${f(bpy(-25))} C${f(bpx(-67))} ${f(bpy(-21))} ${f(bpx(-53))} ${f(bpy(-29))} ${f(bpx(-48))} ${f(bpy(-40))} C${f(bpx(-35))} ${f(bpy(-33))} ${f(bpx(-20))} ${f(bpy(-39))} ${f(bpx(-15.5))} ${f(bpy(-49))} C${f(bpx(-6))} ${f(bpy(-41))} ${f(bpx(6))} ${f(bpy(-41))} ${f(bpx(15.5))} ${f(bpy(-49))} C${f(bpx(20))} ${f(bpy(-39))} ${f(bpx(35))} ${f(bpy(-33))} ${f(bpx(48))} ${f(bpy(-40))} C${f(bpx(53))} ${f(bpy(-29))} ${f(bpx(67))} ${f(bpy(-21))} ${f(bpx(78))} ${f(bpy(-25))}`
    const browShade = `M${f(bpx(-74))} ${f(bpy(-27.5))} C${f(bpx(-64))} ${f(bpy(-24.5))} ${f(bpx(-53))} ${f(bpy(-32))} ${f(bpx(-48))} ${f(bpy(-42))} C${f(bpx(-35))} ${f(bpy(-36))} ${f(bpx(-20))} ${f(bpy(-42))} ${f(bpx(-15.5))} ${f(bpy(-51.5))} C${f(bpx(-6))} ${f(bpy(-43.8))} ${f(bpx(6))} ${f(bpy(-43.8))} ${f(bpx(15.5))} ${f(bpy(-51.5))} C${f(bpx(20))} ${f(bpy(-42))} ${f(bpx(35))} ${f(bpy(-36))} ${f(bpx(48))} ${f(bpy(-42))} C${f(bpx(53))} ${f(bpy(-32))} ${f(bpx(64))} ${f(bpy(-24.5))} ${f(bpx(74))} ${f(bpy(-27.5))}`
    const browFill = `${browScallop} C${f(bpx(78))} ${f(bpy(-60))} ${f(bpx(42))} ${f(bpy(-78))} ${f(hx)} ${f(bpy(-78))} C${f(bpx(-42))} ${f(bpy(-78))} ${f(bpx(-78))} ${f(bpy(-60))} ${f(bpx(-78))} ${f(bpy(-25))} Z`
    const charmX = hx + 44 * headScaleX + s * 10
    const charmY = hy - 54 + hatLagY * 0.2
    const headFront = `
      <path d="${browFill}" fill="url(#awan-cloud-front)"/>
      <path d="${browShade}" fill="none" stroke="#c0e2fc" stroke-width="2.6" ${RL} opacity="0.82"/>
      <path d="${browScallop}" fill="none" stroke="${INK}" stroke-width="2.6" ${RL}/>
      <path d="M${f(hx - 40 + s * 10)} ${f(hy - 68)} Q${f(hx - 12 + s * 10)} ${f(hy - 78)} ${f(hx + 18 + s * 8)} ${f(hy - 75)}" fill="none" stroke="#ffffff" stroke-width="4.8" stroke-linecap="round" opacity="0.92"/>
      <path d="M${f(hx - 54 + s * 10)} ${f(hy - 54)} Q${f(hx - 48 + s * 10)} ${f(hy - 61)} ${f(hx - 42 + s * 10)} ${f(hy - 63)}" fill="none" stroke="#ffffff" stroke-width="3.2" stroke-linecap="round" opacity="0.80"/>
      <g transform="translate(${f(charmX)} ${f(charmY)}) rotate(${f(propAng * 0.35 + Math.sin(at * 2.4) * 3)})">
        <circle cx="0" cy="0" r="2.2" fill="url(#gold-rich)" stroke="${INK}" stroke-width="1.1"/>
        <line x1="0" y1="2" x2="0" y2="8.5" stroke="#eab64d" stroke-width="1.3" stroke-linecap="round"/>
        ${fourStar(0, 11, 4.6, 'url(#gold-rich)', INK, 1.25, 1)}
      </g>`

    const bcX = 246 - s * 16 + backLagX * 0.35
    const bcY = 66 + Math.sin(at * 1.8) * 6.0 - surgeEnv * 4.5
    const babyCloud = `<g transform="translate(${f(bcX)} ${f(bcY)})">
      <circle cx="-12" cy="4" r="9.5" fill="none" stroke="${INK}" stroke-width="4.8"/>
      <circle cx="-3" cy="-2" r="11.5" fill="none" stroke="${INK}" stroke-width="4.8"/>
      <circle cx="9" cy="-0.5" r="10.2" fill="none" stroke="${INK}" stroke-width="4.8"/>
      <circle cx="15" cy="5.5" r="7.8" fill="none" stroke="${INK}" stroke-width="4.8"/>
      <rect x="-13" y="4" width="29" height="9.2" rx="4.6" fill="none" stroke="${INK}" stroke-width="4.8"/>
      <circle cx="-12" cy="4" r="9.5" fill="url(#awan-cloud-front)"/>
      <circle cx="-3" cy="-2" r="11.5" fill="url(#awan-cloud-front)"/>
      <circle cx="9" cy="-0.5" r="10.2" fill="url(#awan-cloud-front)"/>
      <circle cx="15" cy="5.5" r="7.8" fill="url(#awan-cloud-front)"/>
      <rect x="-13" y="4" width="29" height="9.2" rx="4.6" fill="url(#awan-cloud-front)"/>
      <path d="M-14 10.6 Q1 13.8 16 10.6" fill="none" stroke="#b9dffb" stroke-width="2.4" stroke-linecap="round"/>
      ${
        patActive
          ? `<path d="M-5.5 4.2 Q-3.5 1.8 -1.5 4.2 M3.5 4.2 Q5.5 1.8 7.5 4.2" fill="none" stroke="${INK}" stroke-width="1.6" stroke-linecap="round"/>`
          : `<path d="M-5.5 3.6 Q-3.5 5.4 -1.5 3.6 M3.5 3.6 Q5.5 5.4 7.5 3.6" fill="none" stroke="${INK}" stroke-width="1.5" stroke-linecap="round"/>`
      }
      <circle cx="-7.2" cy="6.2" r="2.0" fill="#ffb8cf" opacity="0.72"/>
      <circle cx="9.2" cy="6.2" r="2.0" fill="#ffb8cf" opacity="0.72"/>
    </g>`

    const stX = -2 - s * 14 + backLagX * 0.35
    const stY = 104 + Math.sin(at * 1.65 + 1.8) * 6.5 - surgeEnv * 4.5
    const stRot = -10 + Math.sin(at * 1.3) * 5 + propAng * 0.25
    const sleepStar = `<g transform="translate(${f(stX)} ${f(stY)}) rotate(${f(stRot)})">
      <circle class="glow-add" cx="0" cy="0" r="${f(23 + surgeEnv * 5)}" fill="url(#gold-glow)" opacity="${f2(night ? 0.88 : 0.65)}"/>
      <path d="${SLEEP_STAR_D}" fill="url(#awan-star)" stroke="${INK}" stroke-width="2.3" ${RL}/>
      <path d="M-4 -10 Q0 -13 4 -9" fill="none" stroke="#fffef2" stroke-width="2.0" stroke-linecap="round" opacity="0.82"/>
      ${
        patActive
          ? `<path d="M-5.2 0.8 Q-3.4 -1.6 -1.6 0.8 M1.6 0.8 Q3.4 -1.6 5.2 0.8" fill="none" stroke="${INK}" stroke-width="1.6" stroke-linecap="round"/>`
          : `<path d="M-5.2 0.4 Q-3.4 2.2 -1.6 0.4 M1.6 0.4 Q3.4 2.2 5.2 0.4" fill="none" stroke="${INK}" stroke-width="1.5" stroke-linecap="round"/>`
      }
      <circle cx="-6.2" cy="3.0" r="1.8" fill="#ff9fb8" opacity="0.72"/>
      <circle cx="6.2" cy="3.0" r="1.8" fill="#ff9fb8" opacity="0.72"/>
      <circle cx="14" cy="-14" r="1.6" fill="#fff7cc" opacity="${f2(0.55 + 0.35 * Math.sin(at * 2.8))}"/>
      <circle cx="19" cy="-19" r="1.1" fill="#fff7cc" opacity="${f2(0.4 + 0.35 * Math.sin(at * 2.8 + 1.1))}"/>
    </g>`

    const sp1 = fourStar(
      228 - s * 10,
      152 + Math.sin(at * 2.1) * 4,
      4.4,
      '#fff7cc',
      '#eab64d',
      0.9,
      0.72 + 0.2 * Math.sin(at * 2.6),
    )
    const sp2 = fourStar(
      18 - s * 10,
      46 + Math.sin(at * 1.9 + 2) * 4,
      3.8,
      '#ffffff',
      '#7dd3fc',
      0.9,
      0.68 + 0.22 * Math.sin(at * 2.4 + 1),
    )

    return {
      aura,
      auraFloor,
      back,
      hoodBackOl,
      ...body,
      ...renderCustomSleevePair(ctx, AWAN_SLEEVE),
      headBack,
      headFront,
      collarFront,
      orbitBack: sp1 + sp2,
      orbitFront: babyCloud + sleepStar,
      hatCastShadow,
      headRimLight,
    }
  },
}

const kaligraferKana: Costume25DEntry = {
  id: 'kaligrafer-kana',
  ears: 'show',
  ringLight: '#b8862b',
  ringDark: '#f7d170',
  patColors: ['#f6c752', '#e85d4a', '#fff1bf'],
  viewBox: '-40 -52 320 320',
  defs: `
    ${GOLD_RICH_DEF}
    ${GOLD_GLOW_DEF}
    <clipPath id="eboshi-clip"><path id="eboshi-clip-path" d="" /></clipPath>
    <clipPath id="fude-tip-clip"><path d="${FUDE_TIP_D}" /></clipPath>
    <radialGradient id="kali-halo" cx="50%" cy="48%" r="52%">
      <stop offset="0%" stop-color="#fff1c7" stop-opacity="0.38" />
      <stop offset="56%" stop-color="#eab64d" stop-opacity="0.14" />
      <stop offset="100%" stop-color="#eab64d" stop-opacity="0" />
    </radialGradient>
    <linearGradient id="kali-sumi" x1="22%" y1="0%" x2="78%" y2="100%">
      <stop offset="0%" stop-color="#3a3e4c" />
      <stop offset="48%" stop-color="#232631" />
      <stop offset="100%" stop-color="#14161e" />
    </linearGradient>
    <linearGradient id="kali-hakama" x1="0%" y1="0%" x2="0%" y2="100%">
      <stop offset="0%" stop-color="#2d3852" />
      <stop offset="100%" stop-color="#192030" />
    </linearGradient>
    <linearGradient id="kali-lacquer" x1="20%" y1="0%" x2="80%" y2="100%">
      <stop offset="0%" stop-color="#454959" />
      <stop offset="45%" stop-color="#20222b" />
      <stop offset="100%" stop-color="#101117" />
    </linearGradient>
    <linearGradient id="kali-bamboo" x1="0%" y1="0%" x2="0%" y2="100%">
      <stop offset="0%" stop-color="#f2d091" />
      <stop offset="45%" stop-color="#d4a052" />
      <stop offset="100%" stop-color="#9e6d29" />
    </linearGradient>
    <linearGradient id="kali-bristle" x1="0%" y1="15%" x2="100%" y2="85%">
      <stop offset="0%" stop-color="#fffbf0" />
      <stop offset="68%" stop-color="#f5ead3" />
      <stop offset="100%" stop-color="#e3d2b1" />
    </linearGradient>
    <linearGradient id="kali-ink" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#3b3e4f" />
      <stop offset="50%" stop-color="#1b1d26" />
      <stop offset="100%" stop-color="#0d0e14" />
    </linearGradient>
    <linearGradient id="kali-vermilion" x1="0%" y1="0%" x2="0%" y2="100%">
      <stop offset="0%" stop-color="#e84d3d" />
      <stop offset="58%" stop-color="#c93024" />
      <stop offset="100%" stop-color="#911d15" />
    </linearGradient>
  `,
  render(ctx) {
    const {
      at,
      s,
      absS,
      hCx,
      hTop,
      pitchPx,
      frontShift,
      frontScaleX,
      shoulderHalf,
      hatLagY,
      hatLagRot,
      propAng,
      backLagX,
      surgeEnv,
      night,
      buildBody,
    } = ctx

    const ensoOp = (night ? 0.22 : 0.28) + surgeEnv * 0.12 + Math.sin(at * 1.2) * 0.03
    const ensoX = 120 - s * 14
    const aura = `
      ${drawNightBackdropStars(at, s, night)}
      <ellipse class="glow-add" cx="${f(120 - s * 10)}" cy="122" rx="148" ry="134" fill="url(#kali-halo)" opacity="${night ? '0.78' : '0.92'}"/>
      <g transform="translate(${f(ensoX)} 124) rotate(${f(-12 + Math.sin(at * 0.6) * 2)})" opacity="${f2(ensoOp)}">
        <path d="M-82 -56 C-52 -102 18 -114 68 -80 C114 -48 122 22 86 68 C54 108 -10 116 -58 88 C-102 62 -118 4 -94 -40 C-88 -50 -78 -54 -76 -46 C-92 -8 -82 44 -46 68 C-4 96 48 88 76 54 C106 16 100 -42 60 -68 C16 -96 -40 -86 -68 -48 C-74 -40 -86 -48 -82 -56 Z" fill="url(#gold-rich)"/>
      </g>`
    const auraFloor = floorRing(night, '#b8862b', '#f7d170')
    const headRimLight = night
      ? {
          stroke: '#f7d170',
          strokeWidth: 3.2,
          transform: `translate(${f(s >= 0 ? -2.0 : 2.0)} -0.6)`,
          opacity: f2(0.24 + surgeEnv * 0.12),
        }
      : null

    const fx = -s * 18 + backLagX * 0.72
    const fy = 152 - pitchPx * 0.28
    const fRot = -26 + propAng * 0.14 + Math.sin(at * 1.3) * 0.6
    const tasselSway = 26 + propAng * 0.42 + Math.sin(at * 2.3) * 3.5
    const back = `<g transform="translate(${f(118 + fx)} ${f(fy)}) rotate(${f(fRot)})">
      <path d="M-86 -5.2 H80 C82 -5.2 82 5.2 80 5.2 H-86 C-90.5 5.2 -92.5 2.6 -92.5 0 C-92.5 -2.6 -90.5 -5.2 -86 -5.2 Z" fill="url(#kali-bamboo)" stroke="${INK}" stroke-width="3.2" ${RL}/>
      <path d="M-82 -2.0 H74" fill="none" stroke="#fff3d1" stroke-width="1.6" stroke-linecap="round" opacity="0.48"/>
      <path d="M-48 -5.4 Q-46 0 -48 5.4 M-4 -5.4 Q-2 0 -4 5.4 M42 -5.4 Q44 0 42 5.4" fill="none" stroke="#85581d" stroke-width="1.8" stroke-linecap="round"/>
      <path d="M-86 -5.6 H-76 V5.6 H-86 C-90.5 5.6 -92.5 2.8 -92.5 0 C-92.5 -2.8 -90.5 -5.6 -86 -5.6 Z" fill="url(#gold-rich)" stroke="${INK}" stroke-width="2.2" ${RL}/>
      <g transform="translate(-92 0) rotate(${f(tasselSway)})">
        <circle cx="0" cy="0" r="2.6" fill="none" stroke="#f6c752" stroke-width="1.6"/>
        <path d="M0 2.4 C-2.2 6 -4.0 10 -3.6 13.5 H3.6 C4.0 10 2.2 6 0 2.4 Z" fill="url(#kali-vermilion)" stroke="${INK}" stroke-width="1.6" ${RL}/>
        <line x1="-1.2" y1="7" x2="-1.6" y2="12.5" stroke="#ff9d8f" stroke-width="0.9" opacity="0.65"/>
        <line x1="1.2" y1="7" x2="1.6" y2="12.5" stroke="#7a150e" stroke-width="0.9" opacity="0.65"/>
        <circle cx="0" cy="3.2" r="2.0" fill="url(#gold-rich)" stroke="${INK}" stroke-width="1.0"/>
      </g>
      <rect x="64" y="-6.2" width="11" height="12.4" rx="2.4" fill="url(#kali-vermilion)" stroke="${INK}" stroke-width="1.9"/>
      <line x1="69.5" y1="-5.6" x2="69.5" y2="5.6" stroke="#f6c752" stroke-width="1.3"/>
      <path d="M75 -6.0 L96 -10.4 V10.4 L75 6.0 Z" fill="url(#gold-rich)" stroke="${INK}" stroke-width="2.7" ${RL}/>
      <line x1="81" y1="-6.8" x2="81" y2="6.8" stroke="#9e6712" stroke-width="1.2" opacity="0.72"/>
      <line x1="91" y1="-9.0" x2="91" y2="9.0" stroke="#9e6712" stroke-width="1.2" opacity="0.72"/>
      <path d="M78 -3.4 L92 -6.2" fill="none" stroke="#fffbe0" stroke-width="1.6" stroke-linecap="round" opacity="0.78"/>
      <g clip-path="url(#fude-tip-clip)">
        <path d="${FUDE_TIP_D}" fill="url(#kali-bristle)"/>
        <path d="M97 -6.0 Q114 -8.2 128 -3.5 M97 0 Q115 0 132 0 M97 6.0 Q114 8.2 128 3.5" fill="none" stroke="#d4be96" stroke-width="1.15" stroke-linecap="round" opacity="0.72"/>
        <path d="M120 -13 C124 -5 123 5 120 13 L148 12 L148 -12 Z" fill="url(#kali-ink)"/>
        <path d="M124 -6.8 Q133 -5.6 139 -1.8" fill="none" stroke="#ffffff" stroke-width="2.4" stroke-linecap="round" opacity="0.58"/>
        <circle cx="122" cy="-8.6" r="1.4" fill="#ffffff" opacity="0.45"/>
      </g>
      <path d="${FUDE_TIP_D}" fill="none" stroke="${INK}" stroke-width="2.9" ${RL}/>
    </g>`

    const sil = makeRoundedSil(shoulderHalf, absS, 57)
    const body = buildBody(
      sil,
      `<path d="${sil}" fill="url(#kali-hakama)"/>
      <g transform="translate(${f(frontShift)} 0) translate(120 196) scale(${f2(frontScaleX)} 1) translate(-120 -196)">
        <path d="M108 198 L106 224 M115 200 L114 224 M125 200 L126 224 M132 198 L134 224" stroke="#0f1420" stroke-width="1.5" opacity="0.72"/>
        <path d="M98 169 H142 L134 202 H106 Z" fill="#fffaf0"/>
        <path d="M142 170 L116 196 L123 196 L146 172 Z" fill="#f5ead4" stroke="${INK}" stroke-width="1.5" ${RL}/>
        <path d="M98 170 L124 196 L117 196 L94 172 Z" fill="#fffdf8" stroke="${INK}" stroke-width="1.6" ${RL}/>
        <path d="M103 171 L122 190" fill="none" stroke="#c93024" stroke-width="2.0" stroke-linecap="round"/>
        <path d="M98 197 Q120 203 142 197 L142 206 Q120 212 98 206 Z" fill="#23304f" stroke="${INK}" stroke-width="1.5"/>
        <path d="M100 200.5 Q120 206 140 200.5" fill="none" stroke="#f6c752" stroke-width="1.5" stroke-dasharray="4 3"/>
        <path d="M56 169 H99 L110 224 H56 Z" fill="url(#kali-sumi)" stroke="${INK}" stroke-width="2.0" ${RL}/>
        <path d="M184 169 H141 L130 224 H184 Z" fill="url(#kali-sumi)" stroke="${INK}" stroke-width="2.0" ${RL}/>
        <path d="M99 169 L105 169 L115 224 L109 224 Z" fill="url(#gold-rich)" stroke="${INK}" stroke-width="1.35" ${RL}/>
        <path d="M141 169 L135 169 L125 224 L131 224 Z" fill="url(#gold-rich)" stroke="${INK}" stroke-width="1.35" ${RL}/>
        <path d="M58 218.5 Q84 221 108 220.5 M132 220.5 Q156 221 182 218.5" fill="none" stroke="#f6c752" stroke-width="2.2" stroke-linecap="round"/>
        ${umeBlossom(88, 189, 1.05, '#f6c752', '#c93024', 10)}
        ${umeBlossom(152, 189, 1.05, '#f6c752', '#c93024', -10)}
        <circle cx="80" cy="209" r="1.4" fill="#f6c752" opacity="0.72"/>
        <circle cx="96" cy="213" r="1.1" fill="#fff2c2" opacity="0.68"/>
        <circle cx="160" cy="209" r="1.4" fill="#f6c752" opacity="0.72"/>
        <circle cx="144" cy="213" r="1.1" fill="#fff2c2" opacity="0.68"/>
        <path d="M107 192 Q120 196.5 133 192" fill="none" stroke="#2d3b5e" stroke-width="4.2" stroke-linecap="round"/>
        <path d="M107 192 Q120 196.5 133 192" fill="none" stroke="#f6c752" stroke-width="1.6" stroke-dasharray="3 2.5" stroke-linecap="round"/>
        <rect x="115" y="188.2" width="10" height="9.2" rx="2.2" fill="url(#gold-rich)" stroke="${INK}" stroke-width="1.5"/>
        <rect x="117.2" y="190.4" width="5.6" height="4.8" rx="1.0" fill="#c93024"/>
        <path d="M118.6 192.2 H121.4 M120 191.4 V194.2" stroke="#fff5d6" stroke-width="0.95" stroke-linecap="round"/>
      </g>`,
      '#0d0e14',
      BATCH_BODY_OPTS,
    )

    const ex = hCx + s * 16 - 2
    const ey = hTop + 5 + hatLagY * 0.42
    const eRot = -8 + s * 6 + hatLagRot * 0.44
    const hatCastShadow = {
      d: `M${f(ex - 26)} ${f(ey + 2)} Q${f(ex)} ${f(ey + 11)} ${f(ex + 26)} ${f(ey + 2)} Q${f(ex)} ${f(ey + 5)} ${f(ex - 26)} ${f(ey + 2)} Z`,
      opacity: '0.24',
    }
    const headFront = `<g transform="translate(${f(ex)} ${f(ey)}) rotate(${f(eRot)}) scale(${f2(frontScaleX)} 1)">
      <g clip-path="url(#eboshi-clip)">
        <path d="${EBOSHI_D}" fill="url(#kali-lacquer)"/>
        <path d="M-12 -2 C-12 -14 -7 -26 2 -34 M2 -2 C2 -13 6 -24 14 -30" fill="none" stroke="#0d0e14" stroke-width="2.0" opacity="0.65"/>
        <path d="M-16 -10 C-15 -22 -8 -31 2 -35 C10 -38 15 -34 17 -28" fill="none" stroke="#9aa3bd" stroke-width="3.6" stroke-linecap="round" opacity="0.34"/>
        <path d="M18 -18 Q6 -16 -4 -22" fill="none" stroke="#5f667d" stroke-width="1.6" stroke-linecap="round" opacity="0.45"/>
      </g>
      <path d="${EBOSHI_D}" fill="none" stroke="${INK}" stroke-width="2.9" ${RL}/>
      <path d="M-22 -2 Q0 4.5 22 -2 L22.5 2.5 Q0 9 -22.5 2.5 Z" fill="url(#gold-rich)" stroke="${INK}" stroke-width="1.6" ${RL}/>
      <path d="M-22.5 0.5 Q0 7 22.5 0.5" fill="none" stroke="#c93024" stroke-width="2.1" stroke-linecap="round"/>
      ${umeBlossom(8, -11, 0.92, '#f6c752', '#c93024', 12)}
      <g transform="translate(-14 3.2) rotate(${f(propAng * 0.25)})">
        <path d="M-1 1 Q-6 7 -8 12 M1 1 Q-1 8 1 13" fill="none" stroke="#c93024" stroke-width="2.1" stroke-linecap="round"/>
        <circle cx="-8" cy="12.5" r="1.5" fill="#f6c752" stroke="${INK}" stroke-width="0.9"/>
        <circle cx="1" cy="13.5" r="1.5" fill="#f6c752" stroke="${INK}" stroke-width="0.9"/>
        <circle cx="0" cy="0" r="2.6" fill="url(#kali-vermilion)" stroke="${INK}" stroke-width="1.2"/>
        <circle cx="0" cy="0" r="1.0" fill="#fff2be"/>
      </g>
    </g>`

    let orbitBack = ''
    let orbitFront = ''
    for (let i = 0; i < 3; i++) {
      const a = at * 0.45 + i * 2.15 + 0.6
      const ox = 120 + Math.sin(a) * (126 + (i % 2) * 14)
      const oz = Math.cos(a)
      const oy = 96 + i * 34 + Math.sin(at * 1.4 + i * 1.9) * 6
      const tw = 0.65 + 0.35 * Math.sin(at * 2.5 + i * 1.6)
      const sp = `<g transform="translate(${f(ox)} ${f(oy)}) scale(${f2(tw * (0.76 + (oz + 1) * 0.14))})" opacity="${f2((oz < 0 ? 0.5 : 0.8) * (0.85 + surgeEnv * 0.15))}">
        <circle class="glow-add" cx="0" cy="0" r="9.5" fill="url(#gold-glow)"/>
        ${fourStar(0, 0, i === 0 ? 5.2 : 4.0, '#fff4c2', 'none', 0, 0.92)}
      </g>`
      if (oz < 0) orbitBack += sp
      else orbitFront += sp
    }

    return {
      aura,
      auraFloor,
      back,
      ...body,
      ...renderCustomSleevePair(ctx, KALI_SLEEVE),
      headFront,
      orbitBack,
      orbitFront,
      hatCastShadow,
      headRimLight,
      clipPaths: { 'eboshi-clip-path': EBOSHI_D },
    }
  },
}

const ninja: Costume25DEntry = {
  id: 'ninja',
  ears: 'hide',
  ringLight: '#4b5580',
  ringDark: '#c7d2fe',
  patColors: ['#e6434e', '#cbd5e1', '#a5b4fc'],
  viewBox: '-50 -64 340 340',
  defs: `
    ${GOLD_RICH_DEF}
    <clipPath id="hachi-plate-clip"><rect x="-26" y="-8.5" width="52" height="17" rx="4.8" /></clipPath>
    <radialGradient id="ninja-halo" cx="50%" cy="46%" r="52%">
      <stop offset="0%" stop-color="#dbe4ff" stop-opacity="0.34" />
      <stop offset="58%" stop-color="#8b9bd1" stop-opacity="0.12" />
      <stop offset="100%" stop-color="#8b9bd1" stop-opacity="0" />
    </radialGradient>
    <linearGradient id="ninja-indigo" x1="20%" y1="0%" x2="80%" y2="100%">
      <stop offset="0%" stop-color="#3f4c75" />
      <stop offset="48%" stop-color="#232c4a" />
      <stop offset="100%" stop-color="#111629" />
    </linearGradient>
    <linearGradient id="ninja-hood" x1="22%" y1="0%" x2="78%" y2="100%">
      <stop offset="0%" stop-color="#4b5a8a" />
      <stop offset="46%" stop-color="#253052" />
      <stop offset="100%" stop-color="#12182b" />
    </linearGradient>
    <linearGradient id="ninja-vest" x1="20%" y1="0%" x2="80%" y2="100%">
      <stop offset="0%" stop-color="#29314d" />
      <stop offset="55%" stop-color="#181e33" />
      <stop offset="100%" stop-color="#0d111f" />
    </linearGradient>
    <linearGradient id="ninja-steel" x1="0%" y1="0%" x2="0%" y2="100%">
      <stop offset="0%" stop-color="#373e52" />
      <stop offset="46%" stop-color="#1c202e" />
      <stop offset="100%" stop-color="#0d0f17" />
    </linearGradient>
    <linearGradient id="ninja-crimson" x1="0%" y1="0%" x2="0%" y2="100%">
      <stop offset="0%" stop-color="#eb4652" />
      <stop offset="52%" stop-color="#c22432" />
      <stop offset="100%" stop-color="#82141e" />
    </linearGradient>
    <linearGradient id="ninja-crimson-deep" x1="0%" y1="0%" x2="0%" y2="100%">
      <stop offset="0%" stop-color="#c42533" />
      <stop offset="55%" stop-color="#8c1520" />
      <stop offset="100%" stop-color="#5c0c14" />
    </linearGradient>
    <linearGradient id="ninja-silver" x1="12%" y1="0%" x2="88%" y2="100%">
      <stop offset="0%" stop-color="#ffffff" />
      <stop offset="28%" stop-color="#dbe4ef" />
      <stop offset="60%" stop-color="#94a3b8" />
      <stop offset="86%" stop-color="#e2e8f0" />
      <stop offset="100%" stop-color="#cbd5e1" />
    </linearGradient>
    <linearGradient id="ninja-scroll" x1="0%" y1="0%" x2="0%" y2="100%">
      <stop offset="0%" stop-color="#fffaf0" />
      <stop offset="52%" stop-color="#ebd9b7" />
      <stop offset="100%" stop-color="#c2a776" />
    </linearGradient>
    <linearGradient id="ninja-leaf" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#548c8a" />
      <stop offset="100%" stop-color="#274e52" />
    </linearGradient>
    <radialGradient id="ninja-poof" cx="38%" cy="34%" r="68%">
      <stop offset="0%" stop-color="#fffef9" />
      <stop offset="68%" stop-color="#f7f1e3" />
      <stop offset="100%" stop-color="#e3d8c1" />
    </radialGradient>
  `,
  render(ctx) {
    const {
      at,
      s,
      absS,
      hCx,
      headRx,
      hBot,
      headYOff,
      headScaleX,
      pitchPx,
      frontShift,
      frontScaleX,
      shoulderHalf,
      hatLagY,
      hatLagRot,
      propAng,
      backLagX,
      patActive,
      patElapsed,
      surgeEnv,
      still,
      reducedMotion,
      night,
      makeHeadPath,
      buildBody,
    } = ctx
    const calm = still || reducedMotion

    const leafFill = night ? '#6fa8a6' : 'url(#ninja-leaf)'
    const leafVein = night ? '#d6f0ef' : '#a8d1cf'
    const orbitBack = NINJA_LEAVES.map(([xBase, ph, spd, drift, sc, seed]) => {
      const u = (ph + at * spd) % 1
      const lx = 120 + xBase + Math.sin(at * 0.95 + seed) * drift - u * 28 - s * 10
      const ly = -46 + u * 268
      const lRot = -28 + Math.sin(at * 1.4 + seed) * 24 + at * 18
      const op = Math.sin(u * Math.PI) * (night ? 0.56 : 0.62)
      return `<g transform="translate(${f(lx)} ${f(ly)}) rotate(${f(lRot)}) scale(${f2(sc)})" opacity="${f2(op)}">
        <path d="M-11 0 C-5 -4.2 5 -4.2 12 0 C5 4.2 -5 4.2 -11 0 Z" fill="${leafFill}" stroke="${night ? '#233b42' : '#1b3438'}" stroke-width="1.0"/>
        <path d="M-9 0 H10" stroke="${leafVein}" stroke-width="0.85" stroke-linecap="round" opacity="0.72"/>
      </g>`
    }).join('')

    const moonMotes = NINJA_MOON_MOTES.map(([mx, my, ph, r]) => {
      const op = (0.28 + 0.28 * Math.sin(at * 1.8 + ph)) * (night ? 1.0 : 0.85)
      return `<circle cx="${f(mx - s * 8)}" cy="${f(my + Math.sin(at * 1.2 + ph) * 5)}" r="${r}" fill="${night ? '#e0e7ff' : '#94a3b8'}" opacity="${f2(op)}"/>`
    }).join('')

    const aura = `${drawNightBackdropStars(at, s, night)}<ellipse class="glow-add" cx="${f(120 - s * 10)}" cy="118" rx="146" ry="134" fill="url(#ninja-halo)" opacity="${night ? '0.68' : '0.80'}"/>${moonMotes}`
    const auraFloor = floorRing(night, '#4b5580', '#c7d2fe')
    const headRimLight = night
      ? {
          stroke: '#c7d2fe',
          strokeWidth: 3.2,
          transform: `translate(${f(s >= 0 ? -2.0 : 2.0)} -0.6)`,
          opacity: f2(0.26 + surgeEnv * 0.12),
        }
      : null

    const windFreq = patActive ? 13.5 : 3.0
    const windAmp = patActive ? 11.5 : 5.2
    const whip = calm ? 0 : propAng * 0.28
    const wind1 = (calm ? 0 : Math.sin(at * windFreq) * windAmp) + whip * 0.45
    const wind2 = (calm ? 0 : Math.sin(at * windFreq + 1.45) * (windAmp * 0.92)) + whip * 0.35

    const bx = -s * 16 + backLagX * 0.62
    const nx = 118 + bx
    const ny = 144 - pitchPx * 0.24
    const nRot = -31 + propAng * 0.1 + Math.sin(at * 1.2) * 0.5
    const tasselRot = 31 + propAng * 0.42 + Math.sin(at * 2.4) * 3.5

    const scX = 120 + bx * 0.85
    const scY = 183 - pitchPx * 0.24
    const scRot = 8 + propAng * 0.08

    const s1X = 274 - s * 10 + backLagX * 0.5
    const s1Y = 134 + wind1
    const s2X = 252 - s * 12 + backLagX * 0.55
    const s2Y = 160 + wind2

    const back = `
      <g transform="translate(${f(nx)} ${f(ny)}) rotate(${f(nRot)})">
        <rect x="-106" y="-5.6" width="206" height="11.2" rx="1.8" fill="url(#ninja-steel)" stroke="${INK}" stroke-width="3.2"/>
        <path d="M-101 -2.4 H92" fill="none" stroke="#8592b3" stroke-width="1.4" stroke-linecap="round" opacity="0.38"/>
        <rect x="-106" y="-6.0" width="11" height="12.0" rx="1.6" fill="url(#ninja-silver)" stroke="${INK}" stroke-width="2.1"/>
        <line x1="-100.5" y1="-4.2" x2="-100.5" y2="4.2" stroke="#475569" stroke-width="1.1"/>
        <rect x="-91" y="-6.4" width="13" height="12.8" rx="1.8" fill="url(#ninja-silver)" stroke="${INK}" stroke-width="1.75"/>
        <path d="M-88 -5.6 L-84 5.6 M-84 -5.6 L-80 5.6 M-88 5.6 L-84 -5.6 M-84 5.6 L-80 -5.6" stroke="#475569" stroke-width="1.05" opacity="0.72"/>
        <g transform="translate(-84.5 6.0) rotate(${f(tasselRot)})">
          <path d="M0 0 C-2.2 4.5 -3.6 9.5 -3.2 13.0 H3.2 C3.6 9.5 2.2 4.5 0 0 Z" fill="url(#ninja-crimson)" stroke="${INK}" stroke-width="1.6" ${RL}/>
          <circle cx="0" cy="1.8" r="1.9" fill="url(#ninja-silver)" stroke="${INK}" stroke-width="1.0"/>
        </g>
        <rect x="93" y="-6.4" width="8.5" height="12.8" rx="1.4" fill="url(#ninja-silver)" stroke="${INK}" stroke-width="2.0"/>
        <polygon points="101,-13.5 110,-15.5 113,13.5 104,15.5" fill="url(#ninja-silver)" stroke="${INK}" stroke-width="2.8" ${RL}/>
        <polygon points="104,-10.2 108.2,-11.2 110.2,10.2 106,11.2" fill="none" stroke="#64748b" stroke-width="1.15" opacity="0.75"/>
        <line x1="104.5" y1="-9" x2="108.5" y2="2" stroke="#ffffff" stroke-width="1.8" stroke-linecap="round" opacity="0.72"/>
        <rect x="111" y="-5.6" width="33" height="11.2" rx="2.0" fill="url(#ninja-crimson)" stroke="${INK}" stroke-width="2.8"/>
        <path d="M115 0 L119.5 -3.6 L124 0 L119.5 3.6 Z M124 0 L128.5 -3.6 L133 0 L128.5 3.6 Z M133 0 L137.5 -3.6 L142 0 L137.5 3.6 Z" fill="#171d2e" stroke="#6e111a" stroke-width="0.95"/>
        <circle cx="119.5" cy="0" r="0.9" fill="#cbd5e1" opacity="0.75"/>
        <circle cx="128.5" cy="0" r="0.9" fill="#cbd5e1" opacity="0.75"/>
        <circle cx="137.5" cy="0" r="0.9" fill="#cbd5e1" opacity="0.75"/>
        <rect x="142" y="-6.0" width="9.5" height="12.0" rx="2.0" fill="url(#ninja-silver)" stroke="${INK}" stroke-width="2.2"/>
        <circle cx="153.2" cy="0" r="2.8" fill="none" stroke="${INK}" stroke-width="3.2"/>
        <circle cx="153.2" cy="0" r="2.8" fill="none" stroke="#e2e8f0" stroke-width="1.5"/>
      </g>
      <g transform="translate(${f(scX)} ${f(scY)}) rotate(${f(scRot)})">
        <rect x="-89" y="-10.5" width="178" height="21" rx="4.5" fill="url(#ninja-scroll)" stroke="${INK}" stroke-width="3.0"/>
        <path d="M-82 -5.0 H82" fill="none" stroke="#ffffff" stroke-width="2.0" stroke-linecap="round" opacity="0.58"/>
        <path d="M-80 4.8 H80" fill="none" stroke="#ad905e" stroke-width="1.35" opacity="0.68"/>
        <rect x="-77" y="-11.3" width="8.2" height="22.6" rx="1.6" fill="url(#ninja-crimson)" stroke="${INK}" stroke-width="1.7"/>
        <line x1="-72.9" y1="-10.2" x2="-72.9" y2="10.2" stroke="#f6c752" stroke-width="1.15" opacity="0.88"/>
        <rect x="68.8" y="-11.3" width="8.2" height="22.6" rx="1.6" fill="url(#ninja-crimson)" stroke="${INK}" stroke-width="1.7"/>
        <line x1="72.9" y1="-10.2" x2="72.9" y2="10.2" stroke="#f6c752" stroke-width="1.15" opacity="0.88"/>
        <rect x="-95" y="-12.0" width="11.5" height="24.0" rx="3.2" fill="url(#gold-rich)" stroke="${INK}" stroke-width="2.5"/>
        <rect x="-93" y="-8.8" width="4.2" height="17.6" rx="1.5" fill="#1a223b"/>
        <rect x="83.5" y="-12.0" width="11.5" height="24.0" rx="3.2" fill="url(#gold-rich)" stroke="${INK}" stroke-width="2.5"/>
        <rect x="88.8" y="-8.8" width="4.2" height="17.6" rx="1.5" fill="#1a223b"/>
      </g>
      <g>
        <path d="M144 176 C${f(178 - s * 6)} ${f(178 - wind2 * 0.35)} ${f(212 - s * 10)} ${f(152 + wind2 * 0.55)} ${f(s2X)} ${f(s2Y)} L${f(s2X - 13)} ${f(s2Y + 5.5)} L${f(s2X - 5)} ${f(s2Y + 13.5)} C${f(212 - s * 10)} ${f(169 + wind2 * 0.45)} ${f(176 - s * 6)} ${f(192 - wind2 * 0.2)} 140 187 Z" fill="url(#ninja-crimson-deep)" stroke="${INK}" stroke-width="2.8" ${RL}/>
        <path d="M158 182 C${f(188 - s * 8)} ${f(182 - wind2 * 0.25)} ${f(214 - s * 10)} ${f(164 + wind2 * 0.42)} ${f(s2X - 12)} ${f(s2Y + 8.5)}" fill="none" stroke="#f6c752" stroke-width="1.2" stroke-linecap="round" opacity="0.58"/>
        <path d="M148 171 C${f(184 - s * 6)} ${f(168 - wind1 * 0.42)} ${f(224 - s * 10)} ${f(124 + wind1 * 0.58)} ${f(s1X)} ${f(s1Y)} L${f(s1X - 15)} ${f(s1Y + 7.5)} L${f(s1X - 5)} ${f(s1Y + 16.5)} C${f(222 - s * 10)} ${f(144 + wind1 * 0.48)} ${f(184 - s * 6)} ${f(184 - wind1 * 0.25)} 144 184 Z" fill="url(#ninja-crimson)" stroke="${INK}" stroke-width="3.0" ${RL}/>
        <path d="M156 174 C${f(188 - s * 7)} ${f(171 - wind1 * 0.36)} ${f(226 - s * 10)} ${f(130 + wind1 * 0.5)} ${f(s1X - 14)} ${f(s1Y + 3.5)}" fill="none" stroke="#ff8a94" stroke-width="2.0" stroke-linecap="round" opacity="0.56"/>
        <path d="M158 180 C${f(190 - s * 7)} ${f(179 - wind1 * 0.24)} ${f(224 - s * 10)} ${f(140 + wind1 * 0.42)} ${f(s1X - 10)} ${f(s1Y + 11.5)}" fill="none" stroke="#f6c752" stroke-width="1.35" stroke-linecap="round" opacity="0.72"/>
      </g>`

    const tabiLX = 120 - 21 * frontScaleX + frontShift * 0.5
    const tabiRX = 120 + 21 * frontScaleX + frontShift * 0.5
    const tabiLift = patActive ? Math.sin(patElapsed * 15) * 1.4 : 0
    const tabiL = `M${f(tabiLX - 11.5)} ${f(212 + tabiLift)} H${f(tabiLX + 11.5)} L${f(tabiLX + 13.0)} ${f(220.0 + tabiLift)} C${f(tabiLX + 13.2)} ${f(224.2 + tabiLift)} ${f(tabiLX + 7.5)} ${f(224.6 + tabiLift)} ${f(tabiLX + 5.2)} ${f(223.6 + tabiLift)} C${f(tabiLX + 3.6)} ${f(224.8 + tabiLift)} ${f(tabiLX - 11.8)} ${f(224.6 + tabiLift)} ${f(tabiLX - 12.6)} ${f(220.0 + tabiLift)} Z`
    const tabiR = `M${f(tabiRX - 11.5)} ${f(212 - tabiLift)} H${f(tabiRX + 11.5)} L${f(tabiRX + 12.6)} ${f(220.0 - tabiLift)} C${f(tabiRX + 11.8)} ${f(224.6 - tabiLift)} ${f(tabiRX - 3.6)} ${f(224.8 - tabiLift)} ${f(tabiRX - 5.2)} ${f(223.6 - tabiLift)} C${f(tabiRX - 7.5)} ${f(224.6 - tabiLift)} ${f(tabiRX - 13.2)} ${f(224.2 - tabiLift)} ${f(tabiRX - 13.0)} ${f(220.0 - tabiLift)} Z`
    const tabiOl = `<path d="${tabiL}" fill="none" stroke="${INK}" stroke-width="7.0" ${RL}/><path d="${tabiR}" fill="none" stroke="${INK}" stroke-width="7.0" ${RL}/>`
    const bodyUnder = `
      <g>
        <path d="${tabiL}" fill="#141a2b"/>
        <path d="M${f(tabiLX - 11.4)} ${f(219.8 + tabiLift)} Q${f(tabiLX)} ${f(221.5 + tabiLift)} ${f(tabiLX + 11.4)} ${f(219.8 + tabiLift)}" fill="none" stroke="#d93240" stroke-width="2.1" stroke-linecap="round"/>
        <path d="M${f(tabiLX + 5.2)} ${f(223.6 + tabiLift)} L${f(tabiLX + 4.4)} ${f(220.6 + tabiLift)}" stroke="#090c14" stroke-width="1.5" stroke-linecap="round"/>
        <path d="M${f(tabiLX - 11.8)} ${f(222.2 + tabiLift)} Q${f(tabiLX)} ${f(223.6 + tabiLift)} ${f(tabiLX + 12.0)} ${f(222.2 + tabiLift)}" fill="none" stroke="#475569" stroke-width="1.0" opacity="0.72"/>
      </g>
      <g>
        <path d="${tabiR}" fill="#141a2b"/>
        <path d="M${f(tabiRX - 11.4)} ${f(219.8 - tabiLift)} Q${f(tabiRX)} ${f(221.5 - tabiLift)} ${f(tabiRX + 11.4)} ${f(219.8 - tabiLift)}" fill="none" stroke="#d93240" stroke-width="2.1" stroke-linecap="round"/>
        <path d="M${f(tabiRX - 5.2)} ${f(223.6 - tabiLift)} L${f(tabiRX - 4.4)} ${f(220.6 - tabiLift)}" stroke="#090c14" stroke-width="1.5" stroke-linecap="round"/>
        <path d="M${f(tabiRX - 12.0)} ${f(222.2 - tabiLift)} Q${f(tabiRX)} ${f(223.6 - tabiLift)} ${f(tabiRX + 11.8)} ${f(222.2 - tabiLift)}" fill="none" stroke="#475569" stroke-width="1.0" opacity="0.72"/>
      </g>`

    const bW = shoulderHalf
    const hemW = 55 * (1 - 0.1 * absS)
    const sil = `M${f(120 - bW)} 172 C${f(120 - bW - 2)} 190 ${f(120 - hemW)} 204 ${f(120 - hemW)} 213.5 C${f(120 - hemW)} 219.8 ${f(120 - 26)} 221.8 ${f(120 - 10)} 220.8 Q120 218.0 ${f(120 + 10)} 220.8 C${f(120 + 26)} 221.8 ${f(120 + hemW)} 219.8 ${f(120 + hemW)} 213.5 C${f(120 + hemW)} 204 ${f(120 + bW + 2)} 190 ${f(120 + bW)} 172 Z`
    const body = buildBody(
      sil,
      `<path d="${sil}" fill="url(#ninja-indigo)"/>
      <g transform="translate(${f(frontShift)} 0) translate(120 196) scale(${f2(frontScaleX)} 1) translate(-120 -196)">
        <path d="M74 170 H102 L120 197 L138 170 H166 L172 204 H68 Z" fill="url(#ninja-vest)" stroke="${INK}" stroke-width="1.6" ${RL}/>
        <path d="M102 170 L120 197 L138 170" fill="none" stroke="#94a3b8" stroke-width="1.5" ${RL} opacity="0.82"/>
        <path d="M79 183 H108 M132 183 H161 M76 192 H112 M128 192 H164" stroke="#313c5e" stroke-width="1.0" opacity="0.58"/>
        <path d="M104 173 L120 195 L136 173 Z" fill="#0f1424"/>
        <path d="M109 178 L119 188 M116 177 L125 186 M122 176 L128 182 M131 178 L121 188 M124 177 L115 186 M118 176 L112 182" stroke="#6476a3" stroke-width="1.15" opacity="0.78"/>
        <path d="M84 171 L148 205 L140 209 L76 175 Z" fill="#13192b" stroke="#cbd5e1" stroke-width="1.35" ${RL}/>
        <path d="M156 171 L92 205 L100 209 L164 175 Z" fill="#171e33" stroke="#cbd5e1" stroke-width="1.35" ${RL}/>
        <circle cx="98" cy="184" r="1.4" fill="url(#ninja-silver)"/>
        <circle cx="142" cy="184" r="1.4" fill="url(#ninja-silver)"/>
        <path d="M66 216 Q92 219 110 218 M130 218 Q148 219 174 216" fill="none" stroke="#d93240" stroke-width="2.1" stroke-linecap="round"/>
        <path d="M68 214 Q92 217 110 216 M130 216 Q148 217 172 214" fill="none" stroke="#94a3b8" stroke-width="1.0" stroke-linecap="round" opacity="0.75"/>
        <path d="M58 198.5 Q120 207.5 182 198.5 L183 210 Q120 218.5 57 210 Z" fill="url(#ninja-crimson)" stroke="${INK}" stroke-width="2.1" ${RL}/>
        <path d="M60 203.2 Q120 211.5 180 203.2" fill="none" stroke="#78111b" stroke-width="1.6" opacity="0.78"/>
        <path d="M62 200.6 Q120 209.0 178 200.6" fill="none" stroke="#f6c752" stroke-width="1.15" opacity="0.72"/>
        <g transform="translate(120 207)">
          <path d="M0 -8.4 L2.4 -2.4 L8.4 0 L2.4 2.4 L0 8.4 L-2.4 2.4 L-8.4 0 L-2.4 -2.4 Z" fill="url(#ninja-silver)" stroke="${INK}" stroke-width="1.55" ${RL}/>
          <path d="M0 -7.2 L0 0 L2.0 -2.0 Z M7.2 0 L0 0 L2.0 2.0 Z M0 7.2 L0 0 L-2.0 2.0 Z M-7.2 0 L0 0 L-2.0 -2.0 Z" fill="#ffffff" opacity="0.58"/>
          <circle cx="0" cy="0" r="2.1" fill="#181f33" stroke="${INK}" stroke-width="1.0"/>
        </g>
        <g transform="translate(145 207.5)">
          <circle cx="5.2" cy="-3.2" r="2.2" fill="none" stroke="${INK}" stroke-width="2.4"/>
          <circle cx="5.2" cy="-3.2" r="2.2" fill="none" stroke="#e2e8f0" stroke-width="1.2"/>
          <line x1="4.0" y1="-1.4" x2="2.4" y2="1.2" stroke="#cbd5e1" stroke-width="1.6" stroke-linecap="round"/>
          <rect x="-7.2" y="-1" width="14.4" height="10.4" rx="2.8" fill="#161d30" stroke="${INK}" stroke-width="1.65"/>
          <path d="M-6.8 2.4 Q0 5.4 6.8 2.4" fill="none" stroke="#cbd5e1" stroke-width="1.25"/>
          <circle cx="0" cy="4.4" r="1.35" fill="url(#gold-rich)"/>
        </g>
        <g transform="translate(94 207.5) rotate(8)">
          <rect x="-5.4" y="-0.6" width="10.8" height="8.2" rx="2.4" fill="#181f33" stroke="${INK}" stroke-width="1.5"/>
          <line x1="-2.2" y1="0" x2="-2.2" y2="7.0" stroke="#d93240" stroke-width="1.4"/>
          <line x1="2.2" y1="0" x2="2.2" y2="7.0" stroke="#d93240" stroke-width="1.4"/>
        </g>
      </g>`,
      '#0a0e1a',
      { ...BATCH_BODY_OPTS, extraOl: tabiOl },
    )

    const colX = 120 + frontShift * 0.65
    const collarFront = `
      <g transform="translate(${f(colX + 16)} 181) rotate(${f(-12 + propAng * 0.24)})">
        <path d="M-5.2 0 H7.0 L9.2 14.5 L2.0 12.2 L-5.8 15.2 Z" fill="url(#ninja-crimson-deep)" stroke="${INK}" stroke-width="2.0" ${RL}/>
        <path d="M-3.5 11.2 L7.2 10.6" stroke="#f6c752" stroke-width="1.15" opacity="0.78"/>
      </g>
      <path d="M69 172 Q120 ${f(187 + pitchPx * 0.2)} 171 172 L166 186.5 Q120 ${f(199.5 + pitchPx * 0.2)} 74 186.5 Z" fill="url(#ninja-crimson-deep)" stroke="${INK}" stroke-width="2.8" ${RL}/>
      <path d="M77 183.5 Q120 ${f(196 + pitchPx * 0.2)} 163 183.5" fill="none" stroke="#f6c752" stroke-width="1.25" stroke-linecap="round" opacity="0.72"/>
      <path d="M71 169.5 Q120 ${f(183 + pitchPx * 0.2)} 169 169.5 L165 180.5 Q120 ${f(193 + pitchPx * 0.2)} 75 180.5 Z" fill="url(#ninja-crimson)" stroke="${INK}" stroke-width="2.6" ${RL}/>
      <path d="M84 174 Q120 ${f(184.5 + pitchPx * 0.2)} 156 174" fill="none" stroke="#ff8c96" stroke-width="1.9" stroke-linecap="round" opacity="0.54"/>
      <path d="M98 179.5 Q114 ${f(183.8 + pitchPx * 0.2)} 128 182.2" fill="none" stroke="#78111b" stroke-width="1.4" stroke-linecap="round" opacity="0.65"/>
      <ellipse cx="${f(colX + 16)}" cy="${f(181.5 + pitchPx * 0.18)}" rx="7.6" ry="5.8" fill="url(#ninja-crimson)" stroke="${INK}" stroke-width="2.2"/>
      <path d="M${f(colX + 12.5)} ${f(179.5 + pitchPx * 0.18)} Q${f(colX + 16)} ${f(177.8 + pitchPx * 0.18)} ${f(colX + 19.5)} ${f(180 + pitchPx * 0.18)}" fill="none" stroke="#ff8f98" stroke-width="1.5" stroke-linecap="round" opacity="0.65"/>`

    const hx = hCx
    const hy = 122 + headYOff + pitchPx * 0.25
    const hoodRx = headRx + 9.5
    const hoodD = `M${f(hx - hoodRx)} ${f(hy + 1)} C${f(hx - hoodRx)} ${f(hy - 49)} ${f(hx - hoodRx * 0.56)} ${f(hy - 76)} ${f(hx)} ${f(hy - 76)} C${f(hx + hoodRx * 0.56)} ${f(hy - 76)} ${f(hx + hoodRx)} ${f(hy - 49)} ${f(hx + hoodRx)} ${f(hy + 1)} C${f(hx + hoodRx)} ${f(hy + 45)} ${f(hx + hoodRx * 0.62)} ${f(hy + 58)} ${f(hx)} ${f(hy + 58)} C${f(hx - hoodRx * 0.62)} ${f(hy + 58)} ${f(hx - hoodRx)} ${f(hy + 45)} ${f(hx - hoodRx)} ${f(hy + 1)} Z`
    const inCx = hx + s * 5.8
    const inRx = headRx + 3.2
    const hoodInner = `M${f(inCx - inRx)} ${f(hy + 3)} C${f(inCx - inRx)} ${f(hy - 42)} ${f(inCx - inRx * 0.56)} ${f(hy - 66)} ${f(inCx)} ${f(hy - 66)} C${f(inCx + inRx * 0.56)} ${f(hy - 66)} ${f(inCx + inRx)} ${f(hy - 42)} ${f(inCx + inRx)} ${f(hy + 3)} C${f(inCx + inRx)} ${f(hy + 44)} ${f(inCx + inRx * 0.64)} ${f(hBot + 1)} ${f(inCx)} ${f(hBot + 1)} C${f(inCx - inRx * 0.64)} ${f(hBot + 1)} ${f(inCx - inRx)} ${f(hy + 44)} ${f(inCx - inRx)} ${f(hy + 3)} Z`

    const pocketTf = (side: -1 | 1) => {
      const px = hx + side * 48 * headScaleX + s * 6
      const py = hy - 56 + hatLagY * 0.25
      const pRot = side * 30 + s * 4
      const pSx = clamp(1 - side * s * 0.22, 0.78, 1.12)
      return `translate(${f(px)} ${f(py)}) rotate(${f(pRot)}) scale(${f2(pSx)} 1)`
    }

    const hoodBackOl = `
      <g transform="${pocketTf(-1)}"><path d="${EAR_POCKET_D}" fill="none" stroke="${INK}" stroke-width="7.2" ${RL}/></g>
      <g transform="${pocketTf(1)}"><path d="${EAR_POCKET_D}" fill="none" stroke="${INK}" stroke-width="7.2" ${RL}/></g>
      <path d="${hoodD}" fill="none" stroke="${INK}" stroke-width="7.2" ${RL}/>`

    const tailAx = hx - hoodRx + 8 - s * 7
    const tailAy = hy - 35
    const t1EndX = tailAx - 74
    const t1EndY = tailAy + 6 + wind1 * 1.15
    const t2EndX = tailAx - 62
    const t2EndY = tailAy + 34 + wind2 * 1.12
    const headBack = `
      <g>
        <path d="M${f(tailAx + 2)} ${f(tailAy + 8)} C${f(tailAx - 20)} ${f(tailAy + 10 - wind2 * 0.35)} ${f(tailAx - 40)} ${f(tailAy + 32 + wind2 * 0.6)} ${f(t2EndX)} ${f(t2EndY)} L${f(t2EndX + 11)} ${f(t2EndY + 5)} L${f(t2EndX + 5)} ${f(t2EndY + 13)} C${f(tailAx - 34)} ${f(tailAy + 43 + wind2 * 0.48)} ${f(tailAx - 16)} ${f(tailAy + 21 - wind2 * 0.2)} ${f(tailAx + 2)} ${f(tailAy + 17)} Z" fill="url(#ninja-crimson-deep)" stroke="${INK}" stroke-width="2.6" ${RL}/>
        <path d="M${f(tailAx - 6)} ${f(tailAy + 15)} C${f(tailAx - 24)} ${f(tailAy + 18 - wind2 * 0.22)} ${f(tailAx - 40)} ${f(tailAy + 36 + wind2 * 0.48)} ${f(t2EndX + 10)} ${f(t2EndY + 8)}" fill="none" stroke="#f6c752" stroke-width="1.15" stroke-linecap="round" opacity="0.58"/>
        <path d="M${f(tailAx)} ${f(tailAy)} C${f(tailAx - 24)} ${f(tailAy - 10 - wind1 * 0.48)} ${f(tailAx - 48)} ${f(tailAy + 12 + wind1 * 0.62)} ${f(t1EndX)} ${f(t1EndY)} L${f(t1EndX + 12)} ${f(t1EndY + 6.5)} L${f(t1EndX + 4)} ${f(t1EndY + 14.5)} C${f(tailAx - 42)} ${f(tailAy + 25 + wind1 * 0.48)} ${f(tailAx - 22)} ${f(tailAy + 4 - wind1 * 0.25)} ${f(tailAx)} ${f(tailAy + 11)} Z" fill="url(#ninja-crimson)" stroke="${INK}" stroke-width="2.8" ${RL}/>
        <path d="M${f(tailAx - 6)} ${f(tailAy + 4)} C${f(tailAx - 26)} ${f(tailAy - 4 - wind1 * 0.36)} ${f(tailAx - 48)} ${f(tailAy + 15 + wind1 * 0.5)} ${f(t1EndX + 13)} ${f(t1EndY + 4)}" fill="none" stroke="#ff8a94" stroke-width="1.7" stroke-linecap="round" opacity="0.55"/>
        <path d="M${f(tailAx - 6)} ${f(tailAy + 9)} C${f(tailAx - 26)} ${f(tailAy + 2 - wind1 * 0.22)} ${f(tailAx - 46)} ${f(tailAy + 22 + wind1 * 0.44)} ${f(t1EndX + 9)} ${f(t1EndY + 10.5)}" fill="none" stroke="#f6c752" stroke-width="1.2" stroke-linecap="round" opacity="0.72"/>
      </g>
      <g transform="${pocketTf(-1)}"><path d="${EAR_POCKET_D}" fill="url(#ninja-hood)"/></g>
      <g transform="${pocketTf(1)}"><path d="${EAR_POCKET_D}" fill="url(#ninja-hood)"/></g>
      <path d="${hoodD}" fill="url(#ninja-hood)"/>
      <path d="M${f(hx - hoodRx + 6)} ${f(hy - 8)} C${f(hx - hoodRx + 4)} ${f(hy + 14)} ${f(hx - hoodRx + 8)} ${f(hy + 32)} ${f(hx - hoodRx + 18)} ${f(hy + 44)}" fill="none" stroke="#7c90c9" stroke-width="3.0" stroke-linecap="round" opacity="0.28"/>
      <path d="${hoodInner}" fill="#121729" stroke="${INK}" stroke-width="2.2" ${RL}/>
      <path d="${makeHeadPath(0)}" fill="none" stroke="${INK}" stroke-width="6.8" ${RL}/>`

    const browSideY = hy - 22
    const browMidY = hy - 42
    const hatCastShadow = {
      d: `M${f(hx - headRx - 2)} ${f(browSideY + 2)} Q${f(hx + s * 10)} ${f(browMidY - 2)} ${f(hx + headRx + 2)} ${f(browSideY + 2)} L${f(hx + headRx + 2)} ${f(browSideY + 12.5)} Q${f(hx + s * 10)} ${f(browMidY + 11.5)} ${f(hx - headRx - 2)} ${f(browSideY + 12.5)} Z`,
      opacity: '0.28',
    }

    const drawEarPocketDetail = (side: -1 | 1) => `<g transform="${pocketTf(side)}">
      <path d="M-15 8 C-15 -10 -7 -27 0 -31 C7 -27 15 -10 15 8 Z" fill="url(#ninja-hood)"/>
      <path d="M-9.2 5.5 C-8.8 -6 -4.4 -19 0 -23.5 C4.4 -19 8.8 -6 9.2 5.5 Z" fill="#5769a1" opacity="0.78"/>
      <path d="M-4.6 3.5 C-4.4 -4 -2.0 -12 0 -15 C2.0 -12 4.4 -4 4.6 3.5 Z" fill="#324069" opacity="0.58"/>
      <path d="M${side * -10.8} 3 C${side * -11.2} -8 ${side * -6.4} -21 ${side * -1.2} -27.5" fill="none" stroke="#9ab0e6" stroke-width="2.1" stroke-linecap="round" opacity="0.46"/>
      <path d="M${side * -4.2} 1 C${side * -4.0} -7 ${side * -1.8} -14 0 -17" fill="none" stroke="#b6c7f2" stroke-width="1.35" stroke-linecap="round" opacity="0.52"/>
      <path d="M-14 6 Q0 10.5 14 6" fill="none" stroke="#0d1221" stroke-width="1.8" stroke-linecap="round" opacity="0.65"/>
    </g>`

    const plateX = hx + s * 20
    const plateY = 0.5 * (browSideY + browMidY) - 4.0 + hatLagY * 0.2
    const gleamShift = s * 9
    const headFront = `
      ${drawEarPocketDetail(-1)}
      ${drawEarPocketDetail(1)}
      <path d="M${f(hx - hoodRx + 3)} ${f(browSideY)} C${f(hx - hoodRx + 3)} ${f(hy - 56)} ${f(hx - 40)} ${f(hy - 76)} ${f(hx)} ${f(hy - 76)} C${f(hx + 40)} ${f(hy - 76)} ${f(hx + hoodRx - 3)} ${f(hy - 56)} ${f(hx + hoodRx - 3)} ${f(browSideY)} Q${f(hx + s * 10)} ${f(browMidY - 4)} ${f(hx - hoodRx + 3)} ${f(browSideY)} Z" fill="url(#ninja-hood)" stroke="${INK}" stroke-width="3.0" ${RL}/>
      <path d="M${f(hx - 44 + s * 12)} ${f(hy - 54)} Q${f(hx - 14 + s * 10)} ${f(hy - 68)} ${f(hx + 18 + s * 8)} ${f(hy - 64)}" fill="none" stroke="#9ab0e6" stroke-width="4.4" stroke-linecap="round" opacity="0.38"/>
      <path d="M${f(hx - 54 + s * 12)} ${f(hy - 42)} Q${f(hx - 49 + s * 12)} ${f(hy - 49)} ${f(hx - 43 + s * 12)} ${f(hy - 52)}" fill="none" stroke="#9ab0e6" stroke-width="2.6" stroke-linecap="round" opacity="0.28"/>
      <path d="M${f(hx - hoodRx + 2)} ${f(browSideY - 8)} Q${f(hx + s * 10)} ${f(browMidY - 12)} ${f(hx + hoodRx - 2)} ${f(browSideY - 8)} L${f(hx + hoodRx - 3)} ${f(browSideY + 3.5)} Q${f(hx + s * 10)} ${f(browMidY + 0.5)} ${f(hx - hoodRx + 3)} ${f(browSideY + 3.5)} Z" fill="url(#ninja-crimson)" stroke="${INK}" stroke-width="2.6" ${RL}/>
      <path d="M${f(hx - hoodRx + 8)} ${f(browSideY - 4)} Q${f(hx + s * 10)} ${f(browMidY - 7.5)} ${f(hx + hoodRx - 8)} ${f(browSideY - 4)}" fill="none" stroke="#ff8a94" stroke-width="1.45" stroke-linecap="round" opacity="0.48"/>
      <path d="M${f(hx - hoodRx + 10)} ${f(browSideY + 1)} Q${f(hx + s * 10)} ${f(browMidY - 2)} ${f(hx + hoodRx - 10)} ${f(browSideY + 1)}" fill="none" stroke="#75111b" stroke-width="1.2" stroke-linecap="round" opacity="0.58"/>
      <g transform="translate(${f(plateX)} ${f(plateY)}) rotate(${f(s * 4.2 + hatLagRot * 0.25)}) scale(${f2(frontScaleX)} 1)">
        <g clip-path="url(#hachi-plate-clip)">
          <rect x="-26" y="-8.5" width="52" height="17" rx="4.8" fill="url(#ninja-silver)"/>
          <polygon points="${f(-21 + gleamShift)},-9 ${f(-11 + gleamShift)},-9 ${f(-2 + gleamShift)},9 ${f(-12 + gleamShift)},9" fill="#ffffff" opacity="0.62"/>
          <polygon points="${f(-8 + gleamShift)},-9 ${f(-5 + gleamShift)},-9 ${f(4 + gleamShift)},9 ${f(1 + gleamShift)},9" fill="#ffffff" opacity="0.42"/>
          <polygon points="${f(11 + gleamShift)},-9 ${f(15 + gleamShift)},-9 ${f(24 + gleamShift)},9 ${f(20 + gleamShift)},9" fill="#ffffff" opacity="0.34"/>
          <path d="M-24.5 6.8 H24.5" stroke="#64748b" stroke-width="2.0" opacity="0.65"/>
          <path d="M-24.5 -6.8 H24.5" stroke="#ffffff" stroke-width="1.6" opacity="0.78"/>
        </g>
        <rect x="-26" y="-8.5" width="52" height="17" rx="4.8" fill="none" stroke="${INK}" stroke-width="2.6"/>
        <rect x="-23.2" y="-5.8" width="46.4" height="11.6" rx="2.8" fill="none" stroke="#64748b" stroke-width="0.75" opacity="0.48"/>
        <circle cx="-21.0" cy="-4.0" r="1.4" fill="#475569"/><circle cx="-21.4" cy="-4.4" r="0.45" fill="#ffffff"/>
        <circle cx="-21.0" cy="4.0" r="1.4" fill="#475569"/><circle cx="-21.4" cy="3.6" r="0.45" fill="#ffffff"/>
        <circle cx="21.0" cy="-4.0" r="1.4" fill="#475569"/><circle cx="20.6" cy="-4.4" r="0.45" fill="#ffffff"/>
        <circle cx="21.0" cy="4.0" r="1.4" fill="#475569"/><circle cx="20.6" cy="3.6" r="0.45" fill="#ffffff"/>
        <g transform="translate(0.6 0.7)" opacity="0.88">
          <path d="M0 -0.4 C-2.6 -0.4 -4.1 1.5 -3.7 3.4 C-3.2 4.9 -1.5 5.1 0 4.3 C1.5 5.1 3.2 4.9 3.7 3.4 C4.1 1.5 2.6 -0.4 0 -0.4 Z" fill="#ffffff"/>
          <ellipse cx="-4.3" cy="-1.7" rx="1.35" ry="1.8" fill="#ffffff" transform="rotate(-22 -4.3 -1.7)"/>
          <ellipse cx="-1.5" cy="-3.5" rx="1.3" ry="1.8" fill="#ffffff" transform="rotate(-6 -1.5 -3.5)"/>
          <ellipse cx="1.5" cy="-3.5" rx="1.3" ry="1.8" fill="#ffffff" transform="rotate(6 1.5 -3.5)"/>
          <ellipse cx="4.3" cy="-1.7" rx="1.35" ry="1.8" fill="#ffffff" transform="rotate(22 4.3 -1.7)"/>
        </g>
        <g>
          <path d="M0 -0.4 C-2.6 -0.4 -4.1 1.5 -3.7 3.4 C-3.2 4.9 -1.5 5.1 0 4.3 C1.5 5.1 3.2 4.9 3.7 3.4 C4.1 1.5 2.6 -0.4 0 -0.4 Z" fill="#2c374b"/>
          <ellipse cx="-4.3" cy="-1.7" rx="1.35" ry="1.8" fill="#2c374b" transform="rotate(-22 -4.3 -1.7)"/>
          <ellipse cx="-1.5" cy="-3.5" rx="1.3" ry="1.8" fill="#2c374b" transform="rotate(-6 -1.5 -3.5)"/>
          <ellipse cx="1.5" cy="-3.5" rx="1.3" ry="1.8" fill="#2c374b" transform="rotate(6 1.5 -3.5)"/>
          <ellipse cx="4.3" cy="-1.7" rx="1.35" ry="1.8" fill="#2c374b" transform="rotate(22 4.3 -1.7)"/>
        </g>
      </g>`

    let orbitFront = ''
    if (patActive && patElapsed >= 0 && patElapsed < 0.72) {
      const pu = patElapsed / 0.72
      const pSc =
        pu < 0.22 ? 0.2 + 0.85 * Math.sin((pu / 0.22) * Math.PI * 0.5) : 1.05 + (pu - 0.22) * 0.22
      const pOp = pu < 0.16 ? pu / 0.16 : Math.max(0, 1 - Math.pow((pu - 0.16) / 0.84, 1.35))
      const drawPoof = (
        px: number,
        py: number,
        sc: number,
        flip: -1 | 1,
      ) => `<g transform="translate(${f(px)} ${f(py)}) scale(${f2(flip * sc)} ${f2(sc)})" opacity="${f2(pOp)}">
        <circle cx="-8.5" cy="2.0" r="6.8" fill="none" stroke="${INK}" stroke-width="4.2"/>
        <circle cx="-2.0" cy="-4.2" r="7.8" fill="none" stroke="${INK}" stroke-width="4.2"/>
        <circle cx="6.8" cy="-1.8" r="7.2" fill="none" stroke="${INK}" stroke-width="4.2"/>
        <circle cx="9.2" cy="4.2" r="5.6" fill="none" stroke="${INK}" stroke-width="4.2"/>
        <circle cx="-1.5" cy="5.0" r="6.6" fill="none" stroke="${INK}" stroke-width="4.2"/>
        <circle cx="-8.5" cy="2.0" r="6.8" fill="url(#ninja-poof)"/>
        <circle cx="-2.0" cy="-4.2" r="7.8" fill="url(#ninja-poof)"/>
        <circle cx="6.8" cy="-1.8" r="7.2" fill="url(#ninja-poof)"/>
        <circle cx="9.2" cy="4.2" r="5.6" fill="url(#ninja-poof)"/>
        <circle cx="-1.5" cy="5.0" r="6.6" fill="url(#ninja-poof)"/>
        <path d="M-2.2 0.2 C-0.2 -2.2 3.0 -1.8 3.2 0.8 C3.4 2.8 1.2 3.6 -0.2 2.4" fill="none" stroke="#c9bba1" stroke-width="1.4" stroke-linecap="round"/>
      </g>`
      orbitFront =
        drawPoof(50 - pu * 22, 152 - pu * 18, pSc * 0.96, 1) +
        drawPoof(192 + pu * 22, 160 - pu * 18, pSc * 0.92, -1)
    }

    return {
      aura,
      auraFloor,
      back,
      hoodBackOl,
      bodyUnder,
      ...body,
      ...renderCustomSleevePair(ctx, NINJA_SLEEVE),
      headBack,
      headFront,
      collarFront,
      orbitBack,
      orbitFront,
      hatCastShadow,
      headRimLight,
    }
  },
}

const kimono: Costume25DEntry = {
  id: 'kimono',
  ears: 'show',
  ringLight: '#c95a50',
  ringDark: '#f7d47c',
  patColors: ['#f26b55', '#f7c85c', '#9ad1a4'],
  defs: `
    ${GOLD_RICH_DEF}
    ${GOLD_GLOW_DEF}
    <radialGradient id="kimono-halo" cx="50%" cy="48%" r="52%">
      <stop offset="0%" stop-color="#ffe6d8" stop-opacity="0.40" />
      <stop offset="56%" stop-color="#f7c85c" stop-opacity="0.14" />
      <stop offset="100%" stop-color="#f7c85c" stop-opacity="0" />
    </radialGradient>
    <linearGradient id="kimono-coral" x1="20%" y1="0%" x2="80%" y2="100%">
      <stop offset="0%" stop-color="#f26b55" />
      <stop offset="48%" stop-color="#dc4737" />
      <stop offset="100%" stop-color="#b02b23" />
    </linearGradient>
    <linearGradient id="kimono-ivory" x1="0%" y1="0%" x2="0%" y2="100%">
      <stop offset="0%" stop-color="#fffcf5" />
      <stop offset="100%" stop-color="#f5e3ca" />
    </linearGradient>
    <linearGradient id="kimono-obi" x1="15%" y1="0%" x2="85%" y2="100%">
      <stop offset="0%" stop-color="#ffeca8" />
      <stop offset="48%" stop-color="#f2be49" />
      <stop offset="100%" stop-color="#c7871c" />
    </linearGradient>
    <linearGradient id="kimono-leaf" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#9ad1a4" />
      <stop offset="100%" stop-color="#538a60" />
    </linearGradient>
    <radialGradient id="kimono-pearl" cx="35%" cy="32%" r="65%">
      <stop offset="0%" stop-color="#ffffff" />
      <stop offset="65%" stop-color="#fff3ea" />
      <stop offset="100%" stop-color="#e3d2c8" />
    </radialGradient>
  `,
  render(ctx) {
    const {
      at,
      s,
      absS,
      hCx,
      hTop,
      headScaleX,
      pitchPx,
      frontShift,
      frontScaleX,
      shoulderHalf,
      hatLagY,
      hatLagRot,
      backLagX,
      surgeEnv,
      night,
      buildBody,
    } = ctx

    const aura = `${drawNightBackdropStars(at, s, night)}<ellipse class="glow-add" cx="${f(120 - s * 10)}" cy="122" rx="146" ry="134" fill="url(#kimono-halo)" opacity="${night ? '0.68' : '0.92'}"/>`
    const auraFloor = floorRing(night, '#c95a50', '#f7d47c')
    const headRimLight = night
      ? {
          stroke: '#fde1c2',
          strokeWidth: 3.2,
          transform: `translate(${f(s >= 0 ? -1.8 : 1.8)} -0.6)`,
          opacity: f2(0.2 + surgeEnv * 0.1),
        }
      : null

    const obX = 120 - s * 30 + backLagX * 0.55
    const obY = 200 - pitchPx * 0.22
    const bowL = clamp(0.82 + s * 0.42, 0.56, 1.12)
    const bowR = clamp(0.82 - s * 0.42, 0.56, 1.12)
    const back = `<g transform="translate(${f(obX)} ${f(obY)})">
      <g transform="translate(-32 0) scale(${f2(bowL)} 1)">
        <path d="M0 -8 C-14 -14 -28 -11 -30 -1 C-32 8 -18 14 0 8 Z" fill="url(#kimono-obi)" stroke="${INK}" stroke-width="2.8" ${RL}/>
        <path d="M-24 -2 Q-12 0 -4 -2 M-23 4 Q-12 5 -4 3" fill="none" stroke="#a66c12" stroke-width="1.3" stroke-linecap="round" opacity="0.65"/>
        <path d="M-28 2 C-24 10 -12 13 0 8" fill="none" stroke="#c9382c" stroke-width="1.8" stroke-linecap="round" opacity="0.72"/>
      </g>
      <g transform="translate(32 0) scale(${f2(bowR)} 1)">
        <path d="M0 -8 C14 -14 28 -11 30 -1 C32 8 18 14 0 8 Z" fill="url(#kimono-obi)" stroke="${INK}" stroke-width="2.8" ${RL}/>
        <path d="M24 -2 Q12 0 4 -2 M23 4 Q12 5 4 3" fill="none" stroke="#a66c12" stroke-width="1.3" stroke-linecap="round" opacity="0.65"/>
        <path d="M28 2 C24 10 12 13 0 8" fill="none" stroke="#c9382c" stroke-width="1.8" stroke-linecap="round" opacity="0.72"/>
      </g>
    </g>`

    const sil = makeRoundedSil(shoulderHalf, absS, 55)
    const body = buildBody(
      sil,
      `<path d="${sil}" fill="url(#kimono-coral)"/>
      <g transform="translate(${f(frontShift)} 0) translate(120 196) scale(${f2(frontScaleX)} 1) translate(-120 -196)">
        <path d="M56 212 C74 206 90 214 108 210 C128 206 144 215 164 209 C174 206 180 208 184 210 L186 226 H54 Z" fill="url(#kimono-ivory)"/>
        <path d="M56 212 C74 206 90 214 108 210 C128 206 144 215 164 209 C174 206 180 208 184 210" fill="none" stroke="#f5c752" stroke-width="1.8" stroke-linecap="round"/>
        <path d="M124 207 L127 224" stroke="#b02b23" stroke-width="1.4" opacity="0.55"/>
        ${umeBlossom(84, 186, 0.96, '#fff8ed', '#f7c852', -14)}
        ${umeBlossom(154, 185, 0.92, '#ffe0d4', '#f7c852', 18)}
        ${umeBlossom(94, 217, 0.84, '#f0624d', '#f7c852', 8)}
        ${umeBlossom(148, 217, 0.84, '#f0624d', '#f7c852', -20)}
        <circle cx="96" cy="182" r="1.4" fill="#ffe89e" opacity="0.85"/>
        <circle cx="75" cy="190" r="1.2" fill="#fff8ed" opacity="0.80"/>
        <circle cx="143" cy="189" r="1.3" fill="#ffe89e" opacity="0.85"/>
        <circle cx="163" cy="189" r="1.2" fill="#fff8ed" opacity="0.80"/>
        <circle cx="111" cy="216" r="1.3" fill="#f5c752" opacity="0.85"/>
        <circle cx="136" cy="216" r="1.2" fill="#82b88f" opacity="0.82"/>
        <path d="M90 169 L120 194 L150 169 Z" fill="#fffdf8"/>
        <path d="M148 170 L114 196 L122 196 L154 170 Z" fill="#fff5e6" stroke="${INK}" stroke-width="1.5" ${RL}/>
        <path d="M144 170 L116 192" fill="none" stroke="#f5c752" stroke-width="2.1" stroke-linecap="round"/>
        <path d="M92 170 L126 196 L118 196 L86 170 Z" fill="#fffdf8" stroke="${INK}" stroke-width="1.6" ${RL}/>
        <path d="M96 170 L124 192" fill="none" stroke="#f5c752" stroke-width="2.2" stroke-linecap="round"/>
        <path d="M89 170 L119 194" fill="none" stroke="#c73528" stroke-width="2.0" stroke-linecap="round"/>
        <path d="M94 193 Q120 199 146 193 L144 198 Q120 203 96 198 Z" fill="#8bc296" stroke="${INK}" stroke-width="1.2"/>
        <path d="M56 194 Q120 204 184 194 L185 208 Q120 218 55 208 Z" fill="url(#kimono-obi)" stroke="${INK}" stroke-width="2.1" ${RL}/>
        <path d="M58 196.2 Q120 206 182 196.2 M58 205.8 Q120 215.5 182 205.8" fill="none" stroke="#fff7d6" stroke-width="1.2" opacity="0.82"/>
        <path d="M74 199 L80 204 L86 200 L92 205 L98 201 M142 201 L148 205 L154 200 L160 204 L166 199" fill="none" stroke="#a86d10" stroke-width="1.1" opacity="0.45" ${RL}/>
        <path d="M57 201 Q120 211 183 201" fill="none" stroke="${INK}" stroke-width="4.4" stroke-linecap="round"/>
        <path d="M57 201 Q120 211 183 201" fill="none" stroke="#6aa67a" stroke-width="2.6" stroke-linecap="round"/>
        <path d="M62 201.5 Q120 211 178 201.5" fill="none" stroke="#bfe6c9" stroke-width="0.9" stroke-dasharray="3 3" stroke-linecap="round" opacity="0.72"/>
        <circle cx="120" cy="206" r="4.9" fill="url(#gold-rich)" stroke="${INK}" stroke-width="1.6"/>
        <circle cx="120" cy="206" r="3.2" fill="url(#kimono-pearl)"/>
        <circle cx="118.9" cy="204.9" r="1.0" fill="#ffffff"/>
      </g>`,
      '#781914',
      BATCH_BODY_OPTS,
    )

    const flX = hCx + 32 * headScaleX + s * 15
    const flY = hTop + 14 + pitchPx * 0.28 + hatLagY * 0.24
    const flScX = clamp(1 - s * 0.16, 0.8, 1.08)
    const flRot = 20 + s * 6 + hatLagRot * 0.25
    const hatCastShadow = {
      d: `M${f(flX - 16)} ${f(flY + 4)} Q${f(flX)} ${f(flY + 18)} ${f(flX + 16)} ${f(flY + 4)} Q${f(flX)} ${f(flY + 8)} ${f(flX - 16)} ${f(flY + 4)} Z`,
      opacity: '0.16',
    }
    const headFront = `
      ${camelliaBlossom(flX, flY, flScX, 1.0, flRot)}
      <circle cx="${f(flX + 11 * flScX)}" cy="${f(flY + 10)}" r="2.6" fill="url(#kimono-pearl)" stroke="${INK}" stroke-width="1.15"/>
      <circle cx="${f(flX + 10.2 * flScX)}" cy="${f(flY + 9.2)}" r="0.8" fill="#ffffff"/>`

    const orbitBack = KIMONO_GLINTS.map(([gx, gy, ph, r]) => {
      const tw = 0.58 + 0.42 * Math.sin(at * 2.2 + ph)
      const yy = gy + Math.sin(at * 1.3 + ph) * 5
      const xx = gx - s * 10
      return `<g transform="translate(${f(xx)} ${f(yy)}) scale(${f2(tw)})" opacity="${f2((night ? 0.85 : 0.72) * (0.85 + surgeEnv * 0.15))}">
        <circle class="glow-add" cx="0" cy="0" r="${f(r * 2.1)}" fill="url(#gold-glow)"/>
        ${fourStar(0, 0, r, '#fff5cc', '#e8b648', 0.8, 0.95)}
      </g>`
    }).join('')

    return {
      aura,
      auraFloor,
      back,
      ...body,
      ...renderCustomSleevePair(ctx, KIMONO_SLEEVE),
      headFront,
      orbitBack,
      hatCastShadow,
      headRimLight,
    }
  },
}

const ramen: Costume25DEntry = {
  id: 'ramen',
  ears: 'show',
  ringLight: '#c45135',
  ringDark: '#fdba74',
  patColors: ['#eb4c3e', '#ffd166', '#f48fb1'],
  defs: `
    <clipPath id="hachi-clip"><path id="hachi-clip-path" d="" /></clipPath>
    <radialGradient id="ramen-halo" cx="50%" cy="48%" r="52%">
      <stop offset="0%" stop-color="#fff0cf" stop-opacity="0.42" />
      <stop offset="58%" stop-color="#f6a868" stop-opacity="0.14" />
      <stop offset="100%" stop-color="#f6a868" stop-opacity="0" />
    </radialGradient>
    <linearGradient id="ramen-indigo" x1="20%" y1="0%" x2="80%" y2="100%">
      <stop offset="0%" stop-color="#324a78" />
      <stop offset="50%" stop-color="#1f3157" />
      <stop offset="100%" stop-color="#13203b" />
    </linearGradient>
    <linearGradient id="ramen-red" x1="0%" y1="0%" x2="0%" y2="100%">
      <stop offset="0%" stop-color="#eb4c3e" />
      <stop offset="58%" stop-color="#cc3025" />
      <stop offset="100%" stop-color="#941d15" />
    </linearGradient>
    <linearGradient id="ramen-cream" x1="0%" y1="0%" x2="0%" y2="100%">
      <stop offset="0%" stop-color="#ffffff" />
      <stop offset="68%" stop-color="#fbf5ea" />
      <stop offset="100%" stop-color="#e6dccb" />
    </linearGradient>
    <linearGradient id="ramen-apron" x1="0%" y1="0%" x2="0%" y2="100%">
      <stop offset="0%" stop-color="#ffffff" />
      <stop offset="72%" stop-color="#faf6ee" />
      <stop offset="100%" stop-color="#e9e2d4" />
    </linearGradient>
    <linearGradient id="ramen-bamboo" x1="0%" y1="0%" x2="100%" y2="0%">
      <stop offset="0%" stop-color="#f2cf8c" />
      <stop offset="100%" stop-color="#c48e41" />
    </linearGradient>
  `,
  render(ctx) {
    const {
      at,
      s,
      absS,
      hCx,
      headYOff,
      headScaleX,
      pitchPx,
      frontShift,
      frontScaleX,
      shoulderHalf,
      hatLagY,
      propAng,
      night,
      buildBody,
    } = ctx

    const aura = `${drawNightBackdropStars(at, s, night)}<ellipse class="glow-add" cx="${f(120 - s * 10)}" cy="122" rx="146" ry="134" fill="url(#ramen-halo)" opacity="${night ? '0.68' : '0.92'}"/>`
    const auraFloor = floorRing(night, '#c45135', '#fdba74')

    const steamCol = night ? '#fff0d4' : '#fffaf0'
    const steamEdge = night ? '#f7c88a' : '#d9c4a8'
    const back = RAMEN_STEAM.map(([sx, sy, ph, sc]) => {
      const u = (ph + at * 0.22) % 1
      const op = Math.sin(u * Math.PI) * (night ? 0.56 : 0.74)
      const yy = sy - u * 38
      const xx = sx - s * 12 + Math.sin(u * Math.PI * 2 + ph * 6) * 4.5
      return `<g transform="translate(${f(xx)} ${f(yy)}) scale(${f2(sc)})" opacity="${f2(op)}">
        <path d="M0 14 C-7 8 -6 0 1 -5 C7 -10 6 -18 0 -22" fill="none" stroke="${steamEdge}" stroke-width="6.4" stroke-linecap="round" opacity="0.45"/>
        <path d="M0 14 C-7 8 -6 0 1 -5 C7 -10 6 -18 0 -22" fill="none" stroke="${steamCol}" stroke-width="3.8" stroke-linecap="round"/>
      </g>`
    }).join('')

    const sil = makeRoundedSil(shoulderHalf, absS, 55)
    const body = buildBody(
      sil,
      `<path d="${sil}" fill="url(#ramen-indigo)"/>
      <g transform="translate(${f(frontShift)} 0) translate(120 196) scale(${f2(frontScaleX)} 1) translate(-120 -196)">
        <path d="M68 184 H172 M64 192 H176" stroke="#3f5a8c" stroke-width="1.2" opacity="0.32"/>
        <path d="M102 169 H138 L120 192 Z" fill="#fffdf8"/>
        <path d="M148 169 L115 196 L124 196 L156 169 Z" fill="url(#ramen-red)" stroke="${INK}" stroke-width="1.8" ${RL}/>
        <path d="M145 170 L118 193" fill="none" stroke="#fffaf0" stroke-width="1.9" stroke-linecap="round"/>
        <path d="M92 169 L125 196 L116 196 L84 169 Z" fill="url(#ramen-red)" stroke="${INK}" stroke-width="1.8" ${RL}/>
        <path d="M95 170 L122 193" fill="none" stroke="#fffaf0" stroke-width="1.9" stroke-linecap="round"/>
        <path d="M84 197 Q120 202 156 197 L159 224 H81 Z" fill="url(#ramen-apron)" stroke="${INK}" stroke-width="2.0" ${RL}/>
        <path d="M84 218.5 Q120 221.5 156 218.5" fill="none" stroke="#d9382c" stroke-width="2.4" stroke-linecap="round"/>
        <path d="M85 215.5 Q120 218.5 155 215.5" fill="none" stroke="#d6cbb8" stroke-width="1.0" stroke-dasharray="3 3"/>
        <path d="M60 194 Q120 202 180 194 L181 199.5 Q120 207.5 59 199.5 Z" fill="url(#ramen-cream)" stroke="${INK}" stroke-width="1.8" ${RL}/>
        <g transform="translate(120 201)">
          <path d="M-2 1 Q-9 4 -12 7 M2 1 Q9 4 12 7" fill="none" stroke="${INK}" stroke-width="3.8" stroke-linecap="round"/>
          <path d="M-2 1 Q-9 4 -12 7 M2 1 Q9 4 12 7" fill="none" stroke="#fffaf0" stroke-width="2.1" stroke-linecap="round"/>
          <ellipse cx="0" cy="0" rx="5.0" ry="3.4" fill="url(#ramen-cream)" stroke="${INK}" stroke-width="1.6"/>
          <path d="M-2.2 -0.8 Q0 0.8 2.2 -0.8" fill="none" stroke="#cbbda6" stroke-width="1.0" stroke-linecap="round"/>
        </g>
        <g transform="translate(115 211.5)">
          <path d="M-4 -4.5 Q-5.2 -6.5 -3.6 -8 M0 -5 Q-1.2 -7 0.4 -8.5 M4 -4.5 Q2.8 -6.5 4.4 -8" fill="none" stroke="#d49b35" stroke-width="1.15" stroke-linecap="round"/>
          <ellipse cx="0" cy="-2.2" rx="7.6" ry="2.2" fill="#ffd166" stroke="${INK}" stroke-width="1.1"/>
          <circle cx="2.6" cy="-2.4" r="1.5" fill="#ffffff"/>
          <circle cx="2.6" cy="-2.4" r="0.7" fill="#f06e8c"/>
          <path d="M-8 -2.2 H8 C7.8 3.2 4.6 5.6 0 5.6 C-4.6 5.6 -7.8 3.2 -8 -2.2 Z" fill="url(#ramen-red)" stroke="${INK}" stroke-width="1.35" ${RL}/>
          <path d="M-7.2 -0.2 H7.2" stroke="#f7c852" stroke-width="1.5" stroke-dasharray="2.4 1.6"/>
          <rect x="-3.4" y="5.0" width="6.8" height="1.8" rx="0.8" fill="#941d15" stroke="${INK}" stroke-width="1.0"/>
        </g>
        <g transform="translate(141 207.5)">
          <line x1="-2.0" y1="2" x2="1.2" y2="-13" stroke="${INK}" stroke-width="3.4" stroke-linecap="round"/>
          <line x1="-2.0" y1="2" x2="1.2" y2="-13" stroke="url(#ramen-bamboo)" stroke-width="1.9" stroke-linecap="round"/>
          <line x1="0.3" y1="-9.5" x2="1.2" y2="-13" stroke="#d9382c" stroke-width="1.9" stroke-linecap="round"/>
          <line x1="1.6" y1="2" x2="6.8" y2="-11.5" stroke="${INK}" stroke-width="3.4" stroke-linecap="round"/>
          <line x1="1.6" y1="2" x2="6.8" y2="-11.5" stroke="url(#ramen-bamboo)" stroke-width="1.9" stroke-linecap="round"/>
          <line x1="5.4" y1="-8.0" x2="6.8" y2="-11.5" stroke="#d9382c" stroke-width="1.9" stroke-linecap="round"/>
          <path d="M-7 0 H7 C7.5 6.5 4.8 9 0 9 C-4.8 9 -7.5 6.5 -7 0 Z" fill="#f7f2e8" stroke="${INK}" stroke-width="1.45" ${RL}/>
          <path d="M-5.8 0.5 H5.8" stroke="#d9382c" stroke-width="1.4" stroke-linecap="round"/>
        </g>
      </g>`,
      '#0e172b',
      BATCH_BODY_OPTS,
    )

    const hx = hCx
    const hy = 122 + headYOff + pitchPx * 0.25
    const bandTopSpan = 63.5 * headScaleX
    const bandBotSpan = 69.5 * headScaleX
    const bSideY = hy - 32 + hatLagY * 0.2
    const bMidY = hy - 46 + hatLagY * 0.2
    const hachiD = `M${f(hx - bandTopSpan)} ${f(bSideY - 4.8)} Q${f(hx + s * 10)} ${f(bMidY - 5.4)} ${f(hx + bandTopSpan)} ${f(bSideY - 4.8)} C${f(hx + bandTopSpan + 4.2)} ${f(bSideY - 1.2)} ${f(hx + bandBotSpan + 3.2)} ${f(bSideY + 2.8)} ${f(hx + bandBotSpan)} ${f(bSideY + 5.8)} Q${f(hx + s * 10)} ${f(bMidY + 5.2)} ${f(hx - bandBotSpan)} ${f(bSideY + 5.8)} C${f(hx - bandBotSpan - 3.2)} ${f(bSideY + 2.8)} ${f(hx - bandTopSpan - 4.2)} ${f(bSideY - 1.2)} ${f(hx - bandTopSpan)} ${f(bSideY - 4.8)} Z`

    const hatCastShadow = {
      d: `M${f(hx - bandBotSpan)} ${f(bSideY + 4)} Q${f(hx + s * 10)} ${f(bMidY + 3)} ${f(hx + bandBotSpan)} ${f(bSideY + 4)} L${f(hx + bandBotSpan)} ${f(bSideY + 11)} Q${f(hx + s * 10)} ${f(bMidY + 11)} ${f(hx - bandBotSpan)} ${f(bSideY + 11)} Z`,
      opacity: '0.18',
    }

    let twists = ''
    for (let i = -4; i <= 4; i++) {
      const tx = hx + i * 22 + s * 18
      twists += `<path d="M${f(tx - 6)} ${f(bMidY - 14)} C${f(tx - 1)} ${f(bMidY + 2)} ${f(tx + 5)} ${f(bMidY + 14)} ${f(tx + 10)} ${f(bSideY + 16)} L${f(tx + 20)} ${f(bSideY + 16)} C${f(tx + 15)} ${f(bMidY + 14)} ${f(tx + 9)} ${f(bMidY + 2)} ${f(tx + 4)} ${f(bMidY - 14)} Z" fill="url(#ramen-red)"/>`
      twists += `<path d="M${f(tx - 6)} ${f(bMidY - 14)} C${f(tx - 1)} ${f(bMidY + 2)} ${f(tx + 5)} ${f(bMidY + 14)} ${f(tx + 10)} ${f(bSideY + 16)}" fill="none" stroke="${INK}" stroke-width="1.35" opacity="0.55"/>`
    }

    const hachiCenterY = 0.5 * (bSideY + bMidY) + 0.3
    const knotU = 27 / 66.5
    const pinU = 25 / 66.5
    const knotX = hx + 27 * headScaleX + s * 14
    const knotY = hachiCenterY + knotU * knotU * (bSideY - hachiCenterY)
    const pinX = hx - 25 * headScaleX + s * 15
    const pinY = hachiCenterY + pinU * pinU * (bSideY - hachiCenterY)
    const knotWig = propAng * 0.22 + Math.sin(at * 2.2) * 1.8

    const headFront = `
      <g clip-path="url(#hachi-clip)">
        <path d="${hachiD}" fill="url(#ramen-cream)"/>
        ${twists}
        <path d="M${f(hx - bandTopSpan + 3)} ${f(bSideY - 1.8)} Q${f(hx + s * 10)} ${f(bMidY - 2.4)} ${f(hx + bandTopSpan - 3)} ${f(bSideY - 1.8)}" fill="none" stroke="#ffffff" stroke-width="2.4" stroke-linecap="round" opacity="0.52"/>
      </g>
      <path d="${hachiD}" fill="none" stroke="${INK}" stroke-width="2.7" ${RL}/>
      <g transform="translate(${f(knotX)} ${f(knotY)}) rotate(${f(14 + knotWig)})">
        <path d="M-2 -2 C-9 -12 -14 -16 -9 -20 C-4 -23 2 -15 2 -3 Z" fill="url(#ramen-cream)" stroke="${INK}" stroke-width="2.3" ${RL}/>
        <path d="M-9 -15 Q-4 -14 -1 -10" fill="none" stroke="#d9382c" stroke-width="3.2" stroke-linecap="round"/>
        <path d="M2 -2 C10 -11 16 -13 18 -7 C20 -1 12 4 3 1 Z" fill="url(#ramen-red)" stroke="${INK}" stroke-width="2.3" ${RL}/>
        <path d="M8 -8 Q12 -6 14 -2" fill="none" stroke="#fffaf0" stroke-width="3.0" stroke-linecap="round"/>
        <ellipse cx="0" cy="-1" rx="6.4" ry="5.6" fill="url(#ramen-cream)" stroke="${INK}" stroke-width="2.3"/>
        <path d="M-4.2 -4.2 Q0 0 4.4 3.2" fill="none" stroke="#d9382c" stroke-width="2.8" stroke-linecap="round"/>
      </g>
      ${narutomakiPin(pinX, pinY, 8.2, -12 + s * 6)}`

    return {
      aura,
      auraFloor,
      back,
      ...body,
      ...renderCustomSleevePair(ctx, RAMEN_SLEEVE),
      headFront,
      hatCastShadow,
      clipPaths: { 'hachi-clip-path': hachiD },
    }
  },
}

export const BATCH_SPESIAL1: Costume25DBatch = {
  awan,
  'kaligrafer-kana': kaligraferKana,
  ninja,
  kimono,
  ramen,
}
