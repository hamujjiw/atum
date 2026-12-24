import type { SetId } from '@/domain/costume'
import type { CatExpression, CatFacing, CatMood } from '@/domain/mascot'

/** Alat gambar bersama untuk komik pembuka event: ukuran halaman, potongan panel, dan efek manga. */
export const PAGE_W = 343
export const PAGE_H = 505

export type Point = readonly [number, number]

export interface StoryPanel {
  shape: readonly Point[]
  back: string
  front?: string
  cat?: {
    /** Titik tengah wajah dan lebar kucing. */
    x: number
    y: number
    size: number
    wear: SetId | null
    mood: CatMood
    expression: CatExpression
    facing?: CatFacing
  }
  /** Kucing dan gambar depannya keluar dari bingkai panel. */
  breakout?: boolean
  bubble?: {
    parts: readonly (readonly [string, string])[]
    x: number
    y: number
    w: number
    h: number
    shout?: boolean
    /** Ujung ekor balon. */
    tip?: Point
  }
  /** Kotak narasi: sudut bawah acuannya. */
  note: { x: number; y: number; align?: 'left' | 'right' | 'center' }
}

export const INK = '#4b4146'
export const PAPER = '#fffdf8'
export const RL = 'stroke-linecap="round" stroke-linejoin="round"'
export const n = (v: number) => Math.round(v * 10) / 10
export const at = (x: number, y: number, k: number, rot: number, inner: string) =>
  `<g transform="translate(${x} ${y}) rotate(${rot}) scale(${k})">${inner}</g>`

/** Acak yang selalu sama, supaya garis fokus tidak berubah tiap render. */
export const jitter = (i: number) => {
  const v = Math.sin(i * 127.1 + 11.7) * 43758.5453
  return v - Math.floor(v)
}

/** Garis fokus manga: runcing ke arah pusat. */
export const focus = (
  cx: number,
  cy: number,
  inner: number,
  count: number,
  color: string,
  op: number,
) =>
  `<g fill="${color}" opacity="${op}">${Array.from({ length: count }, (_, i) => {
    const a = ((i + jitter(i) * 0.8) / count) * Math.PI * 2
    const half = 0.008 + jitter(i + 50) * 0.022
    const r = inner * (0.9 + jitter(i + 90) * 0.7)
    const p = (ang: number, rad: number) =>
      `${n(cx + Math.cos(ang) * rad * 1.35)} ${n(cy + Math.sin(ang) * rad)}`
    return `<path d="M${p(a, r)}L${p(a - half, 420)}L${p(a + half, 420)}Z"/>`
  }).join('')}</g>`

/** Pancaran lebar berselang untuk panel puncak. */
export const burst = (cx: number, cy: number, count: number, color: string) =>
  `<g fill="${color}">${Array.from({ length: count }, (_, i) => {
    const a = (i / count) * Math.PI * 2
    const w = Math.PI / count / 1.1
    const p = (ang: number) => `${n(cx + Math.cos(ang) * 460)} ${n(cy + Math.sin(ang) * 460)}`
    return `<path d="M${cx} ${cy}L${p(a - w / 1.2)}L${p(a + w / 1.2)}Z"/>`
  }).join('')}</g>`

/** Titik raster manga yang mengecil ke satu arah. */
export const tone = (
  x: number,
  y: number,
  cols: number,
  rows: number,
  gap: number,
  color: string,
  up = false,
) => {
  let out = ''
  for (let r = 0; r < rows; r++) {
    const size = (up ? 1 - r / rows : (r + 1) / rows) * gap * 0.36
    for (let c = 0; c < cols; c++)
      out += `<circle cx="${n(x + c * gap + (r % 2) * (gap / 2))}" cy="${n(y + r * gap * 0.86)}" r="${n(size)}"/>`
  }
  return `<g fill="${color}">${out}</g>`
}

export const sfx = (text: string, x: number, y: number, size: number, rot: number, fill = INK) =>
  `<text transform="translate(${x} ${y}) rotate(${rot})" lang="ja" font-size="${size}" font-weight="900" style="font-family:var(--font-jp)" fill="${fill}" stroke="${PAPER}" stroke-width="${n(size / 5)}" stroke-linejoin="round" paint-order="stroke">${text}</text>`

export const sparkle = (x: number, y: number, k: number, fill = '#ffd766') =>
  at(
    x,
    y,
    k,
    0,
    `<path d="M0 -10Q1.6 -1.6 10 0Q1.6 1.6 0 10Q-1.6 1.6 -10 0Q-1.6 -1.6 0 -10Z" fill="${fill}" stroke="${INK}" stroke-width="1.8" stroke-linejoin="round"/>`,
  )

export const bean = (x: number, y: number, r: number, rot: number) =>
  at(
    x,
    y,
    r / 10,
    rot,
    `<ellipse rx="10" ry="8" fill="#f2c678" stroke="${INK}" stroke-width="2.6"/><path d="M-6.4 -2Q-3 -6 2.6 -5.6" fill="none" stroke="#fff0c8" stroke-width="2.4" stroke-linecap="round"/><path d="M-4.6 2Q0 5.4 5 1.6" fill="none" stroke="#a86f2c" stroke-width="1.8" stroke-linecap="round"/>`,
  )

/** Kacang melesat dengan jejak di belakangnya. */
export const dash = (x: number, y: number, r: number, rot: number, len: number) =>
  `${at(x, y, 1, rot, `<path d="M0 ${-r * 0.7}L${-len} 0L0 ${r * 0.7}Z" fill="#fff3cf" opacity=".85"/>`)}${bean(x, y, r, rot + 20)}`

export const flower = (x: number, y: number, k: number, fill: string) =>
  at(
    x,
    y,
    k,
    0,
    `${[0, 72, 144, 216, 288].map((a) => `<circle cy="-5.6" r="4.8" transform="rotate(${a})" fill="${fill}" stroke="${INK}" stroke-width="1.6"/>`).join('')}<circle r="5" fill="${fill}"/><circle r="2.2" fill="#ffd873"/>`,
  )

export const drop = (x: number, y: number, k: number, rot: number) =>
  at(
    x,
    y,
    k,
    rot,
    `<path d="M0 -9C5 -3 7 1 7 4.4A7 7 0 0 1 -7 4.4C-7 1 -5 -3 0 -9Z" fill="#bfe6fb" stroke="${INK}" stroke-width="2.4"/><path d="M-3 4.6Q-3 7.6 0 8.2" fill="none" stroke="#fff" stroke-width="1.8" stroke-linecap="round"/>`,
  )

/** Potongan halaman yang sama untuk tiap event: panel lebar, dua panel miring, lalu panel puncak. */
export const TOP: Point[] = [
  [1.5, 1.5],
  [341.5, 1.5],
  [341.5, 120],
  [1.5, 142],
]
export const LEFT: Point[] = [
  [1.5, 149.5],
  [180, 138],
  [159, 310.4],
  [1.5, 302.5],
]
export const RIGHT: Point[] = [
  [188, 137.5],
  [341.5, 127.7],
  [341.5, 319.5],
  [167, 310.8],
]
export const HERO: Point[] = [
  [1.5, 310],
  [341.5, 327],
  [341.5, 503.5],
  [1.5, 503.5],
]
