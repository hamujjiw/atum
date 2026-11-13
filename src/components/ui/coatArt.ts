import {
  isDefaultLook,
  type CatLook,
  type ColorId,
  type EyeId,
  type PatternId,
} from '@/domain/catLook'
import type { MascotId } from '@/domain/mascot'

/**
 * Corak bulu, warna mata, dan bentuk (bulu panjang, telinga lipat, ekor pendek) di atas rig kucing.
 * Corak khas karakter dihapus dulu, lalu corak pilihan digambar ulang dari bentuk kepala, badan, dan ekor
 * rig itu, jadi berlaku untuk kelima bentuk tubuh. Dijalankan sebelum kostum dan id diberi awalan.
 */

const SVG_NS = 'http://www.w3.org/2000/svg'
const WHITE = '#FFFDF8'
/** Garis wajah di atas bulu gelap diberi pinggiran terang supaya tetap terbaca. */
const HALO = '#EDE6EA'

/** Warna bulu utama, garis atau corak gelap, dan bagian terang (perut, moncong). */
interface Shade {
  main: string
  dark: string
  light: string
}

const SHADES: Record<ColorId, Shade> = {
  putih: { main: WHITE, dark: '#E6DED3', light: '#FFFFFF' },
  krem: { main: '#F6E2C0', dark: '#D7AE72', light: '#FFF7EA' },
  oranye: { main: '#F2A65A', dark: '#C96A22', light: '#FFE7CB' },
  cokelat: { main: '#A07A58', dark: '#57402D', light: '#EBDCC8' },
  abu: { main: '#8D94A2', dark: '#585F6D', light: '#E2E5EC' },
  hitam: { main: '#3D3942', dark: '#26232A', light: '#5E5966' },
  perak: { main: '#C9CED8', dark: '#646B79', light: '#F5F6FA' },
  emas: { main: '#E8A450', dark: '#553528', light: '#FFF3E2' },
}

/** Warna titik siam: cokelat tua (seal), abu kebiruan, dan oranye (flame). */
const POINTS: Partial<Record<ColorId, string>> = {
  cokelat: '#5A4338',
  abu: '#6F7689',
  oranye: '#DA884A',
}

/** Pasangan warna telon dan kembang: klasik oranye dan hitam, pudar krem dan abu. */
const PAIRS: Partial<Record<ColorId, { warm: string; cool: string }>> = {
  oranye: { warm: '#EF9C4E', cool: '#3D3942' },
  hitam: { warm: '#D98545', cool: '#3D3942' },
  krem: { warm: '#F0D2A2', cool: '#8D94A2' },
  abu: { warm: '#EBCB9C', cool: '#8D94A2' },
}

const EYES: Record<Exclude<EyeId, 'asli'>, string> = {
  tembaga: '#C56A2C',
  emas: '#C99A1E',
  hijau: '#3E8F5A',
  biru: '#3F7BC4',
}

/** Warna asli rig yang diganti saat corak dipilih. */
const ORIGINAL: Record<MascotId, { main: string; light: string; eyes: string }> = {
  atum: { main: '#7C8391', light: '#E4E7EE', eyes: '#2B2427' },
  miko: { main: '#FFD6A1', light: '#FFF7EC', eyes: '#2B2427' },
  ace: { main: '#E8A450', light: '#FFF3E2', eyes: '#2E5A42' },
  mochi: { main: '#FFFDF8', light: '#FFFDF8', eyes: '#2B2427' },
}

// ---------------------------------------------------------------- geometri

type Point = [number, number]

interface Box {
  x0: number
  y0: number
  x1: number
  y1: number
  w: number
  h: number
}

/** Titik-titik di sepanjang path (perintah M, L, H, V, C, Q, Z), cukup rapat untuk kotak dan kontur. */
function sample(d: string): Point[] {
  const tokens = d.match(/[a-zA-Z]|-?\d*\.?\d+(?:e-?\d+)?/g) ?? []
  const points: Point[] = []
  let i = 0
  let cmd = 'M'
  let cur: Point = [0, 0]
  let start: Point = [0, 0]
  const num = () => Number(tokens[i++])
  while (i < tokens.length) {
    if (/[a-zA-Z]/.test(tokens[i]!)) cmd = tokens[i++]!
    const rel = cmd === cmd.toLowerCase()
    const at = (x: number, y: number): Point => (rel ? [cur[0] + x, cur[1] + y] : [x, y])
    switch (cmd.toUpperCase()) {
      case 'M':
        cur = at(num(), num())
        start = cur
        points.push(cur)
        cmd = rel ? 'l' : 'L'
        break
      case 'L':
        cur = at(num(), num())
        points.push(cur)
        break
      case 'H':
        cur = [rel ? cur[0] + num() : num(), cur[1]]
        points.push(cur)
        break
      case 'V':
        cur = [cur[0], rel ? cur[1] + num() : num()]
        points.push(cur)
        break
      case 'C': {
        const p1 = at(num(), num())
        const p2 = at(num(), num())
        const p3 = at(num(), num())
        for (let s = 1; s <= 16; s += 1) {
          const t = s / 16
          const u = 1 - t
          points.push([
            u * u * u * cur[0] + 3 * u * u * t * p1[0] + 3 * u * t * t * p2[0] + t * t * t * p3[0],
            u * u * u * cur[1] + 3 * u * u * t * p1[1] + 3 * u * t * t * p2[1] + t * t * t * p3[1],
          ])
        }
        cur = p3
        break
      }
      case 'Q': {
        const p1 = at(num(), num())
        const p2 = at(num(), num())
        for (let s = 1; s <= 12; s += 1) {
          const t = s / 12
          const u = 1 - t
          points.push([
            u * u * cur[0] + 2 * u * t * p1[0] + t * t * p2[0],
            u * u * cur[1] + 2 * u * t * p1[1] + t * t * p2[1],
          ])
        }
        cur = p2
        break
      }
      case 'Z':
        cur = start
        points.push(cur)
        break
      default:
        i += 1
    }
  }
  return points
}

