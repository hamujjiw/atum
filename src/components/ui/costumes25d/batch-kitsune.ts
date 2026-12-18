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
  Costume25DBodyOptions,
  Costume25DContext,
  Costume25DEntry,
  Costume25DPoint,
  Costume25DSlots,
} from './types'

type TailDepth = 'deep' | 'mid' | 'front'

interface KitTailSpec {
  readonly id: number
  readonly depth: TailDepth
  readonly side: -1 | 1
  readonly isCenter: boolean
  readonly w: number
  readonly peak: number
  readonly shadeDir: -1 | 1
  readonly sway: number
  readonly ph: number
  readonly spd: number
  readonly pts: readonly (readonly [number, number])[]
}

interface TailDepthConfig {
  readonly px: number
  readonly py: number
  readonly ink: number
  readonly sheenOp: string
  readonly flowOp: string
  readonly drop: boolean
}

const BODY_OPTS: Costume25DBodyOptions = {
  neckOp: 0.25,
  rimBase: 0.07,
  rimAmp: 0.2,
  rimTop: 165,
  rimBot: 228,
}

const GLINT_GOLD_DEF = `
  <radialGradient id="glint-gold" cx="50%" cy="50%" r="50%">
    <stop offset="0%" stop-color="#fffdf2" stop-opacity="0.90" />
    <stop offset="48%" stop-color="#f7d47c" stop-opacity="0.28" />
    <stop offset="100%" stop-color="#f7d47c" stop-opacity="0" />
  </radialGradient>
`

// Sembilan ekor rubah berlekuk S (kurva Catmull-Rom ruang dunia, perut empuk, ujung lentik tipis)
const KIT_TAILS: readonly KitTailSpec[] = [
  {
    id: 0,
    depth: 'deep',
    side: -1,
    isCenter: true,
    w: 35,
    peak: 0.36,
    shadeDir: 1,
    sway: 5.5,
    ph: 0.4,
    spd: 1.15,
    pts: [
      [112, 134],
      [95, 84],
      [84, 34],
      [90, -14],
      [108, -46],
      [136, -64],
    ],
  },
  {
    id: 1,
    depth: 'mid',
    side: 1,
    isCenter: true,
    w: 29,
    peak: 0.38,
    shadeDir: 1,
    sway: 5.0,
    ph: 1.9,
    spd: 1.26,
    pts: [
      [128, 134],
      [142, 88],
      [152, 46],
      [148, 10],
      [158, -18],
      [178, -36],
    ],
  },
  {
    id: 2,
    depth: 'deep',
    side: 1,
    isCenter: false,
    w: 33,
    peak: 0.38,
    shadeDir: 1,
    sway: 5.8,
    ph: 1.1,
    spd: 1.22,
    pts: [
      [148, 144],
      [184, 110],
      [212, 70],
      [228, 32],
      [248, 10],
      [276, 2],
    ],
  },
  {
    id: 3,
    depth: 'mid',
    side: 1,
    isCenter: false,
    w: 36,
    peak: 0.4,
    shadeDir: 1,
    sway: 6.4,
    ph: 2.7,
    spd: 1.4,
    pts: [
      [158, 170],
      [214, 164],
      [260, 138],
      [286, 98],
      [292, 62],
      [314, 38],
    ],
  },
  {
    id: 4,
    depth: 'front',
    side: 1,
    isCenter: false,
    w: 23,
    peak: 0.38,
    shadeDir: 1,
    sway: 4.4,
    ph: 3.8,
    spd: 1.54,
    pts: [
      [158, 188],
      [208, 196],
      [256, 198],
      [292, 186],
      [314, 166],
      [328, 142],
    ],
  },
  {
    id: 5,
    depth: 'deep',
    side: -1,
    isCenter: false,
    w: 31,
    peak: 0.38,
    shadeDir: -1,
    sway: 5.2,
    ph: 0.1,
    spd: 1.2,
    pts: [
      [94, 142],
      [58, 108],
      [32, 66],
      [28, 24],
      [44, -2],
      [70, -10],
    ],
  },
  {
    id: 6,
    depth: 'mid',
    side: -1,
    isCenter: false,
    w: 31,
    peak: 0.38,
    shadeDir: -1,
    sway: 5.8,
    ph: 2.2,
    spd: 1.36,
    pts: [
      [88, 154],
      [44, 130],
      [8, 92],
      [-6, 52],
      [-18, 24],
      [-42, 14],
    ],
  },
  {
    id: 7,
    depth: 'mid',
    side: -1,
    isCenter: false,
    w: 36,
    peak: 0.4,
    shadeDir: -1,
    sway: 6.4,
    ph: 0.8,
    spd: 1.44,
    pts: [
      [82, 174],
      [26, 172],
      [-22, 148],
      [-50, 110],
      [-58, 74],
      [-78, 50],
    ],
  },
  {
    id: 8,
    depth: 'front',
    side: -1,
    isCenter: false,
    w: 23,
    peak: 0.38,
    shadeDir: -1,
    sway: 4.4,
    ph: 3.2,
    spd: 1.56,
    pts: [
      [82, 190],
      [32, 198],
      [-18, 200],
      [-56, 188],
      [-78, 168],
      [-92, 144],
    ],
  },
]

const KIT_DEPTH_ORDER: readonly TailDepth[] = ['deep', 'mid', 'front']
const KIT_SHADE_US = [0.18, 0.3, 0.42, 0.54, 0.64] as const
const KIT_FLOW_US = [0.26, 0.38, 0.5, 0.62] as const

const KIT_WISPS = [
  { bx: -58, by: 20, ax: 7, ay: 10, spd: 0.72, ph: 0.4, gold: false, sc: 0.92 },
  { bx: 282, by: 16, ax: 6, ay: 9, spd: 0.64, ph: 2.3, gold: true, sc: 0.86 },
  { bx: 284, by: 190, ax: 8, ay: 7, spd: 0.58, ph: 4.1, gold: false, sc: 0.78 },
] as const

const ROYAL_CLASPS = [189, 198, 209] as const
const ROYAL_GLINTS: readonly (readonly [number, number, number, number])[] = [
  [-16, 42, 0.2, 1.0],
  [254, 52, 2.0, 0.88],
  [244, 178, 3.8, 0.78],
]

const MOON_SPARKS = [
  { x: -24, y: 128, ph: 0.3, sc: 1.0, col: '#fdeab0', front: true },
  { x: 256, y: 88, ph: 2.1, sc: 0.92, col: '#dce6ff', front: false },
  { x: 238, y: 184, ph: 4.0, sc: 0.82, col: '#fffdf4', front: true },
] as const

const HANABI_BURSTS = [
  { x: -34, y: 24, ph: 0.08, spd: 0.17, rMax: 18, col: '#f7c94f', col2: '#fff2b2', rays: 8 },
  { x: 268, y: 30, ph: 0.44, spd: 0.15, rMax: 16, col: '#ff8a80', col2: '#ffd0cc', rays: 8 },
  { x: 256, y: 174, ph: 0.78, spd: 0.16, rMax: 14, col: '#7dd3fc', col2: '#e0f2fe', rays: 6 },
] as const

const HANABI_FAN_RIBS = [-22, -11, 0, 11, 22] as const
const UCHIWA_PATH_D =
  'M-28 -2 C-29 -21 -17 -33 0 -33 C17 -33 29 -21 28 -2 C27 15 16 25 0 26 C-16 25 -27 15 -28 -2 Z'

const SAKURA_PETALS = [
  { xBase: -108, phase: 0.04, speed: 0.1, drift: 18, sc: 1.0, front: true, seed: 0.7 },
  { xBase: 118, phase: 0.34, speed: 0.09, drift: 15, sc: 0.9, front: false, seed: 2.2 },
  { xBase: -34, phase: 0.62, speed: 0.11, drift: 14, sc: 0.82, front: false, seed: 3.9 },
  { xBase: 68, phase: 0.84, speed: 0.095, drift: 16, sc: 0.88, front: true, seed: 5.1 },
] as const

const SAKURA_SLEEVE_TUBE =
  'M-10.5 -3.5 C-13.8 5.2 -14.8 11.0 -12.0 13.4 Q-0.8 15.6 10.2 12.2 C11.4 9.5 11.2 4.5 10.2 -3.5 C9.4 -9.2 -9.4 -9.2 -10.5 -3.5 Z'
const SAKURA_OPEN_EDGE = 'M-10.8 3.2 C-12.0 7.8 -11.8 10.8 -10.8 12.6 C-10.0 14.4 -8.0 18.8 0 19.8'

// Akumulator fase kibas ekor per instans agar percepatan elus mulus tanpa loncatan dan tetap idempoten untuk `at` sama.
const tailPhaseByPrefix = new Map<string, { lastAt: number; phase: number }>()

function resolveTailPhase(prefix: string, at: number, surgeEnv: number): number {
  if (at <= 0) {
    tailPhaseByPrefix.delete(prefix)
    return 0
  }
  const prev = tailPhaseByPrefix.get(prefix)
  if (!prev || at < prev.lastAt) {
    if (tailPhaseByPrefix.size >= 32) {
      const oldest = tailPhaseByPrefix.keys().next().value
      if (oldest !== undefined) tailPhaseByPrefix.delete(oldest)
    }
    tailPhaseByPrefix.set(prefix, { lastAt: at, phase: at })
    return at
  }
  if (at === prev.lastAt) return prev.phase
  const step = Math.min(at - prev.lastAt, 0.05)
  const phase = prev.phase + step * (1 + surgeEnv * 3.1)
  tailPhaseByPrefix.set(prefix, { lastAt: at, phase })
  return phase
}

const ORIGIN_PT: Costume25DPoint = { x: 0, y: 0 }

function crSegments(pts: readonly Costume25DPoint[], fmt: (n: number) => string = f): string {
  let d = ''
  const n = pts.length
  for (let i = 0; i < n - 1; i += 1) {
    const p0 = pts[Math.max(0, i - 1)] ?? ORIGIN_PT
    const p1 = pts[i] ?? ORIGIN_PT
    const p2 = pts[i + 1] ?? ORIGIN_PT
    const p3 = pts[Math.min(n - 1, i + 2)] ?? ORIGIN_PT
    const c1x = p1.x + (p2.x - p0.x) / 6
    const c1y = p1.y + (p2.y - p0.y) / 6
    const c2x = p2.x - (p3.x - p1.x) / 6
    const c2y = p2.y - (p3.y - p1.y) / 6
    d += ` C${fmt(c1x)} ${fmt(c1y)} ${fmt(c2x)} ${fmt(c2y)} ${fmt(p2.x)} ${fmt(p2.y)}`
  }
  return d
}

function crOpen(pts: readonly Costume25DPoint[]): string {
  const first = pts[0] ?? ORIGIN_PT
  return `M${f(first.x)} ${f(first.y)}${crSegments(pts)}`
}

function crClosedPair(
  fwd: readonly Costume25DPoint[],
  rev: readonly Costume25DPoint[],
  fmt: (n: number) => string = f,
): string {
  const first = fwd[0] ?? ORIGIN_PT
  return `M${fmt(first.x)} ${fmt(first.y)}${crSegments(fwd, fmt)}${crSegments(rev, fmt)} Z`
}

function evalCatmullRom(pts: readonly (readonly [number, number])[], u: number): Costume25DPoint {
  const m = pts.length - 1
  const segF = clamp(u, 0, 0.999999) * m
  const i = Math.floor(segF)
  const t = segF - i
  const p0 = pts[Math.max(0, i - 1)] ?? [0, 0]
  const p1 = pts[i] ?? [0, 0]
  const p2 = pts[Math.min(m, i + 1)] ?? [0, 0]
  const p3 = pts[Math.min(m, i + 2)] ?? [0, 0]
  const t2 = t * t
  const t3 = t2 * t
  const x =
    0.5 *
    (2 * p1[0] +
      (-p0[0] + p2[0]) * t +
      (2 * p0[0] - 5 * p1[0] + 4 * p2[0] - p3[0]) * t2 +
      (-p0[0] + 3 * p1[0] - 3 * p2[0] + p3[0]) * t3)
  const y =
    0.5 *
    (2 * p1[1] +
      (-p0[1] + p2[1]) * t +
      (2 * p0[1] - 5 * p1[1] + 4 * p2[1] - p3[1]) * t2 +
      (-p0[1] + 3 * p1[1] - 3 * p2[1] + p3[1]) * t3)
  return { x, y }
}

// Memetakan segmen gradien dinamis p1->p2 ke ruang lokal (0,0)->(100,0) agar linearGradient di `defs` tetap statis dan murni SVG.
function makeGradFrame(
  p1: Costume25DPoint,
  p2: Costume25DPoint,
): { transform: string; toLocal: (p: Costume25DPoint) => Costume25DPoint } {
  const dx = p2.x - p1.x
  const dy = p2.y - p1.y
  const len = Math.max(0.01, Math.hypot(dx, dy))
  const cos = dx / len
  const sin = dy / len
  const sc = len / 100
  const invSc = 100 / len
  const angDeg = (Math.atan2(dy, dx) * 180) / Math.PI
  return {
    transform: `translate(${f2(p1.x)} ${f2(p1.y)}) rotate(${angDeg.toFixed(3)}) scale(${sc.toFixed(4)})`,
    toLocal: (p) => {
      const rx = p.x - p1.x
      const ry = p.y - p1.y
      return {
        x: (rx * cos + ry * sin) * invSc,
        y: (-rx * sin + ry * cos) * invSc,
      }
    },
  }
}

interface TailGeometry {
  outline: string
  outlineLocal: string
  fillTf: string
  ink: string
  shadeLocal: string
  shadeTf: string
  sheen: string
  flow: string
}

