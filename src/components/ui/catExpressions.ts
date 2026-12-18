import {
  isDefaultLook,
  type CatLook,
  type ColorId,
  type EyeId,
  type PatternId,
} from '@/domain/catLook'
import type { CatExpression, CatMood, CatReaction, MascotId } from '@/domain/mascot'

/**
 * Sumber tunggal palet 4 maskot (+ CatLook) dan 16 ekspresi wajah 2D anime datar (gaya tinta #4B4146).
 * Dipakai bersama oleh CatRig2D (animasi 2D penuh) dan lapisan ekspresi kostum di CatRig.
 */

const FACE_INK = '#4B4146'
const FACE_HALO = '#EDE6EA'

/** Tambahkan pinggiran terang di balik garis tinta gelap (selaras `coatArt.ts` `haloFace`). */
export function withFaceHalo(markup: string): string {
  return markup.replace(/<(path|ellipse)\b([^>]*?)\/>/g, (tag, kind: string, attrs: string) => {
    if (!attrs.includes(`stroke="${FACE_INK}"`)) return tag
    const widthMatch = /stroke-width="([\d.]+)"/.exec(attrs)
    const width = (widthMatch ? Number(widthMatch[1]) : 2.5) + 2.4
    let haloAttrs = attrs.replace(`stroke="${FACE_INK}"`, `stroke="${FACE_HALO}"`)
    haloAttrs = widthMatch
      ? haloAttrs.replace(/stroke-width="[\d.]+"/, `stroke-width="${width.toFixed(1)}"`)
      : `${haloAttrs} stroke-width="${width.toFixed(1)}"`
    haloAttrs = /fill="[^"]*"/.test(haloAttrs)
      ? haloAttrs.replace(/fill="[^"]*"/, 'fill="none"')
      : `${haloAttrs} fill="none"`
    return `<${kind}${haloAttrs}/>${tag}`
  })
}

export interface CatPalette {
  mascot: MascotId
  fur: string
  belly: string
  hasBelly: boolean
  stripe: string
  shade: string
  eye: string
  eyeScale: number
  earL: string
  earR: string
  earInL: boolean
  earInR: boolean
  tailBase: string
  tailStripe: string | null
  tailTip: string | null
  armStyle: 'tabby' | 'aceSpot' | 'plain'
  armColor?: string
  /** Warna kelopak mata atas bila berbeda dari warna dasar `fur` (mis. topi berwarna pada `bicolor`). */
  lidColor?: string
  crownStyle: 'tabby3' | 'ace3' | 'miko2' | 'none'
  pattern: PatternId
  ahoge: boolean
  defaultLids: boolean
  normalFang: boolean
  shortTail: boolean
  foldedEars: boolean
  darkFaceHalo: boolean
}

const BASE_PALETTES: Record<
  MascotId,
  Omit<CatPalette, 'pattern' | 'shortTail' | 'foldedEars' | 'darkFaceHalo'>
> = {
  atum: {
    mascot: 'atum',
    fur: '#7C8391',
    belly: '#E4E7EE',
    hasBelly: true,
    stripe: '#565D6A',
    shade: '#525A68',
    eye: '#2B2427',
    eyeScale: 1.0,
    earL: '#7C8391',
    earR: '#7C8391',
    earInL: true,
    earInR: true,
    tailBase: '#7C8391',
    tailStripe: '#565D6A',
    tailTip: null,
    armStyle: 'tabby',
    crownStyle: 'tabby3',
    ahoge: false,
    defaultLids: false,
    normalFang: false,
  },
  miko: {
    mascot: 'miko',
    fur: '#FFD6A1',
    belly: '#FFF7EC',
    hasBelly: true,
    stripe: '#EE9F55',
    shade: '#D99955',
    eye: '#2B2427',
    eyeScale: 0.94,
    earL: '#FFD6A1',
    earR: '#FFD6A1',
    earInL: true,
    earInR: true,
    tailBase: '#FFD6A1',
    tailStripe: null,
    tailTip: null,
    armStyle: 'plain',
    crownStyle: 'miko2',
    ahoge: true,
    defaultLids: true,
    normalFang: false,
  },
  ace: {
    mascot: 'ace',
    fur: '#E8A450',
    belly: '#FFF3E2',
    hasBelly: true,
    stripe: '#553528',
    shade: '#B86E2A',
    eye: '#2E5A42',
    eyeScale: 1.0,
    earL: '#E8A450',
    earR: '#E8A450',
    earInL: true,
    earInR: true,
    tailBase: '#E8A450',
    tailStripe: '#553528',
    tailTip: '#553528',
    armStyle: 'aceSpot',
    crownStyle: 'ace3',
    ahoge: false,
    defaultLids: false,
    normalFang: true,
  },
  mochi: {
    mascot: 'mochi',
    fur: '#FFFDF8',
    belly: '#FFFDF8',
    hasBelly: false,
    stripe: '#3A3438',
    shade: '#C5BFC2',
    eye: '#2B2427',
    eyeScale: 1.04,
    earL: '#FFFDF8',
    earR: '#3A3438',
    earInL: true,
    earInR: false,
    tailBase: '#3A3438',
    tailStripe: null,
    tailTip: null,
    armStyle: 'plain',
    crownStyle: 'none',
    ahoge: false,
    defaultLids: false,
    normalFang: false,
  },
}

