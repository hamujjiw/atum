import type { CatExpression } from '@/domain/mascot'
import type { SetId } from '@/domain/costume'
import { EVENT_SCENES } from './eventScenes'

/**
 * Komik pembuka event: empat panel yang menceritakan kenapa kostum bulan itu ada. Gambarnya SVG di sini, kucing
 * penggunanya ditumpuk sebagai `Cat` hidup, dan kalimatnya di `eventCopy.ts`. Warnanya bagian dari gambar.
 */

export interface StoryCat {
  /** Letak kiri dan bawah serta lebar kucing dalam persen panel. */
  left: number
  bottom: number
  width: number
  wear: SetId | null
  expression: CatExpression
}

export interface StoryPanel {
  art: string
  viewBox: string
  /** Panel lebar memakai satu baris penuh. */
  wide?: boolean
  cat?: StoryCat
  /** Balon ucapan bahasa Jepang: tiap potong tulisan dan furigananya, letaknya, dan arah ekornya. */
  bubble?: {
    parts: readonly (readonly [string, string])[]
    left: number
    top: number
    tail: 'left' | 'right'
  }
}

const INK = '#4b4146'
const RL = 'stroke-linecap="round" stroke-linejoin="round"'
const at = (x: number, y: number, k: number, rot: number, inner: string) =>
  `<g transform="translate(${x} ${y}) rotate(${rot}) scale(${k})">${inner}</g>`

const bean = (x: number, y: number, r: number, rot: number) =>
  `<g transform="translate(${x} ${y}) rotate(${rot})"><ellipse rx="${r}" ry="${r * 0.82}" fill="#f6d596" stroke="${INK}" stroke-width="1.8"/><path d="M${-r * 0.5} ${r * 0.1}Q0 ${r * 0.45} ${r * 0.5} ${r * 0.1}" fill="none" stroke="#b27a35" stroke-width="1.2" stroke-linecap="round"/></g>`

const HORN = `<path d="M-6 6C-6.4 -1 -3.4 -8 -1 -10.6C0 -11.6 1.4 -11.4 2 -10.2C4.6 -6.4 6.4 0 6 6Z" fill="#ffe6a2" stroke="${INK}" stroke-width="2.4" ${RL}/><path d="M-5 0Q0 2.4 5 0" fill="none" stroke="#f2b650" stroke-width="2.2" stroke-linecap="round"/>`
const TEAR = 'M0 -5C2.8 -1.6 3.8 0.6 3.8 2.4A3.8 3.8 0 0 1 -3.8 2.4C-3.8 0.6 -2.8 -1.6 0 -5Z'
const tear = (x: number, y: number, rot: number, k = 1) =>
  at(x, y, k, rot, `<path d="${TEAR}" fill="#bfe6fb" stroke="${INK}" stroke-width="1.8"/>`)

type OniMood = 'panik' | 'takut' | 'senang'

const FACE: Record<OniMood, string> = {
  panik: `<ellipse cx="-9.5" cy="-1" rx="4" ry="4.8" fill="#fff" stroke="${INK}" stroke-width="1.8"/><ellipse cx="9.5" cy="-1" rx="4" ry="4.8" fill="#fff" stroke="${INK}" stroke-width="1.8"/><circle cx="-9.5" cy="-1" r="1.7" fill="${INK}"/><circle cx="9.5" cy="-1" r="1.7" fill="${INK}"/><path d="M-15 -8.6Q-11 -11.6 -6 -11.6M15 -8.6Q11 -11.6 6 -11.6" fill="none" stroke="#6b4032" stroke-width="2.8" stroke-linecap="round"/><path d="M-5 10Q0 4 5 10Q6 14 0 14Q-6 14 -5 10Z" fill="#8f3a35" stroke="${INK}" stroke-width="1.8" ${RL}/>`,
  takut: `<ellipse cx="-9" cy="0" rx="3.4" ry="4.4" fill="${INK}"/><ellipse cx="9" cy="0" rx="3.4" ry="4.4" fill="${INK}"/><circle cx="-10" cy="-1.8" r="1.5" fill="#fff"/><circle cx="8" cy="-1.8" r="1.5" fill="#fff"/><path d="M-15 -7Q-11 -10.4 -6 -11M15 -7Q11 -10.4 6 -11" fill="none" stroke="#6b4032" stroke-width="2.8" stroke-linecap="round"/><path d="M-4 9.4Q-2 7.4 0 9.4Q2 11.4 4 9.4" fill="none" stroke="${INK}" stroke-width="2" stroke-linecap="round"/>`,
  senang: `<path d="M-13 0Q-9.4 -5 -5.6 0M5.6 0Q9.4 -5 13 0" fill="none" stroke="${INK}" stroke-width="2.4" stroke-linecap="round"/><path d="M-15 -8.4Q-11 -11 -6.6 -10M15 -8.4Q11 -11 6.6 -10" fill="none" stroke="#6b4032" stroke-width="2.8" stroke-linecap="round"/><path d="M-5.6 5H5.6Q5 12.4 0 12.4Q-5 12.4 -5.6 5Z" fill="#8f3a35" stroke="${INK}" stroke-width="1.8" ${RL}/><path d="M-4 5.6L-2.6 8.6L-1.2 5.6" fill="#fff"/>`,
}