function boxOf(points: Point[]): Box {
  const xs = points.map((p) => p[0])
  const ys = points.map((p) => p[1])
  const x0 = Math.min(...xs)
  const y0 = Math.min(...ys)
  const x1 = Math.max(...xs)
  const y1 = Math.max(...ys)
  return { x0, y0, x1, y1, w: x1 - x0, h: y1 - y0 }
}

/** Titik kontur di sisi kiri atau kanan pada ketinggian y, beserta arah keluarnya. */
function edgeAt(points: Point[], y: number, side: -1 | 1, mid: number) {
  let best: { p: Point; n: Point } | null = null
  for (let k = 1; k < points.length; k += 1) {
    const a = points[k - 1]!
    const b = points[k]!
    if ((a[1] - y) * (b[1] - y) > 0 || a[1] === b[1]) continue
    const t = (y - a[1]) / (b[1] - a[1])
    const x = a[0] + (b[0] - a[0]) * t
    if ((x - mid) * side <= 0) continue
    // Normal tegak lurus ruas, diarahkan keluar dari tengah.
    let nx = b[1] - a[1]
    let ny = -(b[0] - a[0])
    if (nx * side < 0) {
      nx = -nx
      ny = -ny
    }
    const len = Math.hypot(nx, ny) || 1
    if (!best || (x - best.p[0]) * side > 0) best = { p: [x, y], n: [nx / len, ny / len] }
  }
  return best
}

/** Titik tertinggi kontur pada posisi x. */
function topAt(points: Point[], x: number) {
  let best: number | null = null
  for (let k = 1; k < points.length; k += 1) {
    const a = points[k - 1]!
    const b = points[k]!
    if ((a[0] - x) * (b[0] - x) > 0 || a[0] === b[0]) continue
    const y = a[1] + ((b[1] - a[1]) * (x - a[0])) / (b[0] - a[0])
    if (best === null || y < best) best = y
  }
  return best
}

const r = (v: number) => Math.round(v * 10) / 10
const pt = (p: Point) => `${r(p[0])} ${r(p[1])}`

// ---------------------------------------------------------------- DOM

const byClass = (root: Element, name: string) => [...root.querySelectorAll(`[class~="${name}"]`)]
const fillPart = (root: Element, name: string) =>
  byClass(root, name).find((el) => !el.closest('[class~="ol"]'))
const olPart = (root: Element, name: string) =>
  byClass(root, name).find((el) => el.closest('[class~="ol"]'))

function nodes(doc: Document, markup: string) {
  const parsed = new DOMParser().parseFromString(
    `<svg xmlns="${SVG_NS}">${markup}</svg>`,
    'image/svg+xml',
  )
  return [...parsed.documentElement.childNodes].map((node) => doc.importNode(node, true))
}

const filled = (el: Element) =>
  el.tagName === 'path' && (el.getAttribute('fill') ?? 'none') !== 'none'
const dashed = (el: Element) => el.hasAttribute('stroke-dasharray') || el.hasAttribute('pathLength')

interface Rig {
  doc: Document
  root: Element
  ink: string
  head: Element
  headD: string
  headPts: Point[]
  H: Box
  body: Element
  bodyGroup: Element
  bodyD: string
  bodyPts: Point[]
  B: Box
  eyeY: number
  mouthY: number
  mid: number
  headSw: number
  bodySw: number
}

function readRig(svg: string): Rig | null {
  const doc = new DOMParser().parseFromString(svg, 'image/svg+xml')
  const root = doc.documentElement
  const headMove = fillPart(root, 'head-move')
  const bodyGroup = fillPart(root, 'body')
  if (!headMove || !bodyGroup) return null
  const head = [...headMove.children].find(filled)
  const body = [...bodyGroup.children].find(filled)
  const headD = head?.getAttribute('d')
  const bodyD = body?.getAttribute('d')
  if (!head || !body || !headD || !bodyD) return null
  const olPaths = [...(byClass(root, 'ol')[0]?.querySelectorAll('path') ?? [])]
  const headLine = olPaths.find((el) => el.getAttribute('d') === headD)
  const bodyLine = olPaths.find((el) => el.getAttribute('d') === bodyD)
  const style = root.getAttribute('style') ?? ''
  const origin = (name: string) =>
    /(-?[\d.]+)px (-?[\d.]+)px/.exec(new RegExp(`--o-${name}:([^;]+)`).exec(style)?.[1] ?? '')
  const eyes = origin('eyes')
  const mouth = origin('mouth')
  const headPts = sample(headD)
  const bodyPts = sample(bodyD)
  const H = boxOf(headPts)
  return {
    doc,
    root,
    ink: headLine?.getAttribute('stroke') ?? '#4B4146',
    head,
    headD,
    headPts,
    H,
    body,
    bodyGroup,
    bodyD,
    bodyPts,
    B: boxOf(bodyPts),
    eyeY: Number(eyes?.[2] ?? H.y0 + H.h * 0.56),
    mouthY: Number(mouth?.[2] ?? H.y0 + H.h * 0.66),
    mid: Number(eyes?.[1] ?? (H.x0 + H.x1) / 2),
    headSw: Number(headLine?.getAttribute('stroke-width') ?? 7.2),
    bodySw: Number(bodyLine?.getAttribute('stroke-width') ?? 7.2),
  }
}

