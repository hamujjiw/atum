import type { SetId } from '@/domain/costume'
import type { CatExpression, CatFacing, CatMood } from '@/domain/mascot'
import type { EventTheme } from '@/domain/seasonalEvent'
import { EVENT_SCENES } from './eventScenes'

/**
 * Komik pembuka event: satu halaman manga empat panel yang menceritakan kenapa kostum bulan itu ada. Semua letak
 * memakai kanvas halaman 343 x 505; kucing penggunanya `Cat` hidup di antara gambar `back` dan `front`, dan
 * kalimatnya di `eventCopy.ts`. Warnanya bagian dari gambar.
 */
export const PAGE_W = 343
export const PAGE_H = 505

type Point = readonly [number, number]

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

const INK = '#4b4146'
const PAPER = '#fffdf8'
const RL = 'stroke-linecap="round" stroke-linejoin="round"'
const n = (v: number) => Math.round(v * 10) / 10
const at = (x: number, y: number, k: number, rot: number, inner: string) =>
  `<g transform="translate(${x} ${y}) rotate(${rot}) scale(${k})">${inner}</g>`

/** Acak yang selalu sama, supaya garis fokus tidak berubah tiap render. */
const jitter = (i: number) => {
  const v = Math.sin(i * 127.1 + 11.7) * 43758.5453
  return v - Math.floor(v)
}

/** Garis fokus manga: runcing ke arah pusat. */
const focus = (cx: number, cy: number, inner: number, count: number, color: string, op: number) =>
  `<g fill="${color}" opacity="${op}">${Array.from({ length: count }, (_, i) => {
    const a = ((i + jitter(i) * 0.8) / count) * Math.PI * 2
    const half = 0.008 + jitter(i + 50) * 0.022
    const r = inner * (0.9 + jitter(i + 90) * 0.7)
    const p = (ang: number, rad: number) =>
      `${n(cx + Math.cos(ang) * rad * 1.35)} ${n(cy + Math.sin(ang) * rad)}`
    return `<path d="M${p(a, r)}L${p(a - half, 420)}L${p(a + half, 420)}Z"/>`
  }).join('')}</g>`

/** Pancaran lebar berselang untuk panel puncak. */
const burst = (cx: number, cy: number, count: number, color: string) =>
  `<g fill="${color}">${Array.from({ length: count }, (_, i) => {
    const a = (i / count) * Math.PI * 2
    const w = Math.PI / count / 1.1
    const p = (ang: number) => `${n(cx + Math.cos(ang) * 460)} ${n(cy + Math.sin(ang) * 460)}`
    return `<path d="M${cx} ${cy}L${p(a - w / 1.2)}L${p(a + w / 1.2)}Z"/>`
  }).join('')}</g>`

