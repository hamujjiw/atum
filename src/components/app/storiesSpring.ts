import { DANGO_ART } from '@/components/ui/costumes25d/batch-dango'
import { HINA_ART } from '@/components/ui/costumes25d/batch-hina'
import { KOI_ART } from '@/components/ui/costumes25d/batch-koi'
import {
  at,
  burst,
  drop,
  HERO,
  INK,
  LEFT,
  n,
  RIGHT,
  RL,
  sfx,
  TOP,
  type StoryPanel,
} from './storyArt'

/** Komik event Maret, April, dan Mei. */

/* ---------- Kucing kecil ---------- */

type KittyMood = 'senang' | 'bingung' | 'ssst' | 'kaget'

const HEAD = `M-31 3C-33 -13 -31 -30 -26 -40L-11 -28Q0 -30 11 -28L26 -40C31 -30 33 -13 31 3C31 21 17 28 0 28C-17 28 -31 21 -31 3Z`
const EARS = `<path d="M-26 -23L-23.6 -32.6L-15.4 -26ZM26 -23L23.6 -32.6L15.4 -26Z" fill="#f7a8b8"/>`

const dot = (x: number, look = 0) =>
  `<ellipse cx="${x}" cy="1" rx="4" ry="5" fill="#2d2528"/><circle cx="${x - 1.2 + look}" cy="-1" r="1.7" fill="#fff"/>`

const KITTY_FACE: Record<KittyMood, string> = {
  senang: `<path d="M-17 3Q-12.4 -4 -8 3M8 3Q12.4 -4 17 3" fill="none" stroke="${INK}" stroke-width="2.6" stroke-linecap="round"/><path d="M-4 8H4Q3.6 15 0 15Q-3.6 15 -4 8Z" fill="#8f3a35" stroke="${INK}" stroke-width="1.8" ${RL}/>`,
  bingung: `${dot(-11, 2.4)}${dot(13, 2.4)}<path d="M-17 -9L-8 -11.6M18 -11.6L9 -9" stroke="${INK}" stroke-width="2.2" stroke-linecap="round"/><ellipse cx="1" cy="12" rx="2.6" ry="3.2" fill="#8f3a35" stroke="${INK}" stroke-width="1.8"/>`,
  ssst: `<path d="M-17 1Q-12.4 6 -8 1M8 1Q12.4 6 17 1" fill="none" stroke="${INK}" stroke-width="2.6" stroke-linecap="round"/><circle cy="11" r="2.2" fill="#8f3a35" stroke="${INK}" stroke-width="1.6"/>`,
  kaget: `<circle cx="-12" cy="0" r="6.4" fill="#fff" stroke="${INK}" stroke-width="2"/><circle cx="12" cy="0" r="6.4" fill="#fff" stroke="${INK}" stroke-width="2"/><circle cx="-12" cy="0" r="2.4" fill="#2d2528"/><circle cx="12" cy="0" r="2.4" fill="#2d2528"/><ellipse cy="14" rx="4" ry="5.4" fill="#8f3a35" stroke="${INK}" stroke-width="1.8"/>`,
}

const kittyHead = (fur: string, mood: KittyMood) =>
  `<path d="${HEAD}" fill="${fur}" stroke="${INK}" stroke-width="3" ${RL}/>${EARS}<ellipse cx="-19" cy="10" rx="4.4" ry="2.8" fill="#f28fa0" opacity=".65"/><ellipse cx="19" cy="10" rx="4.4" ry="2.8" fill="#f28fa0" opacity=".65"/>${KITTY_FACE[mood]}`

/** Boneka hina berwujud kucing: jubah melebar dengan kerah berlapis. */
const doll = (fur: string, robe: string, dark: string, mood: KittyMood, hat: string, hold = '') =>
  `<path d="M-15 20C-34 30 -47 48 -48 62Q0 70 48 62C47 48 34 30 15 20Z" fill="${robe}" stroke="${INK}" stroke-width="3" ${RL}/><path d="M-30 63C-29 48 -23 36 -14 28M30 63C29 48 23 36 14 28" fill="none" stroke="${dark}" stroke-width="2.6" stroke-linecap="round"/><path d="M-13 24L0 44L13 24" fill="none" stroke="#a9dcb8" stroke-width="8" ${RL}/><path d="M-10 24L0 39L10 24" fill="none" stroke="#fffaf0" stroke-width="5" ${RL}/>${kittyHead(fur, mood)}${hat}${hold}`