// ---------------------------------------------------------------- corak

/** Warna tiap bagian dan gambar corak untuk satu pilihan corak dan warna. */
interface Coat {
  base: string
  /** Warna kulit kelopak (Miko) dan pipi yang ikut warna di sekitar mata. */
  lids: string
  ears: [string, string]
  arms: [string, string]
  tail: string
  chest: string
  /** Warna bulu pipi dan sisi badan untuk bulu panjang: kiri, kanan. */
  cheeks: [string, string]
  sides: [string, string]
  /** Corak di lengan, digambar di koordinat lokal lengan dan dipotong bentuk lengan. */
  armMarks?: { kind: 'stripes' | 'spot'; color: string }
  head: (rig: Rig) => string
  body: (rig: Rig) => string
  /** Garis di ekor; `along` memakai panjang ekor 100 supaya bisa menandai ujungnya. */
  tailMarks?: { color: string; dash: string; along?: boolean }[]
  darkFace: boolean
}

const ellipse = (cx: number, cy: number, rx: number, ry: number, fill: string, rot = 0) =>
  `<ellipse cx="${r(cx)}" cy="${r(cy)}" rx="${r(rx)}" ry="${r(ry)}" fill="${fill}"${rot ? ` transform="rotate(${rot} ${r(cx)} ${r(cy)})"` : ''}/>`

const stroke = (d: string, color: string, width: number) =>
  `<path d="${d}" fill="none" stroke="${color}" stroke-width="${r(width)}" stroke-linecap="round" stroke-linejoin="round"/>`

/** Garis dahi berbentuk M dan garis pipi khas kucing tabby. */
function tabbyHead({ H, mid, eyeY }: Rig, color: string, spots = false) {
  const w = H.w
  const sw = w * 0.026
  const top = H.y0 + H.h * 0.05
  const lines = [
    `M${pt([mid - w * 0.085, top + H.h * 0.02])}v${r(H.h * 0.11)}`,
    `M${pt([mid, top])}v${r(H.h * 0.14)}`,
    `M${pt([mid + w * 0.085, top + H.h * 0.02])}v${r(H.h * 0.11)}`,
  ].join('')
  let out = stroke(lines, color, sw)
  if (spots) {
    out +=
      ellipse(mid - w * 0.25, H.y0 + H.h * 0.26, w * 0.068, H.h * 0.058, color, -30) +
      ellipse(mid + w * 0.26, H.y0 + H.h * 0.24, w * 0.063, H.h * 0.054, color, 30) +
      ellipse(H.x0 + w * 0.13, H.y0 + H.h * 0.44, w * 0.04, H.h * 0.034, color, -10) +
      ellipse(H.x1 - w * 0.13, H.y0 + H.h * 0.42, w * 0.037, H.h * 0.032, color, 10)
    return out
  }
  for (const side of [-1, 1] as const) {
    const x = side < 0 ? H.x0 : H.x1
    const cheek = (y: number, len: number) =>
      `M${pt([x - side * 4, y])}Q${pt([x + side * -len * 0.5, y + H.h * 0.012])} ${pt([x + side * -len, y + H.h * 0.035])}`
    out += stroke(
      cheek(eyeY + H.h * 0.03, w * 0.15) + cheek(eyeY + H.h * 0.13, w * 0.12),
      color,
      sw,
    )
    out += stroke(
      `M${pt([mid + side * w * 0.3, H.y0 + H.h * 0.1])}Q${pt([mid + side * w * 0.25, H.y0 + H.h * 0.17])} ${pt([mid + side * w * 0.21, H.y0 + H.h * 0.24])}`,
      color,
      sw,
    )
  }
  return out
}

const muzzle = ({ mid, mouthY, H }: Rig, color: string) =>
  ellipse(mid, mouthY + H.h * 0.02, H.w * 0.17, H.h * 0.12, color)

const belly = ({ B, mid }: Rig, color: string) =>
  ellipse(mid, B.y0 + B.h * 0.66, B.w * 0.26, B.h * 0.25, color)

