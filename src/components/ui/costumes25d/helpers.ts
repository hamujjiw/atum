import type { CatPalette } from '../catExpressions'
import type { Costume25DBodyOptions, Costume25DSleevePalette, Costume25DSlots } from './types'

export const INK = '#4B4146'
export const RL = 'stroke-linecap="round" stroke-linejoin="round"'
export const PAW_SHAPE =
  'M-8.5 -4C-10 7 -9.5 12 -9 11A9 9 0 0 0 9 11C9.5 12 10 7 8.5 -4A8.5 8.5 0 0 0 -8.5 -4Z'

export const clamp = (v: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, v))
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t
export const cubic = (p0: number, p1: number, p2: number, p3: number, t: number) => {
  const m = 1 - t
  return m * m * m * p0 + 3 * m * m * t * p1 + 3 * m * t * t * p2 + t * t * t * p3
}
export function crownYAt(
  x: number,
  hCx: number,
  headRx: number,
  hTop: number,
  hMid: number,
): number {
  const dx = Math.abs(x - hCx)
  if (dx >= headRx) return hMid
  let lo = 0
  let hi = 1
  for (let i = 0; i < 10; i += 1) {
    const mid = (lo + hi) * 0.5
    const sx = cubic(0, headRx * 0.54, headRx, headRx, mid)
    if (sx < dx) lo = mid
    else hi = mid
  }
  return cubic(hTop, hTop, hTop + 31.7, hMid, (lo + hi) * 0.5)
}
export const f = (n: number) => n.toFixed(1)
export const f2 = (n: number) => n.toFixed(2)

/**
 * Memberi awalan unik per instans pada `id="..."`, `url(#...)`, `href="#..."`, dan `xlink:href="#..."`
 * secara idempoten agar beberapa `<Cat wear="..." />` di satu layar tidak pernah bertabrakan ID SVG.
 */
const IS_ATTR_CHAR = /[\w-]/

export function scopeSvgIds(markup: string, prefix: string): string {
  if (!markup) return markup
  const tag = `${prefix}-`
  const scoped = (id: string) => (id.startsWith(tag) ? id : `${tag}${id}`)
  // Hindari regex lookbehind agar Safari < 16.4 (iOS 15.0–16.3) tidak gagal parse modul (SyntaxError).
  return markup
    .replace(/id="([^"]+)"/g, (full, id: string, offset: number, source: string) =>
      offset > 0 && IS_ATTR_CHAR.test(source[offset - 1]!) ? full : `id="${scoped(id)}"`,
    )
    .replace(
      /url\(\s*(['"]?)#([^)'"]+)\1\s*\)/g,
      (_, quote: string, id: string) => `url(${quote}#${scoped(id)}${quote})`,
    )
    .replace(
      /(xlink:)?href="#([^"]+)"/g,
      (full, ns: string | undefined, id: string, offset: number, source: string) =>
        offset > 0 && IS_ATTR_CHAR.test(source[offset - 1]!)
          ? full
          : `${ns ?? ''}href="#${scoped(id)}"`,
    )
}

export function fourStar(
  x: number,
  y: number,
  r: number,
  col: string,
  stroke = 'none',
  sw = 0,
  op = 1,
): string {
  const k = r * 0.24
  return `<path d="M0 ${f(-r)} Q${f(k)} ${f(-k)} ${f(r)} 0 Q${f(k)} ${f(k)} 0 ${f(r)} Q${f(-k)} ${f(k)} ${f(-r)} 0 Q${f(-k)} ${f(-k)} 0 ${f(-r)} Z" fill="${col}" stroke="${stroke}" stroke-width="${sw}" opacity="${f2(op)}" transform="translate(${f(x)} ${f(y)})"/>`
}

export function quadPt(
  x0: number,
  y0: number,
  x1: number,
  y1: number,
  x2: number,
  y2: number,
  u: number,
): { x: number; y: number } {
  const m = 1 - u
  return {
    x: m * m * x0 + 2 * m * u * x1 + u * u * x2,
    y: m * m * y0 + 2 * m * u * y1 + u * u * y2,
  }
}

const NIGHT_STARS: readonly (readonly [number, number, number, number])[] = [
  [-128, -42, 1.5, 0.2],
  [136, -34, 1.3, 1.4],
  [-148, 36, 1.2, 2.8],
  [154, 48, 1.6, 0.9],
  [-118, 138, 1.3, 3.6],
  [138, 146, 1.2, 4.9],
  [-64, -56, 1.1, 2.1],
  [72, -52, 1.4, 5.4],
]

export function drawNightBackdropStars(t: number, s: number, night: boolean): string {
  if (!night) return ''
  return NIGHT_STARS.map(([nx, ny, r, ph]) => {
    const op = 0.24 + 0.34 * (0.5 + 0.5 * Math.sin(t * 1.9 + ph))
    return `<circle cx="${f(120 + nx - s * 10)}" cy="${f(108 + ny)}" r="${r}" fill="#EEF2FF" opacity="${f2(op)}"/>`
  }).join('')
}