const LOOK_SHADES: Record<ColorId, { main: string; dark: string; light: string; shade: string }> = {
  putih: { main: '#FFFDF8', dark: '#E6DED3', light: '#FFFFFF', shade: '#C5BFC2' },
  krem: { main: '#F6E2C0', dark: '#D7AE72', light: '#FFF7EA', shade: '#D4A86E' },
  oranye: { main: '#F2A65A', dark: '#C96A22', light: '#FFE7CB', shade: '#C47730' },
  cokelat: { main: '#A07A58', dark: '#57402D', light: '#EBDCC8', shade: '#76563B' },
  abu: { main: '#8D94A2', dark: '#585F6D', light: '#E2E5EC', shade: '#5D6472' },
  hitam: { main: '#3D3942', dark: '#26232A', light: '#5E5966', shade: '#242029' },
}

const EYE_COLORS: Record<Exclude<EyeId, 'asli'>, string> = {
  kuning: '#C99A1E',
  hijau: '#3E8F5A',
  biru: '#3F7BC4',
}

export function resolvePalette(mascot: MascotId, look?: CatLook | null): CatPalette {
  const base = BASE_PALETTES[mascot]
  const palette: CatPalette = {
    ...base,
    pattern: 'asli',
    shortTail: false,
    foldedEars: false,
    darkFaceHalo: false,
  }
  if (!look || isDefaultLook(look)) return palette

  palette.shortTail = look.tail === 'pendek'
  palette.foldedEars = look.ears === 'lipat'
  if (look.eyes !== 'asli') palette.eye = EYE_COLORS[look.eyes]
  if (look.pattern === 'asli') return palette

  const sh = LOOK_SHADES[look.color]
  palette.pattern = look.pattern
  palette.ahoge = base.ahoge
  palette.normalFang = base.normalFang

  if (look.pattern === 'polos') {
    palette.fur = sh.main
    palette.belly = sh.light
    palette.hasBelly = look.color !== 'putih'
    palette.stripe = sh.dark
    palette.shade = sh.shade
    palette.earL = sh.main
    palette.earR = sh.main
    palette.earInL = true
    palette.earInR = true
    palette.tailBase = sh.main
    palette.tailStripe = null
    palette.tailTip = null
    palette.armStyle = 'plain'
    palette.crownStyle = 'none'
    palette.darkFaceHalo = look.color === 'hitam'
  } else if (look.pattern === 'tabby') {
    palette.fur = sh.main
    palette.belly = sh.light
    palette.hasBelly = true
    palette.stripe = sh.dark
    palette.shade = sh.shade
    palette.earL = sh.main
    palette.earR = sh.main
    palette.earInL = true
    palette.earInR = true
    palette.tailBase = sh.main
    palette.tailStripe = sh.dark
    palette.tailTip = null
    palette.armStyle = 'tabby'
    palette.crownStyle = 'tabby3'
  } else if (look.pattern === 'bicolor') {
    palette.fur = '#FFFDF8'
    palette.belly = '#FFFDF8'
    palette.hasBelly = false
    palette.stripe = sh.main
    palette.shade = '#C5BFC2'
    palette.earL = sh.main
    palette.earR = sh.main
    palette.earInL = look.color !== 'hitam'
    palette.earInR = look.color !== 'hitam'
    palette.tailBase = sh.main
    palette.tailStripe = null
    palette.tailTip = null
    palette.armStyle = 'plain'
    palette.crownStyle = 'none'
    palette.lidColor = sh.main
    palette.darkFaceHalo = look.color === 'hitam'
  } else if (look.pattern === 'tuxedo') {
    palette.fur = sh.main
    palette.belly = '#FFFDF8'
    palette.hasBelly = true
    palette.stripe = sh.dark
    palette.shade = sh.shade
    palette.earL = sh.main
    palette.earR = sh.main
    palette.earInL = true
    palette.earInR = true
    palette.tailBase = sh.main
    palette.tailStripe = null
    palette.tailTip = null
    palette.armStyle = 'plain'
    palette.armColor = '#FFFDF8'
    palette.crownStyle = 'none'
    palette.darkFaceHalo = look.color === 'hitam'
  } else if (look.pattern === 'calico') {
    palette.fur = '#FFFDF8'
    palette.belly = '#FFFDF8'
    palette.hasBelly = false
    palette.stripe = '#EF9C4E'
    palette.shade = '#C5BFC2'
    palette.earL = '#EF9C4E'
    palette.earR = '#3D3942'
    palette.earInL = true
    palette.earInR = false
    palette.tailBase = '#EF9C4E'
    palette.tailStripe = null
    palette.tailTip = '#3D3942'
    palette.armStyle = 'plain'
    palette.crownStyle = 'none'
  } else if (look.pattern === 'siam') {
    const point = look.color === 'abu' ? '#6F7689' : '#5A4338'
    palette.fur = '#F6E7D2'
    palette.belly = '#FFF8EE'
    palette.hasBelly = false
    palette.stripe = point
    palette.shade = '#D4BEA0'
    palette.earL = point
    palette.earR = point
    palette.earInL = true
    palette.earInR = true
    palette.tailBase = point
    palette.tailStripe = null
    palette.tailTip = null
    palette.armStyle = 'plain'
    palette.armColor = point
    palette.crownStyle = 'none'
    palette.darkFaceHalo = true
    if (look.eyes === 'asli') palette.eye = EYE_COLORS.biru
  }

  return palette
}