// Pembentuk ekor rubah sutra berlekuk S: perut empuk cembung + ujung cekung lentik + garis tinta meruncing
function buildPlushFoxTail(
  spec: KitTailSpec,
  wPhase: number,
  wagAmp: number,
  patScale: number,
  baseInk: number,
  s: number,
  absS: number,
  dc: TailDepthConfig,
  backLagX: number,
): TailGeometry {
  const N = 26
  const raw: Costume25DPoint[] = []
  for (let i = 0; i <= N * 2; i += 1) raw.push(evalCatmullRom(spec.pts, i / (N * 2)))
  const cum: number[] = [0]
  for (let i = 1; i < raw.length; i += 1) {
    const prev = raw[i - 1] ?? ORIGIN_PT
    const curr = raw[i] ?? ORIGIN_PT
    cum.push((cum[i - 1] ?? 0) + Math.hypot(curr.x - prev.x, curr.y - prev.y))
  }
  const totalLen = cum[cum.length - 1] || 1
  const atArc = (u: number): Costume25DPoint => {
    const target = clamp(u, 0, 1) * totalLen
    let lo = 0
    let hi = cum.length - 1
    while (lo + 1 < hi) {
      const mid = (lo + hi) >> 1
      if ((cum[mid] ?? 0) < target) lo = mid
      else hi = mid
    }
    const cLo = cum[lo] ?? 0
    const span = (cum[hi] ?? cLo) - cLo || 1
    const a = (target - cLo) / span
    const rLo = raw[lo] ?? ORIGIN_PT
    const rHi = raw[hi] ?? ORIGIN_PT
    return { x: rLo.x + (rHi.x - rLo.x) * a, y: rLo.y + (rHi.y - rLo.y) * a }
  }

  const scX = spec.isCenter ? 1 - absS * 0.08 : clamp(1 - spec.side * s * 0.18, 0.78, 1.12)
  const basePts: Costume25DPoint[] = []
  for (let i = 0; i <= N; i += 1) {
    const u = i / N
    const p = atArc(u)
    const dx = (p.x - 120) * scX * (1 + (patScale - 1) * u)
    const dy = (p.y - 165) * (1 + (patScale - 1) * u)
    basePts.push({ x: 120 + dx + dc.px + backLagX * u * 0.18, y: 165 + dy + dc.py })
  }
  const center: Costume25DPoint[] = basePts.map((p, i) => {
    const u = i / N
    const prev = basePts[Math.max(0, i - 1)] ?? p
    const next = basePts[Math.min(N, i + 1)] ?? p
    const tx = next.x - prev.x
    const ty = next.y - prev.y
    const mag = Math.hypot(tx, ty) || 1
    const nx = -ty / mag
    const ny = tx / mag
    const wave = Math.sin(wPhase - u * 2.15) * (u * u) * spec.sway * wagAmp
    return { x: p.x + nx * wave, y: p.y + ny * wave }
  })
  const envAt = (u: number): number => {
    if (u >= 1) return 0
    const pk = spec.peak
    if (u <= pk) return 0.48 + 0.52 * Math.sin((u / pk) * Math.PI * 0.5)
    const t = (u - pk) / (1 - pk)
    return Math.pow(Math.max(0, Math.cos(t * Math.PI * 0.5)), 1.65)
  }

  const pos: Costume25DPoint[] = []
  const neg: Costume25DPoint[] = []
  const inkPos: Costume25DPoint[] = []
  const inkNeg: Costume25DPoint[] = []
  const norms: { nx: number; ny: number; tx: number; ty: number }[] = []
  const widthScale = spec.isCenter ? 1 : 0.94 + 0.06 * scX
  for (let i = 0; i <= N; i += 1) {
    const u = i / N
    const p = center[i] ?? ORIGIN_PT
    const prev = center[Math.max(0, i - 1)] ?? p
    const next = center[Math.min(N, i + 1)] ?? p
    const tx = next.x - prev.x
    const ty = next.y - prev.y
    const mag = Math.hypot(tx, ty) || 1
    const nx = -ty / mag
    const ny = tx / mag
    norms.push({ nx, ny, tx: tx / mag, ty: ty / mag })
    const hw = spec.w * envAt(u) * widthScale
    const inkW = baseInk * (1 - 0.58 * u * u)
    pos.push({ x: p.x + nx * hw, y: p.y + ny * hw })
    neg.push({ x: p.x - nx * hw, y: p.y - ny * hw })
    inkPos.push({ x: p.x + nx * (hw + inkW), y: p.y + ny * (hw + inkW) })
    inkNeg.push({ x: p.x - nx * (hw + inkW), y: p.y - ny * (hw + inkW) })
  }
  const tipN = norms[N] ?? { nx: 0, ny: 0, tx: 1, ty: 0 }
  const tipC = center[N] ?? ORIGIN_PT
  const inkTip: Costume25DPoint = {
    x: tipC.x + tipN.tx * (baseInk * 0.55),
    y: tipC.y + tipN.ty * (baseInk * 0.55),
  }
  inkPos[N] = inkTip
  inkNeg[N] = inkTip
  const negRev = neg.slice().reverse()
  const inkNegRev = inkNeg.slice().reverse()
  const outline = crClosedPair(pos, negRev)
  const ink = crClosedPair(inkPos, inkNegRev)

  const pt = (u: number, k: number): Costume25DPoint => {
    const idx = clamp(u, 0, 1) * N
    const i0 = Math.floor(idx)
    const i1 = Math.min(N, i0 + 1)
    const a = idx - i0
    const c0 = center[i0] ?? ORIGIN_PT
    const c1 = center[i1] ?? c0
    const n0 = norms[i0] ?? { nx: 0, ny: 0, tx: 1, ty: 0 }
    const n1 = norms[i1] ?? n0
    const px = c0.x + (c1.x - c0.x) * a
    const py = c0.y + (c1.y - c0.y) * a
    const nx = n0.nx + (n1.nx - n0.nx) * a
    const ny = n0.ny + (n1.ny - n0.ny) * a
    const hw = spec.w * envAt(u) * widthScale
    return { x: px + nx * k * hw, y: py + ny * k * hw }
  }
  const sd = spec.shadeDir
  const shIn: Costume25DPoint[] = []
  const shOut: Costume25DPoint[] = []
  for (let i = 0; i <= 14; i += 1) {
    const u = 0.04 + i * 0.052
    const t = i / 14
    const depth = 0.28 + 0.3 * (1 - Math.sin(t * Math.PI))
    shIn.push(pt(u, sd * depth))
    shOut.unshift(pt(u, sd * 1.15))
  }
  const sheen = crOpen(KIT_SHADE_US.map((u) => pt(u, -sd * 0.54)))
  const flow = crOpen(KIT_FLOW_US.map((u) => pt(u, sd * 0.04)))
  const cAt = (u: number): Costume25DPoint => center[Math.round(clamp(u, 0, 1) * N)] ?? ORIGIN_PT

  const fillFrame = makeGradFrame(cAt(0.46), cAt(0.99))
  const shadeFrame = makeGradFrame(cAt(0.06), cAt(0.76))
  const outlineLocal = crClosedPair(pos.map(fillFrame.toLocal), negRev.map(fillFrame.toLocal), f2)
  const shadeLocal = crClosedPair(shIn.map(shadeFrame.toLocal), shOut.map(shadeFrame.toLocal), f2)

  return {
    outline,
    outlineLocal,
    fillTf: fillFrame.transform,
    ink,
    shadeLocal,
    shadeTf: shadeFrame.transform,
    sheen,
    flow,
  }
}

function sakuraBlossom(
  fx: number,
  fy: number,
  sc: number,
  rot: number,
  petalCol: string,
  innerCol: string,
  centerCol: string,
): string {
  let petals = ''
  for (let i = 0; i < 5; i += 1) {
    petals += `<g transform="rotate(${i * 72})"><path d="M0 -1 C-3.4 -3.2 -4.6 -7.8 -1.8 -9.6 Q0 -8.2 0 -7.6 Q0 -8.2 1.8 -9.6 C4.6 -7.8 3.4 -3.2 0 -1 Z" fill="${petalCol}" stroke="${INK}" stroke-width="1.45" ${RL}/><path d="M0 -2 C-1.4 -3.8 -1.8 -6.2 0 -7.0 C1.8 -6.2 1.4 -3.8 0 -2 Z" fill="${innerCol}" opacity="0.62"/></g>`
  }
  return `<g transform="translate(${f(fx)} ${f(fy)}) rotate(${f(rot)}) scale(${f2(sc)})">${petals}<circle cx="0" cy="0" r="2.9" fill="${centerCol}" stroke="${INK}" stroke-width="1.2"/><circle cx="-0.8" cy="-0.8" r="0.9" fill="#FFFFFF" opacity="0.85"/></g>`
}

function miniFirework(
  x: number,
  y: number,
  r: number,
  col: string,
  col2: string,
  op = 0.9,
  rays = 8,
): string {
  let out = `<g transform="translate(${f(x)} ${f(y)})" opacity="${f2(op)}">`
  for (let i = 0; i < rays; i += 1) {
    const a = (i / rays) * Math.PI * 2
    const x1 = Math.cos(a) * (r * 0.3)
    const y1 = Math.sin(a) * (r * 0.3)
    const x2 = Math.cos(a) * r
    const y2 = Math.sin(a) * r
    out += `<line x1="${f(x1)}" y1="${f(y1)}" x2="${f(x2)}" y2="${f(y2)}" stroke="${i % 2 === 0 ? col : col2}" stroke-width="1.35" stroke-linecap="round"/><circle cx="${f(x2)}" cy="${f(y2)}" r="${i % 2 === 0 ? '1.15' : '0.85'}" fill="${i % 2 === 0 ? col2 : col}"/>`
  }
  return `${out}<circle cx="0" cy="0" r="${f2(Math.max(0.8, r * 0.14))}" fill="#fffdf4"/></g>`
}

function drawSuzuBell(cx: number, cy: number, r = 3.2): string {
  return `<g transform="translate(${f(cx)} ${f(cy)})"><circle cx="0" cy="0" r="${f2(r)}" fill="url(#kit-gold)" stroke="${INK}" stroke-width="1.4"/><path d="M${f2(-r * 0.62)} ${f2(r * 0.24)} H${f2(r * 0.62)}" stroke="#8c5412" stroke-width="1.05" stroke-linecap="round"/><circle cx="0" cy="${f2(r * 0.24)}" r="${f2(r * 0.22)}" fill="#8c5412"/><circle cx="${f2(-r * 0.3)}" cy="${f2(-r * 0.3)}" r="${f2(r * 0.28)}" fill="#ffffff" opacity="0.82"/></g>`
}

function drawErmineSpot(sx: number, sy: number): string {
  return `<g transform="translate(${f(sx)} ${f(sy)})"><path d="M0 -2.4 C1.3 -0.4 1.6 1.4 0 2.4 C-1.6 1.4 -1.3 -0.4 0 -2.4 Z" fill="#433a42"/><circle cx="-1.8" cy="-2.2" r="0.7" fill="#c99636"/><circle cx="1.8" cy="-2.2" r="0.7" fill="#c99636"/></g>`
}

// Lengan kimono khusus Sakura dengan tepi manset berlekuk kelopak dua cuping.
function renderSakuraArm(side: -1 | 1, ctx: Costume25DContext) {
  const {
    yawRad,
    s,
    absS,
    shoulderHalf,
    breath,
    patActive,
    patElapsed,
    armLiftL,
    armLiftR,
    palette,
  } = ctx
  const lift = side === -1 ? armLiftL : armLiftR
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

  const ol = `<g transform="${tf}"><path d="${PAW_SHAPE}" fill="none" stroke="${INK}" stroke-width="7.2" ${RL}/><path d="${SAKURA_SLEEVE_TUBE}" fill="none" stroke="${INK}" stroke-width="7.2" ${RL}/></g>`
  const cuff = `<path d="M-12.4 9.2 Q-0.8 11.6 10.3 8.8 L10.2 12.2 Q4.4 14.8 0.4 13.0 Q-4.8 15.6 -12.0 13.4 Z" fill="#fff9fb"/><path d="M-12.4 9.2 Q-0.8 11.6 10.3 8.8" fill="none" stroke="#f2a2be" stroke-width="1.4" ${RL}/><path d="M-12.0 13.4 Q-4.8 15.6 0.4 13.0 Q4.4 14.8 10.2 12.2" fill="none" stroke="${INK}" stroke-width="1.2" ${RL}/>`
  const fill = `<g transform="${tf}">${renderPawFill(palette, side)}<circle cx="-1" cy="-2" r="10.2" fill="#ffe5ee"/><path d="${SAKURA_SLEEVE_TUBE}" fill="#ffe5ee"/>${cuff}${armShade ? `<path d="${SAKURA_SLEEVE_TUBE}" fill="#8c4462" opacity="${f2(armShade)}"/>` : ''}${edgeOp > 0.04 ? `<path d="${SAKURA_OPEN_EDGE}" fill="none" stroke="${INK}" stroke-width="1.8" ${RL} opacity="${f2(edgeOp)}"/>` : ''}</g>`
  const sx1 = 120 + side * (shoulderHalf - 9.5) + s * 1.4
  const sx2 = 120 + side * (shoulderHalf + 2.5) + s * 1.4
  const seam = `<path d="M${f(sx1)} 174 Q${f((sx1 + sx2) * 0.5 - side * 1.5)} 183.5 ${f(sx2)} 188" fill="none" stroke="#efb1c6" stroke-width="1.2" stroke-linecap="round" opacity="0.6" />`
  return { isFar, ol, fill, seam }
}

function renderSakuraArms(
  ctx: Costume25DContext,
): Pick<Costume25DSlots, 'armOl' | 'armFar' | 'armNear'> {
  const left = renderSakuraArm(-1, ctx)
  const right = renderSakuraArm(1, ctx)
  return {
    armOl: left.ol + right.ol,
    armFar: (left.isFar ? left.fill : '') + (right.isFar ? right.fill : ''),
    armNear:
      (!left.isFar ? left.fill + left.seam : '') + (!right.isFar ? right.fill + right.seam : ''),
  }
}