/** Topi pangeran (かんむり) dan papan kayu yang dipegangnya. */
const KANMURI = `<path d="M-14 -30Q0 -38 14 -30L12 -40Q0 -46 -12 -40Z" fill="#4a4358" stroke="${INK}" stroke-width="2.6" ${RL}/><path d="M4 -42C4 -58 8 -66 16 -70L19 -62C14 -57 12 -50 12 -41Z" fill="#4a4358" stroke="${INK}" stroke-width="2.4" ${RL}/><path d="M-10 -36Q0 -40 10 -36" fill="none" stroke="#8d85a6" stroke-width="2" stroke-linecap="round"/>`
const SHAKU = `<path d="M-4 40L-3 62H3L4 40Q0 36 -4 40Z" fill="#f3cf96" stroke="${INK}" stroke-width="2.4" ${RL}/><ellipse cx="-6" cy="56" rx="5" ry="4.4" fill="#fffaf2" stroke="${INK}" stroke-width="2.2"/><ellipse cx="6" cy="56" rx="5" ry="4.4" fill="#fffaf2" stroke="${INK}" stroke-width="2.2"/>`
const PIN = `<path d="M-12 -31Q0 -38 12 -31" fill="none" stroke="#f0707f" stroke-width="5" stroke-linecap="round"/>${HINA_ART.peach(0, -35, 6.6, 0, '#ffc2cf', 1.6)}`

const prince = (mood: KittyMood) => doll('#fffaf2', '#5f7fc4', '#3d5a9c', mood, KANMURI, SHAKU)
const lady = (fur: string, mood: KittyMood) => doll(fur, '#ff9dab', '#d8637a', mood, PIN)

/* ---------- Maret: boneka hina ---------- */

const CUSHION = `<path d="M-44 0Q-48 -12 -36 -13H36Q48 -12 44 0Q48 11 36 12H-36Q-48 11 -44 0Z" fill="#8f7fd0" stroke="${INK}" stroke-width="3" ${RL}/><path d="M-36 -7Q0 -11 36 -7" fill="none" stroke="#c4b8f0" stroke-width="3" stroke-linecap="round"/><path d="M-43 6L-50 15M43 6L50 15" stroke="#ffd873" stroke-width="4.4" stroke-linecap="round"/>`

