import { STAR_ART } from '@/components/ui/costumes25d/batch-bintang'
import { ICE_ART } from '@/components/ui/costumes25d/batch-kakigori'
import {
  at,
  burst,
  drop,
  HERO,
  INK,
  LEFT,
  PAPER,
  RIGHT,
  RL,
  sfx,
  TOP,
  type StoryPanel,
} from './storyArt'

/** Komik event Juni, Juli, dan Agustus. */

const NIGHT = `<linearGradient id="sm-malam" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3f4b8c"/><stop offset="1" stop-color="#8fa3d8"/></linearGradient>`

/* ---------- Juni: kunang-kunang ---------- */

const GLOW = `<radialGradient id="sm-nyala"><stop offset="0" stop-color="#fbffcf"/><stop offset=".36" stop-color="#e6ff7a" stop-opacity=".8"/><stop offset="1" stop-color="#d9f76a" stop-opacity="0"/></radialGradient>`

const light = (x: number, y: number, r: number) =>
  `<circle cx="${x}" cy="${y}" r="${r * 3.4}" fill="url(#sm-nyala)"/><circle cx="${x}" cy="${y}" r="${r}" fill="#fdffd8"/>`

/** Kunang-kunang kecil; ekornya redup waktu sedih, menyala waktu senang. */
const firefly = (happy: boolean) =>
  `${happy ? '<circle cy="34" r="44" fill="url(#sm-nyala)"/>' : ''}
  <path d="M-12 14C-40 0 -50 16 -40 26C-32 34 -18 28 -8 22ZM12 14C40 0 50 16 40 26C32 34 18 28 8 22Z" fill="#d3f3dd" stroke="${INK}" stroke-width="3" ${RL}/>
  <path d="M-13 16C-20 34 -14 50 0 50C14 50 20 34 13 16Z" fill="${happy ? '#f4ff96' : '#c3cba0'}" stroke="${INK}" stroke-width="3" ${RL}/><path d="M-15 32Q0 38 15 32" fill="none" stroke="${INK}" stroke-width="2" opacity=".5"/>
  <path d="M-10 -20C-12 -32 -18 -38 -26 -39M10 -20C12 -32 18 -38 26 -39" fill="none" stroke="${INK}" stroke-width="3.4" stroke-linecap="round"/><circle cx="-27" cy="-39" r="4.6" fill="#f4ff96" stroke="${INK}" stroke-width="2.4"/><circle cx="27" cy="-39" r="4.6" fill="#f4ff96" stroke="${INK}" stroke-width="2.4"/>
  <ellipse rx="27" ry="23" fill="#6877bd" stroke="${INK}" stroke-width="3.2"/><ellipse cy="4" rx="20" ry="15" fill="#ffe9cf"/>
  ${
    happy
      ? `<path d="M-13 3Q-9 -3 -5 3M5 3Q9 -3 13 3" fill="none" stroke="${INK}" stroke-width="2.4" stroke-linecap="round"/><path d="M-3.4 7H3.4Q3 13 0 13Q-3 13 -3.4 7Z" fill="#8f3a35"/>`
      : `<ellipse cx="-8.6" cy="3" rx="3.4" ry="4.4" fill="#2d2528"/><ellipse cx="8.6" cy="3" rx="3.4" ry="4.4" fill="#2d2528"/><circle cx="-9.6" cy="1.4" r="1.5" fill="#fff"/><circle cx="7.6" cy="1.4" r="1.5" fill="#fff"/><path d="M-3.4 12Q0 8.6 3.4 12" fill="none" stroke="${INK}" stroke-width="2.2" stroke-linecap="round"/>`
  }`

const REED = `<path d="M0 0C-4 -30 -14 -50 -30 -62M0 0C2 -34 6 -58 16 -76M0 0C8 -24 22 -40 40 -46" fill="none" stroke="#2f4a5c" stroke-width="7" stroke-linecap="round"/>`