function tabbyBody({ B, mid }: Rig, color: string, light: string, spots = false) {
  let out = belly({ B, mid } as Rig, light)
  if (spots) {
    out +=
      ellipse(B.x0 + B.w * 0.1, B.y0 + B.h * 0.6, B.w * 0.085, B.h * 0.11, color, -25) +
      ellipse(B.x1 - B.w * 0.08, B.y0 + B.h * 0.5, B.w * 0.075, B.h * 0.1, color, 20) +
      ellipse(B.x1 - B.w * 0.15, B.y0 + B.h * 0.92, B.w * 0.055, B.h * 0.07, color, 10)
    return out
  }
  const sw = B.w * 0.05
  for (const side of [-1, 1] as const) {
    const x = side < 0 ? B.x0 : B.x1
    const band = (y: number, len: number) =>
      `M${pt([x - side * 6, y])}Q${pt([x - side * len * 0.6, y + B.h * 0.02])} ${pt([x - side * len, y + B.h * 0.1])}`
    out += stroke(
      band(B.y0 + B.h * 0.38, B.w * 0.2) +
        band(B.y0 + B.h * 0.6, B.w * 0.22) +
        band(B.y0 + B.h * 0.82, B.w * 0.18),
      color,
      sw,
    )
  }
  return out
}

function coatOf(pattern: Exclude<PatternId, 'asli'>, color: ColorId): Coat {
  const shade = SHADES[color]
  const plain = (base: string): Omit<Coat, 'head' | 'body'> => ({
    base,
    lids: base,
    ears: [base, base],
    arms: [base, base],
    tail: base,
    chest: shade.light,
    cheeks: [base, base],
    sides: [base, base],
    darkFace: color === 'hitam',
  })
  switch (pattern) {
    case 'polos':
      return {
        ...plain(shade.main),
        chest: color === 'putih' ? WHITE : shade.light,
        head: () => '',
        body: (rig) => (color === 'putih' ? '' : belly(rig, shade.light)),
      }
    case 'tabby':
      return {
        ...plain(shade.main),
        head: (rig) => muzzle(rig, shade.light) + tabbyHead(rig, shade.dark),
        body: (rig) => tabbyBody(rig, shade.dark, shade.light),
        armMarks: { kind: 'stripes', color: shade.dark },
        tailMarks: [{ color: shade.dark, dash: '4 9' }],
        darkFace: false,
      }
    case 'tutul':
      return {
        ...plain(shade.main),
        head: (rig) => muzzle(rig, shade.light) + tabbyHead(rig, shade.dark, true),
        body: (rig) => tabbyBody(rig, shade.dark, shade.light, true),
        armMarks: { kind: 'spot', color: shade.dark },
        tailMarks: [
          { color: shade.dark, dash: '4 9' },
          { color: shade.dark, dash: '0 84 16', along: true },
        ],
        darkFace: false,
      }
    case 'bicolor': {
      const main = shade.main
      return {
        ...plain(WHITE),
        lids: main,
        ears: [main, main],
        tail: main,
        chest: WHITE,
        sides: [main, main],
        head: ({ H, mid, eyeY }) => {
          const cut = eyeY + H.h * 0.13
          const gap = H.w * 0.075
          return `<path d="M${pt([H.x0 - 6, H.y0 - 6])}H${r(H.x1 + 6)}V${r(cut)}Q${pt([mid + H.w * 0.2, cut + H.h * 0.02])} ${pt([mid + gap * 1.5, eyeY + H.h * 0.05])}Q${pt([mid + gap * 0.7, H.y0 + H.h * 0.42])} ${pt([mid, H.y0 + H.h * 0.3])}Q${pt([mid - gap * 0.7, H.y0 + H.h * 0.42])} ${pt([mid - gap * 1.5, eyeY + H.h * 0.05])}Q${pt([mid - H.w * 0.2, cut + H.h * 0.02])} ${pt([H.x0 - 6, cut])}Z" fill="${main}"/>`
        },
        body: ({ B }) =>
          ellipse(B.x0 + B.w * 0.04, B.y0 + B.h * 0.4, B.w * 0.27, B.h * 0.5, main, 8) +
          ellipse(B.x1 - B.w * 0.02, B.y0 + B.h * 0.48, B.w * 0.24, B.h * 0.46, main, -8),
        darkFace: color === 'hitam',
      }
    }
    case 'tuxedo':
      return {
        ...plain(shade.main),
        arms: [WHITE, WHITE],
        chest: WHITE,
        head: ({ H, mid, mouthY }) =>
          ellipse(mid, mouthY + H.h * 0.06, H.w * 0.2, H.h * 0.15, WHITE) +
          ellipse(mid, H.y1, H.w * 0.24, H.h * 0.13, WHITE),
        body: ({ B, mid }) => ellipse(mid, B.y0 + B.h * 0.62, B.w * 0.3, B.h * 0.62, WHITE),
      }
    case 'telon': {
      const { warm, cool } = PAIRS[color]!
      return {
        ...plain(WHITE),
        lids: WHITE,
        ears: [warm, cool],
        tail: warm,
        chest: WHITE,
        sides: [cool, warm],
        head: ({ H }) =>
          ellipse(H.x0 + H.w * 0.12, H.y0 + H.h * 0.12, H.w * 0.34, H.h * 0.34, warm, -15) +
          ellipse(H.x1 - H.w * 0.08, H.y0 + H.h * 0.02, H.w * 0.27, H.h * 0.24, cool, 20),
        body: ({ B }) =>
          ellipse(B.x1, B.y0 + B.h * 0.62, B.w * 0.3, B.h * 0.38, warm, -10) +
          ellipse(B.x0 + B.w * 0.02, B.y0 + B.h * 0.3, B.w * 0.22, B.h * 0.3, cool, 15) +
          ellipse(B.x0 + B.w * 0.2, B.y0 + B.h * 0.95, B.w * 0.12, B.h * 0.12, warm),
        tailMarks: [{ color: cool, dash: '0 70 30', along: true }],
        darkFace: false,
      }
    }
    case 'kembang': {
      const { warm, cool } = PAIRS[color]!
      return {
        ...plain(cool),
        lids: warm,
        ears: [warm, cool],
        arms: [warm, cool],
        chest: warm,
        cheeks: [warm, cool],
        sides: [warm, cool],
        head: ({ H, mid }) =>
          `<path d="M${pt([H.x0 - 6, H.y0 - 6])}H${r(mid + H.w * 0.03)}Q${pt([mid - H.w * 0.04, H.y0 + H.h * 0.3])} ${pt([mid + H.w * 0.02, H.y0 + H.h * 0.55])}Q${pt([mid + H.w * 0.06, H.y0 + H.h * 0.8])} ${pt([mid - H.w * 0.02, H.y1 + 6])}H${r(H.x0 - 6)}Z" fill="${warm}"/>` +
          ellipse(H.x1 - H.w * 0.16, H.y0 + H.h * 0.3, H.w * 0.07, H.h * 0.06, warm, 20) +
          ellipse(H.x1 - H.w * 0.08, H.y0 + H.h * 0.72, H.w * 0.06, H.h * 0.05, warm) +
          ellipse(H.x0 + H.w * 0.2, H.y0 + H.h * 0.62, H.w * 0.05, H.h * 0.045, cool),
        body: ({ B, mid }) =>
          ellipse(B.x0 + B.w * 0.08, B.y0 + B.h * 0.55, B.w * 0.26, B.h * 0.48, warm, 10) +
          ellipse(mid + B.w * 0.18, B.y0 + B.h * 0.9, B.w * 0.12, B.h * 0.14, warm) +
          ellipse(B.x1 - B.w * 0.06, B.y0 + B.h * 0.35, B.w * 0.09, B.h * 0.12, warm),
        tailMarks: [{ color: warm, dash: '10 14' }],
        darkFace: color === 'hitam',
      }
    }
    case 'siam': {
      const point = POINTS[color] ?? POINTS.cokelat!
      const cream = '#F5EBDC'
      return {
        ...plain(cream),
        ears: [point, point],
        arms: [point, point],
        tail: point,
        chest: '#FBF5EC',
        head: ({ H, mid, mouthY, eyeY }) =>
          `<radialGradient id="coat-mask"><stop offset="0.55" stop-color="${point}"/><stop offset="1" stop-color="${point}" stop-opacity="0"/></radialGradient>` +
          ellipse(mid, (eyeY + mouthY) / 2 + H.h * 0.03, H.w * 0.33, H.h * 0.27, 'url(#coat-mask)'),
        body: ({ B, mid }) =>
          `<radialGradient id="coat-shade"><stop offset="0.5" stop-color="${point}" stop-opacity="0"/><stop offset="1" stop-color="${point}" stop-opacity="0.35"/></radialGradient>` +
          ellipse(mid, B.y0 + B.h * 0.5, B.w * 0.62, B.h * 0.7, 'url(#coat-shade)'),
        darkFace: true,
      }
    }
  }
}