/**
 * Kontur telinga lipat posisi diam (selaras dengan `buildEarFlat2D` di `CatRig2D` pada yaw 0, droop 0 / d = 0.55)
 * agar pratinjau SVG statis, bulu panjang, dan kostum di `coatArt` seragam dengan hero 2D.
 */
export function foldedEarPaths(side: -1 | 1, mid = 120): { outer: string; inner: string } {
  const x = (lx: number) => (mid + side * lx).toFixed(1)
  return {
    outer: `M${x(24.1)} 67.2 L${x(55.9)} 68.5 Q${x(69.6)} 69.1 ${x(69.0)} 77.9 L${x(67.7)} 98.6 Q${x(45.9)} 86.9 ${x(24.1)} 67.2 Z`,
    inner: `M${x(60.9)} 86.5 L${x(63.0)} 77.9 Q${x(63.8)} 74.5 ${x(59.2)} 74.2 L${x(47.4)} 73.6 Z`,
  }
}

/** Memetakan mood + reaction lama ke ekspresi default saat prop `expression` tidak disebut eksplisit. */
export function defaultExpressionOf(mood: CatMood, reaction?: CatReaction): CatExpression {
  if (reaction === 'combo') return 'starry'
  if (reaction === 'wrong') return 'shock'
  if (reaction === 'correct') return 'happy'
  switch (mood) {
    case 'happy':
    case 'cheer':
      return 'happy'
    case 'sad':
      return 'cry'
    case 'sleep':
      return 'sleep'
    case 'walk':
      return 'fired'
    case 'wave':
      return 'wink'
    case 'idle':
    default:
      return 'normal'
  }
}

export interface ExpressionMeta {
  earBias: number
  tiltBias: number
}

export const EXPR_META: Record<CatExpression, ExpressionMeta> = {
  normal: { earBias: 0, tiltBias: 0 },
  happy: { earBias: -0.14, tiltBias: -2.2 },
  cry: { earBias: 0.95, tiltBias: 2.0 },
  shock: { earBias: -0.28, tiltBias: 0 },
  sleep: { earBias: 0.45, tiltBias: 3.8 },
  wink: { earBias: -0.12, tiltBias: -2.6 },
  pout: { earBias: 0.8, tiltBias: -1.8 },
  starry: { earBias: -0.25, tiltBias: -1.8 },
  love: { earBias: -0.16, tiltBias: 3.2 },
  shy: { earBias: 0.55, tiltBias: 3.0 },
  dizzy: { earBias: 0.9, tiltBias: -4.2 },
  sleepy: { earBias: 0.58, tiltBias: 4.0 },
  smug: { earBias: -0.22, tiltBias: -3.8 },
  blank: { earBias: 0.12, tiltBias: 0 },
  fired: { earBias: -0.18, tiltBias: 0 },
  laugh: { earBias: -0.2, tiltBias: -2.2 },
}

const clamp = (v: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, v))
const lerp = (a: number, b: number, t: number) => a + (b - a) * t
const smoothstep = (x: number, e0: number, e1: number) => {
  const t = clamp((x - e0) / (e1 - e0), 0, 1)
  return t * t * (3 - 2 * t)
}

export interface FacePartsMarkup {
  eyeL: string
  eyeR: string
  browL: string
  browR: string
  mouth: string
  blushOp: number
  blushScale: number
  yawnPeak: number
}