export const hotaru = (): StoryPanel[] => [
  {
    shape: TOP,
    back: `<defs>${NIGHT}${GLOW}</defs><rect width="343" height="146" fill="url(#sm-malam)"/>
      <path d="M0 104Q110 88 200 100T343 92V146H0Z" fill="#5a86b8"/><path d="M196 118H250M268 108H312M230 132H296" stroke="#a9cbe8" stroke-width="3.4" stroke-linecap="round"/>
      ${at(330, 128, 0.9, 0, REED)}
      ${light(214, 40, 4.6)}${light(262, 68, 5.4)}${light(306, 32, 5)}${light(160, 20, 3.8)}`,
    cat: {
      x: 54,
      y: 66,
      size: 122,
      wear: null,
      mood: 'idle',
      expression: 'starry',
      facing: 'right',
    },
    bubble: { parts: [['ほたる！', '']], x: 138, y: 60, w: 86, h: 38, tip: [92, 66] },
    note: { x: 6, y: 135 },
  },
  {
    shape: LEFT,
    back: `<defs>${GLOW}</defs><rect y="135" width="190" height="180" fill="#7488bf"/>
      <path d="M-6 262C24 236 92 232 190 250V320H-6Z" fill="#54759c" stroke="${INK}" stroke-width="3"/>
      ${at(100, 224, 1.08, -4, firefly(false))}`,
    front: `${drop(80, 236, 0.7, 8)}${sfx('しくしく', 12, 170, 15, -6, '#4a5a94')}`,
    note: { x: 6, y: 297 },
  },
  {
    shape: RIGHT,
    back: `<rect x="160" y="124" width="190" height="200" fill="#ffe3b0"/>`,
    cat: { x: 262, y: 236, size: 178, wear: null, mood: 'wave', expression: 'laugh' },
    front: `<defs>${GLOW}</defs>${at(206, 206, 0.6, -8, firefly(true))}`,
    bubble: { parts: [['おいで！', '']], x: 292, y: 160, w: 84, h: 36, tip: [276, 184] },
    note: { x: 337, y: 313, align: 'right' },
  },
  {
    shape: HERO,
    breakout: true,
    back: `<rect y="304" width="343" height="206" fill="#5b6cb0"/>${burst(166, 412, 16, '#6a7cc0')}`,
    cat: { x: 166, y: 404, size: 236, wear: 'kunang', mood: 'idle', expression: 'laugh' },
    front: `<defs>${GLOW}</defs>${at(302, 446, 0.64, 6, firefly(true))}`,
    bubble: {
      parts: [
        ['光', 'ひか'],
        ['った！', ''],
      ],
      x: 54,
      y: 358,
      w: 88,
      h: 46,
      shout: true,
    },
    note: { x: 171.5, y: 498, align: 'center' },
  },
]

/* ---------- Juli: tanabata ---------- */

const { wish, puffyStar } = STAR_ART

const STAR_PAINT = `<radialGradient id="sm-bintang" cx=".34" cy=".26" r=".9"><stop offset="0" stop-color="#fff3b4"/><stop offset=".5" stop-color="#ffd95e"/><stop offset="1" stop-color="#f5ac3c"/></radialGradient>`

/** Ranting bambu dengan daunnya; pangkalnya di kanan bawah. */
const BAMBOO = `<path d="M60 90C40 40 10 6 -70 -14" fill="none" stroke="${INK}" stroke-width="9" stroke-linecap="round"/><path d="M60 90C40 40 10 6 -70 -14" fill="none" stroke="#8fc46a" stroke-width="4.4" stroke-linecap="round"/>${(
  [
    [-70, -14, 196],
    [-44, -10, 118],
    [-20, 0, -70],
    [6, 12, 130],
    [22, 26, -40],
    [40, 48, 150],
  ] as const
)
  .map(
    ([x, y, rot]) =>
      `<path d="M0 0C10 -9 28 -10 40 0C28 8 10 8 0 0Z" transform="translate(${x} ${y}) rotate(${rot})" fill="#7dbb62" stroke="${INK}" stroke-width="2.6" ${RL}/>`,
  )
  .join('')}`

/** Bintang penjemput dengan wajah ramah. */
const starFriend = `<path d="${puffyStar(56, 36, 0.34)}" fill="url(#sm-bintang)" stroke="${INK}" stroke-width="3.6" ${RL}/><path d="M-16 0Q-11 -8 -6 0M6 0Q11 -8 16 0" fill="none" stroke="${INK}" stroke-width="3" stroke-linecap="round"/><path d="M-5 6H5Q4.4 14 0 14Q-4.4 14 -5 6Z" fill="#8f3a35" stroke="${INK}" stroke-width="2" ${RL}/><ellipse cx="-22" cy="8" rx="5" ry="3.2" fill="#f58a72" opacity=".7"/><ellipse cx="22" cy="8" rx="5" ry="3.2" fill="#f58a72" opacity=".7"/>`