/** Menghapus corak khas karakter: garis, totol, bercak, perut, dan moncong. */
function clearMarks(rig: Rig) {
  const { head, bodyGroup, ink, root } = rig
  // Kepala: semua sesudah path kepala sampai pipi, kecuali jambul dan garis bertinta.
  for (let el = head.nextElementSibling; el && el.getAttribute('class') !== 'blush';) {
    const next = el.nextElementSibling
    if (el.getAttribute('stroke') !== ink) el.remove()
    el = next
  }
  for (const el of byClass(root, 'arm-mark')) el.remove()
  // Badan: perut dan totol yang dipotong bentuk badan.
  for (const el of [...bodyGroup.children]) {
    if (el.hasAttribute('clip-path')) el.remove()
  }
  // Ekor: garis dan ujung gelap yang memakai dasharray.
  const tails = [...byClass(root, 'tail').filter((el) => !el.closest('[class~="ol"]')), bodyGroup]
  for (const group of tails)
    for (const el of [...group.querySelectorAll(':scope > path, :scope > g > path')])
      if (el.getAttribute('fill') === 'none' && dashed(el) && el.getAttribute('stroke') !== ink)
        el.remove()
}

/** Path isian ekor (bukan garis tepi): di grup ekor, atau di badan untuk ekor dewasa. */
function tailFills(rig: Rig) {
  const { root, bodyGroup, ink } = rig
  const inTail = byClass(root, 'tail')
    .filter((el) => !el.closest('[class~="ol"]'))
    .flatMap((el) => [...el.querySelectorAll('path')])
  const inBody = [...bodyGroup.children].filter(
    (el) =>
      el.tagName === 'path' &&
      el.getAttribute('fill') === 'none' &&
      el.getAttribute('stroke') !== ink &&
      Number(el.getAttribute('stroke-width') ?? 0) >= 6,
  )
  return [...inTail, ...inBody].filter((el) => !dashed(el))
}