const KIT_TAIL_CLIP_DEFS = KIT_TAILS.map(
  (t) =>
    `<clipPath id="kit-tail-clip-${t.id}"><path id="kit-tail-clip-path-${t.id}" d="" /></clipPath>`,
).join('')

const kitsune: Costume25DEntry = {
  id: 'kitsune',
  ears: 'show',
  hideTail: true,
  hover: 1.4,
  viewBox: '-144 -174 528 528',
  ringLight: '#c94c5b',
  ringDark: '#f5c654',
  patColors: ['#F89FA8', '#F5C654', '#BAE6FD'],
  sleeve: {
    sleeve: '#fffdfb',
    weld: '#fffdfb',
    cuff: '#df4a57',
    trim: '#f5c654',
    trimW: 1.5,
    shade: '#4f2433',
    seam: '#e8ced2',
    seamOpacity: 0.6,
    furisode: true,
    sleeveExtra:
      '<path d="M-10.8 4.4 Q-1.5 6.4 9.6 4.0" fill="none" stroke="#e34d5a" stroke-width="1.1" opacity="0.45" stroke-linecap="round"/>',
  },
  defs: `
    ${KIT_TAIL_CLIP_DEFS}
    <radialGradient id="kit-halo" cx="50%" cy="48%" r="50%">
      <stop offset="0%" stop-color="#fff4db" stop-opacity="0.30" />
      <stop offset="56%" stop-color="#ffd9e2" stop-opacity="0.12" />
      <stop offset="100%" stop-color="#ffd9e2" stop-opacity="0" />
    </radialGradient>
    <linearGradient id="kit-tg-deep" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="100" y2="0">
      <stop offset="0%" stop-color="#f6f4fb" />
      <stop offset="30%" stop-color="#f6f4fb" />
      <stop offset="52%" stop-color="#f8cac0" />
      <stop offset="74%" stop-color="#ec8674" />
      <stop offset="91%" stop-color="#d64a3e" />
      <stop offset="100%" stop-color="#ad2f2a" />
    </linearGradient>
    <linearGradient id="kit-tg-mid" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="100" y2="0">
      <stop offset="0%" stop-color="#fbfafe" />
      <stop offset="30%" stop-color="#fbfafe" />
      <stop offset="52%" stop-color="#ffcfc2" />
      <stop offset="74%" stop-color="#f98b74" />
      <stop offset="91%" stop-color="#e34d3d" />
      <stop offset="100%" stop-color="#b92e27" />
    </linearGradient>
    <linearGradient id="kit-tg-front" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="100" y2="0">
      <stop offset="0%" stop-color="#ffffff" />
      <stop offset="32%" stop-color="#ffffff" />
      <stop offset="54%" stop-color="#ffd2c4" />
      <stop offset="75%" stop-color="#ff9076" />
      <stop offset="91%" stop-color="#e84f3d" />
      <stop offset="100%" stop-color="#be2f27" />
    </linearGradient>
    <linearGradient id="kit-sh-deep" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="100" y2="0">
      <stop offset="0%" stop-color="#c0b9d8" stop-opacity="0.56" />
      <stop offset="54%" stop-color="#c0b9d8" stop-opacity="0.46" />
      <stop offset="84%" stop-color="#c0b9d8" stop-opacity="0.10" />
      <stop offset="100%" stop-color="#c0b9d8" stop-opacity="0" />
    </linearGradient>
    <linearGradient id="kit-sh-mid" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="100" y2="0">
      <stop offset="0%" stop-color="#cbc5e0" stop-opacity="0.50" />
      <stop offset="54%" stop-color="#cbc5e0" stop-opacity="0.40" />
      <stop offset="84%" stop-color="#cbc5e0" stop-opacity="0.08" />
      <stop offset="100%" stop-color="#cbc5e0" stop-opacity="0" />
    </linearGradient>
    <linearGradient id="kit-sh-front" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="100" y2="0">
      <stop offset="0%" stop-color="#d2cde4" stop-opacity="0.46" />
      <stop offset="54%" stop-color="#d2cde4" stop-opacity="0.36" />
      <stop offset="84%" stop-color="#d2cde4" stop-opacity="0.07" />
      <stop offset="100%" stop-color="#d2cde4" stop-opacity="0" />
    </linearGradient>
    <linearGradient id="kit-white" x1="20%" y1="0%" x2="80%" y2="100%">
      <stop offset="0%" stop-color="#ffffff" />
      <stop offset="100%" stop-color="#fbf3f2" />
    </linearGradient>
    <linearGradient id="kit-hakama" x1="0%" y1="0%" x2="0%" y2="100%">
      <stop offset="0%" stop-color="#e34d5a" />
      <stop offset="52%" stop-color="#c93240" />
      <stop offset="100%" stop-color="#96202c" />
    </linearGradient>
    <linearGradient id="kit-gold" x1="20%" y1="0%" x2="80%" y2="100%">
      <stop offset="0%" stop-color="#fff5c4" />
      <stop offset="48%" stop-color="#f5c654" />
      <stop offset="100%" stop-color="#c2831d" />
    </linearGradient>
    <linearGradient id="kit-mask" x1="22%" y1="0%" x2="78%" y2="100%">
      <stop offset="0%" stop-color="#ffffff" />
      <stop offset="70%" stop-color="#fffaf5" />
      <stop offset="100%" stop-color="#f0e7ea" />
    </linearGradient>
    <radialGradient id="wisp-blue" cx="50%" cy="50%" r="50%">
      <stop offset="0%" stop-color="#ffffff" stop-opacity="0.88" />
      <stop offset="36%" stop-color="#c7ecff" stop-opacity="0.52" />
      <stop offset="72%" stop-color="#7dd3fc" stop-opacity="0.14" />
      <stop offset="100%" stop-color="#7dd3fc" stop-opacity="0" />
    </radialGradient>
    <radialGradient id="wisp-gold" cx="50%" cy="50%" r="50%">
      <stop offset="0%" stop-color="#fffdf4" stop-opacity="0.88" />
      <stop offset="36%" stop-color="#fde9a8" stop-opacity="0.50" />
      <stop offset="72%" stop-color="#f5c451" stop-opacity="0.14" />
      <stop offset="100%" stop-color="#f5c451" stop-opacity="0" />
    </radialGradient>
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
      hatLagRot,
      propAng,
      backLagX,
      surgeEnv,
      still,
      night,
      reducedMotion,
      prefix,
      buildBody,
    } = ctx
    const calm = still || reducedMotion

    const aura = `${drawNightBackdropStars(at, s, night)}<ellipse class="glow-add" cx="${f(120 - s * 10)}" cy="118" rx="154" ry="140" fill="url(#kit-halo)" opacity="${night ? '0.62' : '0.88'}"/>`
    const auraFloor = floorRing(night, '#c94c5b', '#f5c654')
    const headRimLight = night
      ? {
          stroke: '#ffe9b8',
          transform: `translate(${f(s >= 0 ? -1.8 : 1.8)} -0.6)`,
          opacity: f2(0.18 + surgeEnv * 0.08),
        }
      : null

    // Sembilan ekor rubah dengan gradien airbrush mulus dan paralaks 3 kedalaman
    const wagAmp = calm ? 0 : 1 + surgeEnv * 0.78
    const wagPhase = calm ? 0 : resolveTailPhase(prefix, at, surgeEnv)
    const depthCfg: Record<TailDepth, TailDepthConfig> = {
      deep: {
        px: -s * 24 + backLagX * 0.85,
        py: -pitchPx * 0.4,
        ink: 2.9,
        sheenOp: '0.45',
        flowOp: '0.18',
        drop: false,
      },
      mid: {
        px: -s * 16 + backLagX * 0.6,
        py: -pitchPx * 0.3,
        ink: 3.1,
        sheenOp: '0.68',
        flowOp: '0.24',
        drop: true,
      },
      front: {
        px: -s * 9 + backLagX * 0.35,
        py: -pitchPx * 0.2,
        ink: 3.3,
        sheenOp: '0.82',
        flowOp: '0.26',
        drop: true,
      },
    }

    const ordered = KIT_DEPTH_ORDER.flatMap((dKey) =>
      KIT_TAILS.filter((item) => item.depth === dKey).sort((a, b) =>
        a.isCenter === b.isCenter ? a.side * s - b.side * s : a.isCenter ? -1 : 1,
      ),
    )

    const clipPaths: Record<string, string> = {}
    let back = ''
    const patScale = 1 + surgeEnv * 0.025
    for (const spec of ordered) {
      const dc = depthCfg[spec.depth]
      const wPhase = wagPhase * spec.spd + spec.ph
      const geo = buildPlushFoxTail(spec, wPhase, wagAmp, patScale, dc.ink, s, absS, dc, backLagX)
      clipPaths[`kit-tail-clip-path-${spec.id}`] = geo.outline
      back += `<g data-kit-tail="${spec.id}">${dc.drop ? `<path d="${geo.ink}" fill="#544b66" opacity="0.09" transform="translate(0 2.6)"/>` : ''}<path d="${geo.ink}" fill="${INK}"/><g transform="${geo.fillTf}"><path d="${geo.outlineLocal}" fill="url(#kit-tg-${spec.depth})"/></g><g clip-path="url(#kit-tail-clip-${spec.id})"><g transform="${geo.shadeTf}"><path d="${geo.shadeLocal}" fill="url(#kit-sh-${spec.depth})"/></g><path d="${geo.sheen}" fill="none" stroke="#ffffff" stroke-width="4.2" stroke-linecap="round" opacity="${dc.sheenOp}"/><path d="${geo.flow}" fill="none" stroke="#b8b0cc" stroke-width="1.15" stroke-linecap="round" opacity="${dc.flowOp}"/></g></g>`
    }

    // Busana miko: atasan putih salju, kerah V bertumpuk, hakama vermilion berlipit, pita mizuhiki
    const bW = shoulderHalf
    const hemW = 60 * (1 - 0.1 * absS)
    const sil = `M${f(120 - bW)} 172 C${f(120 - bW - 1.5)} 190 ${f(120 - hemW)} 205 ${f(120 - hemW)} 214 Q120 223.5 ${f(120 + hemW)} 214 C${f(120 + hemW)} 205 ${f(120 + bW + 1.5)} 190 ${f(120 + bW)} 172 Z`
    const body = buildBody(
      sil,
      `<path d="${sil}" fill="url(#kit-white)"/><g transform="translate(${f(frontShift)} 0) translate(120 196) scale(${f2(frontScaleX)} 1) translate(-120 -196)"><path d="M40 201 Q120 210 200 201 L204 228 H36 Z" fill="url(#kit-hakama)" stroke="${INK}" stroke-width="2.0" ${RL}/><path d="M80 207 L73 224 M97 209 L93 225 M120 210 V226 M143 209 L147 225 M160 207 L167 224" fill="none" stroke="#7d1924" stroke-width="1.6" stroke-linecap="round" opacity="0.62"/><path d="M44 218.2 Q120 226.4 196 218.2" fill="none" stroke="#f6d072" stroke-width="1.8" opacity="0.9"/><path d="M100 169 L120 190 L140 169 Z" fill="#fff3f4"/><path d="M148 169 L115 196 L108 190 L137 169 Z" fill="#df4a57" stroke="${INK}" stroke-width="1.7" ${RL}/><path d="M92 169 L125 196 L132 190 L103 169 Z" fill="#e65360" stroke="${INK}" stroke-width="1.8" ${RL}/><path d="M96 169.5 L120 189.5 L144 169.5" fill="none" stroke="#f6d072" stroke-width="1.45" ${RL} opacity="0.92"/><path d="M42 195 Q120 205 198 195 L199 205 Q120 214 41 205 Z" fill="#fffdfb" stroke="${INK}" stroke-width="2.0" ${RL}/><path d="M44 199.8 Q120 209.2 196 199.8" fill="none" stroke="#f2b83e" stroke-width="2.0"/><g transform="translate(120 201)"><g transform="rotate(${f(calm ? 0 : propAng * 0.34)})"><path d="M-2.2 2.4 Q-9.5 9.5 -11.5 16.5 M2.2 2.4 Q9.5 9.5 11.5 16.5" fill="none" stroke="#df4a57" stroke-width="2.9" stroke-linecap="round"/><path d="M-2.2 2.4 Q-9.5 9.5 -11.5 16.5 M2.2 2.4 Q9.5 9.5 11.5 16.5" fill="none" stroke="#f6d072" stroke-width="1.0" stroke-linecap="round" stroke-dasharray="2.5 3.5"/></g><path d="M0 0 C-7.5 -7.5 -17.5 -4.5 -14.8 1.8 C-12.2 7.2 -4.8 5.2 0 0 Z" fill="#e34d5a" stroke="${INK}" stroke-width="1.8" ${RL}/><path d="M0 0 C7.5 -7.5 17.5 -4.5 14.8 1.8 C12.2 7.2 4.8 5.2 0 0 Z" fill="#e34d5a" stroke="${INK}" stroke-width="1.8" ${RL}/><path d="M-4 -2 C-8 -4 -11.5 -2.5 -10.5 0.5 M4 -2 C8 -4 11.5 -2.5 10.5 0.5" fill="none" stroke="#f6d072" stroke-width="1.15" stroke-linecap="round"/><circle cx="0" cy="0" r="3.4" fill="url(#kit-gold)" stroke="${INK}" stroke-width="1.5"/></g>${drawSuzuBell(114.6, 189.2, 3.1)}${drawSuzuBell(125.4, 189.2, 3.1)}</g>`,
      '#4a2030',
      BODY_OPTS,
    )

    // Pita ekor kembar di belakang kepala
    const ribX = hCx - 38 - s * 10
    const ribY = 74 + headYOff + pitchPx * 0.34
    const ribSway = calm ? 0 : Math.sin(at * 2.1) * 3.8 + propAng * 0.42
    const headBack = `<g transform="translate(${f(ribX)} ${f(ribY)}) rotate(${f(14 + ribSway)})"><path d="M0 0 C-14 14 -24 30 -24 44 L-16 39 L-12 48 C-8 34 -1 18 6 4 Z" fill="#d94250" stroke="${INK}" stroke-width="2.1" ${RL}/><path d="M-2 6 C-12 18 -18 30 -18 39" fill="none" stroke="#f6d072" stroke-width="1.1" stroke-linecap="round" opacity="0.82"/><path d="M4 3 C-8 20 -13 36 -10 49 L-4 44 L1 51 C2 37 5 22 9 6 Z" fill="#b82c3a" stroke="${INK}" stroke-width="1.9" ${RL}/></g>`

    // Tali ikat kepala merah ramping berpilin emas
    const bandY = 77 + headYOff + pitchPx * 0.36
    const hatCastShadow = {
      d: `M${f(hCx - 78)} ${f(bandY + 2)} Q${f(hCx + s * 8)} ${f(bandY - 13)} ${f(hCx + 78)} ${f(bandY + 2)} L${f(hCx + 78)} ${f(bandY + 7.5)} Q${f(hCx + s * 8)} ${f(bandY - 7)} ${f(hCx - 78)} ${f(bandY + 7.5)} Z`,
      opacity: '0.18',
    }
    const bandCurve = `M${f(hCx - 80)} ${f(bandY + 3)} Q${f(hCx + s * 10)} ${f(bandY - 15)} ${f(hCx + 80)} ${f(bandY + 3)}`
    const headBand = `<path d="${bandCurve}" fill="none" stroke="${INK}" stroke-width="6.4" ${RL}/><path d="${bandCurve}" fill="none" stroke="#df4a57" stroke-width="3.4" ${RL}/><path d="${bandCurve}" fill="none" stroke="#f6d072" stroke-width="1.4" stroke-dasharray="4.5 6.5" stroke-dashoffset="${f(-s * 16)}" stroke-linecap="round"/>`

    // Simpul tali kiri dan topeng rubah porselen mini di dahi kanan
    const mx = hCx + 24 * headScaleX + s * 15
    const my = 57 + headYOff + pitchPx * 0.3 + hatLagY * 0.42
    const mRot = 18 + s * 6 + hatLagRot * 0.36
    const mSx = 0.78 * clamp(1 + s * 0.14, 0.84, 1.08)
    const knotX = hCx - 30 * headScaleX + s * 14
    const knotY = 67.5 + headYOff + pitchPx * 0.35 + hatLagY * 0.25
    const headFront = `<g transform="translate(${f(knotX)} ${f(knotY)})"><g transform="rotate(${f(10 + (calm ? 0 : propAng * 0.38))})"><path d="M-1 2 Q-5 10 -6 17 M1.5 2 Q4 9 3 15" fill="none" stroke="#df4a57" stroke-width="2.2" stroke-linecap="round"/></g>${sakuraBlossom(-2.5, -2.5, 0.68, -18, '#ffd9e4', '#f29ab2', '#f5c654')}${drawSuzuBell(3.8, 3.0, 2.9)}</g><g transform="translate(${f(mx)} ${f(my)}) rotate(${f(mRot)}) scale(${f2(mSx)} 0.78)"><path d="M-21 3 C-23 -12 -13 -21 0 -21 C13 -21 23 -12 21 3 C19 15 9 22 0 24 C-9 22 -19 15 -21 3 Z" transform="translate(${f(-s * 3.2 - 1.8)} 2.6)" fill="#dfd6de" stroke="${INK}" stroke-width="2.8" ${RL}/><path d="M-17 -11 C-21 -23 -19 -33 -14 -34 C-9 -34 -6 -25 -5 -19 Z" fill="url(#kit-mask)" stroke="${INK}" stroke-width="2.9" ${RL}/><path d="M-15.5 -16 C-17.2 -23 -16.2 -29 -13.5 -29.5 C-10.8 -29 -9.4 -23 -9.0 -19 Z" fill="#e6626f"/><path d="M17 -11 C21 -23 19 -33 14 -34 C9 -34 6 -25 5 -19 Z" fill="url(#kit-mask)" stroke="${INK}" stroke-width="2.9" ${RL}/><path d="M15.5 -16 C17.2 -23 16.2 -29 13.5 -29.5 C10.8 -29 9.4 -23 9.0 -19 Z" fill="#e6626f"/><path d="M-20.5 2 C-22.5 -12 -12.5 -20.5 0 -20.5 C12.5 -20.5 22.5 -12 20.5 2 C18.8 14.2 9 21.2 0 23 C-9 21.2 -18.8 14.2 -20.5 2 Z" fill="url(#kit-mask)" stroke="${INK}" stroke-width="3.0" ${RL}/><circle cx="0" cy="-12.2" r="2.3" fill="url(#kit-gold)" stroke="#df4a57" stroke-width="0.9"/><path d="M-13.2 -1.2 Q-8.4 -6.4 -3.6 -1.0" fill="none" stroke="#df4a57" stroke-width="2.3" ${RL}/><path d="M3.6 -1.0 Q8.4 -6.4 13.2 -1.2" fill="none" stroke="#df4a57" stroke-width="2.3" ${RL}/><path d="M-15.6 5.2 Q-11.4 8.2 -7.6 5.8 Q-9.8 10.2 -13.6 9.4" fill="none" stroke="#e96f7b" stroke-width="1.65" ${RL}/><path d="M15.6 5.2 Q11.4 8.2 7.6 5.8 Q9.8 10.2 13.6 9.4" fill="none" stroke="#e96f7b" stroke-width="1.65" ${RL}/><circle cx="0" cy="8.2" r="1.8" fill="${INK}"/><path d="M-3.2 12.2 Q0 14.6 3.2 12.2" fill="none" stroke="#df4a57" stroke-width="1.5" ${RL}/><ellipse cx="-9.5" cy="-11.5" rx="4.0" ry="1.8" fill="#ffffff" opacity="0.88" transform="rotate(-24 -9.5 -11.5)"/></g>`

    // 3 api rubah (kitsunebi) kecil melayang tenang di latar
    let orbitBack = ''
    for (const wp of KIT_WISPS) {
      const wx = wp.bx + (calm ? 0 : Math.sin(at * wp.spd + wp.ph) * wp.ax) - s * 10
      const wy = wp.by + (calm ? 0 : Math.cos(at * wp.spd * 0.85 + wp.ph) * wp.ay)
      const pulse = 0.86 + 0.14 * (calm ? 0 : Math.sin(at * 2.1 + wp.ph))
      const sc = wp.sc * pulse
      const gId = wp.gold ? 'wisp-gold' : 'wisp-blue'
      const outer = wp.gold ? '#f6d072' : '#93dcff'
      const core = wp.gold ? '#fffcf0' : '#f0faff'
      orbitBack += `<g transform="translate(${f(wx)} ${f(wy)}) scale(${f2(sc)})" opacity="${f2((night ? 0.88 : 0.72) * pulse)}"><circle class="glow-add" cx="0" cy="0" r="14.5" fill="url(#${gId})"/><path d="M0 -7.2 C2.8 -3.2 4.4 0.6 3.4 3.8 C2.4 6.2 -2.4 6.2 -3.4 3.8 C-4.4 0.6 -2.8 -3.2 0 -7.2 Z" fill="${outer}" opacity="0.88"/><path d="M0 -3.8 C1.4 -1.4 2.2 0.8 1.6 2.6 C1.1 4.0 -1.1 4.0 -1.6 2.6 C-2.2 0.8 -1.4 -1.4 0 -3.8 Z" fill="${core}"/></g>`
    }

    return {
      aura,
      auraFloor,
      back,
      ...body,
      headBack,
      headBand,
      headFront,
      orbitBack,
      hatCastShadow,
      headRimLight,
      clipPaths,
    }
  },
}

const kerajaan: Costume25DEntry = {
  id: 'kerajaan',
  ears: 'show',
  hover: 0,
  viewBox: '-45 -56 330 330',
  ringLight: '#9e263b',
  ringDark: '#f6c54b',
  patColors: ['#F6C54B', '#F07187', '#93C5FD'],
  sleeve: {
    sleeve: '#c2263f',
    weld: '#c2263f',
    cuff: '#f6c54b',
    trim: '#fff4c2',
    trimW: 1.5,
    shade: '#3d0b18',
    seam: '#8a172a',
    seamOpacity: 0.6,
    sleeveExtra:
      '<path d="M-9.4 5.8 Q0 7.8 9.4 5.8" fill="none" stroke="#fff4c2" stroke-width="1.15" opacity="0.82" stroke-linecap="round"/>',
  },
  defs: `
    ${GLINT_GOLD_DEF}
    <radialGradient id="roy-halo" cx="50%" cy="50%" r="50%">
      <stop offset="0%" stop-color="#fde8b2" stop-opacity="0.28" />
      <stop offset="58%" stop-color="#f6c7cf" stop-opacity="0.10" />
      <stop offset="100%" stop-color="#f6c7cf" stop-opacity="0" />
    </radialGradient>
    <linearGradient id="roy-ruby" x1="20%" y1="0%" x2="80%" y2="100%">
      <stop offset="0%" stop-color="#dc3850" />
      <stop offset="52%" stop-color="#b52038" />
      <stop offset="100%" stop-color="#801225" />
    </linearGradient>
    <linearGradient id="roy-ruby-deep" x1="0%" y1="0%" x2="0%" y2="100%">
      <stop offset="0%" stop-color="#8f182c" />
      <stop offset="100%" stop-color="#570c1a" />
    </linearGradient>
    <linearGradient id="roy-lining" x1="0%" y1="0%" x2="0%" y2="100%">
      <stop offset="0%" stop-color="#fff6df" />
      <stop offset="100%" stop-color="#edd5a4" />
    </linearGradient>
    <linearGradient id="roy-navy" x1="20%" y1="0%" x2="80%" y2="100%">
      <stop offset="0%" stop-color="#2c3f73" />
      <stop offset="52%" stop-color="#1b294f" />
      <stop offset="100%" stop-color="#101a36" />
    </linearGradient>
    <linearGradient id="roy-gold" x1="18%" y1="0%" x2="82%" y2="100%">
      <stop offset="0%" stop-color="#fff5c2" />
      <stop offset="44%" stop-color="#f6c54b" />
      <stop offset="100%" stop-color="#b87814" />
    </linearGradient>
    <linearGradient id="roy-ermine" x1="0%" y1="0%" x2="0%" y2="100%">
      <stop offset="0%" stop-color="#ffffff" />
      <stop offset="72%" stop-color="#fcf9f6" />
      <stop offset="100%" stop-color="#e9e2e8" />
    </linearGradient>
    <radialGradient id="roy-sapphire" cx="34%" cy="28%" r="68%">
      <stop offset="0%" stop-color="#93c5fd" />
      <stop offset="42%" stop-color="#3b82f6" />
      <stop offset="100%" stop-color="#1e3a8a" />
    </radialGradient>
    <radialGradient id="roy-sapphire-glow" cx="50%" cy="50%" r="50%">
      <stop offset="0%" stop-color="#93c5fd" stop-opacity="0.72" />
      <stop offset="60%" stop-color="#3b82f6" stop-opacity="0.18" />
      <stop offset="100%" stop-color="#3b82f6" stop-opacity="0" />
    </radialGradient>
    <radialGradient id="roy-gem-ruby" cx="34%" cy="28%" r="68%">
      <stop offset="0%" stop-color="#fda4af" />
      <stop offset="42%" stop-color="#e11d48" />
      <stop offset="100%" stop-color="#881337" />
    </radialGradient>
  `,
  render(ctx) {
    const {
      at,
      s,
      absS,
      hCx,
      headYOff,
      pitchPx,
      frontShift,
      frontScaleX,
      shoulderHalf,
      hatLagY,
      hatLagRot,
      backLagX,
      surgeEnv,
      still,
      night,
      reducedMotion,
      buildBody,
    } = ctx
    const calm = still || reducedMotion

    const aura = `${drawNightBackdropStars(at, s, night)}<ellipse class="glow-add" cx="${f(120 - s * 10)}" cy="120" rx="146" ry="134" fill="url(#roy-halo)" opacity="${night ? '0.68' : '0.88'}"/>`
    const auraFloor = floorRing(night, '#9e263b', '#f6c54b')

    // Jubah beludru rubi belakang berlapis satin krem emas
    const bx = -s * 18 + backLagX * 0.65
    const back = `<g><path d="M${f(74 + bx * 0.3)} 173 C${f(52 + bx)} 192 ${f(42 + bx)} 209 ${f(48 + bx)} 218 Q${f(74 + bx * 0.8)} 225 ${f(98 + bx * 0.5)} 220 Q${f(120 + bx * 0.3)} 226 ${f(142 + bx * 0.5)} 220 Q${f(166 + bx * 0.8)} 225 ${f(192 + bx)} 218 C${f(198 + bx)} 209 ${f(188 + bx)} 192 ${f(166 + bx * 0.3)} 173 Z" fill="url(#roy-lining)" stroke="${INK}" stroke-width="3.4" ${RL}/><path d="M${f(74 + bx * 0.3)} 173 C${f(57 + bx * 0.9)} 191 ${f(50 + bx * 0.9)} 206 ${f(56 + bx * 0.9)} 214 Q${f(80 + bx * 0.7)} 220 ${f(120 + bx * 0.3)} 220 Q${f(160 + bx * 0.7)} 220 ${f(184 + bx * 0.9)} 214 C${f(190 + bx * 0.9)} 206 ${f(183 + bx * 0.9)} 191 ${f(166 + bx * 0.3)} 173 Z" fill="url(#roy-ruby-deep)"/><path d="M${f(50 + bx)} 216.2 Q${f(74 + bx * 0.8)} 222.8 ${f(98 + bx * 0.5)} 218.2 Q${f(120 + bx * 0.3)} 224 ${f(142 + bx * 0.5)} 218.2 Q${f(166 + bx * 0.8)} 222.8 ${f(190 + bx)} 216.2" fill="none" stroke="#f6c54b" stroke-width="1.7" ${RL}/></g>`

    // Sepatu mungil biru tua berlapis emas
    const sLX = 120 - 20 * frontScaleX + frontShift * 0.5
    const sRX = 120 + 20 * frontScaleX + frontShift * 0.5
    const shL = `M${f(sLX - 10)} 213 H${f(sLX + 10)} L${f(sLX + 11)} 220 C${f(sLX + 11)} 223.8 ${f(sLX - 12)} 223.8 ${f(sLX - 11.5)} 219.5 Z`
    const shR = `M${f(sRX - 10)} 213 H${f(sRX + 10)} L${f(sRX + 11.5)} 219.5 C${f(sRX + 12)} 223.8 ${f(sRX - 11)} 223.8 ${f(sRX - 11)} 220 Z`
    const shOl = `<path d="${shL}" fill="none" stroke="${INK}" stroke-width="7.0" ${RL}/><path d="${shR}" fill="none" stroke="${INK}" stroke-width="7.0" ${RL}/>`
    const bodyUnder = `<path d="${shL}" fill="#142040"/><rect x="${f(sLX - 4)}" y="216.6" width="5.2" height="3.2" rx="1.1" fill="#f6c54b" stroke="${INK}" stroke-width="0.9"/><path d="${shR}" fill="#142040"/><rect x="${f(sRX - 1.2)}" y="216.6" width="5.2" height="3.2" rx="1.1" fill="#f6c54b" stroke="${INK}" stroke-width="0.9"/>`

    // Tunik biru tua kerajaan, selempang krem emas, kancing kait emas, dan capelet rubi terbelah
    const bW = shoulderHalf
    const hemW = 58 * (1 - 0.1 * absS)
    const sil = `M${f(120 - bW)} 172 C${f(120 - bW - 2)} 190 ${f(120 - hemW)} 204 ${f(120 - hemW)} 213 Q120 221 ${f(120 + hemW)} 213 C${f(120 + hemW)} 204 ${f(120 + bW + 2)} 190 ${f(120 + bW)} 172 Z`
    const claspsHtml = ROYAL_CLASPS.map(
      (ky) =>
        `<path d="M111.5 ${ky} H128.5" stroke="#f6c54b" stroke-width="1.9" stroke-linecap="round"/><circle cx="111.5" cy="${ky}" r="1.9" fill="#f6c54b" stroke="${INK}" stroke-width="0.9"/><circle cx="128.5" cy="${ky}" r="1.9" fill="#f6c54b" stroke="${INK}" stroke-width="0.9"/>`,
    ).join('')
    const body = buildBody(
      sil,
      `<path d="${sil}" fill="url(#roy-navy)"/><g transform="translate(${f(frontShift)} 0) translate(120 196) scale(${f2(frontScaleX)} 1) translate(-120 -196)"><path d="M98 172 L111 172 L145 216 L132 216 Z" fill="#fff7e2" stroke="#f6c54b" stroke-width="1.35" opacity="0.92"/><path d="M120 176 V218" stroke="#0c142b" stroke-width="1.6"/>${claspsHtml}<path d="M64 202 Q120 210 176 202 L177 208 Q120 216 63 208 Z" fill="#701022" stroke="${INK}" stroke-width="1.6"/><path d="M65 205 Q120 213 175 205" fill="none" stroke="#f6c54b" stroke-width="1.5"/><rect x="114.5" y="203.2" width="11" height="7.6" rx="2.0" fill="url(#roy-gold)" stroke="${INK}" stroke-width="1.4"/><circle cx="120" cy="207" r="2.1" fill="url(#roy-sapphire)"/><path d="M58 214.5 Q120 222.5 182 214.5" fill="none" stroke="#f6c54b" stroke-width="2.0"/><path d="M62 170 H112 C108 188 103 201 92 208 Q76 208 62 199 Z" fill="url(#roy-ruby)" stroke="${INK}" stroke-width="2.1" ${RL}/><path d="M178 170 H128 C132 188 137 201 148 208 Q164 208 178 199 Z" fill="url(#roy-ruby)" stroke="${INK}" stroke-width="2.1" ${RL}/><path d="M64 197.2 Q76 205.5 90.8 205.5 C101 199 105.5 187 109.2 172" fill="none" stroke="#f6c54b" stroke-width="1.9" ${RL}/><path d="M176 197.2 Q164 205.5 149.2 205.5 C139 199 134.5 187 130.8 172" fill="none" stroke="#f6c54b" stroke-width="1.9" ${RL}/><path d="M80 183 Q78 194 74 201 M160 183 Q162 194 166 201" fill="none" stroke="#6e0e1f" stroke-width="1.5" stroke-linecap="round" opacity="0.48"/></g>`,
      '#140b24',
      { ...BODY_OPTS, extraOl: shOl },
    )

    // Kerah bulu ermine putih bergelombang dengan bintik dan bros safir emas
    const colX = 120 + frontShift * 0.68
    const cy = 178 + pitchPx * 0.18
    const ermineD = `M75 170 Q120 ${f(180 + pitchPx * 0.18)} 165 170 C167 179 158 186 149 182 C145 189 134 190 128 185 C124 191 116 191 112 185 C106 190 95 189 91 182 C82 186 73 179 75 170 Z`
    const collarFront = `<path d="${ermineD}" fill="url(#roy-ermine)" stroke="${INK}" stroke-width="2.6" ${RL}/><path d="M84 176 Q96 181 108 179 M132 179 Q144 181 156 176" fill="none" stroke="#ffffff" stroke-width="2.0" stroke-linecap="round" opacity="0.88"/>${drawErmineSpot(84 + frontShift * 0.25, 178.5)}${drawErmineSpot(101 + frontShift * 0.45, 182.8)}${drawErmineSpot(139 + frontShift * 0.45, 182.8)}${drawErmineSpot(156 + frontShift * 0.25, 178.5)}<g transform="translate(${f(colX)} ${f(cy + 4.8)})"><circle class="glow-add" cx="0" cy="0" r="10.5" fill="url(#roy-sapphire-glow)" opacity="${f2(0.55 + surgeEnv * 0.3)}"/><ellipse cx="0" cy="0" rx="6.8" ry="5.6" fill="url(#roy-gold)" stroke="${INK}" stroke-width="1.8"/><ellipse cx="0" cy="0" rx="4.4" ry="3.5" fill="url(#roy-sapphire)" stroke="#1e3a8a" stroke-width="0.7"/><circle cx="-1.4" cy="-1.2" r="1.2" fill="#ffffff" opacity="0.92"/></g>`

    // Mahkota emas permata mungil miring manis di antara kedua telinga
    const crX = hCx + 2 + s * 16
    const crY = 58 + headYOff + pitchPx * 0.3 + hatLagY * 0.44
    const crRot = -6 + s * 5 + hatLagRot * 0.34
    const hatCastShadow = {
      d: `M${f(crX - 30)} ${f(crY + 4)} Q${f(crX)} ${f(crY + 12)} ${f(crX + 30)} ${f(crY + 4)} L${f(crX + 26)} ${f(crY + 10)} Q${f(crX)} ${f(crY + 16)} ${f(crX - 26)} ${f(crY + 10)} Z`,
      opacity: '0.22',
    }
    const headFront = `<g transform="translate(${f(crX)} ${f(crY)}) rotate(${f(crRot)}) scale(${f2(frontScaleX)} 1)"><path d="M-21 -1 C-22 -18 -11 -26 0 -27 C11 -26 22 -18 21 -1 Z" fill="url(#roy-ruby)" stroke="${INK}" stroke-width="2.4" ${RL}/><path d="M-11 -20 Q-6 -24 0 -24.5" fill="none" stroke="#ff8fa3" stroke-width="2.0" stroke-linecap="round" opacity="0.45"/><path d="M-16 -2 L-11 -20 L-5 -4 Z M16 -2 L11 -20 L5 -4 Z" fill="#b87814" stroke="${INK}" stroke-width="2.0" ${RL}/><path d="M-25 1 L-28 -18 Q-19 -8 -13 -14 L0 -26 L13 -14 Q19 -8 28 -18 L25 1 Q0 10 -25 1 Z" fill="url(#roy-gold)" stroke="${INK}" stroke-width="2.8" ${RL}/><path d="M-25 -3 Q0 5.5 25 -3 L25 2.5 Q0 11 -25 2.5 Z" fill="url(#roy-gold)" stroke="${INK}" stroke-width="2.4" ${RL}/><path d="M-22 -1 Q0 6.8 22 -1" fill="none" stroke="#fff9d6" stroke-width="1.3" stroke-linecap="round" opacity="0.78"/><ellipse cx="0" cy="-6.2" rx="4.4" ry="5.0" fill="url(#roy-gem-ruby)" stroke="${INK}" stroke-width="1.5"/><circle cx="-1.3" cy="-7.8" r="1.2" fill="#ffffff" opacity="0.9"/><circle cx="-15" cy="-1.2" r="2.6" fill="url(#roy-sapphire)" stroke="${INK}" stroke-width="1.2"/><circle cx="15" cy="-1.2" r="2.6" fill="url(#roy-sapphire)" stroke="${INK}" stroke-width="1.2"/><circle cx="-7.8" cy="1.8" r="1.4" fill="#fffdf6"/><circle cx="7.8" cy="1.8" r="1.4" fill="#fffdf6"/><circle cx="-28" cy="-19.5" r="3.4" fill="#fffdf8" stroke="${INK}" stroke-width="1.5"/><circle cx="-11" cy="-21.5" r="2.7" fill="#fff8e0" stroke="${INK}" stroke-width="1.3"/><circle cx="0" cy="-27.8" r="4.0" fill="#fffdf8" stroke="${INK}" stroke-width="1.6"/><circle cx="11" cy="-21.5" r="2.7" fill="#fff8e0" stroke="${INK}" stroke-width="1.3"/><circle cx="28" cy="-19.5" r="3.4" fill="#fffdf8" stroke="${INK}" stroke-width="1.5"/><circle cx="-1.1" cy="-29.0" r="1.1" fill="#fde68a"/></g>`

    // 3 kilau emas tenang melayang lembut
    let orbitBack = ''
    for (const [gx, gy, ph, sc] of ROYAL_GLINTS) {
      const yy = gy + (calm ? 0 : Math.sin(at * 1.4 + ph) * 5)
      const tw = 0.62 + 0.38 * (calm ? 0 : Math.sin(at * 2.4 + ph))
      orbitBack += `<g transform="translate(${f(gx - s * 10)} ${f(yy)}) scale(${f2(sc * tw)})" opacity="${f2(tw * (night ? 0.92 : 0.78))}"><circle class="glow-add" cx="0" cy="0" r="10" fill="url(#glint-gold)"/>${fourStar(0, 0, 5.2, '#fff5c2', '#d49a2a', 0.8, 0.95)}</g>`
    }

    return {
      aura,
      auraFloor,
      back,
      bodyUnder,
      ...body,
      collarFront,
      headFront,
      orbitBack,
      hatCastShadow,
    }
  },
}

const bulan: Costume25DEntry = {
  id: 'bulan',
  ears: 'show',
  hover: 3.0,
  viewBox: '-50 -62 340 340',
  ringLight: '#5662a6',
  ringDark: '#fdeab0',
  patColors: ['#FDEAB0', '#D2C9FA', '#FFFFFF'],
  sleeve: {
    sleeve: '#242d61',
    weld: '#242d61',
    cuff: '#dce6ff',
    trim: '#f7d374',
    trimW: 1.5,
    shade: '#0b0f29',
    seam: '#465499',
    seamOpacity: 0.6,
    flare: true,
    sleeveExtra:
      '<circle cx="3.2" cy="1.8" r="1.2" fill="#fff6d1" opacity="0.9"/><circle cx="-4.2" cy="4.6" r="0.9" fill="#dce6ff" opacity="0.85"/>',
  },
  defs: `
    ${GLINT_GOLD_DEF}
    <radialGradient id="moon-halo" cx="50%" cy="48%" r="50%">
      <stop offset="0%" stop-color="#fff2c9" stop-opacity="0.28" />
      <stop offset="56%" stop-color="#c9c2f5" stop-opacity="0.12" />
      <stop offset="100%" stop-color="#c9c2f5" stop-opacity="0" />
    </radialGradient>
    <linearGradient id="moon-crescent" x1="15%" y1="10%" x2="85%" y2="90%">
      <stop offset="0%" stop-color="#fffdf4" stop-opacity="0.94" />
      <stop offset="46%" stop-color="#fdeab0" stop-opacity="0.90" />
      <stop offset="100%" stop-color="#e8be66" stop-opacity="0.86" />
    </linearGradient>
    <radialGradient id="moon-glow" cx="50%" cy="50%" r="50%">
      <stop offset="0%" stop-color="#fff6d1" stop-opacity="0.70" />
      <stop offset="54%" stop-color="#f7d47c" stop-opacity="0.20" />
      <stop offset="100%" stop-color="#f7d47c" stop-opacity="0" />
    </radialGradient>
    <linearGradient id="moon-indigo" x1="20%" y1="0%" x2="80%" y2="100%">
      <stop offset="0%" stop-color="#364282" />
      <stop offset="48%" stop-color="#222a5c" />
      <stop offset="100%" stop-color="#13183b" />
    </linearGradient>
    <linearGradient id="moon-indigo-deep" x1="0%" y1="0%" x2="0%" y2="100%">
      <stop offset="0%" stop-color="#1a214a" />
      <stop offset="100%" stop-color="#0e122e" />
    </linearGradient>
    <linearGradient id="moon-lavender" x1="0%" y1="0%" x2="0%" y2="100%">
      <stop offset="0%" stop-color="#f2efff" />
      <stop offset="100%" stop-color="#d2c9fa" />
    </linearGradient>
    <linearGradient id="moon-cloud" x1="0%" y1="0%" x2="0%" y2="100%">
      <stop offset="0%" stop-color="#ffffff" />
      <stop offset="68%" stop-color="#f3efff" />
      <stop offset="100%" stop-color="#d7cff5" />
    </linearGradient>
    <linearGradient id="moon-silver" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#ffffff" />
      <stop offset="50%" stop-color="#dde6fa" />
      <stop offset="100%" stop-color="#a7b7db" />
    </linearGradient>
    <linearGradient id="moon-gold" x1="0%" y1="0%" x2="0%" y2="100%">
      <stop offset="0%" stop-color="#fff8d6" />
      <stop offset="55%" stop-color="#f7d374" />
      <stop offset="100%" stop-color="#c9952e" />
    </linearGradient>
  `,
  render(ctx) {
    const {
      at,
      s,
      absS,
      hCx,
      headYOff,
      pitchPx,
      frontShift,
      frontScaleX,
      shoulderHalf,
      hatLagY,
      propAng,
      backLagX,
      surgeEnv,
      still,
      night,
      reducedMotion,
      buildBody,
    } = ctx
    const calm = still || reducedMotion

    const aura = `${drawNightBackdropStars(at, s, night)}<ellipse class="glow-add" cx="${f(120 - s * 10)}" cy="116" rx="148" ry="136" fill="url(#moon-halo)" opacity="${night ? '0.84' : '0.78'}"/>`
    const auraFloor = floorRing(night, '#5662a6', '#fdeab0')
    const headRimLight = night
      ? {
          stroke: '#fdeab0',
          transform: `translate(${f(s >= 0 ? -2.0 : 2.0)} -0.6)`,
          opacity: f2(0.24 + surgeEnv * 0.1),
        }
      : null

    // Bulan sabit emas mutiara di belakang + liontin bintang gantung + jubah malam
    const mx = 114 - s * 18 + backLagX * 0.5
    const my = 112 - pitchPx * 0.34
    const mRot = 12 + (calm ? 0 : Math.sin(at * 1.1) * 1.5)
    const charmRot = calm ? 0 : Math.sin(at * 2.2 + 0.5) * 5.2 + propAng * 0.42
    const bx = -s * 16 + backLagX * 0.55
    const back = `<g transform="translate(${f(mx)} ${f(my)}) rotate(${f(mRot)})"><circle class="glow-add" cx="-46" cy="-4" r="88" fill="url(#moon-glow)" opacity="${night ? '0.72' : '0.50'}"/><path d="M68 -86 A110 110 0 1 0 70 86 A96 96 0 1 1 68 -86 Z" fill="url(#moon-crescent)" stroke="#7a685b" stroke-width="2.2" stroke-opacity="0.72" ${RL}/><path d="M40 -90 A100 100 0 0 0 -86 38" fill="none" stroke="#ffffff" stroke-width="4.0" stroke-linecap="round" opacity="0.48"/><circle cx="-78" cy="-34" r="5.0" fill="#e8be66" opacity="0.22"/><circle cx="-88" cy="2" r="3.2" fill="#e8be66" opacity="0.20"/><circle cx="-58" cy="60" r="3.8" fill="#e8be66" opacity="0.18"/><g transform="translate(68 -86) rotate(${f(-mRot + charmRot)})"><line x1="0" y1="0" x2="0" y2="20" stroke="#f5d170" stroke-width="1.4" stroke-linecap="round"/><circle cx="0" cy="9" r="1.4" fill="#fffdf4" stroke="#7a685b" stroke-width="0.7"/>${fourStar(0, 24, 6.4, 'url(#moon-gold)', INK, 1.45, 1)}</g></g><path d="M${f(76 + bx * 0.3)} 176 C${f(58 + bx)} 195 ${f(50 + bx)} 210 ${f(56 + bx)} 218 Q${f(120 + bx * 0.3)} 225 ${f(184 + bx)} 218 C${f(190 + bx)} 210 ${f(182 + bx)} 195 ${f(164 + bx * 0.3)} 176 Z" fill="url(#moon-indigo-deep)" stroke="${INK}" stroke-width="3.2" ${RL}/><path d="M${f(58 + bx)} 216.2 Q${f(120 + bx * 0.3)} 223 ${f(182 + bx)} 216.2" fill="none" stroke="#dce6ff" stroke-width="1.5" opacity="0.82"/>`

    // Jubah indigo senja berlapis rok lavender pucat bertabur bintang
    const bW = shoulderHalf
    const hemW = 60 * (1 - 0.1 * absS)
    const sil = `M${f(120 - bW)} 172 C${f(120 - bW - 2)} 190 ${f(120 - hemW)} 204 ${f(120 - hemW)} 213 Q${f(120 - hemW * 0.45)} 221 120 216 Q${f(120 + hemW * 0.45)} 221 ${f(120 + hemW)} 213 C${f(120 + hemW)} 204 ${f(120 + bW + 2)} 190 ${f(120 + bW)} 172 Z`
    const body = buildBody(
      sil,
      `<path d="${sil}" fill="url(#moon-lavender)"/><g transform="translate(${f(frontShift)} 0) translate(120 196) scale(${f2(frontScaleX)} 1) translate(-120 -196)">${fourStar(120, 206, 2.8, '#f5c75d', 'none', 0, 0.92)}<circle cx="111" cy="212" r="1.3" fill="#fffdf4"/><circle cx="129" cy="212" r="1.3" fill="#fffdf4"/><circle cx="115" cy="197" r="1.0" fill="#a7b7db"/><circle cx="126" cy="198" r="1.1" fill="#f5c75d"/><path d="M98 214 Q120 220 142 214" fill="none" stroke="#a7b7db" stroke-width="1.3"/><path d="M54 170 H111 C107 190 100 206 86 222 H54 Z" fill="url(#moon-indigo)" stroke="${INK}" stroke-width="1.9" ${RL}/><path d="M186 170 H129 C133 190 140 206 154 222 H186 Z" fill="url(#moon-indigo)" stroke="${INK}" stroke-width="1.9" ${RL}/><path d="M109.5 171 C105.5 190 98.5 206 85 221 M130.5 171 C134.5 190 141.5 206 155 221" fill="none" stroke="#dce6ff" stroke-width="1.9" stroke-linecap="round"/><path d="M58 212 Q78 218 92 214 M148 214 Q162 218 182 212" fill="none" stroke="#f7d374" stroke-width="1.35" opacity="0.88"/>${fourStar(82, 204, 2.7, '#fff6d1', 'none', 0, 0.9)}${fourStar(158, 204, 2.7, '#fff6d1', 'none', 0, 0.9)}<circle cx="94" cy="194" r="1.2" fill="#dce6ff" opacity="0.88"/><circle cx="146" cy="194" r="1.2" fill="#dce6ff" opacity="0.88"/><path d="M92 197 Q120 204 148 197" fill="none" stroke="#dce6ff" stroke-width="2.0" stroke-linecap="round"/><circle cx="114" cy="201" r="2.0" fill="#fffdf8" stroke="${INK}" stroke-width="0.9"/><circle cx="126" cy="201" r="2.0" fill="#fffdf8" stroke="${INK}" stroke-width="0.9"/></g>`,
      '#111638',
      BODY_OPTS,
    )

    // Kerah awan pastel empuk bergelombang + bros bulan sabit mutiara
    const colX = 120 + frontShift * 0.68
    const cloudD = `M74 170 Q120 ${f(180 + pitchPx * 0.18)} 166 170 C170 179 162 187 152 184 C149 192 136 193 130 186 C125 193 115 193 110 186 C104 193 91 192 88 184 C78 187 70 179 74 170 Z`
    const collarFront = `<path d="${cloudD}" fill="url(#moon-cloud)" stroke="${INK}" stroke-width="2.5" ${RL}/><path d="M84 176 Q98 181 110 178 M130 178 Q142 181 156 176" fill="none" stroke="#ffffff" stroke-width="2.2" stroke-linecap="round" opacity="0.9"/><g transform="translate(${f(colX)} ${f(183 + pitchPx * 0.18)})"><circle class="glow-add" cx="0" cy="0" r="10.5" fill="url(#moon-glow)" opacity="${f2(0.58 + surgeEnv * 0.3)}"/><circle cx="0" cy="0" r="6.2" fill="#222a5c" stroke="url(#moon-silver)" stroke-width="2.0"/><circle cx="0" cy="0" r="6.2" fill="none" stroke="${INK}" stroke-width="1.2"/><path d="M2.2 -3.6 A4.0 4.0 0 1 0 2.2 3.6 A3.1 3.1 0 1 1 2.2 -3.6 Z" fill="url(#moon-gold)"/><circle cx="2.0" cy="-0.2" r="1.25" fill="#fffdf8"/></g>`

    // Tiara sabit perak emas ramping dan bintang mungil
    const ty = 63 + headYOff + pitchPx * 0.32
    const tYOff = hatLagY * 0.3
    const hatCastShadow = {
      d: `M${f(hCx - 42)} ${f(ty + 4)} Q${f(hCx + s * 10)} ${f(ty - 6)} ${f(hCx + 42)} ${f(ty + 4)} L${f(hCx + 38)} ${f(ty + 8.5)} Q${f(hCx + s * 10)} ${f(ty - 1)} ${f(hCx - 38)} ${f(ty + 8.5)} Z`,
      opacity: '0.16',
    }
    const headBand = `<path d="M${f(hCx - 46)} ${f(ty + 8)} Q${f(hCx + s * 10)} ${f(ty - 8)} ${f(hCx + 46)} ${f(ty + 8)}" fill="none" stroke="url(#moon-silver)" stroke-width="3.0" stroke-linecap="round"/><path d="M${f(hCx - 42)} ${f(ty + 6.5)} Q${f(hCx + s * 10)} ${f(ty - 9)} ${f(hCx + 42)} ${f(ty + 6.5)}" fill="none" stroke="#f7d374" stroke-width="1.2" stroke-dasharray="4 5" stroke-linecap="round"/>`

    const tcX = hCx + s * 18
    const headFront = `<g transform="translate(${f(tcX)} ${f(ty - 4 + tYOff)}) scale(${f2(frontScaleX)} 1)"><path d="M-28 9 C-22 -2 -10 -7 0 -7 C10 -7 22 -2 28 9" fill="none" stroke="${INK}" stroke-width="3.8" stroke-linecap="round"/><path d="M-28 9 C-22 -2 -10 -7 0 -7 C10 -7 22 -2 28 9" fill="none" stroke="url(#moon-silver)" stroke-width="2.1" stroke-linecap="round"/><path d="M-19 5 Q-10 -2 0 -2 Q10 -2 19 5" fill="none" stroke="#f7d374" stroke-width="1.3" stroke-linecap="round"/><path d="M-7.5 -19 A9.5 9.5 0 1 0 7.5 -19 A7.4 7.4 0 1 1 -7.5 -19 Z" fill="url(#moon-gold)" stroke="${INK}" stroke-width="1.8" ${RL}/>${fourStar(0, -15.5, 4.4, '#fffdf4', '#b88628', 0.8, 1)}${fourStar(-17, -1, 3.6, 'url(#moon-gold)', INK, 1.0, 1)}${fourStar(17, -1, 3.6, 'url(#moon-gold)', INK, 1.0, 1)}<circle cx="-9" cy="-4.5" r="2.0" fill="#fffdf8" stroke="${INK}" stroke-width="0.9"/><circle cx="9" cy="-4.5" r="2.0" fill="#fffdf8" stroke="${INK}" stroke-width="0.9"/><circle cx="-27" cy="7.5" r="2.1" fill="#dce6ff" stroke="${INK}" stroke-width="0.9"/><circle cx="27" cy="7.5" r="2.1" fill="#dce6ff" stroke="${INK}" stroke-width="0.9"/></g>`

    // 3 kilau debu bintang 4 sudut
    let orbitBack = ''
    let orbitFront = ''
    for (const sp of MOON_SPARKS) {
      const yy = sp.y + (calm ? 0 : Math.sin(at * 1.3 + sp.ph) * 5)
      const tw = 0.58 + 0.42 * (calm ? 0 : Math.sin(at * 2.3 + sp.ph))
      const html = `<g transform="translate(${f(sp.x - s * 10)} ${f(yy)}) scale(${f2(sp.sc * tw)})" opacity="${f2(tw * (night ? 0.94 : 0.78))}"><circle class="glow-add" cx="0" cy="0" r="9.5" fill="url(#glint-gold)"/>${fourStar(0, 0, 5.2, sp.col, '#8c99cc', 0.65, 0.95)}</g>`
      if (sp.front) orbitFront += html
      else orbitBack += html
    }

    return {
      aura,
      auraFloor,
      back,
      ...body,
      collarFront,
      headBand,
      headFront,
      orbitBack,
      orbitFront,
      hatCastShadow,
      headRimLight,
    }
  },
}

const hanabi: Costume25DEntry = {
  id: 'hanabi',
  ears: 'show',
  hover: 0,
  viewBox: '-70 -82 380 380',
  ringLight: '#d94f49',
  ringDark: '#f7c94f',
  patColors: ['#FF7E75', '#F7C94F', '#7DD3FC'],
  sleeve: {
    sleeve: '#1a2757',
    weld: '#1a2757',
    cuff: '#fff9ee',
    trim: '#eb4f49',
    trimW: 1.5,
    shade: '#090f29',
    seam: '#3b4e8f',
    seamOpacity: 0.6,
    flare: true,
    sleeveExtra:
      '<circle cx="2.8" cy="2.0" r="1.25" fill="#ff8a80" opacity="0.92"/><circle cx="-3.6" cy="4.5" r="0.95" fill="#f7c94f" opacity="0.92"/>',
  },
  defs: `
    <clipPath id="uchiwa-clip"><path d="${UCHIWA_PATH_D}" /></clipPath>
    <radialGradient id="han-halo" cx="50%" cy="50%" r="50%">
      <stop offset="0%" stop-color="#ffe7c7" stop-opacity="0.28" />
      <stop offset="58%" stop-color="#ffc9c9" stop-opacity="0.10" />
      <stop offset="100%" stop-color="#ffc9c9" stop-opacity="0" />
    </radialGradient>
    <linearGradient id="han-indigo" x1="20%" y1="0%" x2="80%" y2="100%">
      <stop offset="0%" stop-color="#273873" />
      <stop offset="50%" stop-color="#182452" />
      <stop offset="100%" stop-color="#0e1636" />
    </linearGradient>
    <linearGradient id="han-coral" x1="0%" y1="0%" x2="0%" y2="100%">
      <stop offset="0%" stop-color="#ff7466" />
      <stop offset="55%" stop-color="#eb4f49" />
      <stop offset="100%" stop-color="#bd2f32" />
    </linearGradient>
    <linearGradient id="han-gold" x1="20%" y1="0%" x2="80%" y2="100%">
      <stop offset="0%" stop-color="#fff6c4" />
      <stop offset="50%" stop-color="#f7c94f" />
      <stop offset="100%" stop-color="#c9891c" />
    </linearGradient>
    <linearGradient id="han-fan" x1="0%" y1="0%" x2="0%" y2="100%">
      <stop offset="0%" stop-color="#fffaf2" />
      <stop offset="58%" stop-color="#ffebe0" />
      <stop offset="100%" stop-color="#ffa99e" />
    </linearGradient>
    <linearGradient id="han-bamboo" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#ebd09b" />
      <stop offset="100%" stop-color="#c49449" />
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
      backLagX,
      still,
      night,
      reducedMotion,
      buildBody,
    } = ctx
    const calm = still || reducedMotion

    let aura = `${drawNightBackdropStars(at, s, night)}<ellipse class="glow-add" cx="${f(120 - s * 10)}" cy="120" rx="146" ry="134" fill="url(#han-halo)" opacity="${night ? '0.58' : '0.86'}"/>`
    for (const hb of HANABI_BURSTS) {
      const u = calm ? 0.5 : (hb.ph + at * hb.spd) % 1
      const r = 4.5 + u * (hb.rMax - 4.5)
      const op = Math.sin(u * Math.PI) * (night ? 0.72 : 0.56)
      aura += miniFirework(hb.x - s * 10, hb.y, r, hb.col, hb.col2, op, hb.rays)
    }
    const auraFloor = floorRing(night, '#d94f49', '#f7c94f')

    // Kipas bundar uchiwa mini miring keluar di kiri belakang
    const ux = 30 - s * 14 + backLagX * 0.6
    const uy = 128 - pitchPx * 0.34
    const uRot = -34 + (calm ? 0 : propAng * 0.24 + Math.sin(at * 1.45) * 1.5)
    const ribsHtml = HANABI_FAN_RIBS.map(
      (dx) =>
        `<line x1="0" y1="26" x2="${dx}" y2="-32" stroke="#d49e58" stroke-width="0.9" opacity="0.34"/>`,
    ).join('')
    const back = `<g transform="translate(${f(ux)} ${f(uy)}) rotate(${f(uRot)})"><rect x="-3.4" y="22" width="6.8" height="64" rx="3.2" fill="url(#han-bamboo)" stroke="${INK}" stroke-width="2.5"/><line x1="-2.8" y1="36" x2="2.8" y2="36" stroke="#8f6324" stroke-width="1.3"/><line x1="-2.8" y1="50" x2="2.8" y2="50" stroke="#8f6324" stroke-width="1.2"/><path d="${UCHIWA_PATH_D}" fill="url(#han-fan)"/><g clip-path="url(#uchiwa-clip)">${ribsHtml}<path d="M-26 12 Q-18 4 -10 12 Q-2 4 6 12 Q14 4 22 12 Q28 7 32 12" fill="none" stroke="#eb4f49" stroke-width="1.6" opacity="0.68"/><path d="M-24 19 Q-14 12 -4 19 Q6 12 16 19 Q24 13 30 19" fill="none" stroke="#f7c94f" stroke-width="1.5" opacity="0.78"/>${miniFirework(-6, -10, 9.2, '#eb4f49', '#f7c94f', 0.92, 8)}${miniFirework(11, -17, 5.2, '#38bdf8', '#f7c94f', 0.82, 6)}</g><path d="${UCHIWA_PATH_D}" fill="none" stroke="${INK}" stroke-width="2.9" ${RL}/><path d="M-6.5 23.5 Q0 27.5 6.5 23.5" fill="none" stroke="#eb4f49" stroke-width="2.2" stroke-linecap="round"/></g>`

    // Yukata malam musim panas indigo dengan motif kembang api mini dan obi koral emas
    const bW = shoulderHalf
    const hemW = 58 * (1 - 0.1 * absS)
    const sil = `M${f(120 - bW)} 172 C${f(120 - bW - 1.5)} 190 ${f(120 - hemW)} 204 ${f(120 - hemW)} 214 Q120 223 ${f(120 + hemW)} 214 C${f(120 + hemW)} 204 ${f(120 + bW + 1.5)} 190 ${f(120 + bW)} 172 Z`
    const body = buildBody(
      sil,
      `<path d="${sil}" fill="url(#han-indigo)"/><g transform="translate(${f(frontShift)} 0) translate(120 196) scale(${f2(frontScaleX)} 1) translate(-120 -196)">${miniFirework(91, 214, 7.5, '#ff7e75', '#f7c94f', 0.88, 8)}${miniFirework(149, 215, 6.8, '#7dd3fc', '#fde68a', 0.85, 8)}${miniFirework(103, 187, 4.6, '#f9a8d4', '#fff2b2', 0.78, 6)}<circle cx="118" cy="216" r="1.4" fill="#f7c94f" opacity="0.9"/><circle cx="129" cy="213" r="1.1" fill="#ff8a80" opacity="0.88"/><circle cx="139" cy="186" r="1.3" fill="#f7c94f" opacity="0.88"/><circle cx="75" cy="212" r="1.2" fill="#7dd3fc" opacity="0.82"/><path d="M148 169 L115 196 L108 190 L137 169 Z" fill="#fff9ee" stroke="${INK}" stroke-width="1.7" ${RL}/><path d="M92 169 L125 196 L132 190 L103 169 Z" fill="#fffaf0" stroke="${INK}" stroke-width="1.8" ${RL}/><path d="M98 169.5 L120 187.5 L142 169.5" fill="none" stroke="#ff7466" stroke-width="1.8" ${RL}/><path d="M46 196 Q120 205 194 196 L195 207 Q120 216 45 207 Z" fill="url(#han-coral)" stroke="${INK}" stroke-width="2.0" ${RL}/><path d="M48 198.2 Q120 207.2 192 198.2 M48 205.2 Q120 214.2 192 205.2" fill="none" stroke="#f7c94f" stroke-width="1.3" opacity="0.92"/><path d="M48 201.8 Q120 210.8 192 201.8" fill="none" stroke="#fff4c4" stroke-width="1.4" stroke-dasharray="6 5" opacity="0.85"/><g transform="translate(130 203) rotate(-9)"><g transform="rotate(${f(calm ? 0 : propAng * 0.36)})"><path d="M-2.5 3 L-11 16 L-5 14 L-3 19 L2 5 Z" fill="#eb4f49" stroke="${INK}" stroke-width="1.6" ${RL}/><path d="M2.5 3 L11 16 L5 14 L3 19 L-2 5 Z" fill="#d93b3b" stroke="${INK}" stroke-width="1.6" ${RL}/></g><path d="M0 0 C-9 -10 -22 -6 -19 2.5 C-16 10 -6 7.5 0 0 Z" fill="url(#han-coral)" stroke="${INK}" stroke-width="1.9" ${RL}/><path d="M0 0 C9 -10 22 -6 19 2.5 C16 10 6 7.5 0 0 Z" fill="url(#han-coral)" stroke="${INK}" stroke-width="1.9" ${RL}/><path d="M-5 -2.5 Q-12 -5 -13.5 0.5 M5 -2.5 Q12 -5 13.5 0.5" fill="none" stroke="#f7c94f" stroke-width="1.25" stroke-linecap="round"/><rect x="-4.0" y="-3.8" width="8.0" height="7.6" rx="3.0" fill="url(#han-gold)" stroke="${INK}" stroke-width="1.6"/><circle cx="0" cy="0" r="1.5" fill="#fffdf6"/></g></g>`,
      '#090e26',
      BODY_OPTS,
    )

    // Tali kepang koral emas dan hiasan rambut sakura berjumbai dekat telinga kiri
    const bandY = 71 + headYOff + pitchPx * 0.34
    const hatCastShadow = {
      d: `M${f(hCx - 74)} ${f(bandY + 2)} Q${f(hCx + s * 8)} ${f(bandY - 12)} ${f(hCx + 74)} ${f(bandY + 2)} L${f(hCx + 74)} ${f(bandY + 6.5)} Q${f(hCx + s * 8)} ${f(bandY - 7)} ${f(hCx - 74)} ${f(bandY + 6.5)} Z`,
      opacity: '0.15',
    }
    const bandCurve = `M${f(hCx - 78)} ${f(bandY + 3)} Q${f(hCx + s * 10)} ${f(bandY - 14)} ${f(hCx + 78)} ${f(bandY + 3)}`
    const headBand = `<path d="${bandCurve}" fill="none" stroke="${INK}" stroke-width="5.2" ${RL}/><path d="${bandCurve}" fill="none" stroke="#eb4f49" stroke-width="2.6" ${RL}/><path d="${bandCurve}" fill="none" stroke="#f7c94f" stroke-width="1.25" stroke-dasharray="4 5" stroke-dashoffset="${f(-s * 14)}" stroke-linecap="round"/>`

    const ox = hCx - 31 * headScaleX + s * 14
    const oy = 61 + headYOff + pitchPx * 0.34 + hatLagY * 0.38
    const oSc = clamp(1 - s * 0.14, 0.84, 1.08)
    const tasRot = calm ? 10 : 10 + Math.sin(at * 2.5) * 4.5 + propAng * 0.48
    const headFront = `<g transform="translate(${f(ox)} ${f(oy)}) scale(${f2(oSc)} 1)"><g transform="translate(-3 5) rotate(${f(tasRot)})"><line x1="0" y1="0" x2="0" y2="5" stroke="#f7c94f" stroke-width="1.4"/><path d="M-1.5 6 L-5.2 21 Q0 24.5 5.2 21 L1.5 6 Z" fill="url(#han-coral)" stroke="${INK}" stroke-width="1.7" ${RL}/><path d="M0 9 V20.5 M-2.2 12 L-3.2 20.5 M2.2 12 L3.2 20.5" stroke="#f7c94f" stroke-width="0.95" opacity="0.82" stroke-linecap="round"/><circle cx="0" cy="6.2" r="2.7" fill="url(#han-gold)" stroke="${INK}" stroke-width="1.3"/></g><g transform="translate(-9 -2) rotate(-54)"><path d="M0 0 C-3.2 -2.6 -3.4 -8 0 -10.5 C3.4 -8 3.2 -2.6 0 0 Z" fill="#67d5c5" stroke="${INK}" stroke-width="1.4" ${RL}/></g><g transform="translate(8 -1) rotate(48)"><path d="M0 0 C-2.8 -2.2 -3 -7 0 -9.2 C3 -7 2.8 -2.2 0 0 Z" fill="#67d5c5" stroke="${INK}" stroke-width="1.4" ${RL}/></g>${sakuraBlossom(6.5, 2.5, 0.72, 22, '#fff8e6', '#ffd27d', '#eb4f49')}${sakuraBlossom(-1.5, -1.5, 1.06, -12, '#ff9a92', '#eb4f49', '#f7c94f')}<circle cx="9.5" cy="-5.2" r="2.2" fill="#f7c94f" stroke="${INK}" stroke-width="1.1"/></g>`

    return {
      aura,
      auraFloor,
      back,
      ...body,
      headBand,
      headFront,
      hatCastShadow,
    }
  },
}