const oniHead = (mood: OniMood) =>
  `${at(-15, -22, 1, -20, HORN)}${at(15, -22, 1, 20, HORN)}
  <path d="M-25 -5C-32 -11 -37 -8 -38 -4C-35 -2 -36 6 -25 5ZM25 -5C32 -11 37 -8 38 -4C35 -2 36 6 25 5Z" fill="#ff9f8d" stroke="${INK}" stroke-width="2.4" ${RL}/>
  <path d="M0 -24C17 -24 27 -13 27 1C27 14 16 20 0 20C-16 20 -27 14 -27 1C-27 -13 -17 -24 0 -24Z" fill="#fa927e" stroke="${INK}" stroke-width="2.8"/>
  <path d="M-19 -11Q-15 -17.6 -8.6 -19.4" fill="none" stroke="#ffd0c4" stroke-width="2.6" stroke-linecap="round"/>
  <ellipse cx="-17" cy="6.6" rx="4" ry="2.5" fill="#e8604e" opacity=".55"/><ellipse cx="17" cy="6.6" rx="4" ry="2.5" fill="#e8604e" opacity=".55"/>${FACE[mood]}`

const limb = (d: string) =>
  `<path d="${d}" fill="none" stroke="${INK}" stroke-width="13" ${RL}/><path d="${d}" fill="none" stroke="#fa927e" stroke-width="8" ${RL}/>`

/** Oni kecil berdiri di (0, 0), tinggi sekitar 76. */
const oni = (mood: OniMood, arms: string, legs: string) =>
  `${limb(legs)}${limb(arms)}
  <path d="M-13 -36C-17 -24 -17 -14 -15 -8Q0 -3 15 -8C17 -14 17 -24 13 -36Z" fill="#fa927e" stroke="${INK}" stroke-width="2.8" ${RL}/>
  <path d="M-16 -19Q0 -14 16 -19C17 -14 16.6 -9 15.6 -5Q8 -2 1.4 -4L0 -8L-1.4 -4Q-8 -2 -15.6 -5C-16.6 -9 -17 -14 -16 -19Z" fill="#ffd064" stroke="${INK}" stroke-width="2.6" ${RL}/><path d="M-10.5 -15L-9 -9M-4 -13.6L-3.6 -9.6M10.5 -15L9 -9M4 -13.6L3.6 -9.6" stroke="#6b4032" stroke-width="2.4" stroke-linecap="round"/>
  <g transform="translate(0 -52)">${oniHead(mood)}</g>`

const speed = (d: string) =>
  `<path d="${d}" fill="none" stroke="#fff6df" stroke-width="3" stroke-linecap="round" opacity=".9"/>`

const NIGHT = (id: string) =>
  `<defs><linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#45508a"/><stop offset=".6" stop-color="#8683b6"/><stop offset="1" stop-color="#d8b6c4"/></linearGradient></defs><rect width="168" height="168" fill="url(#${id})"/>${[
    [22, 26],
    [64, 14],
    [148, 40],
    [132, 14],
  ]
    .map(([x, y]) => `<circle cx="${x}" cy="${y}" r="1.7" fill="#fff4d6"/>`)
    .join('')}`