/** Garis tepi ekor: di lapisan ol, atau garis tebal bertinta di badan untuk ekor dewasa. */
function tailLines(rig: Rig) {
  const { root, bodyGroup, ink } = rig
  const ol = olPart(root, 'tail')
  return [
    ...(ol ? [...ol.querySelectorAll('path')] : []),
    ...[...bodyGroup.children].filter(
      (el) =>
        el.tagName === 'path' &&
        el.getAttribute('fill') === 'none' &&
        el.getAttribute('stroke') === ink &&
        Number(el.getAttribute('stroke-width') ?? 0) >= 8,
    ),
  ]
}

/** Garis belang di sisi luar lengan, atau satu totol di lengan kanan. Koordinat lokal lengan rig. */
function armMarks(coat: Coat, side: number) {
  const mark = coat.armMarks
  if (!mark) return ''
  if (mark.kind === 'stripes')
    return `<path d="M9.8 6.5Q4.5 7.6 -0.5 10.4M10 11.6Q5 12.6 0.5 15.4" fill="none" stroke="${mark.color}" stroke-width="3" stroke-linecap="round"/>`
  return side === 1 ? ellipse(3.4, 12.6, 3.4, 2.8, mark.color) : ''
}

function paintCoat(rig: Rig, mascot: MascotId, coat: Coat) {
  const { doc, root, head, body, bodyGroup, headD, bodyD } = rig
  const original = ORIGINAL[mascot]
  clearMarks(rig)

  // Telinga kanan disamakan dengan cermin telinga kiri, supaya bagian dalamnya selalu pink.
  const earL = fillPart(root, 'ear-l-move')
  const earR = fillPart(root, 'ear-r-move')
  if (earL && earR) {
    earR.replaceChildren(
      ...nodes(
        doc,
        `<g transform="translate(${r(rig.mid * 2)} 0) scale(-1 1)">${[...earL.children].map((el) => new XMLSerializer().serializeToString(el)).join('')}</g>`,
      ),
    )
  }
  ;[earL, earR].forEach((ear, side) => {
    for (const el of ear?.querySelectorAll('path') ?? [])
      if (!el.classList.contains('ear-in')) el.setAttribute('fill', coat.ears[side]!)
  })

  ;(['arm-l', 'arm-r'] as const).forEach((name, side) => {
    const arm = fillPart(root, name)
    for (const el of arm?.querySelectorAll('path') ?? [])
      if (filled(el)) el.setAttribute('fill', coat.arms[side]!)
    const marks = armMarks(coat, side)
    const local = arm?.querySelector('g[transform]')
    if (marks && local)
      local.append(...nodes(doc, `<g class="arm-mark" clip-path="url(#armclip)">${marks}</g>`))
  })

  for (const el of byClass(root, 'lids'))
    for (const path of el.querySelectorAll('path'))
      if (path.getAttribute('fill') === original.main) path.setAttribute('fill', coat.lids)

  for (const el of tailFills(rig)) el.setAttribute('stroke', coat.tail)

  // Bulu dada (bentuk muda dan dewasa) mengikuti warna dada corak.
  for (const el of [...bodyGroup.children])
    if (
      el !== body &&
      filled(el) &&
      [original.light, original.main].includes(el.getAttribute('fill')!)
    )
      el.setAttribute('fill', coat.chest)

  head.setAttribute('fill', coat.base)
  body.setAttribute('fill', coat.base)

  const defs = doc.createElementNS(SVG_NS, 'defs')
  defs.append(
    ...nodes(
      doc,
      `<clipPath id="coat-head"><path d="${headD}"/></clipPath><clipPath id="coat-body"><path d="${bodyD}"/></clipPath>`,
    ),
  )
  root.insertBefore(defs, root.firstChild)

  const headArt = coat.head(rig)
  if (headArt) {
    const [group] = nodes(doc, `<g class="coat" clip-path="url(#coat-head)">${headArt}</g>`)
    if (group) head.after(group)
  }
  const bodyArt = coat.body(rig)
  if (bodyArt) {
    const [group] = nodes(doc, `<g class="coat" clip-path="url(#coat-body)">${bodyArt}</g>`)
    // Corak badan di bawah bulu dada dan tangan, di atas path badan.
    if (group) body.after(group)
  }

  for (const el of tailFills(rig))
    for (const { color, dash, along } of [...(coat.tailMarks ?? [])].reverse()) {
      const mark = el.cloneNode() as Element
      mark.setAttribute('stroke', color)
      mark.setAttribute('stroke-dasharray', dash)
      if (along) mark.setAttribute('pathLength', '100')
      else {
        mark.setAttribute('stroke-dashoffset', '-10')
        mark.removeAttribute('stroke-linecap')
      }
      el.after(mark)
    }
}

const PUPIL = '#2B2427'

/** Mencampur warna hex dengan warna lain; `amount` 0 sampai 1. */
function mix(color: string, other: string, amount: number) {
  const channel = (hex: string, i: number) => parseInt(hex.slice(1 + i * 2, 3 + i * 2), 16)
  return `#${[0, 1, 2]
    .map((i) =>
      Math.round(channel(color, i) * (1 - amount) + channel(other, i) * amount)
        .toString(16)
        .padStart(2, '0'),
    )
    .join('')}`
}