export const hinamatsuri = (): StoryPanel[] => [
  {
    shape: TOP,
    back: `<defs>${HINA_ART.defs}<linearGradient id="hs-dinding" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffeccd"/><stop offset="1" stop-color="#ffd3c4"/></linearGradient></defs>
      <rect width="343" height="146" fill="url(#hs-dinding)"/>
      ${at(230, 92, 0.98, 0, HINA_ART.stage)}
      ${at(268, 58, 0.64, 0, prince('senang'))}
      ${at(206, 88, 0.5, 0, CUSHION)}
      ${at(178, 98, 0.46, 0, lady('#ffd9a0', 'senang'))}${at(306, 98, 0.46, 0, lady('#d9d2dc', 'senang'))}`,
    cat: {
      x: 54,
      y: 66,
      size: 122,
      wear: null,
      mood: 'idle',
      expression: 'starry',
      facing: 'right',
    },
    bubble: { parts: [['きれい！', '']], x: 132, y: 26, w: 82, h: 36, tip: [88, 50] },
    note: { x: 6, y: 135 },
  },
  {
    shape: LEFT,
    back: `<defs>${HINA_ART.defs}</defs><rect y="135" width="190" height="180" fill="#ffe3d3"/>
      ${at(96, 250, 1, 0, HINA_ART.stage)}
      ${at(124, 242, 0.92, 0, CUSHION)}
      <g transform="translate(126 192) scale(.86)" fill="#fffdf8" fill-opacity=".55" stroke="${INK}" stroke-width="2.6" stroke-dasharray="6 6" ${RL}><path d="M-15 22C-34 32 -44 44 -45 56Q0 64 45 56C44 44 34 32 15 22"/><path d="${HEAD}"/></g>
      ${sfx('？', 113, 202, 28, 6, '#e2503f')}
      ${at(38, 226, 0.84, 0, prince('bingung'))}`,
    bubble: {
      parts: [
        ['空', 'あ'],
        ['いてる？', ''],
      ],
      x: 56,
      y: 162,
      w: 98,
      h: 36,
      tip: [58, 190],
    },
    note: { x: 6, y: 297 },
  },
  {
    shape: RIGHT,
    back: `<defs>${HINA_ART.defs}<linearGradient id="hs-sore" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#6f64a8"/><stop offset=".65" stop-color="#c3a3cf"/><stop offset="1" stop-color="#f6c3bb"/></linearGradient></defs>
      <rect x="160" y="124" width="190" height="200" fill="url(#hs-sore)"/>
      <path d="M150 288H350V330H150Z" fill="url(#hn-felt)" stroke="${INK}" stroke-width="3.4"/><path d="M150 292H350" stroke="#ff8f96" stroke-width="4"/>`,
    cat: {
      x: 264,
      y: 212,
      size: 190,
      wear: null,
      mood: 'sleep',
      expression: 'sleep',
    },
    front: `${at(262, 288, 1.7, 0, CUSHION)}${sfx('すやすや', 186, 180, 17, -10)}`,
    note: { x: 337, y: 313, align: 'right' },
  },
  {
    shape: HERO,
    breakout: true,
    back: `<defs>${HINA_ART.defs}</defs><rect y="304" width="343" height="206" fill="#ffc6cf"/>${burst(196, 412, 16, '#ffd2d9')}`,
    cat: { x: 204, y: 402, size: 220, wear: 'hina', mood: 'sleep', expression: 'sleep' },
    front: `<defs>${HINA_ART.defs}</defs>${at(46, 434, 0.84, -3, prince('ssst'))}`,
    bubble: { parts: [['しーっ！', '']], x: 50, y: 366, w: 84, h: 36, tip: [52, 392] },
    note: { x: 171.5, y: 498, align: 'center' },
  },
]

/* ---------- April: hanami ---------- */

const HANAMI_DEFS = `<defs><radialGradient id="hm-tajuk" cx=".42" cy=".26" r=".8"><stop offset="0" stop-color="#fff3f6"/><stop offset=".55" stop-color="#ffd3dd"/><stop offset="1" stop-color="#f7a9bb"/></radialGradient><linearGradient id="hm-langit" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#a9d8f5"/><stop offset="1" stop-color="#eef8fb"/></linearGradient></defs>`