const sakura: Costume25DEntry = {
  id: 'sakura',
  ears: 'show',
  hover: 1.6,
  viewBox: '-50 -68 340 340',
  ringLight: '#d67fa0',
  ringDark: '#ffd2e2',
  patColors: ['#FFB8D2', '#FFF0B8', '#B4D9BC'],
  defs: `
    <radialGradient id="sak-halo" cx="50%" cy="50%" r="50%">
      <stop offset="0%" stop-color="#fff3f7" stop-opacity="0.34" />
      <stop offset="56%" stop-color="#ffd2e2" stop-opacity="0.14" />
      <stop offset="100%" stop-color="#ffd2e2" stop-opacity="0" />
    </radialGradient>
    <linearGradient id="sak-kimono" x1="20%" y1="0%" x2="80%" y2="100%">
      <stop offset="0%" stop-color="#fff9fb" />
      <stop offset="48%" stop-color="#ffdbe8" />
      <stop offset="100%" stop-color="#f5b3cb" />
    </linearGradient>
    <linearGradient id="sak-kimono-deep" x1="0%" y1="0%" x2="0%" y2="100%">
      <stop offset="0%" stop-color="#f9c2d6" />
      <stop offset="100%" stop-color="#e38fae" />
    </linearGradient>
    <linearGradient id="sak-sage" x1="0%" y1="0%" x2="0%" y2="100%">
      <stop offset="0%" stop-color="#c7e6ce" />
      <stop offset="55%" stop-color="#9dc9a8" />
      <stop offset="100%" stop-color="#76a883" />
    </linearGradient>
    <linearGradient id="sak-gold" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#fff8d6" />
      <stop offset="52%" stop-color="#f5d47c" />
      <stop offset="100%" stop-color="#c99c3c" />
    </linearGradient>
    <linearGradient id="sak-scarf" x1="0%" y1="20%" x2="100%" y2="80%">
      <stop offset="0%" stop-color="#fff4f8" stop-opacity="0.72" />
      <stop offset="38%" stop-color="#ffc8dc" stop-opacity="0.80" />
      <stop offset="72%" stop-color="#ffdce9" stop-opacity="0.78" />
      <stop offset="100%" stop-color="#f9acc9" stop-opacity="0.70" />
    </linearGradient>
    <radialGradient id="sak-pearl" cx="34%" cy="30%" r="68%">
      <stop offset="0%" stop-color="#ffffff" />
      <stop offset="68%" stop-color="#fff6f9" />
      <stop offset="100%" stop-color="#e6cfd8" />
    </radialGradient>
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
      backLagX,
      surgeEnv,
      still,
      night,
      reducedMotion,
      buildBody,
    } = ctx
    const calm = still || reducedMotion

    const aura = `${drawNightBackdropStars(at, s, night)}<ellipse class="glow-add" cx="${f(120 - s * 10)}" cy="120" rx="148" ry="134" fill="url(#sak-halo)" opacity="${night ? '0.68' : '0.92'}"/>`
    const auraFloor = floorRing(night, '#d67fa0', '#ffd2e2')
    const headRimLight = night
      ? {
          stroke: '#ffd4e5',
          transform: `translate(${f(s >= 0 ? -1.8 : 1.8)} -0.6)`,
          opacity: f2(0.18 + surgeEnv * 0.08),
        }
      : null

    // Selendang kelopak sakura tembus pandang melayang lembut di belakang
    const bx = -s * 20 + backLagX * 0.65
    const wL = calm ? 0 : Math.sin(at * 1.65) * 6.5
    const wR = calm ? 0 : Math.sin(at * 1.65 + 2.1) * 6.5
    const scarfD = `M${f(-10 + bx * 1.15)} ${f(142 + wL)} C${f(18 + bx)} ${f(114 - wL * 0.5)} ${f(52 + bx * 0.6)} ${f(154 + wL * 0.3)} ${f(120 + bx * 0.3)} 172 C${f(186 + bx * 0.6)} ${f(186 - wR * 0.3)} ${f(222 + bx)} ${f(118 + wR * 0.5)} ${f(252 + bx * 1.15)} ${f(144 - wR)} C${f(240 + bx * 1.1)} ${f(168 - wR)} ${f(198 + bx * 0.7)} ${f(206 - wR * 0.3)} ${f(120 + bx * 0.3)} 194 C${f(42 + bx * 0.7)} ${f(182 + wL * 0.3)} ${f(4 + bx * 1.1)} ${f(168 + wL)} ${f(-10 + bx * 1.15)} ${f(142 + wL)} Z`
    const scarfTrim = `M${f(-7 + bx * 1.15)} ${f(144 + wL)} C${f(19 + bx)} ${f(119 - wL * 0.5)} ${f(52 + bx * 0.6)} ${f(157 + wL * 0.3)} ${f(120 + bx * 0.3)} 175 C${f(186 + bx * 0.6)} ${f(189 - wR * 0.3)} ${f(221 + bx)} ${f(123 + wR * 0.5)} ${f(249 + bx * 1.15)} ${f(146 - wR)}`
    const back = `<g><path d="${scarfD}" fill="url(#sak-scarf)" stroke="#b86b88" stroke-width="1.9" stroke-opacity="0.72" ${RL}/><path d="${scarfTrim}" fill="none" stroke="#f5d47c" stroke-width="1.4" stroke-linecap="round" opacity="0.82"/><path d="M${f(6 + bx)} ${f(152 + wL * 0.8)} Q${f(30 + bx * 0.8)} ${f(140 + wL * 0.3)} ${f(54 + bx * 0.6)} 164 M${f(188 + bx * 0.6)} 178 Q${f(212 + bx * 0.8)} ${f(148 - wR * 0.3)} ${f(236 + bx)} ${f(152 - wR * 0.8)}" fill="none" stroke="#ffffff" stroke-width="2.0" stroke-linecap="round" opacity="0.48"/></g>`

    // Kimono musim semi merah muda pucat dan gading dengan keliman kelopak, obi hijau sage emas
    const bW = shoulderHalf
    const hemW = 61 * (1 - 0.1 * absS)
    const sil = `M${f(120 - bW)} 172 C${f(120 - bW - 1.5)} 190 ${f(120 - hemW)} 204 ${f(120 - hemW)} 213 Q${f(120 - hemW * 0.66)} 221 ${f(120 - hemW * 0.34)} 216 Q120 223 ${f(120 + hemW * 0.34)} 216 Q${f(120 + hemW * 0.66)} 221 ${f(120 + hemW)} 213 C${f(120 + hemW)} 204 ${f(120 + bW + 1.5)} 190 ${f(120 + bW)} 172 Z`
    const body = buildBody(
      sil,
      `<path d="${sil}" fill="url(#sak-kimono)"/><g transform="translate(${f(frontShift)} 0) translate(120 196) scale(${f2(frontScaleX)} 1) translate(-120 -196)"><path d="M52 204 Q120 212 188 204 L190 226 H50 Z" fill="url(#sak-kimono-deep)"/><path d="M58 203 C68 214 82 217 94 212 C104 219 114 219 120 213 C126 219 136 219 146 212 C158 217 172 214 182 203 Z" fill="url(#sak-kimono)" stroke="#d480a0" stroke-width="1.3" ${RL}/><circle cx="88" cy="212" r="2.2" fill="#fff9fb" opacity="0.72"/><circle cx="152" cy="212" r="2.2" fill="#fff9fb" opacity="0.72"/><circle cx="106" cy="215" r="1.4" fill="#fff8d6" opacity="0.82"/><circle cx="134" cy="215" r="1.4" fill="#fff8d6" opacity="0.82"/><path d="M148 169 L115 196 L108 190 L137 169 Z" fill="#fffdf9" stroke="${INK}" stroke-width="1.6" ${RL}/><path d="M92 169 L125 196 L132 190 L103 169 Z" fill="#ffffff" stroke="${INK}" stroke-width="1.7" ${RL}/><path d="M98 169.5 L120 187.5 L142 169.5" fill="none" stroke="#9dc9a8" stroke-width="2.0" ${RL}/><path d="M101 169.5 L120 185 L139 169.5" fill="none" stroke="#f5d47c" stroke-width="1.1" ${RL}/><path d="M46 196 Q120 205 194 196 L195 206 Q120 215 45 206 Z" fill="url(#sak-sage)" stroke="${INK}" stroke-width="1.9" ${RL}/><path d="M48 198.2 Q120 207.2 192 198.2 M48 204.2 Q120 213.2 192 204.2" fill="none" stroke="#f5d47c" stroke-width="1.25" opacity="0.92"/><path d="M48 201.2 Q120 210.2 192 201.2" fill="none" stroke="#fffdf8" stroke-width="1.8" opacity="0.88"/><g transform="translate(120 202)"><g transform="rotate(${f(calm ? 0 : propAng * 0.34)})"><path d="M-2 2.5 Q-9 10 -11 16.5 M2 2.5 Q9 10 11 16.5" fill="none" stroke="#f29cb9" stroke-width="2.8" stroke-linecap="round"/><circle cx="-11" cy="17" r="1.7" fill="url(#sak-pearl)" stroke="${INK}" stroke-width="0.9"/><circle cx="11" cy="17" r="1.7" fill="url(#sak-pearl)" stroke="${INK}" stroke-width="0.9"/></g><path d="M0 0 C-8 -8 -18 -5 -15 2 C-12 7.5 -5 5.5 0 0 Z" fill="#ffd4e4" stroke="${INK}" stroke-width="1.7" ${RL}/><path d="M0 0 C8 -8 18 -5 15 2 C12 7.5 5 5.5 0 0 Z" fill="#ffd4e4" stroke="${INK}" stroke-width="1.7" ${RL}/><path d="M-4.5 -2 Q-10 -3.8 -11 0.5 M4.5 -2 Q10 -3.8 11 0.5" fill="none" stroke="#f5d47c" stroke-width="1.15" stroke-linecap="round"/><circle cx="0" cy="0" r="3.9" fill="url(#sak-pearl)" stroke="${INK}" stroke-width="1.5"/><circle cx="-1.2" cy="-1.2" r="1.1" fill="#ffffff"/></g></g>`,
      '#8c4462',
      BODY_OPTS,
    )

    // Tali kepang emas pucat dan kanzashi sakura dua bunga dengan jumbai kelopak tsumami
    const bandY = 70 + headYOff + pitchPx * 0.34
    const hatCastShadow = {
      d: `M${f(hCx - 74)} ${f(bandY + 2)} Q${f(hCx + s * 8)} ${f(bandY - 12)} ${f(hCx + 74)} ${f(bandY + 2)} L${f(hCx + 74)} ${f(bandY + 6)} Q${f(hCx + s * 8)} ${f(bandY - 7)} ${f(hCx - 74)} ${f(bandY + 6)} Z`,
      opacity: '0.14',
    }
    const bandCurve = `M${f(hCx - 78)} ${f(bandY + 3)} Q${f(hCx + s * 10)} ${f(bandY - 14)} ${f(hCx + 78)} ${f(bandY + 3)}`
    const headBand = `<path d="${bandCurve}" fill="none" stroke="${INK}" stroke-width="4.6" ${RL}/><path d="${bandCurve}" fill="none" stroke="#f5d47c" stroke-width="2.4" ${RL}/><path d="${bandCurve}" fill="none" stroke="#ffb8d0" stroke-width="1.2" stroke-dasharray="4 5" stroke-dashoffset="${f(-s * 14)}" stroke-linecap="round"/>`

    const kx = hCx + 30 * headScaleX + s * 14
    const ky = 60 + headYOff + pitchPx * 0.34 + hatLagY * 0.38
    const kSc = clamp(1 + s * 0.14, 0.84, 1.08)
    const tsuRot = calm ? -10 : -10 + Math.sin(at * 2.3) * 4.2 + propAng * 0.45
    const headFront = `<g transform="translate(${f(kx)} ${f(ky)}) scale(${f2(kSc)} 1)"><g transform="translate(5 5) rotate(${f(tsuRot)})"><line x1="0" y1="0" x2="0" y2="21" stroke="#f5d47c" stroke-width="1.25" stroke-linecap="round"/><path d="M0 4 C3.0 6.8 3.2 10.2 0 11.8 C-3.2 10.2 -3.0 6.8 0 4 Z" fill="#ffd0e0" stroke="${INK}" stroke-width="1.2"/><path d="M0 10.5 C2.8 13.0 3.0 16.0 0 17.5 C-3.0 16.0 -2.8 13.0 0 10.5 Z" fill="#fffdf9" stroke="${INK}" stroke-width="1.15"/><path d="M0 16.2 C2.5 18.4 2.7 21.0 0 22.4 C-2.7 21.0 -2.5 18.4 0 16.2 Z" fill="#ffb8d0" stroke="${INK}" stroke-width="1.1"/><circle cx="0" cy="24.2" r="1.6" fill="url(#sak-gold)" stroke="${INK}" stroke-width="0.9"/></g><g transform="translate(-8 -3) rotate(-42)"><path d="M0 0 C-3.0 -2.5 -3.2 -8 0 -10.5 C3.2 -8 3.0 -2.5 0 0 Z" fill="url(#sak-sage)" stroke="${INK}" stroke-width="1.35" ${RL}/></g><g transform="translate(9 -1) rotate(50)"><path d="M0 0 C-2.8 -2.2 -3.0 -7.2 0 -9.5 C3.0 -7.2 2.8 -2.2 0 0 Z" fill="url(#sak-sage)" stroke="${INK}" stroke-width="1.35" ${RL}/></g><circle cx="-11" cy="2.5" r="2.2" fill="url(#sak-gold)" stroke="${INK}" stroke-width="1.0"/>${sakuraBlossom(-6.5, 2.0, 0.78, -20, '#fffdf9', '#ffd0e0', '#f5d47c')}${sakuraBlossom(2.5, -1.8, 1.08, 14, '#ffd0e0', '#f291b2', '#f5d47c')}<circle cx="2.5" cy="-5.8" r="1.0" fill="#fff8d6"/><circle cx="6.2" cy="-0.4" r="1.0" fill="#fff8d6"/><circle cx="-1.2" cy="-0.4" r="1.0" fill="#fff8d6"/></g>`

    // 4 kelopak sakura merah muda melayang lembut
    let orbitBack = ''
    let orbitFront = ''
    for (const p of SAKURA_PETALS) {
      const u = calm ? p.phase : (p.phase + at * p.speed * (1 + surgeEnv * 0.25)) % 1
      const px = 120 + p.xBase + Math.sin(at * 1.05 + p.seed) * p.drift - u * 24
      const py = -52 + u * 260
      const rot = (calm ? 0 : at * 34) + p.seed * 60
      const op = Math.sin(u * Math.PI) * 0.74
      const html = `<g transform="translate(${f(px)} ${f(py)}) rotate(${f(rot)}) scale(${f2(p.sc)})" opacity="${f2(op)}"><path d="M0 -4.5 C3.4 -4.2 5.2 -0.6 3.6 2.6 C2.2 5.0 0 5.4 0 5.4 C0 5.4 -2.2 5.0 -3.6 2.6 C-5.2 -0.6 -3.4 -4.2 0 -4.5 Z" fill="#ffd6e5" stroke="#d67a9b" stroke-width="0.9"/><path d="M0 -4.4 L0 -1.6" stroke="#d67a9b" stroke-width="0.7" stroke-linecap="round"/></g>`
      if (p.front) orbitFront += html
      else orbitBack += html
    }

    return {
      aura,
      auraFloor,
      back,
      ...body,
      ...renderSakuraArms(ctx),
      headBand,
      headFront,
      orbitBack,
      orbitFront,
      hatCastShadow,
      headRimLight,
    }
  },
}

export const BATCH_KITSUNE: Costume25DBatch = {
  kitsune,
  kerajaan,
  bulan,
  hanabi,
  sakura,
}