export const tanabata = (): StoryPanel[] => [
  {
    shape: TOP,
    back: `<defs>${NIGHT}</defs><rect width="343" height="146" fill="url(#sm-malam)"/>
      ${at(280, 50, 1.02, 0, BAMBOO)}${at(222, 42, 0.86, 0, wish('#7cc7ee', 4))}${at(262, 52, 0.86, 0, wish('#ff9fb4', -5))}${at(300, 82, 0.8, 0, wish('#ffd873', 3))}`,
    cat: {
      x: 54,
      y: 66,
      size: 122,
      wear: null,
      mood: 'idle',
      expression: 'starry',
      facing: 'right',
    },
    bubble: {
      parts: [
        ['願', 'ねが'],
        ['いごと！', ''],
      ],
      x: 142,
      y: 32,
      w: 108,
      h: 46,
      tip: [92, 56],
    },
    note: { x: 6, y: 135 },
  },
  {
    shape: LEFT,
    back: `<rect y="135" width="190" height="180" fill="#ffd6de"/>
      <g transform="rotate(-6 84 212)"><path d="M84 146V168" stroke="${INK}" stroke-width="3.4" stroke-linecap="round"/><path d="M44 166H124V262H44Z" fill="${PAPER}" stroke="${INK}" stroke-width="3.6" ${RL}/><path d="M50 172H118V256H50Z" fill="none" stroke="#7cc7ee" stroke-width="3"/><circle cx="84" cy="173" r="4" fill="${INK}"/>
      <path d="${puffyStar(22, 11, 0.24)}" transform="translate(84 206) rotate(8)" fill="#ffd95e" stroke="${INK}" stroke-width="2.8" ${RL}/>
      <text x="84" y="250" text-anchor="middle" lang="ja" font-size="15" font-weight="700" style="font-family:var(--font-jp)" fill="${INK}">いきたい</text></g>`,
    front: `<g transform="translate(134 262) rotate(-34)"><path d="M0 0H56V13H0Z" fill="#ff9d6b" stroke="${INK}" stroke-width="3" ${RL}/><path d="M0 0L-17 6.5L0 13Z" fill="#ffe3c0" stroke="${INK}" stroke-width="3" ${RL}/><path d="M-11 4.4L-17 6.5L-11 8.8Z" fill="${INK}"/></g>`,
    note: { x: 6, y: 297 },
  },
  {
    shape: RIGHT,
    back: `<defs>${STAR_PAINT}</defs><rect x="160" y="124" width="190" height="200" fill="#a9c9f2"/>
      <path d="M348 118C330 150 306 168 288 178L304 196C322 180 342 160 356 140Z" fill="#fff3b8" opacity=".9"/>
      ${at(292, 186, 0.8, -10, starFriend)}`,
    cat: {
      x: 226,
      y: 254,
      size: 138,
      wear: null,
      mood: 'happy',
      expression: 'shock',
      facing: 'right',
    },
    bubble: { parts: [['えっ？！', '']], x: 224, y: 168, w: 76, h: 36, tip: [226, 194] },
    note: { x: 337, y: 313, align: 'right' },
  },
  {
    shape: HERO,
    breakout: true,
    back: `<defs>${STAR_PAINT}</defs><rect y="304" width="343" height="206" fill="#5563ad"/>${burst(154, 412, 16, '#6472bd')}`,
    cat: { x: 154, y: 402, size: 232, wear: 'bintang', mood: 'idle', expression: 'laugh' },
    front: at(300, 436, 0.62, 8, starFriend),
    bubble: { parts: [['なかま？', '']], x: 290, y: 374, w: 86, h: 38, tip: [298, 402] },
    note: { x: 171.5, y: 498, align: 'center' },
  },
]

/* ---------- Agustus: es serut ---------- */