/** Titik raster manga yang mengecil ke satu arah. */
const tone = (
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

const sfx = (text: string, x: number, y: number, size: number, rot: number, fill = INK) =>
  `<text transform="translate(${x} ${y}) rotate(${rot})" lang="ja" font-size="${size}" font-weight="900" style="font-family:var(--font-jp)" fill="${fill}" stroke="${PAPER}" stroke-width="${n(size / 5)}" stroke-linejoin="round" paint-order="stroke">${text}</text>`

const sparkle = (x: number, y: number, k: number, fill = '#ffd766') =>
  at(
    x,
    y,
    k,
    0,
    `<path d="M0 -10Q1.6 -1.6 10 0Q1.6 1.6 0 10Q-1.6 1.6 -10 0Q-1.6 -1.6 0 -10Z" fill="${fill}" stroke="${INK}" stroke-width="1.8" stroke-linejoin="round"/>`,
  )

const bean = (x: number, y: number, r: number, rot: number) =>
  at(
    x,
    y,
    r / 10,
    rot,
    `<ellipse rx="10" ry="8" fill="#f2c678" stroke="${INK}" stroke-width="2.6"/><path d="M-6.4 -2Q-3 -6 2.6 -5.6" fill="none" stroke="#fff0c8" stroke-width="2.4" stroke-linecap="round"/><path d="M-4.6 2Q0 5.4 5 1.6" fill="none" stroke="#a86f2c" stroke-width="1.8" stroke-linecap="round"/>`,
  )

/** Kacang melesat dengan jejak di belakangnya. */
const dash = (x: number, y: number, r: number, rot: number, len: number) =>
  `${at(x, y, 1, rot, `<path d="M0 ${-r * 0.7}L${-len} 0L0 ${r * 0.7}Z" fill="#fff3cf" opacity=".85"/>`)}${bean(x, y, r, rot + 20)}`

const flower = (x: number, y: number, k: number, fill: string) =>
  at(
    x,
    y,
    k,
    0,
    `${[0, 72, 144, 216, 288].map((a) => `<circle cy="-5.6" r="4.8" transform="rotate(${a})" fill="${fill}" stroke="${INK}" stroke-width="1.6"/>`).join('')}<circle r="5" fill="${fill}"/><circle r="2.2" fill="#ffd873"/>`,
  )

/* ---------- Oni kecil ---------- */

const ONI_DEFS = `<defs>
  <radialGradient id="st-oni" cx=".42" cy=".3" r=".8"><stop offset="0" stop-color="#ffad9b"/><stop offset=".62" stop-color="#f98a75"/><stop offset="1" stop-color="#e86a58"/></radialGradient>
  <linearGradient id="st-horn" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff2c4"/><stop offset="1" stop-color="#ffcf62"/></linearGradient>
</defs>`

type OniMood = 'panik' | 'takut' | 'senang'

const HORN = `<path d="M-12 12C-13 -2 -7 -18 -2 -23C0 -25 3 -24.6 4.4 -22C9.4 -13 13 0 12 12Z" fill="url(#st-horn)" stroke="${INK}" stroke-width="3.2" ${RL}/><path d="M-10.6 1Q0 6 11.4 1M-8 -9Q1 -5 9 -9" fill="none" stroke="#eda63c" stroke-width="3.4" stroke-linecap="round"/>`

const wetEye = (x: number) =>
  `<ellipse cx="${x}" cy="5" rx="9.6" ry="11.6" fill="#2d2528"/><circle cx="${x - 3.2}" cy="0" r="4.2" fill="#fff"/><circle cx="${x + 3.6}" cy="7.4" r="2.2" fill="#fff"/><path d="M${x - 9} 11.6Q${x} 19 ${x + 9} 11.6Q${x} 14.6 ${x - 9} 11.6Z" fill="#a9dcf8" stroke="${INK}" stroke-width="1.4"/>`

const ONI_FACE: Record<OniMood, string> = {
  panik: `<ellipse cx="-19" cy="2" rx="10.6" ry="12" fill="#fff" stroke="${INK}" stroke-width="2.6"/><ellipse cx="19" cy="2" rx="10.6" ry="12" fill="#fff" stroke="${INK}" stroke-width="2.6"/><circle cx="-18" cy="2" r="3.4" fill="#2d2528"/><circle cx="18" cy="2" r="3.4" fill="#2d2528"/><path d="M-32 -13Q-25 -20 -13 -19M32 -13Q25 -20 13 -19" fill="none" stroke="#6b3b30" stroke-width="5" stroke-linecap="round"/><path d="M-11 22Q0 14 11 22Q15 38 0 38Q-15 38 -11 22Z" fill="#8f3a35" stroke="${INK}" stroke-width="2.8" ${RL}/><path d="M-7 34Q0 28 7 34Q3 37 0 37Q-4 37 -7 34Z" fill="#f28f86"/><path d="M-8.6 20.4L-6 26L-3.4 18.6M8.6 20.4L6 26L3.4 18.6" fill="#fff" stroke="${INK}" stroke-width="1.4" ${RL}/>`,
  takut: `${wetEye(-18)}${wetEye(18)}<path d="M-31 -11Q-24 -19 -12 -20M31 -11Q24 -19 12 -20" fill="none" stroke="#6b3b30" stroke-width="5" stroke-linecap="round"/><path d="M-9 25Q-6 20 -3 24Q0 28 3 24Q6 20 9 25" fill="none" stroke="${INK}" stroke-width="3" ${RL}/><path d="M-6.6 23L-5 28.4L-2.6 24.6" fill="#fff" stroke="${INK}" stroke-width="1.4" ${RL}/>`,
  senang: `<path d="M-28 5Q-19 -8 -10 5M10 5Q19 -8 28 5" fill="none" stroke="${INK}" stroke-width="4" stroke-linecap="round"/><path d="M-31 -13Q-24 -20 -13 -18M31 -13Q24 -20 13 -18" fill="none" stroke="#6b3b30" stroke-width="5" stroke-linecap="round"/><path d="M-13 14H13Q13 33 0 33Q-13 33 -13 14Z" fill="#8f3a35" stroke="${INK}" stroke-width="2.8" ${RL}/><path d="M-8 28.6Q0 22 8 28.6Q4 32 0 32Q-4 32 -8 28.6Z" fill="#f28f86"/><path d="M-10 15L-7.4 21L-4.4 15M10 15L7.4 21L4.4 15" fill="#fff" stroke="${INK}" stroke-width="1.4" ${RL}/>`,
}

/** Kepala oni, titik tengah (0, 0), lebar sekitar 116 tanpa telinga. */
const oniHead = (mood: OniMood) =>
  `${at(-31, -42, 1, -22, HORN)}${at(31, -42, 1, 22, HORN)}
  <path d="M-50 -4C-60 -19 -73 -18 -78 -10C-72 -6 -74 10 -50 14ZM50 -4C60 -19 73 -18 78 -10C72 -6 74 10 50 14Z" fill="#f98a75" stroke="${INK}" stroke-width="3.2" ${RL}/><path d="M-55 0C-61 -8 -67 -9 -70 -7C-66 -3 -66 5 -54 8ZM55 0C61 -8 67 -9 70 -7C66 -3 66 5 54 8Z" fill="#d9594b"/>
  <path d="M0 -49C35 -49 57 -29 57 2C57 31 35 44 0 44C-35 44 -57 31 -57 2C-57 -29 -35 -49 0 -49Z" fill="url(#st-oni)" stroke="${INK}" stroke-width="3.6"/>
  <path d="M-45 -16Q-37 -33 -20 -39" fill="none" stroke="#ffd9cf" stroke-width="5" stroke-linecap="round" opacity=".9"/>
  ${[-37, 37]
    .map(
      (x) =>
        `<ellipse cx="${x}" cy="19" rx="9.6" ry="6.6" fill="#e2503f" opacity=".5"/><path d="M${x - 4} 22L${x - 2} 16M${x} 22.6L${x + 2} 16.4M${x + 4} 22L${x + 6} 16.6" stroke="#c43b2e" stroke-width="1.4" stroke-linecap="round" opacity=".6"/>`,
    )
    .join('')}${ONI_FACE[mood]}`

const limb = (d: string, w = 17) =>
  `<path d="${d}" fill="none" stroke="${INK}" stroke-width="${w + 6.6}" ${RL}/><path d="${d}" fill="none" stroke="#f58570" stroke-width="${w}" ${RL}/>`

/** Badan oni di bawah kepala: leher di (0, 40), telapak di sekitar (0, 100). */
const oniBody = (arms: string, legs: string) =>
  `${limb(legs)}${limb(arms, 15)}
  <path d="M-25 36C-31 54 -31 70 -27 82Q0 92 27 82C31 70 31 54 25 36Z" fill="url(#st-oni)" stroke="${INK}" stroke-width="3.4" ${RL}/>
  <path d="M-29 62Q0 71 29 62C31 72 30 81 27 88Q13 95 3 89L0 82L-3 89Q-13 95 -27 88C-30 81 -31 72 -29 62Z" fill="#ffd064" stroke="${INK}" stroke-width="3.2" ${RL}/><path d="M-20 68L-17 78M-9 71L-8 80M20 68L17 78M9 71L8 80M-22 84L-18 89M21 84L18 89" stroke="#6b4032" stroke-width="4" stroke-linecap="round"/>`

const drop = (x: number, y: number, k: number, rot: number) =>
  at(
    x,
    y,
    k,
    rot,
    `<path d="M0 -9C5 -3 7 1 7 4.4A7 7 0 0 1 -7 4.4C-7 1 -5 -3 0 -9Z" fill="#bfe6fb" stroke="${INK}" stroke-width="2.4"/><path d="M-3 4.6Q-3 7.6 0 8.2" fill="none" stroke="#fff" stroke-width="1.8" stroke-linecap="round"/>`,
  )

/* ---------- Panel ---------- */

/** Potongan halaman yang sama untuk tiap event: panel lebar, dua panel miring, lalu panel puncak. */
const TOP: Point[] = [
  [1.5, 1.5],
  [341.5, 1.5],
  [341.5, 120],
  [1.5, 142],
]
const LEFT: Point[] = [
  [1.5, 149.5],
  [180, 138],
  [159, 310.4],
  [1.5, 302.5],
]
const RIGHT: Point[] = [
  [188, 137.5],
  [341.5, 127.7],
  [341.5, 319.5],
  [167, 310.8],
]
const HERO: Point[] = [
  [1.5, 310],
  [341.5, 327],
  [341.5, 503.5],
  [1.5, 503.5],
]

const setsubun = (): StoryPanel[] => [
  {
    shape: TOP,
    back: `${ONI_DEFS}<g transform="translate(-22 -14) scale(.7)">${EVENT_SCENES.setsubun!()}</g>
      ${focus(236, 76, 74, 46, '#fff8e6', 0.62)}
      ${dash(128, 72, 8, 8, 44)}${dash(150, 100, 9, -4, 52)}${dash(120, 118, 7, -14, 40)}${dash(166, 60, 7, 14, 36)}
      ${at(244, 74, 0.8, 9, `${oniBody('M-20 50L-46 22M20 50L48 26', 'M-12 88L-34 98M12 88L36 74')}${oniHead('panik')}${drop(-68, -34, 1.1, 48)}${drop(-80, -10, 0.9, 74)}${drop(70, -38, 1, -44)}`)}
      ${dash(186, 118, 13, -10, 70)}${dash(312, 34, 12, 10, 40)}`,
    bubble: {
      parts: [
        ['鬼', 'おに'],
        ['は', ''],
        ['外', 'そと'],
        ['！', ''],
      ],
      x: 64,
      y: 34,
      w: 104,
      h: 48,
      shout: true,
    },
    note: { x: 6, y: 135 },
  },
  {
    shape: LEFT,
    back: `<defs><linearGradient id="st-gelap" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#363266"/><stop offset="1" stop-color="#8d86b8"/></linearGradient><linearGradient id="st-kayu" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#7b4c37"/><stop offset=".55" stop-color="#a86f4d"/><stop offset="1" stop-color="#8a573d"/></linearGradient></defs>${ONI_DEFS}
      <rect y="135" width="190" height="180" fill="url(#st-gelap)"/>
      ${tone(76, 138, 12, 9, 10, '#24214d', true)}
      ${at(114, 214, 0.98, 5, `${oniHead('takut')}${drop(52, -34, 1.1, -30)}`)}
      <path d="M-6 130H70C60 190 62 250 74 314H-6Z" fill="url(#st-kayu)" stroke="${INK}" stroke-width="3.6"/>
      <path d="M14 130Q22 200 12 314M34 130Q30 180 38 226M50 140Q46 220 54 314M28 250Q32 270 28 314" fill="none" stroke="#633a2a" stroke-width="3" stroke-linecap="round"/><path d="M30 200Q40 192 46 202Q44 216 34 214Q28 208 30 200Z" fill="#7b4c37" stroke="#633a2a" stroke-width="2.6"/>
      <path d="M62 150Q58 200 63 250" fill="none" stroke="#c99267" stroke-width="3" stroke-linecap="round" opacity=".8"/>
      ${[0, 1, 2, 3]
        .map(
          (i) =>
            `<ellipse cx="${n(58 - i * 1.4)}" cy="${n(226 + i * 10.4)}" rx="11" ry="6.4" transform="rotate(${-8 + i * 5} ${58 - i} ${226 + i * 10})" fill="#f98a75" stroke="${INK}" stroke-width="3"/>`,
        )
        .slice(0, 3)
        .join('')}
      <path d="M166 176q5 6 0 12q-5 6 0 12M160 214q5 5 0 10q-5 5 0 10" fill="none" stroke="#fff6df" stroke-width="3" stroke-linecap="round"/>`,
    front: `${sfx('ドキ', 9, 176, 17, 12)}${sfx('ドキ', 14, 246, 20, -10)}`,
    note: { x: 6, y: 297 },
  },
  {
    shape: RIGHT,
    back: `<defs><radialGradient id="st-hangat" cx=".62" cy=".55" r=".75"><stop offset="0" stop-color="#fff7d8"/><stop offset=".6" stop-color="#ffd9b8"/><stop offset="1" stop-color="#f7a9a4"/></radialGradient></defs>${ONI_DEFS}
      <rect x="160" y="124" width="190" height="200" fill="url(#st-hangat)"/>
      ${tone(166, 130, 19, 8, 10, '#ffffff', true)}
      ${flower(324, 150, 1.4, '#f58fa5')}${flower(334, 178, 0.9, '#f7a8b8')}${flower(204, 214, 1, '#f7a8b8')}${sparkle(296, 144, 0.8)}${sparkle(194, 236, 0.6)}${sparkle(332, 232, 0.7)}`,
    cat: {
      x: 274,
      y: 222,
      size: 200,
      wear: null,
      mood: 'wave',
      expression: 'laugh',
      facing: 'left',
    },
    front: `<g>${at(182, 308, 0.7, -6, `${at(-31, -42, 1, -22, HORN)}${at(31, -42, 1, 22, HORN)}<path d="M50 -4C60 -19 73 -18 78 -10C72 -6 74 10 50 14Z" fill="#d9594b" stroke="${INK}" stroke-width="3.2" ${RL}/><path d="M0 -49C35 -49 57 -29 57 2C57 31 35 44 0 44C-35 44 -57 31 -57 2C-57 -29 -35 -49 0 -49Z" fill="#e06a59" stroke="${INK}" stroke-width="4"/><path d="M18 -40Q42 -30 47 -8" fill="none" stroke="#ffc1b2" stroke-width="5" stroke-linecap="round"/>`)}</g>`,
    bubble: {
      parts: [
        ['遊', 'あそ'],
        ['ぼう！', ''],
      ],
      x: 234,
      y: 164,
      w: 94,
      h: 44,
      tip: [252, 194],
    },
    note: { x: 337, y: 313, align: 'right' },
  },
  {
    shape: HERO,
    breakout: true,
    back: `<rect y="304" width="343" height="206" fill="#ffd772"/>${burst(172, 420, 18, '#ffedb4')}
      <circle cx="172" cy="420" r="92" fill="#fff8dc" opacity=".75"/>
      ${tone(0, 452, 36, 7, 10, '#ffb84d')}
      ${bean(20, 330, 9, 20)}${bean(326, 344, 8, -30)}${bean(168, 372, 7, 50)}${bean(24, 420, 7, -20)}${bean(326, 440, 10, 30)}${bean(186, 470, 6, 0)}
      ${flower(36, 384, 1.1, '#f58fa5')}${flower(318, 396, 1.2, '#f7a8b8')}${sparkle(14, 466, 0.8, '#fff')}${sparkle(172, 446, 0.9, '#fff')}${sparkle(300, 330, 0.8, '#fff')}`,
    cat: { x: 94, y: 396, size: 214, wear: 'oni', mood: 'cheer', expression: 'laugh' },
    front: `${ONI_DEFS}${at(256, 380, 0.84, 5, `${oniBody('M-20 50L-46 20M20 50L46 20', 'M-12 88L-14 100M12 88L14 100')}${oniHead('senang')}`)}`,
    bubble: {
      parts: [
        ['福', 'ふく'],
        ['は', ''],
        ['内', 'うち'],
        ['！', ''],
      ],
      x: 176,
      y: 330,
      w: 92,
      h: 44,
      shout: true,
    },
    note: { x: 171.5, y: 498, align: 'center' },
  },
]

/* ---------- Boneka salju ---------- */

const SNOW_DEFS = `<defs><radialGradient id="st-salju" cx=".4" cy=".3" r=".8"><stop offset="0" stop-color="#ffffff"/><stop offset=".65" stop-color="#f1f7fd"/><stop offset="1" stop-color="#bcd8ef"/></radialGradient><linearGradient id="st-merah" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#f4566a"/><stop offset="1" stop-color="#cf2138"/></linearGradient></defs>`

const HAT = `<path d="M-30 4L-23 -34Q0 -42 23 -34L30 4Z" fill="url(#st-merah)" stroke="${INK}" stroke-width="3.4" ${RL}/><path d="M-19 -26L-23 -8" stroke="#ff9aa6" stroke-width="4" stroke-linecap="round"/><path d="M-28 -5Q0 4 28 -5" fill="none" stroke="#ffd064" stroke-width="6"/><path d="M-38 8Q-29 -4 -14 4Q0 -6 14 4Q29 -4 38 8Q30 20 0 18Q-30 20 -38 8Z" fill="#fff" stroke="${INK}" stroke-width="3.2" ${RL}/><path d="M-21 -32Q-14 -49 0 -45Q15 -49 21 -32Q0 -24 -21 -32Z" fill="#fff" stroke="${INK}" stroke-width="3" ${RL}/><circle cy="-50" r="11" fill="#ffa02e" stroke="${INK}" stroke-width="3"/><path d="M-5.6 -53Q-3 -57 1 -57" fill="none" stroke="#ffdba4" stroke-width="2.6" stroke-linecap="round"/><path d="M1 -60Q8 -72 20 -67Q16 -57 1 -60Z" fill="#5fa878" stroke="${INK}" stroke-width="2.4" ${RL}/>`

const twig = (s: 1 | -1) => `M${s * 40} -46L${s * 72} -72M${s * 60} -62L${s * 64} -82`

/** Boneka salju berdiri di (0, 0), tinggi sekitar 165 sampai jeruknya. */
const SNOWMAN = `<path d="${twig(-1)}${twig(1)}" stroke="${INK}" stroke-width="11" stroke-linecap="round"/><path d="${twig(-1)}${twig(1)}" stroke="#a36a45" stroke-width="5" stroke-linecap="round"/>
  <ellipse cy="-32" rx="50" ry="35" fill="url(#st-salju)" stroke="${INK}" stroke-width="3.6"/><circle cy="-28" r="4.4" fill="${INK}"/><circle cy="-12" r="4.4" fill="${INK}"/>
  <circle cy="-86" r="35" fill="url(#st-salju)" stroke="${INK}" stroke-width="3.6"/>
  <ellipse cx="-13" cy="-86" rx="5.4" ry="6.6" fill="#2d2528"/><ellipse cx="13" cy="-86" rx="5.4" ry="6.6" fill="#2d2528"/><circle cx="-14.8" cy="-88.6" r="2.2" fill="#fff"/><circle cx="11.2" cy="-88.6" r="2.2" fill="#fff"/><path d="M-7 -75Q0 -68 7 -75" fill="none" stroke="${INK}" stroke-width="3" stroke-linecap="round"/><ellipse cx="-23" cy="-76" rx="6" ry="4" fill="#f7a8b8"/><ellipse cx="23" cy="-76" rx="6" ry="4" fill="#f7a8b8"/>
  <path d="M-33 -62Q0 -46 33 -62L36 -50Q0 -32 -36 -50Z" fill="url(#st-merah)" stroke="${INK}" stroke-width="3.2" ${RL}/><path d="M14 -46L32 -49L36 -18L19 -15Z" fill="url(#st-merah)" stroke="${INK}" stroke-width="3.2" ${RL}/><path d="M18 -24L35 -27" stroke="#ffd064" stroke-width="4"/><circle cx="9" cy="-46" r="7" fill="#ffd064" stroke="${INK}" stroke-width="2.8"/>
  <g transform="translate(0 -122) rotate(-5) scale(.86)">${HAT}</g>`

const flake = (x: number, y: number, r: number) =>
  `<circle cx="${x}" cy="${y}" r="${r}" fill="#fff"/>`

/** Kelinci salju dengan telinga daun. */
const BUNNY = `<path d="M-6 -20Q-26 -40 -20 -46Q-6 -42 0 -22ZM8 -20Q10 -44 20 -44Q24 -32 14 -18Z" fill="#5fa878" stroke="${INK}" stroke-width="3" ${RL}/><path d="M-28 0Q-30 -26 0 -27Q30 -26 30 0Q0 6 -28 0Z" fill="url(#st-salju)" stroke="${INK}" stroke-width="3.2" ${RL}/><circle cx="-14" cy="-11" r="3" fill="#e2503f"/><circle cx="4" cy="-11" r="3" fill="#e2503f"/>`

const oshogatsu = (): StoryPanel[] => [
  {
    shape: TOP,
    back: `<g transform="translate(-34 -12) scale(.72)">${EVENT_SCENES.oshogatsu!()}</g>
      ${focus(107, 86, 44, 30, '#fff6d2', 0.75)}
      ${flake(20, 60, 3)}${flake(160, 70, 4)}${flake(312, 30, 5)}${flake(188, 118, 5)}${flake(330, 96, 6)}${flake(60, 108, 5)}`,
    cat: { x: 250, y: 92, size: 178, wear: null, mood: 'cheer', expression: 'laugh' },
    front: `${flake(176, 140, 8)}${flake(326, 120, 9)}${flake(30, 128, 7)}`,
    bubble: {
      parts: [
        ['明', 'あ'],
        ['けましておめでとう！', ''],
      ],
      x: 110,
      y: 30,
      w: 212,
      h: 50,
      tip: [204, 62],
    },
    note: { x: 6, y: 135 },
  },
  {
    shape: LEFT,
    back: `<defs><linearGradient id="st-biru" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#7fc0ef"/><stop offset="1" stop-color="#e6f3fc"/></linearGradient></defs>${SNOW_DEFS}
      <rect y="135" width="190" height="180" fill="url(#st-biru)"/>
      ${tone(0, 146, 19, 8, 10, '#ffffff', true)}
      <path d="M0 262Q80 236 190 256V320H0Z" fill="#fff"/><path d="M0 276Q80 256 190 272" fill="none" stroke="#cfe2f2" stroke-width="3"/>
      ${at(122, 290, 0.8, 3, SNOWMAN)}${sparkle(164, 172, 0.7)}${sparkle(80, 214, 0.6)}`,
    cat: {
      x: 44,
      y: 230,
      size: 130,
      wear: null,
      mood: 'cheer',
      expression: 'starry',
      facing: 'right',
    },
    front: `${flake(92, 196, 4)}${flake(94, 168, 4)}${flake(166, 230, 5)}`,
    bubble: { parts: [['できた！', '']], x: 48, y: 170, w: 80, h: 32, tip: [48, 194] },
    note: { x: 6, y: 297 },
  },
  {
    shape: RIGHT,
    back: `<defs><linearGradient id="st-murung" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#6f7cab"/><stop offset=".7" stop-color="#b9c5df"/><stop offset="1" stop-color="#d7dfee"/></linearGradient></defs>
      <rect x="160" y="124" width="190" height="200" fill="url(#st-murung)"/>
      ${Array.from({ length: 24 }, (_, i) => `<path d="M${186 + i * 6.8} 124V${n(156 + jitter(i) * 46)}" stroke="#4d5786" stroke-width="${n(1 + jitter(i + 9) * 1.6)}" opacity=".7"/>`).join('')}`,
    cat: {
      x: 280,
      y: 214,
      size: 222,
      wear: null,
      mood: 'sad',
      expression: 'cry',
      facing: 'left',
    },
    front: `${SNOW_DEFS}<g transform="translate(-6 12)"><path d="M160 292Q172 270 200 276Q226 264 250 278Q268 288 256 306Q200 316 160 304Z" fill="#cfe8fa" stroke="${INK}" stroke-width="3.2" ${RL}/><path d="M180 285Q190 279 202 282" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round"/>
      <path d="M176 296Q196 284 214 295T250 291" fill="none" stroke="${INK}" stroke-width="16" stroke-linecap="round"/><path d="M176 296Q196 284 214 295T250 291" fill="none" stroke="#df3047" stroke-width="9.6" stroke-linecap="round"/>
      ${at(212, 272, 0.8, -9, HAT)}</g>`,
    bubble: { parts: [['あれ？', '']], x: 218, y: 158, w: 68, h: 34, tip: [240, 184] },
    note: { x: 337, y: 313, align: 'right' },
  },
  {
    shape: HERO,
    breakout: true,
    back: `${SNOW_DEFS}<rect y="304" width="343" height="206" fill="#8fcdf4"/>${burst(200, 420, 18, '#c3e6fb')}
      <circle cx="200" cy="420" r="104" fill="#f3fbff" opacity=".8"/>
      <path d="M0 466Q90 446 190 460T343 452V510H0Z" fill="#fff"/>${tone(0, 474, 36, 5, 10, '#cfe5f6')}
      ${at(54, 462, 1.1, 0, BUNNY)}${at(306, 466, 0.7, 0, BUNNY)}
      ${flake(22, 400, 6)}${flake(96, 440, 5)}${flake(320, 340, 7)}${flake(86, 392, 4)}${flake(330, 410, 5)}${sparkle(20, 428, 0.9, '#fff')}${sparkle(300, 366, 0.9, '#ffd766')}`,
    cat: { x: 204, y: 392, size: 226, wear: 'oshogatsu', mood: 'cheer', expression: 'laugh' },
    bubble: {
      parts: [
        ['ずっと', ''],
        ['一緒', 'いっしょ'],
        ['！', ''],
      ],
      x: 72,
      y: 354,
      w: 124,
      h: 50,
      shout: true,
    },
    note: { x: 171.5, y: 498, align: 'center' },
  },
]

export const EVENT_STORIES: Partial<Record<EventTheme, () => StoryPanel[]>> = {
  oshogatsu,
  setsubun,
}