export function floorRing(night: boolean, ringLight: string, ringDark: string): string {
  return `<ellipse cx="120" cy="224" rx="84" ry="10" fill="none" stroke="${night ? ringDark : ringLight}" stroke-width="1.2" stroke-dasharray="4 5" opacity="${night ? '0.26' : '0.16'}" />`
}

export function makeBodySilhouette(
  shoulderHalf: number,
  absS: number,
  hemBase: number,
  shoulderDelta = 1.5,
): string {
  const bW = shoulderHalf + shoulderDelta
  const hemW = hemBase * (1 - 0.1 * absS)
  return `M${f(120 - bW)} 169 C${f(120 - bW - 2.6)} 188 ${f(120 - hemW)} 203 ${f(120 - hemW)} 214.5 C${f(120 - hemW)} 220.8 ${f(120 - 30)} 222.4 120 222.4 C${f(120 + 30)} 222.4 ${f(120 + hemW)} 220.8 ${f(120 + hemW)} 214.5 C${f(120 + hemW)} 203 ${f(120 + bW + 2.6)} 188 ${f(120 + bW)} 169 Z`
}

export function buildGarmentBody(
  sil: string,
  inner: string,
  shadeCol: string,
  frame: {
    neckD: string
    shadeSide: -1 | 1
    rimX1: number
    rimX2: number
    absS: number
  },
  opts: Costume25DBodyOptions = {},
): Pick<Costume25DSlots, 'bodyClip' | 'bodyOl' | 'bodyFront'> {
  const {
    neckOp = 0.22,
    rimBase = 0.06,
    rimAmp = 0.17,
    rimTop = 166,
    rimBot = 226,
    extraOl = '',
    afterClip = '',
  } = opts
  const { neckD, shadeSide, rimX1, rimX2, absS } = frame
  return {
    bodyClip: sil,
    bodyOl: `${extraOl}<path d="${sil}" fill="none" stroke="${INK}" stroke-width="7.2" ${RL}/>`,
    bodyFront: `<g clip-path="url(#new-garment-clip)">${inner}<path d="${neckD}" fill="${shadeCol}" opacity="${f2(neckOp)}"/><path d="M${rimX1} ${rimTop} L${f(rimX2)} ${rimTop} Q${f(rimX2 + (shadeSide < 0 ? -10 : 10))} 196 ${f(rimX2)} ${rimBot} L${rimX1} ${rimBot} Z" fill="${shadeCol}" opacity="${f2(rimBase + absS * rimAmp)}"/></g>${afterClip}`,
  }
}

export function renderPawFill(palette: CatPalette, side: -1 | 1, glove?: string): string {
  if (glove) return `<path d="${PAW_SHAPE}" fill="${glove}"/>`
  const base = `<path d="${PAW_SHAPE}" fill="${palette.armColor ?? palette.fur}"/>`
  if (palette.armStyle === 'tabby') {
    return `${base}<g clip-path="url(#arm-clip)"><path d="M9.6 12.2 Q4.5 13.2 0.2 15.2" fill="none" stroke="${palette.stripe}" stroke-width="2.5" stroke-linecap="round"/></g>`
  }
  if (palette.armStyle === 'aceSpot' && side > 0) {
    return `${base}<g clip-path="url(#arm-clip)"><ellipse cx="3.2" cy="13.0" rx="3.0" ry="2.4" fill="${palette.stripe}"/></g>`
  }
  return base
}

export interface RenderedSleeveArm {
  isFar: boolean
  ol: string
  fill: string
  seam: string
}