/**
 * Mata berwarna: iris bergradasi (terang di tengah, gelap di tepi) dengan pupil gelap di tengahnya, lalu
 * kilau mata tetap di atas. Mata rig aslinya satu bulatan gelap, jadi pupil ditambahkan di sini.
 */
function paintEyes(rig: Rig, original: string, iris: string) {
  const { doc, root } = rig
  const defs = doc.createElementNS(SVG_NS, 'defs')
  defs.append(
    ...nodes(
      doc,
      `<radialGradient id="coat-iris" cx="0.5" cy="0.6" r="0.6"><stop offset="0" stop-color="${mix(iris, '#FFFFFF', 0.35)}"/><stop offset="0.65" stop-color="${iris}"/><stop offset="1" stop-color="${mix(iris, '#000000', 0.35)}"/></radialGradient>`,
    ),
  )
  root.insertBefore(defs, root.firstChild)
  for (const el of [...root.querySelectorAll('ellipse')]) {
    if (el.getAttribute('fill') !== original) continue
    const cx = Number(el.getAttribute('cx'))
    const cy = Number(el.getAttribute('cy'))
    const rx = Number(el.getAttribute('rx'))
    const ry = Number(el.getAttribute('ry'))
    el.setAttribute('fill', 'url(#coat-iris)')
    el.setAttribute('stroke', mix(iris, '#000000', 0.45))
    el.setAttribute('stroke-width', String(r(rx * 0.12)))
    const [pupil] = nodes(doc, ellipse(cx, cy + ry * 0.06, rx * 0.5, ry * 0.58, PUPIL))
    if (pupil) el.after(pupil)
  }
}

/** Garis wajah diberi pinggiran terang supaya terbaca di atas bulu gelap. */
function haloFace(rig: Rig, irisColor: string | null) {
  const { root, ink } = rig
  const groups = ['brows', 'mouth', 'face-happy', 'face-sleep'].flatMap((name) =>
    byClass(root, name),
  )
  for (const group of groups)
    for (const el of [...group.querySelectorAll('path')]) {
      if (el.getAttribute('stroke') !== ink) continue
      const halo = el.cloneNode() as Element
      halo.setAttribute('stroke', HALO)
      halo.setAttribute('fill', 'none')
      halo.setAttribute(
        'stroke-width',
        String(r(Number(el.getAttribute('stroke-width') ?? 3) + 2.6)),
      )
      el.before(halo)
    }
  for (const el of root.querySelectorAll('ellipse'))
    if (irisColor && el.getAttribute('fill') === irisColor) {
      el.setAttribute('stroke', HALO)
      el.setAttribute('stroke-width', '1.6')
    }
}

/** Bulu panjang: jumbai di pipi dan sisi badan, kerah bulu di dada, dan ekor yang lebih tebal. */
function longFur(rig: Rig, coat: Coat | null) {
  const { doc, root, head, body, bodyGroup, ink, H, B, mid, eyeY, headPts, bodyPts } = rig
  const tufts = (
    points: Point[],
    ys: number[],
    len: number,
    width: number,
    colors: [string, string],
  ) => {
    const fill: string[] = []
    const line: string[] = []
    for (const side of [-1, 1] as const)
      for (const y of ys) {
        const edge = edgeAt(points, y, side, mid)
        if (!edge) continue
        const { p, n } = edge
        const t: Point = [-n[1], n[0]]
        const a: Point = [p[0] - t[0] * width - n[0] * 4, p[1] - t[1] * width - n[1] * 4]
        const b: Point = [p[0] + t[0] * width - n[0] * 4, p[1] + t[1] * width - n[1] * 4]
        // Ujung jumbai sedikit turun, seperti bulu yang jatuh; sisi luarnya membulat.
        const tip: Point = [p[0] + n[0] * len, p[1] + n[1] * len + len * 0.5]
        const outer = (from: Point, k: number): Point => [
          from[0] + n[0] * len * k,
          from[1] + n[1] * len * k,
        ]
        const d = `M${pt(a)}Q${pt(outer(a, 0.95))} ${pt(tip)}Q${pt(outer(b, 0.25))} ${pt(b)}Z`
        fill.push(`<path d="${d}" fill="${colors[side < 0 ? 0 : 1]}"/>`)
        line.push(d)
      }
    return { fill: fill.join(''), line: line.join('') }
  }
  const cheeks = tufts(
    headPts,
    [eyeY + H.h * 0.04, eyeY + H.h * 0.16, eyeY + H.h * 0.28],
    H.w * 0.075,
    H.h * 0.085,
    coat?.cheeks ?? [head.getAttribute('fill')!, head.getAttribute('fill')!],
  )
  const sides = tufts(
    bodyPts,
    [B.y0 + B.h * 0.62],
    B.w * 0.07,
    B.h * 0.12,
    coat?.sides ?? [body.getAttribute('fill')!, body.getAttribute('fill')!],
  )
  const outline = (d: string, width: number) =>
    `<path d="${d}" fill="none" stroke="${ink}" stroke-width="${r(width)}" stroke-linejoin="round"/>`
  olPart(root, 'head-move')?.append(...nodes(doc, outline(cheeks.line, rig.headSw)))
  olPart(root, 'body')?.append(...nodes(doc, outline(sides.line, rig.bodySw)))
  const [headTufts] = nodes(doc, `<g class="fluff">${cheeks.fill}</g>`)
  if (headTufts) head.before(headTufts)
  const [bodyTufts] = nodes(doc, `<g class="fluff">${sides.fill}</g>`)
  if (bodyTufts) body.before(bodyTufts)

  // Kerah bulu di bawah dagu, kecuali bentuk yang sudah punya bulu dada.
  const hasChest = [...bodyGroup.children].some((el) => el !== body && filled(el))
  if (!hasChest) {
    const chest = coat?.chest ?? '#FFFFFF'
    const top = H.y1 - 6
    const w = B.w * 0.26
    const depth = B.h * 0.3
    const scallop = Array.from({ length: 4 }, (_, k) => {
      const x = mid + w - (w / 2) * (k + 1)
      return `Q${pt([x + w / 4, top + depth * (k % 2 ? 1.05 : 0.85)])} ${pt([x, top + depth * (k % 2 ? 0.55 : 0.7)])}`
    }).join('')
    const [ruff] = nodes(
      doc,
      `<path d="M${pt([mid + w, top])}${scallop}L${pt([mid - w, top])}Z" fill="${chest}"/>`,
    )
    const arm = fillPart(root, 'arm-l')
    if (ruff) bodyGroup.insertBefore(ruff, arm ?? null)
  }

  for (const el of [...tailLines(rig), ...tailFills(rig)])
    el.setAttribute('stroke-width', String(r(Number(el.getAttribute('stroke-width') ?? 8) * 1.55)))
  for (const el of root.querySelectorAll('path[stroke-dasharray]'))
    if (el.getAttribute('fill') === 'none' && Number(el.getAttribute('stroke-width')) >= 6)
      el.setAttribute('stroke-width', String(r(Number(el.getAttribute('stroke-width')) * 1.55)))
}