const setsubun = (): StoryPanel[] => [
  {
    wide: true,
    viewBox: '40 26 520 200',
    art: `${EVENT_SCENES.setsubun!()}
      ${speed('M300 150L268 146M304 176L262 176M308 204L276 208')}
      ${bean(256, 104, 7, 10)}${bean(292, 122, 6.4, -20)}${bean(330, 92, 7, 30)}${bean(270, 142, 6, 50)}${bean(318, 134, 6, 0)}
      ${at(376, 214, 1.1, 9, `${oni('panik', 'M-13 -31L-27 -47M13 -31L28 -45', 'M-7 -6L-17 1M7 -6L16 -12')}${tear(-33, -64, 40)}${tear(-38, -50, 70, 0.8)}`)}`,
    bubble: {
      parts: [
        ['鬼', 'おに'],
        ['は', ''],
        ['外', 'そと'],
        ['！', ''],
      ],
      left: 11,
      top: 5,
      tail: 'left',
    },
  },
  {
    viewBox: '0 14 168 121',
    art: `${NIGHT('st-malam2')}
      <path d="M0 122Q50 106 100 116T168 112V168H0Z" fill="#cfcce3"/>
      <g transform="translate(108 104)"><g>${oniHead('takut')}${tear(-23, -15, -20, 1.1)}</g></g>
      <path d="M38 168C46 130 46 70 40 0H88C82 60 84 128 96 168Z" fill="#a8714b" stroke="${INK}" stroke-width="3" ${RL}/>
      <path d="M54 20Q58 60 56 96M70 40Q70 80 74 130M58 118Q60 140 56 158" fill="none" stroke="#7d5138" stroke-width="2.4" stroke-linecap="round"/>
      <path d="M-6 0H176V22Q164 40 148 30Q136 46 118 33Q104 48 88 34Q72 48 56 33Q40 46 24 32Q8 42 -6 26Z" fill="#6f8f7c" stroke="${INK}" stroke-width="3" ${RL}/>
      <path d="M-6 -4H176V8Q160 22 146 13Q132 25 116 14Q100 26 84 14Q68 26 52 14Q36 25 20 13Q8 20 -6 10Z" fill="#fff" stroke="${INK}" stroke-width="2.4" ${RL}/>
      ${at(88, 118, 1, 0, `<ellipse rx="8.4" ry="6.4" fill="#fa927e" stroke="${INK}" stroke-width="2.6"/><path d="M-6 -1.6L-2.4 -1.6M-6.4 2L-2.8 2" stroke="${INK}" stroke-width="1.5" stroke-linecap="round"/>`)}
      <path d="M0 152Q44 138 92 148T168 144V168H0Z" fill="#f6f3f7"/>
      <path d="M150 88q5 5 0 10q-5 5 0 10M158 92q4 4 0 8q-4 4 0 8" fill="none" stroke="#fff6df" stroke-width="2.6" stroke-linecap="round"/>
      ${bean(20, 156, 5, 20)}${bean(120, 158, 4.6, -30)}`,
  },
  {
    viewBox: '0 14 168 121',
    art: `${NIGHT('st-malam3')}
      <path d="M0 104Q60 88 110 100T168 94V168H0Z" fill="#cfcce3"/>
      <path d="M0 122Q60 112 110 119T168 115V168H0Z" fill="#f6f3f7"/>
      ${at(134, 130, 0.86, 0, oni('takut', 'M-12 -31L-21 -20M12 -31L21 -20', 'M-7 -6L-8 0M7 -6L8 0'))}
      ${bean(20, 158, 4.6, 20)}`,
    cat: { left: 4, bottom: -4, width: 54, wear: null, expression: 'laugh' },
    bubble: {
      parts: [
        ['遊', 'あそ'],
        ['ぼう！', ''],
      ],
      left: 5,
      top: 5,
      tail: 'left',
    },
  },
  {
    wide: true,
    viewBox: '0 8 343 132',
    art: `<rect width="343" height="168" fill="#ffe9c9"/>
      <rect x="0" y="0" width="343" height="112" fill="#fff3d8"/>
      ${[8, 91, 174, 257]
        .map(
          (x) =>
            `<rect x="${x}" y="-6" width="78" height="112" fill="#fffaf0" stroke="#b98558" stroke-width="3.4"/><path d="M${x + 26} -6V106M${x + 52} -6V106M${x} 22H${x + 78}M${x} 50H${x + 78}M${x} 78H${x + 78}" stroke="#dcb88c" stroke-width="2"/>`,
        )
        .join('')}
      <path d="M0 106H343V168H0Z" fill="#d9dc9f"/><path d="M0 106H343" stroke="#b98558" stroke-width="5"/>
      <path d="M0 138H343M118 108L92 138M232 108L258 138M172 138V168" stroke="#b9bd7a" stroke-width="2.4"/>
      ${at(236, 136, 1.18, 0, oni('senang', 'M-13 -30L-29 -44M13 -30L29 -44', 'M-7 -6L-8 0M7 -6L8 0'))}
      ${at(306, 130, 1.1, 0, `<path d="M-17 -8L17 -8L14 10Q0 13 -14 10Z" fill="#e9bd80" stroke="${INK}" stroke-width="2.6" ${RL}/>${bean(-8, -10, 4.6, 0)}${bean(0, -13, 4.8, 30)}${bean(8, -10, 4.6, -20)}`)}
      ${bean(184, 40, 5.4, 20)}${bean(306, 62, 5, -30)}${bean(30, 40, 5.4, 40)}`,
    cat: { left: 6, bottom: -12, width: 44, wear: 'oni', expression: 'laugh' },
    bubble: {
      parts: [
        ['福', 'ふく'],
        ['は', ''],
        ['内', 'うち'],
        ['！', ''],
      ],
      left: 72,
      top: 4,
      tail: 'left',
    },
  },
]