const SUN = `<circle r="30" fill="#ffb347" stroke="${INK}" stroke-width="3.6"/>${Array.from({ length: 10 }, (_, i) => `<path d="M0 -40V-52" transform="rotate(${i * 36})" stroke="${INK}" stroke-width="9" stroke-linecap="round"/><path d="M0 -40V-52" transform="rotate(${i * 36})" stroke="#ffb347" stroke-width="4" stroke-linecap="round"/>`).join('')}<path d="M-20 -10L-5 -5M20 -10L5 -5" stroke="${INK}" stroke-width="3.2" stroke-linecap="round"/><circle cx="-11" cy="0" r="3.4" fill="${INK}"/><circle cx="11" cy="0" r="3.4" fill="${INK}"/><path d="M-8 13Q0 8 8 13" fill="none" stroke="${INK}" stroke-width="3" stroke-linecap="round"/>`

/** Gunungan es serut, dasarnya di garis 0. */
const HEAP = `<path d="M-74 12C-92 -4 -88 -30 -72 -32C-76 -50 -58 -62 -46 -56C-44 -76 -22 -86 -8 -76C8 -90 34 -80 36 -60C52 -66 70 -52 66 -36C86 -34 92 -4 74 12Z" fill="#eff9ff" stroke="${INK}" stroke-width="3.6" ${RL}/><path transform="translate(0 -4)" d="M-52 -40C-54 -54 -44 -60 -40 -58C-38 -74 -20 -84 -7 -73C8 -86 30 -76 31 -58C44 -62 56 -52 52 -40C48 -32 40 -36 38 -42C34 -30 22 -30 18 -44C14 -30 0 -28 -4 -42C-8 -28 -22 -28 -26 -42C-30 -30 -48 -28 -52 -40Z" fill="#fb6f86" stroke="${INK}" stroke-width="3" ${RL}/><path d="M-30 -62Q-26 -72 -16 -74" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity=".85"/>`
const BOWL = `<path d="M-80 0C-66 -8 -54 -8 -40 0S-14 8 0 0S26 -8 40 0S66 8 80 0C80 30 54 54 22 56L22 64H38C46 66 46 78 38 78H-38C-46 78 -46 66 -38 64H-22V56C-54 54 -80 30 -80 0Z" fill="#a5dcf6" stroke="${INK}" stroke-width="3.6" ${RL}/><path d="M-64 14C-60 28 -52 36 -44 40" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round"/><path d="M-24 18Q-20 36 -10 46M12 18Q12 34 6 46M44 18Q38 34 26 44" fill="none" stroke="#5aa6d2" stroke-width="2.6" stroke-linecap="round" opacity=".7"/>`

export const natsu = (): StoryPanel[] => [
  {
    shape: TOP,
    back: `<rect width="343" height="146" fill="#ffd98a"/><path d="M0 112Q120 100 343 108V146H0Z" fill="#f2b866"/>${at(272, 60, 0.98, 0, SUN)}`,
    cat: { x: 58, y: 70, size: 122, wear: null, mood: 'idle', expression: 'dizzy' },
    front: drop(98, 44, 0.9, 16),
    bubble: {
      parts: [
        ['暑', 'あつ'],
        ['い…', ''],
      ],
      x: 156,
      y: 48,
      w: 74,
      h: 46,
      tip: [106, 62],
    },
    note: { x: 6, y: 135 },
  },
  {
    shape: LEFT,
    back: `<rect y="135" width="190" height="180" fill="#cdeefc"/>
      ${at(126, 216, 0.9, 6, ICE_ART.flag(0))}
      ${at(96, 234, 0.86, 0, HEAP)}${at(96, 234, 0.86, 0, BOWL)}`,
    note: { x: 6, y: 297 },
  },
  {
    shape: RIGHT,
    back: `<rect x="160" y="124" width="190" height="200" fill="#8fd2f3"/>`,
    cat: { x: 262, y: 204, size: 166, wear: null, mood: 'happy', expression: 'love' },
    front: `${at(262, 316, 1.06, 0, HEAP)}${sfx('ずぼっ', 190, 172, 22, -10, '#e2503f')}`,
    note: { x: 337, y: 313, align: 'right' },
  },
  {
    shape: HERO,
    breakout: true,
    back: `<rect y="304" width="343" height="206" fill="#8ad0f2"/>${burst(172, 412, 16, '#a2dbf6')}`,
    cat: { x: 172, y: 404, size: 232, wear: 'kakigori', mood: 'idle', expression: 'laugh' },
    bubble: {
      parts: [
        ['夏', 'なつ'],
        ['だ！', ''],
      ],
      x: 54,
      y: 366,
      w: 82,
      h: 46,
      shout: true,
    },
    note: { x: 171.5, y: 498, align: 'center' },
  },
]