/** Merakit bagian wajah datar 2D anime untuk salah satu dari 16 ekspresi. */
export function buildFaceParts(opts: {
  palette: CatPalette
  expr: CatExpression
  talking: boolean
  t: number
  s: number
  pitch: number
  absS: number
}): FacePartsMarkup {
  const { palette, expr, talking, t, s, pitch, absS } = opts
  // Selalu gunakan tinta gelap `#4B4146` agar mulut/alis di moncong putih (`bicolor`/`tuxedo`) atau
  // wajah krem (`siam`) tetap kontras; saat `darkFaceHalo` aktif, pinggiran terang ditambahkan di baliknya.
  const ink = FACE_INK
  const eCol = palette.eye
  const eSc = palette.eyeScale
  const furCol = palette.fur
  const lidCol = palette.lidColor ?? palette.fur
  const gx = Number((s * 1.1).toFixed(2))
  const gy = Number((pitch * 1.1).toFixed(2))
  const blinkCycle = t % 4.5
  const blinking = blinkCycle > 4.34 && blinkCycle < 4.48

  const eyeNormal = (isRight: boolean, dxOff = 0, dyOff = 0, forceOpen = false) => {
    if (blinking) {
      return `<path d="M-8 0 q8 3.5 16 0" fill="none" stroke="${ink}" stroke-width="2.8" stroke-linecap="round" />`
    }
    const hiX = (isRight ? -2.2 : -2.3) + gx + dxOff
    const hiY = -3.5 + gy + dyOff
    let base = `<ellipse cx="0" cy="0" rx="${(10.2 * eSc).toFixed(1)}" ry="${(11.0 * eSc).toFixed(1)}" fill="${eCol}" />
      <circle cx="${hiX.toFixed(1)}" cy="${hiY.toFixed(1)}" r="${(4.3 * eSc).toFixed(1)}" fill="#fff" />
      <circle cx="${(3.9 + gx + dxOff).toFixed(1)}" cy="${(3.8 + gy + dyOff).toFixed(1)}" r="${(1.6 * eSc).toFixed(1)}" fill="#fff" opacity=".9" />
      <circle cx="${(4.3 + gx + dxOff).toFixed(1)}" cy="${(-3.3 + gy + dyOff).toFixed(1)}" r="${(1.3 * eSc).toFixed(1)}" fill="#fff" />`
    if (palette.defaultLids && !forceOpen && expr === 'normal') {
      base += `<path d="M-11.5 -12.5 H11.5 V-1.0 H-11.5 Z" fill="${lidCol}" />
        <path d="M-10.2 -1.0 H10.2" fill="none" stroke="${ink}" stroke-width="2.6" stroke-linecap="round" />`
    }
    return base
  }

  const eyeHappy = `<path d="M-8 3 q8 -11 16 0" fill="none" stroke="${ink}" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" />`
  const eyeSleep = `<path d="M-8 0 q8 7 16 0" fill="none" stroke="${ink}" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round" />`
  const eyeSad = (isRight: boolean) => {
    const wob = Math.sin(t * 5.2 + (isRight ? 0.6 : 0)) * 0.45
    return `<ellipse cx="0" cy="0.8" rx="${(10.8 * eSc).toFixed(1)}" ry="${(11.6 * eSc).toFixed(1)}" fill="${eCol}" />
      <circle cx="${(-2.1 + wob).toFixed(1)}" cy="-3.2" r="4.7" fill="#fff" />
      <circle cx="${(4.0 - wob).toFixed(1)}" cy="3.8" r="2.1" fill="#fff" />
      <path d="M-8.2 8.2 q8.2 4.2 16.4 0" fill="none" stroke="#9FD3F5" stroke-width="2.7" stroke-linecap="round" />`
  }
  const eyeShock = () => {
    const trem = Math.sin(t * 14) * 0.25
    return `<ellipse cx="0" cy="0" rx="${(11.4 * eSc).toFixed(1)}" ry="${(12.2 * eSc).toFixed(1)}" fill="${eCol}" />
      <circle cx="${(-2.6 + trem).toFixed(1)}" cy="-4.0" r="4.9" fill="#fff" />
      <circle cx="${(4.2 - trem).toFixed(1)}" cy="4.2" r="2.0" fill="#fff" opacity=".95" />
      <circle cx="4.5" cy="-3.8" r="1.6" fill="#fff" />`
  }
  const eyeStarry = () => {
    const sp = 0.92 + 0.12 * Math.sin(t * 7.5)
    return `<ellipse cx="0" cy="0" rx="11.0" ry="11.8" fill="${eCol}" />
      <path d="M0 -7.2 Q1.7 -1.7 7.2 0 Q1.7 1.7 0 7.2 Q-1.7 1.7 -7.2 0 Q-1.7 -1.7 0 -7.2 Z" transform="translate(-0.5 -0.8) scale(${sp.toFixed(2)})" fill="#FFE066" />
      <circle cx="4.4" cy="4.4" r="1.7" fill="#fff" />`
  }
  const eyeLove = () => {
    const beat = 0.94 + 0.1 * Math.sin(t * 6.5)
    return `<ellipse cx="0" cy="0" rx="10.8" ry="11.6" fill="${eCol}" />
      <path d="M0 -1.8 C0 -6.2 -5.8 -6.2 -5.8 -1.8 C-5.8 2.2 0 5.8 0 7.2 C0 5.8 5.8 2.2 5.8 -1.8 C5.8 -6.2 0 -6.2 0 -1.8 Z" transform="translate(0 -0.8) scale(${beat.toFixed(2)})" fill="#FF8DA8" />
      <circle cx="-3.6" cy="-4.4" r="2.1" fill="#fff" />`
  }
  const eyeDizzy = (dirSign: number) => {
    const rot = ((t * 140 * dirSign) % 360).toFixed(1)
    return `<g transform="rotate(${rot})"><path d="M0 0 C2.5 -2.5 5 0 4 3.5 C2.5 7.5 -4 8 -6.5 3.5 C-9 -1.5 -5.5 -8.5 1 -8.8 C7.5 -9 10.5 -2.5 9.5 4" fill="none" stroke="${ink}" stroke-width="2.5" stroke-linecap="round" /></g>`
  }

  const yawnCycle = (t * 0.34) % 1
  const yawnPeak =
    yawnCycle > 0.42 && yawnCycle < 0.84 ? Math.sin(((yawnCycle - 0.42) / 0.42) * Math.PI) : 0
  const drowsyLid = clamp(0.55 + Math.sin(t * 1.4) * 0.25, 0.35, 0.85)
  const eyeSleepy = () => {
    if (yawnPeak > 0.35) {
      return `<path d="M-8.5 1.5 Q0 7.5 8.5 1.5" fill="none" stroke="${ink}" stroke-width="2.9" stroke-linecap="round" />
        <circle cx="-6.5" cy="4.8" r="1.8" fill="#9FD3F5" opacity="0.85" />`
    }
    const lidY = (-3.5 + drowsyLid * 5.2).toFixed(1)
    return `<ellipse cx="0" cy="1.8" rx="9.8" ry="10.2" fill="${eCol}" />
      <circle cx="-2.0" cy="0.4" r="3.1" fill="#fff" />
      <circle cx="3.5" cy="4.8" r="1.4" fill="#fff" opacity=".85" />
      <path d="M-11.5 -11.5 H11.5 V${lidY} H-11.5 Z" fill="${lidCol}" />
      <path d="M-10.2 ${lidY} Q0 ${(Number(lidY) + 2.4).toFixed(1)} 10.2 ${lidY}" fill="none" stroke="${ink}" stroke-width="2.7" stroke-linecap="round" />
      <path d="M-7 8.5 q7 2.8 14 0" fill="none" stroke="#9FD3F5" stroke-width="1.8" stroke-linecap="round" opacity="0.65" />`
  }

  const eyeSmug = () => `<ellipse cx="0" cy="1.2" rx="10.2" ry="10.6" fill="${eCol}" />
    <circle cx="-1.4" cy="-0.6" r="3.9" fill="#fff" />
    <circle cx="4.0" cy="3.8" r="1.6" fill="#fff" />
    <path d="M-11.5 -12.5 H11.5 V-4.2 Q0 -1.6 -11.5 -4.2 Z" fill="${lidCol}" />
    <path d="M-10.5 -4.0 Q0 -1.6 10.5 -4.0" fill="none" stroke="${ink}" stroke-width="2.8" stroke-linecap="round" />
    <path d="M-11.5 7.2 Q0 3.6 11.5 7.2 L11.5 13 H-11.5 Z" fill="${furCol}" />
    <path d="M-9.4 6.8 Q0 3.8 9.4 6.8" fill="none" stroke="${ink}" stroke-width="2.3" stroke-linecap="round" />`

  const eyeBlank = palette.darkFaceHalo
    ? `<circle cx="0" cy="1" r="5.2" fill="${FACE_HALO}" /><circle cx="0" cy="1" r="4.0" fill="${FACE_INK}" />`
    : `<circle cx="0" cy="1" r="4.0" fill="${eCol}" />`
  const eyeLaughL = `<path d="M-7 -5.5 L6 0.5 L-7 6.5" fill="none" stroke="${ink}" stroke-width="3.0" stroke-linecap="round" stroke-linejoin="round" />`
  const eyeLaughR = `<path d="M7 -5.5 L-6 0.5 L7 6.5" fill="none" stroke="${ink}" stroke-width="3.0" stroke-linecap="round" stroke-linejoin="round" />`

  const browNormal = palette.defaultLids
    ? `<path d="M-5 2.5 h10" fill="none" stroke="${ink}" stroke-width="2.4" stroke-linecap="round" />`
    : `<path d="M-5.5 0 q5.5 -4 11 0" fill="none" stroke="${ink}" stroke-width="2.4" stroke-linecap="round" />`
  const browSadL = `<path d="M6 -2.5 L-6.5 2.5" fill="none" stroke="${ink}" stroke-width="2.6" stroke-linecap="round" />`
  const browSadR = `<path d="M-6 -2.5 L6.5 2.5" fill="none" stroke="${ink}" stroke-width="2.6" stroke-linecap="round" />`
  const browAngryL = `<path d="M-6.5 -2.5 L6 2.8" fill="none" stroke="${ink}" stroke-width="2.7" stroke-linecap="round" />`
  const browAngryR = `<path d="M6.5 -2.5 L-6 2.8" fill="none" stroke="${ink}" stroke-width="2.7" stroke-linecap="round" />`
  const browShock = `<path d="M-5.5 -4.5 q5.5 -5 11 0" fill="none" stroke="${ink}" stroke-width="2.5" stroke-linecap="round" />`
  const browSmugL = `<path d="M-6.5 -4.5 Q0 -8.5 6.5 -2.5" fill="none" stroke="${ink}" stroke-width="2.7" stroke-linecap="round" />`
  const browSmugR = `<path d="M-6.5 -1.0 Q0 -3.2 6.5 1.0" fill="none" stroke="${ink}" stroke-width="2.6" stroke-linecap="round" />`
  const browSleepyL = `<path d="M-6 2.5 Q0 0.5 6 1.2" fill="none" stroke="${ink}" stroke-width="2.2" stroke-linecap="round" opacity="0.85" />`
  const browSleepyR = `<path d="M-6 1.2 Q0 0.5 6 2.5" fill="none" stroke="${ink}" stroke-width="2.2" stroke-linecap="round" opacity="0.85" />`

  const sideBlend = smoothstep(absS, 0.45, 0.92)
  const dir = s >= 0 ? 1 : -1
  const mouthW = (withAceFang = false) => {
    const p0x = lerp(-6.5, -3.6, sideBlend) * dir
    const p0y = lerp(0, -0.3, sideBlend)
    const c1x = lerp(-3.25, -0.8, sideBlend) * dir
    const c1y = lerp(3.8, 3.0, sideBlend)
    const mx = lerp(0, 1.4, sideBlend) * dir
    const my = lerp(0, 1.4, sideBlend)
    const c2x = lerp(3.25, 3.0, sideBlend) * dir
    const c2y = lerp(3.8, 0.6, sideBlend)
    const p2x = lerp(6.5, 3.8, sideBlend) * dir
    const p2y = lerp(0, -0.4, sideBlend)
    const fang =
      withAceFang && sideBlend < 0.45
        ? `<path d="M2.6 2.2 l1.6 3.5 l1.6 -3.1 Z" fill="#fff" stroke="${ink}" stroke-width="1.5" stroke-linejoin="round" />`
        : ''
    return `<path d="M${p0x.toFixed(2)} ${p0y.toFixed(2)} Q${c1x.toFixed(2)} ${c1y.toFixed(2)} ${mx.toFixed(2)} ${my.toFixed(2)} Q${c2x.toFixed(2)} ${c2y.toFixed(2)} ${p2x.toFixed(2)} ${p2y.toFixed(2)}" fill="none" stroke="${ink}" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" />${fang}`
  }
  const mouthHappy = `<path d="M-6.5 -1 Q0 12 6.5 -1 Z" fill="#9B4453" stroke="${ink}" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" /><path d="M-3 5.8 q3 2.8 6 0" fill="none" stroke="#F08FA0" stroke-width="2.1" stroke-linecap="round" />`
  const mouthBigLaugh = `<path d="M-8.2 -1.5 Q0 14.5 8.2 -1.5 Z" fill="#9B4453" stroke="${ink}" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" /><path d="M-4 6.8 q4 3.5 8 0" fill="none" stroke="#F08FA0" stroke-width="2.3" stroke-linecap="round" />`
  const mouthSad = `<path d="M-6.5 3.5 q3.25 -3.8 6.5 0 q3.25 -3.8 6.5 0" fill="none" stroke="${ink}" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" />`
  const mouthPout = `<path d="M-4.8 3.2 Q0 -1.5 4.8 3.2" fill="none" stroke="${ink}" stroke-width="2.5" stroke-linecap="round" />`
  const mouthShock = `<ellipse cx="0" cy="2.6" rx="4.0" ry="5.0" fill="#9B4453" stroke="${ink}" stroke-width="2.2" /><ellipse cx="0" cy="4.4" rx="2.1" ry="1.6" fill="#F08FA0" />`
  const mouthShy = `<path d="M-5.0 1.2 q2.5 -2.2 5.0 0.2 q2.5 2.0 5.0 -0.4" fill="none" stroke="${ink}" stroke-width="2.3" stroke-linecap="round" />`
  const mouthSmug = `<path d="M-7.8 -0.2 Q-2.8 5.2 0.4 0.2 Q3.8 5.2 8.2 -2.2" fill="none" stroke="${ink}" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" />
    <path d="M3.6 1.2 L5.4 5.2 L7.1 0.2 Z" fill="#fff" stroke="${ink}" stroke-width="1.6" stroke-linejoin="round" />`
  const mouthBlank = `<path d="M-4.5 2.0 H4.5" fill="none" stroke="${ink}" stroke-width="2.4" stroke-linecap="round" />`
  const mouthYawn = () => {
    if (yawnPeak > 0.12) {
      const rx = (2.6 + yawnPeak * 3.4).toFixed(1)
      const ry = (2.2 + yawnPeak * 5.2).toFixed(1)
      return `<ellipse cx="0" cy="${(2.6 + yawnPeak * 1.4).toFixed(1)}" rx="${rx}" ry="${ry}" fill="#9B4453" stroke="${ink}" stroke-width="2.2" />
        <ellipse cx="0" cy="${(5.4 + yawnPeak * 1.8).toFixed(1)}" rx="${(Number(rx) * 0.58).toFixed(1)}" ry="${(1.4 + yawnPeak * 1.3).toFixed(1)}" fill="#F08FA0" />`
    }
    return `<ellipse cx="0" cy="2.2" rx="2.4" ry="2.0" fill="#9B4453" stroke="${ink}" stroke-width="2.0" />`
  }

  let eyeL = eyeNormal(false)
  let eyeR = eyeNormal(true)
  let browL = browNormal
  let browR = browNormal
  let mouth = mouthW(palette.normalFang)
  let blushOp = 0.65
  let blushScale = 1

  switch (expr) {
    case 'happy':
      eyeL = eyeHappy
      eyeR = eyeHappy
      browL = ''
      browR = ''
      mouth = mouthHappy
      blushOp = 0.85
      break
    case 'cry':
      eyeL = eyeSad(false)
      eyeR = eyeSad(true)
      browL = browSadL
      browR = browSadR
      mouth = mouthSad
      blushOp = 0.48
      break
    case 'shock':
      eyeL = eyeShock()
      eyeR = eyeShock()
      browL = browShock
      browR = browShock
      mouth = mouthShock
      blushOp = 0.55
      break
    case 'sleep': {
      eyeL = eyeSleep
      eyeR = eyeSleep
      browL = ''
      browR = ''
      const sOpen = 0.5 + 0.5 * Math.sin(t * 1.45)
      mouth =
        sOpen > 0.72
          ? `<ellipse cx="0" cy="1.8" rx="${(2.0 + sOpen * 1.1).toFixed(1)}" ry="${(1.8 + sOpen * 1.0).toFixed(1)}" fill="#9B4453" stroke="${ink}" stroke-width="2.0" />`
          : mouthW()
      blushOp = 0.58
      break
    }
    case 'wink':
      eyeL = eyeHappy
      eyeR = eyeNormal(true, 0, 0, true)
      browL = ''
      browR = browNormal
      mouth = mouthW(palette.normalFang)
      blushOp = 0.82
      break
    case 'pout':
      eyeL = eyeNormal(false, 0.5, -0.5, true)
      eyeR = eyeNormal(true, -0.5, -0.5, true)
      browL = browAngryL
      browR = browAngryR
      mouth = mouthPout
      blushOp = 0.88
      blushScale = 1.12
      break
    case 'starry':
      eyeL = eyeStarry()
      eyeR = eyeStarry()
      browL = browShock
      browR = browShock
      mouth = mouthHappy
      blushOp = 0.85
      break
    case 'love':
      eyeL = eyeLove()
      eyeR = eyeLove()
      browL = ''
      browR = ''
      mouth = mouthW()
      blushOp = 0.95
      blushScale = 1.18
      break
    case 'shy':
      eyeL = eyeNormal(false, -1.6, -1.5, true)
      eyeR = eyeNormal(true, -1.6, -1.5, true)
      browL = browSadL
      browR = browSadR
      mouth = mouthShy
      blushOp = 0.98
      blushScale = 1.24
      break
    case 'dizzy':
      eyeL = eyeDizzy(1)
      eyeR = eyeDizzy(-1)
      browL = browSadL
      browR = browSadR
      mouth = mouthShy
      blushOp = 0.5
      break
    case 'sleepy':
      eyeL = eyeSleepy()
      eyeR = eyeSleepy()
      browL = browSleepyL
      browR = browSleepyR
      mouth = mouthYawn()
      blushOp = 0.7
      break
    case 'smug':
      eyeL = eyeSmug()
      eyeR = eyeSmug()
      browL = browSmugL
      browR = browSmugR
      mouth = mouthSmug
      blushOp = 0.78
      blushScale = 1.06
      break
    case 'blank':
      eyeL = eyeBlank
      eyeR = eyeBlank
      browL = ''
      browR = ''
      mouth = mouthBlank
      blushOp = 0.35
      break
    case 'fired':
      eyeL = eyeNormal(false, 0.6, 0, true)
      eyeR = eyeNormal(true, 0.6, 0, true)
      browL = browAngryL
      browR = browAngryR
      mouth = mouthHappy
      blushOp = 0.8
      break
    case 'laugh':
      eyeL = eyeLaughL
      eyeR = eyeLaughR
      browL = ''
      browR = ''
      mouth = mouthBigLaugh
      blushOp = 0.92
      blushScale = 1.12
      break
    case 'normal':
    default:
      break
  }

  if (talking) {
    const speak = Math.sin(t * 9.5) * 0.65 + Math.sin(t * 15.2) * 0.35
    mouth =
      speak > 0.12
        ? `<ellipse cx="0" cy="2.2" rx="${(4.0 + speak * 1.6).toFixed(1)}" ry="${(2.6 + speak * 2.8).toFixed(1)}" fill="#9B4453" stroke="${ink}" stroke-width="2.2" /><path d="M-2.2 4.2 q2.2 1.8 4.4 0" fill="none" stroke="#F08FA0" stroke-width="1.8" stroke-linecap="round" />`
        : mouthW(palette.normalFang)
  }

  const wrap = (part: string) => (palette.darkFaceHalo && part ? withFaceHalo(part) : part)
  return {
    eyeL: wrap(eyeL),
    eyeR: wrap(eyeR),
    browL: wrap(browL),
    browR: wrap(browR),
    mouth: wrap(mouth),
    blushOp,
    blushScale,
    yawnPeak,
  }
}