const HAT = `<path d="M-15 3L-11 -17Q0 -21 11 -17L15 3Z" fill="#e3324a" stroke="${INK}" stroke-width="2.6" ${RL}/><path d="M-14 -2Q0 2 14 -2" fill="none" stroke="#ffd064" stroke-width="3"/><path d="M-19 4Q-14 -2 -7 2Q0 -3 7 2Q14 -2 19 4Q15 10 0 9Q-15 10 -19 4Z" fill="#fff" stroke="${INK}" stroke-width="2.4" ${RL}/><path d="M-10 -16Q0 -24 10 -16Q0 -12 -10 -16Z" fill="#fff" stroke="${INK}" stroke-width="2.2" ${RL}/><circle cx="0" cy="-23" r="5.6" fill="#ffa53c" stroke="${INK}" stroke-width="2.2"/><path d="M1 -28Q4 -34 10 -32Q8 -27 1 -28Z" fill="#7fae95" stroke="${INK}" stroke-width="1.8" ${RL}/>`

/** Boneka salju kecil, berdiri di (0, 0), tinggi sekitar 80. */
const SNOWMAN = `<path d="M-21 -22L-36 -34M-31 -30L-34 -40M21 -22L36 -34M31 -30L34 -40" stroke="${INK}" stroke-width="6" stroke-linecap="round"/><path d="M-21 -22L-36 -34M-31 -30L-34 -40M21 -22L36 -34M31 -30L34 -40" stroke="#a8714b" stroke-width="2.6" stroke-linecap="round"/>
  <ellipse cy="-15" rx="25" ry="17" fill="#fff" stroke="${INK}" stroke-width="2.8"/><path d="M-19 -8Q0 6 19 -8" fill="none" stroke="#cfe2f4" stroke-width="4" stroke-linecap="round"/><circle cy="-13" r="2.4" fill="${INK}"/><circle cy="-5" r="2.4" fill="${INK}"/>
  <circle cy="-43" r="17" fill="#fff" stroke="${INK}" stroke-width="2.8"/><ellipse cx="-6.4" cy="-43" rx="2.4" ry="3" fill="${INK}"/><ellipse cx="6.4" cy="-43" rx="2.4" ry="3" fill="${INK}"/><path d="M-3 -37Q0 -34 3 -37" fill="none" stroke="${INK}" stroke-width="2" stroke-linecap="round"/><ellipse cx="-11" cy="-38.6" rx="3" ry="2" fill="#f7a8b8"/><ellipse cx="11" cy="-38.6" rx="3" ry="2" fill="#f7a8b8"/>
  <path d="M-16 -31Q0 -23 16 -31L17 -25Q0 -16 -17 -25Z" fill="#e3324a" stroke="${INK}" stroke-width="2.4" ${RL}/><path d="M7 -23L15 -24L17 -9L9 -8Z" fill="#e3324a" stroke="${INK}" stroke-width="2.4" ${RL}/><circle cx="4" cy="-23" r="3.6" fill="#ffd064" stroke="${INK}" stroke-width="2"/>
  <g transform="translate(0 -59) scale(.86)">${HAT}</g>`