export function renderSleeveArm(
  side: -1 | 1,
  frame: {
    yawRad: number
    s: number
    absS: number
    shoulderHalf: number
    breath: number
    patActive: boolean
    patElapsed: number
    lift?: number
    palette: CatPalette
  },
  cfg: Costume25DSleevePalette,
): RenderedSleeveArm {
  const { yawRad, s, absS, shoulderHalf, breath, patActive, patElapsed, lift = 0, palette } = frame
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

  const tube = cfg.furisode
    ? 'M-10.4 -3.5 C-13.2 4.8 -13.8 10.4 -11.0 13.0 Q0 15.2 10.2 12.0 C11.2 9.4 11.2 4.5 10.2 -3.5 C9.4 -9.2 -9.4 -9.2 -10.4 -3.5 Z'
    : cfg.flare
      ? 'M-10.2 -3.5 C-12.0 4.8 -12.4 9.8 -10.2 12.2 Q0 14.4 9.8 11.8 C11.0 9.2 11.0 4.5 10.2 -3.5 C9.4 -9.2 -9.4 -9.2 -10.2 -3.5 Z'
      : 'M-10.2 -3.5 C-11.2 4.5 -10.8 9.2 -8.8 11.4 Q0 13.6 8.8 11.4 C10.8 9.2 11.2 4.5 10.2 -3.5 C9.4 -9.2 -9.4 -9.2 -10.2 -3.5 Z'

  const openEdge =
    cfg.flare || cfg.furisode
      ? 'M-10.2 3 C-11.2 7.8 -10.8 10.6 -9.4 12.4 C-9.0 14.4 -8 18.8 0 19.8'
      : 'M-9.8 3 C-10.4 7.5 -9.8 10 -8.8 11.4 C-9.2 13.5 -8 18.8 0 19.8'

  const ol = `<g transform="${tf}"><path d="${PAW_SHAPE}" fill="none" stroke="${INK}" stroke-width="7.2" ${RL}/><path d="${tube}" fill="none" stroke="${INK}" stroke-width="7.2" ${RL}/></g>`

  const cuffTop = cfg.furisode
    ? 'M-12.4 8.2 Q-0.5 10.8 10.5 8.0'
    : cfg.flare
      ? 'M-11.0 8.2 Q0 10.6 10.2 8.0'
      : 'M-9.4 8.0 Q0 10.0 9.4 8.0'
  const cuffTop2 = cfg.furisode
    ? 'M-12.1 10.2 Q-0.5 12.8 10.4 9.9'
    : cfg.flare
      ? 'M-10.7 10.1 Q0 12.4 10.0 9.8'
      : 'M-9.2 9.8 Q0 11.8 9.2 9.8'
  const cuffShape = cfg.furisode
    ? 'M-12.4 8.2 Q-0.5 10.8 10.5 8.0 L10.2 12.0 Q0 15.2 -11.0 13.0 Z'
    : cfg.flare
      ? 'M-11.0 8.2 Q0 10.6 10.2 8.0 L9.8 11.8 Q0 14.4 -10.2 12.2 Z'
      : 'M-9.4 8.0 Q0 10.0 9.4 8.0 L8.8 11.4 Q0 13.6 -8.8 11.4 Z'
  const cuffEdge = cfg.furisode
    ? 'M-11.0 13.0 Q0 15.2 10.2 12.0'
    : cfg.flare
      ? 'M-10.2 12.2 Q0 14.4 9.8 11.8'
      : 'M-8.8 11.4 Q0 13.6 8.8 11.4'

  const cuffHtml = `<path d="${cuffShape}" fill="${cfg.cuff}"/>${
    cfg.trim
      ? `<path d="${cuffTop}" fill="none" stroke="${cfg.trim}" stroke-width="${cfg.trimW ?? 1.4}" ${RL}/>`
      : ''
  }${
    cfg.trim2
      ? `<path d="${cuffTop2}" fill="none" stroke="${cfg.trim2}" stroke-width="0.95" ${RL} opacity="0.88"/>`
      : ''
  }${
    cfg.cuffDot
      ? `<circle cx="4.2" cy="10.0" r="1.25" fill="${cfg.cuffDot}" stroke="${INK}" stroke-width="0.8"/>`
      : ''
  }${cfg.cuffExtra ?? ''}<path d="${cuffEdge}" fill="none" stroke="${cfg.cuffEdge ?? INK}" stroke-width="1.3" ${RL}/>`

  const fill = `<g transform="${tf}">${renderPawFill(palette, side, cfg.glove)}<circle cx="-1" cy="-2" r="10.2" fill="${cfg.weld ?? cfg.sleeve}"/><path d="${tube}" fill="${cfg.sleeve}"/>${
    cfg.midStripe
      ? `<path d="M-9.5 4.5 Q0 6.5 9.5 4.5" fill="none" stroke="${cfg.midStripe}" stroke-width="1.6" ${RL}/>`
      : ''
  }${cfg.sleeveExtra ?? ''}${cuffHtml}${
    armShade ? `<path d="${tube}" fill="${cfg.shade}" opacity="${f2(armShade)}"/>` : ''
  }${
    edgeOp > 0.04
      ? `<path d="${openEdge}" fill="none" stroke="${INK}" stroke-width="1.8" ${RL} opacity="${f2(edgeOp)}"/>`
      : ''
  }</g>`

  const sx1 = 120 + side * (shoulderHalf - 9.5) + s * 1.4
  const sx2 = 120 + side * (shoulderHalf + 2.5) + s * 1.4
  const seam = `<path d="M${f(sx1)} 174 Q${f((sx1 + sx2) * 0.5 - side * 1.5)} 183.5 ${f(sx2)} 188" fill="none" stroke="${cfg.seam}" stroke-width="1.2" stroke-linecap="round" opacity="${f2(cfg.seamOpacity ?? 0.58)}" />`
  return { isFar, ol, fill, seam }
}

export function renderSleevePair(
  frame: Omit<Parameters<typeof renderSleeveArm>[1], 'lift'> & {
    armLiftL?: number
    armLiftR?: number
  },
  cfg: Costume25DSleevePalette,
): Pick<Costume25DSlots, 'armOl' | 'armFar' | 'armNear'> {
  const left = renderSleeveArm(-1, { ...frame, lift: frame.armLiftL ?? 0 }, cfg)
  const right = renderSleeveArm(1, { ...frame, lift: frame.armLiftR ?? 0 }, cfg)
  return {
    armOl: left.ol + right.ol,
    armFar: (left.isFar ? left.fill : '') + (right.isFar ? right.fill : ''),
    armNear:
      (!left.isFar ? left.fill + left.seam : '') + (!right.isFar ? right.fill + right.seam : ''),
  }
}