/** Dahan sakura mekar dari gumpalan bulat: [x, y, jari-jari]. */
const canopy = (puffs: readonly (readonly [number, number, number])[]) =>
  `${puffs.map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r + 3}" fill="${INK}"/>`).join('')}${puffs.map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="url(#hm-tajuk)"/>`).join('')}${puffs
    .filter((_, i) => i % 2)
    .map(([x, y, r], i) =>
      DANGO_ART.blossom(
        x + (i % 2 ? -r : r) * 0.3,
        y + r * 0.35,
        7.5 + (i % 3),
        i * 25,
        i % 2 ? '#ffffff' : '#ffb8c7',
      ),
    )
    .join('')}`

/** Kucing piknik dari belakang, menengadah ke bunga. */
const watcher = (fur: string, robe: string, tail: 1 | -1) =>
  `<path d="M${tail * 22} 58C${tail * 40} 58 ${tail * 44} 44 ${tail * 40} 32" fill="none" stroke="${INK}" stroke-width="12" stroke-linecap="round"/><path d="M${tail * 22} 58C${tail * 40} 58 ${tail * 44} 44 ${tail * 40} 32" fill="none" stroke="${fur}" stroke-width="6.4" stroke-linecap="round"/><path d="M-18 18C-28 34 -30 50 -29 66H29C30 50 28 34 18 18Z" fill="${robe}" stroke="${INK}" stroke-width="3" ${RL}/><path d="${HEAD}" fill="${fur}" stroke="${INK}" stroke-width="3" ${RL}/><path d="M-8 -16Q0 -20 8 -16M-5 -9Q0 -11 5 -9" fill="none" stroke="${INK}" stroke-width="2" stroke-linecap="round" opacity=".35"/>`

const PLATE = `<path d="M-46 0H46Q42 13 24 14H-24Q-42 13 -46 0Z" fill="#fffaf2" stroke="${INK}" stroke-width="3" ${RL}/><path d="M-36 6Q0 11 36 6" fill="none" stroke="#7cb5dc" stroke-width="3" stroke-linecap="round"/>`

/** Tusuk dango yang sudah habis. */
const stick = (x: number, y: number, rot: number) =>
  at(
    x,
    y,
    1,
    rot,
    `<path d="M-30 0H30" stroke="${INK}" stroke-width="7.4" stroke-linecap="round"/><path d="M-30 0H30" stroke="#f0c27f" stroke-width="3.4" stroke-linecap="round"/><path d="M12 -1.4H24" stroke="#d99a55" stroke-width="2.4" stroke-linecap="round"/>`,
  )

const petals = (list: readonly (readonly [number, number, number])[]) =>
  list.map(([x, y, rot], i) => DANGO_ART.petal(x, y, 6 + (i % 3), rot, 1)).join('')

export const hanami = (): StoryPanel[] => [
  {
    shape: TOP,
    back: `${HANAMI_DEFS}<rect width="343" height="146" fill="url(#hm-langit)"/>
      <path d="M0 96Q90 74 180 88T343 80V146H0Z" fill="#b9dd9a"/>
      <path d="M288 146C294 104 290 70 270 38L292 28C302 52 312 58 326 34L343 46V146Z" fill="#a8765c" stroke="${INK}" stroke-width="3.4" ${RL}/>
      ${canopy([
        [150, 4, 24],
        [184, 16, 28],
        [222, 30, 30],
        [340, 36, 30],
        [262, 14, 34],
        [304, 16, 34],
      ])}
      <path d="M96 128L122 108H262L282 128L270 146H96Z" fill="#ef6a72" stroke="${INK}" stroke-width="3" ${RL}/><path d="M118 116H266" stroke="#ffd98a" stroke-width="2.6"/>
      ${at(140, 84, 0.68, -4, watcher('#ffd9a0', '#7cb5dc', -1))}${at(192, 82, 0.74, 3, watcher('#fffaf2', '#8fcf9f', 1))}${at(246, 86, 0.66, 5, watcher('#8f8794', '#f7c35c', 1))}
      ${petals([
        [30, 74, 30],
        [82, 60, -40],
        [116, 34, 70],
        [164, 66, 10],
        [216, 72, -20],
        [62, 100, 60],
        [276, 98, 20],
      ])}`,
    bubble: { parts: [['きれい！', '']], x: 66, y: 34, w: 92, h: 38, tip: [120, 62] },
    note: { x: 6, y: 135 },
  },
  {
    shape: LEFT,
    back: `${HANAMI_DEFS}<rect y="135" width="190" height="180" fill="#ffe9a8"/>
      ${at(130, 254, 0.94, 0, PLATE)}
      ${at(112, 224, 0.74, -12, DANGO_ART.mini(0))}${at(146, 224, 0.74, 14, DANGO_ART.mini(0))}${at(129, 218, 0.78, 1, DANGO_ART.mini(0))}`,
    cat: {
      x: 46,
      y: 226,
      size: 150,
      wear: null,
      mood: 'idle',
      expression: 'starry',
      facing: 'right',
    },
    front: `${drop(72, 248, 0.8, 0)}${sfx('じーっ', 92, 168, 20, 6)}`,
    note: { x: 6, y: 297 },
  },
  {
    shape: RIGHT,
    back: `<rect x="160" y="124" width="190" height="200" fill="#c9e6b4"/>`,
    cat: { x: 270, y: 208, size: 196, wear: null, mood: 'happy', expression: 'laugh' },
    front: `${sfx('もぐもぐ', 186, 180, 17, -10)}
      ${at(212, 262, 0.7, 0, PLATE)}${stick(208, 254, 24)}${stick(222, 250, -32)}${stick(196, 244, -62)}
      ${at(322, 240, 0.78, 22, DANGO_ART.mini(0))}`,
    note: { x: 337, y: 313, align: 'right' },
  },
  {
    shape: HERO,
    breakout: true,
    back: `${HANAMI_DEFS}<rect y="304" width="343" height="206" fill="#ffb9c8"/>${burst(146, 412, 16, '#ffcdd8')}`,
    cat: { x: 146, y: 400, size: 216, wear: 'sanshoku', mood: 'idle', expression: 'laugh' },
    front: `${at(290, 442, 0.92, 4, watcherFront('#ffd9a0', '#7cb5dc'))}`,
    bubble: {
      parts: [
        ['花', 'はな'],
        ['より', ''],
        ['団子', 'だんご'],
        ['！', ''],
      ],
      x: 260,
      y: 352,
      w: 142,
      h: 50,
      shout: true,
    },
    note: { x: 171.5, y: 498, align: 'center' },
  },
]

/** Teman piknik yang melongo melihat dango hidup. */
function watcherFront(fur: string, robe: string): string {
  return `<path d="M-18 18C-28 34 -30 48 -29 62H29C30 48 28 34 18 18Z" fill="${robe}" stroke="${INK}" stroke-width="3" ${RL}/>${kittyHead(fur, 'kaget')}`
}

/* ---------- Mei: koi kain ---------- */

const KOI_DEFS = `<defs><linearGradient id="kn-langit" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#6fb9ee"/><stop offset="1" stop-color="#d9f0fb"/></linearGradient>${(
  [
    ['biru', '#7cc0f2', '#3f86cf'],
    ['merah', '#ffa596', '#ea6f62'],
    ['hitam', '#7d7890', '#4a4560'],
  ] as const
)
  .map(
    ([id, a, b]) =>
      `<linearGradient id="kn-${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient>`,
  )
  .join('')}</defs>`

/** Koi kain sepanjang 200, mulut bulatnya di (0, 0), ekornya melambai ke kiri. */
const koi = (fill: 'biru' | 'merah' | 'hitam', wag: number, shocked = false) => {
  const scale = (x: number, y: number) =>
    `<path d="M${x} ${y - 7}Q${x - 11} ${y} ${x} ${y + 7}" fill="none" stroke="#ffffff" stroke-width="2.8" stroke-linecap="round" opacity=".75"/>`
  return `<path d="M0 -26C-50 -33 -104 -25 -152 ${n(-13 + wag * 0.4)}L-204 ${n(-30 + wag)}L-187 ${n(wag)}L-204 ${n(28 + wag)}L-152 ${n(13 + wag * 0.4)}C-104 27 -50 33 0 26Z" fill="url(#kn-${fill})" stroke="${INK}" stroke-width="3.6" ${RL}/>
    <path d="M-2 25C-50 31 -100 26 -148 ${n(12 + wag * 0.4)}C-104 17 -50 20 -2 15Z" fill="#fff3ea"/>
    ${[-62, -84, -106, -128].map((x, i) => `${scale(x, -8 + (i > 2 ? wag * 0.2 : 0))}${i < 3 ? scale(x + 11, 6) : ''}`).join('')}
    <path d="M-42 -28Q-54 0 -42 28" fill="none" stroke="${INK}" stroke-width="2.6"/>
    <path d="M-66 18Q-78 34 -94 34Q-90 24 -84 16Z" fill="#ffd873" stroke="${INK}" stroke-width="2.6" ${RL}/>
    <circle cx="-24" cy="-6" r="11" fill="#fff" stroke="${INK}" stroke-width="2.8"/><circle cx="-22" cy="-5" r="${shocked ? 3.2 : 6.4}" fill="#2d2528"/>${shocked ? '' : '<circle cx="-24.4" cy="-7.6" r="2.3" fill="#fff"/>'}
    <ellipse rx="8.4" ry="26" fill="#fffaf0" stroke="${INK}" stroke-width="3.2"/><ellipse cx="1.4" rx="4" ry="18" fill="${shocked ? '#8f3a35' : '#e9776c'}" stroke="${INK}" stroke-width="2"/>`
}

const { cloud } = KOI_ART

const rope = (d: string) =>
  `<path d="${d}" fill="none" stroke="${INK}" stroke-width="5.4" ${RL}/><path d="${d}" fill="none" stroke="#ffe2a0" stroke-width="2.4" ${RL}/>`

export const tango = (): StoryPanel[] => [
  {
    shape: TOP,
    back: `${KOI_DEFS}<rect width="343" height="146" fill="url(#kn-langit)"/>
      ${cloud(44, 80, 1)}
      <path d="M0 112Q60 84 130 104Q220 78 343 104V146H0Z" fill="#8fcb88"/>
      <path d="M306 146V8" stroke="${INK}" stroke-width="10" stroke-linecap="round"/><path d="M306 146V8" stroke="#e8c08a" stroke-width="4.6" stroke-linecap="round"/>
      <circle cx="306" cy="8" r="8" fill="#ffd873" stroke="${INK}" stroke-width="2.8"/>
      ${at(298, 30, 0.6, 4, koi('hitam', 9))}${at(298, 59, 0.52, 2, koi('merah', -8))}${at(298, 84, 0.44, 5, koi('biru', 7))}`,
    cat: {
      x: 176,
      y: 96,
      size: 108,
      wear: null,
      mood: 'idle',
      expression: 'starry',
      facing: 'right',
    },
    bubble: { parts: [['こいのぼり！', '']], x: 78, y: 36, w: 124, h: 44, tip: [146, 66] },
    note: { x: 6, y: 135 },
  },
  {
    shape: LEFT,
    back: `${KOI_DEFS}<rect y="135" width="190" height="180" fill="url(#kn-langit)"/>
      
      <path d="M20 320V140" stroke="${INK}" stroke-width="13" stroke-linecap="round"/><path d="M20 320V140" stroke="#e8c08a" stroke-width="6.6" stroke-linecap="round"/><path d="M18 150V310" stroke="#fff0d0" stroke-width="2" opacity=".8"/>
      ${rope('M22 206Q38 200 44 214Q48 224 56 220')}<path d="M56 220l7 -5M56 220l8 1M56 220l5 6" stroke="${INK}" stroke-width="2.4" stroke-linecap="round"/>
      ${at(82, 236, 0.86, -157, `<g transform="scale(1 -1)">${koi('biru', 10, true)}</g>`)}
      ${rope('M80 236Q70 240 66 232')}<path d="M66 232l-7 -3M66 232l-7 3M66 232l-3 -7" stroke="${INK}" stroke-width="2.4" stroke-linecap="round"/>`,
    front: `${sfx('ぷつん', 40, 180, 24, -8, '#e2503f')}${drop(98, 200, 0.9, 26)}`,
    note: { x: 6, y: 297 },
  },
  {
    shape: RIGHT,
    back: `${KOI_DEFS}<rect x="160" y="124" width="190" height="200" fill="#ffe08a"/>
      ${at(338, 164, 0.62, 14, koi('biru', -8))}
      ${rope('M334 176C342 204 330 206 318 226')}`,
    cat: {
      x: 278,
      y: 236,
      size: 158,
      wear: null,
      mood: 'wave',
      expression: 'fired',
      facing: 'right',
    },
    bubble: {
      parts: [
        ['待', 'ま'],
        ['って！', ''],
      ],
      x: 230,
      y: 178,
      w: 78,
      h: 40,
      shout: true,
    },
    note: { x: 337, y: 313, align: 'right' },
  },
  {
    shape: HERO,
    breakout: true,
    back: `${KOI_DEFS}<rect y="304" width="343" height="206" fill="#7cc4f0"/>${burst(158, 404, 16, '#93d0f5')}
      <path d="M0 474Q90 452 180 468T343 460V510H0Z" fill="#8fcb88"/>`,
    cat: { x: 158, y: 398, size: 240, wear: 'koinobori', mood: 'idle', expression: 'laugh' },
    bubble: { parts: [['わーい！', '']], x: 56, y: 352, w: 92, h: 42, shout: true },
    note: { x: 171.5, y: 498, align: 'center' },
  },
]