const DAY = (id: string, warm = false) =>
  `<defs><linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${warm ? '#8fcdf2' : '#9ccdf0'}"/><stop offset="1" stop-color="${warm ? '#fdf0cf' : '#eaf2fa'}"/></linearGradient></defs><rect width="168" height="168" fill="url(#${id})"/>`

const snow = (dots: readonly (readonly [number, number])[]) =>
  dots.map(([x, y]) => `<circle cx="${x}" cy="${y}" r="2.4" fill="#fff"/>`).join('')

const oshogatsu = (): StoryPanel[] => [
  {
    wide: true,
    viewBox: '40 26 520 200',
    art: EVENT_SCENES.oshogatsu!(),
    cat: { left: 36, bottom: -2, width: 27, wear: null, expression: 'laugh' },
    bubble: {
      parts: [
        ['明', 'あ'],
        ['けましておめでとう！', ''],
      ],
      left: 4,
      top: 5,
      tail: 'right',
    },
  },
  {
    viewBox: '0 14 168 121',
    art: `${DAY('st-siang')}
      <path d="M0 100Q60 84 110 96T168 90V168H0Z" fill="#dfe8f4"/><path d="M0 118Q60 108 110 115T168 111V168H0Z" fill="#fff"/>
      ${at(124, 128, 1.04, 0, SNOWMAN)}${snow([
        [20, 34],
        [88, 24],
        [152, 40],
        [84, 70],
        [12, 80],
      ])}`,
    cat: { left: 2, bottom: -4, width: 54, wear: null, expression: 'starry' },
    bubble: { parts: [['できた！', '']], left: 5, top: 5, tail: 'left' },
  },
  {
    viewBox: '0 14 168 121',
    art: `${DAY('st-cair', true)}
      <circle cx="140" cy="34" r="16" fill="#ffc266" stroke="${INK}" stroke-width="2.6"/><path d="M140 10V4M164 34H170M118 34H110M157 17L162 12M123 17L118 12M157 51L162 56M123 51L118 56" stroke="${INK}" stroke-width="2.6" stroke-linecap="round"/>
      <path d="M0 100Q60 84 110 96T168 90V168H0Z" fill="#c5dcae"/><path d="M0 118Q60 108 110 115T168 111V168H0Z" fill="#dcebc4"/>
      <path d="M0 122Q22 112 40 122Q30 132 0 132ZM150 112Q160 106 168 108V120Q156 122 150 112Z" fill="#fff"/>
      <path d="M86 120Q92 110 108 113Q124 106 138 113Q156 112 158 121Q154 130 136 128Q120 134 106 128Q88 130 86 120Z" fill="#cfe8fa" stroke="${INK}" stroke-width="2.6" ${RL}/><path d="M98 119Q106 115 114 118M136 122Q142 120 148 121" fill="none" stroke="#fff" stroke-width="2.6" stroke-linecap="round"/>
      <path d="M100 124Q112 118 124 124T148 122" fill="none" stroke="${INK}" stroke-width="9" stroke-linecap="round"/><path d="M100 124Q112 118 124 124T148 122" fill="none" stroke="#e3324a" stroke-width="4.6" stroke-linecap="round"/>
      ${at(122, 110, 1.04, -7, HAT)}`,
    cat: { left: 2, bottom: -4, width: 54, wear: null, expression: 'cry' },
    bubble: { parts: [['あれ？', '']], left: 5, top: 5, tail: 'left' },
  },
  {
    wide: true,
    viewBox: '40 26 520 200',
    art: `${EVENT_SCENES.oshogatsu!()}`,
    cat: { left: 28, bottom: -14, width: 46, wear: 'oshogatsu', expression: 'laugh' },
    bubble: {
      parts: [
        ['ずっと', ''],
        ['一緒', 'いっしょ'],
        ['！', ''],
      ],
      left: 6,
      top: 5,
      tail: 'right',
    },
  },
]

export const EVENT_STORIES: Partial<Record<string, () => StoryPanel[]>> = { oshogatsu, setsubun }