const CUSTOM_SVG_EXPRESSIONS = new Set<CatExpression>([
  'normal',
  'happy',
  'cry',
  'shock',
  'sleep',
  'wink',
  'pout',
  'starry',
  'love',
  'shy',
  'dizzy',
  'sleepy',
  'smug',
  'blank',
  'fired',
  'laugh',
])

const SVG_NS = 'http://www.w3.org/2000/svg'

/**
 * Memasang 16 ekspresi wajah 2D anime (+ bayangan dagu datar halus) ke SVG rig berkostum / statis,
 * sehingga kucing yang memakai set kostum, pakaian obrolan, atau bulu panjang tetap punya 16 ekspresi penuh!
 */
export function applyExpressionOverlay(
  svg: string,
  expression: CatExpression | undefined,
  mascot: MascotId,
  look?: CatLook | null,
  talking = false,
): string {
  if (!expression || !CUSTOM_SVG_EXPRESSIONS.has(expression)) return svg
  if (typeof DOMParser === 'undefined') return svg
  const doc = new DOMParser().parseFromString(svg, 'image/svg+xml')
  const root = doc.documentElement
  // Rig SVG punya dua .head .head-move: yang pertama di dalam .ol (lapisan garis tepi di belakang),
  // yang kedua lapisan wajah tampak. Pilih lapisan wajah agar ekspresi tidak tertutup isi kepala.
  const headMoves = [...root.querySelectorAll('.head .head-move')]
  const headMove = headMoves.find((el) => !el.closest('.ol')) ?? headMoves.at(-1)
  if (!headMove) return svg

  // Hapus wajah bawaan SVG supaya aturan CSS mood (.rig[data-mood] .face-*) tidak menumpuk di atas ekspresi baru.
  // Saat sedang bicara, biarkan mulut bawaan (talk-open / talk-shut) tetap aktif bergerak.
  const hideSelector = talking
    ? '.face-idle:not(.mouth), .face-happy:not(.mouth), .face-sad, .face-sleep'
    : '.face-idle, .face-happy, .face-sad, .face-sleep'
  for (const node of [...headMove.querySelectorAll(hideSelector)]) {
    node.remove()
  }

  const palette = resolvePalette(mascot, look)
  const parts = buildFaceParts({
    palette,
    expr: expression,
    talking: false,
    t: 0.4,
    s: 0,
    pitch: 0,
    absS: 0,
  })

  const markup = `<g class="face-expr">
    ${parts.browL ? `<g transform="translate(95.6 107.3)">${parts.browL}</g>` : ''}
    ${parts.browR ? `<g transform="translate(144.4 107.3)">${parts.browR}</g>` : ''}
    <g transform="translate(95.6 124.3)">${parts.eyeL}</g>
    <g transform="translate(144.4 124.3)">${parts.eyeR}</g>
    ${talking ? '' : `<g transform="translate(120 134.3)">${parts.mouth}</g>`}
  </g>`

  const parsed = new DOMParser().parseFromString(
    `<svg xmlns="${SVG_NS}">${markup}</svg>`,
    'image/svg+xml',
  )
  const exprGroup = doc.importNode(parsed.documentElement.firstChild!, true)
  const setHead = headMove.querySelector('.set-head')
  if (setHead) headMove.insertBefore(exprGroup, setHead)
  else headMove.appendChild(exprGroup)

  return new XMLSerializer().serializeToString(root)
}