/** Telinga lipat: telinga mengecil dan merunduk ke depan, menempel di kepala. */
function foldEars(rig: Rig) {
  const { root } = rig
  for (const [name, side] of [
    ['ear-l-move', -1],
    ['ear-r-move', 1],
  ] as const) {
    const line = olPart(root, name)?.querySelector('path')?.getAttribute('d')
    if (!line) continue
    const box = boxOf(sample(line))
    // Titik tumpu di tepi atas kepala tepat di bawah telinga, supaya telinga tetap menyembul.
    const px = box.x0 + box.w * 0.5
    const py = topAt(rig.headPts, px) ?? box.y1
    const transform = `translate(${r(px)} ${r(py)}) rotate(${side * 34}) scale(0.72 0.52) translate(${r(-px)} ${r(-py)})`
    for (const group of byClass(root, name)) {
      const wrap = rig.doc.createElementNS(SVG_NS, 'g')
      wrap.setAttribute('transform', transform)
      wrap.append(...group.childNodes)
      group.append(wrap)
    }
  }
  for (const el of byClass(root, 'ear-base')) el.remove()
}

/** Ekor pendek (bobtail): hanya pangkal ekor yang digambar, ekor melingkar dewasa dihapus. */
function bobTail(rig: Rig) {
  const { root, body, bodyGroup } = rig
  const children = [...bodyGroup.children]
  const front = children.filter(
    (el, index) =>
      index > children.indexOf(body) &&
      el.tagName === 'path' &&
      el.getAttribute('fill') === 'none' &&
      Number(el.getAttribute('stroke-width') ?? 0) >= 8,
  )
  for (const el of front) el.remove()
  const tails = [
    ...byClass(root, 'tail').flatMap((el) => [...el.querySelectorAll('path')]),
    ...children.filter(
      (el, index) =>
        index < children.indexOf(body) &&
        el.tagName === 'path' &&
        el.getAttribute('fill') === 'none',
    ),
  ]
  for (const el of tails) {
    if (dashed(el)) {
      el.remove()
      continue
    }
    el.setAttribute('pathLength', '100')
    el.setAttribute('stroke-dasharray', '34 200')
    el.setAttribute('stroke-linecap', 'round')
  }
}

/** Menerapkan penampilan pilihan pengguna ke SVG rig. */
export function applyLook(svg: string, mascot: MascotId, look: CatLook): string {
  if (isDefaultLook(look)) return svg
  const rig = readRig(svg)
  if (!rig) return svg
  const original = ORIGINAL[mascot]
  let coat: Coat | null = null
  if (look.pattern !== 'asli') {
    coat = coatOf(look.pattern, look.color)
    paintCoat(rig, mascot, coat)
  }
  const iris = look.eyes === 'asli' ? original.eyes : EYES[look.eyes]
  if (iris !== original.eyes) paintEyes(rig, original.eyes, iris)
  if (coat?.darkFace) haloFace(rig, look.eyes === 'asli' ? iris : null)
  if (look.coat === 'panjang') longFur(rig, coat)
  if (look.ears === 'lipat') foldEars(rig)
  if (look.tail === 'pendek') bobTail(rig)
  return new XMLSerializer().serializeToString(rig.root)
}
