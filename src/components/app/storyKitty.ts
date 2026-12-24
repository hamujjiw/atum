import { INK, RL } from './storyArt'

/** Kucing kecil pemeran pembantu di komik event. */
export type KittyMood = 'senang' | 'bingung' | 'ssst' | 'kaget'

/** Bentuk kepala kucing kecil, pusatnya di (0, 0). */
export const HEAD = `M-31 3C-33 -13 -31 -30 -26 -40L-11 -28Q0 -30 11 -28L26 -40C31 -30 33 -13 31 3C31 21 17 28 0 28C-17 28 -31 21 -31 3Z`
const EARS = `<path d="M-26 -23L-23.6 -32.6L-15.4 -26ZM26 -23L23.6 -32.6L15.4 -26Z" fill="#f7a8b8"/>`

const dot = (x: number, look = 0) =>
  `<ellipse cx="${x}" cy="1" rx="4" ry="5" fill="#2d2528"/><circle cx="${x - 1.2 + look}" cy="-1" r="1.7" fill="#fff"/>`

const KITTY_FACE: Record<KittyMood, string> = {
  senang: `<path d="M-17 3Q-12.4 -4 -8 3M8 3Q12.4 -4 17 3" fill="none" stroke="${INK}" stroke-width="2.6" stroke-linecap="round"/><path d="M-4 8H4Q3.6 15 0 15Q-3.6 15 -4 8Z" fill="#8f3a35" stroke="${INK}" stroke-width="1.8" ${RL}/>`,
  bingung: `${dot(-11, 2.4)}${dot(13, 2.4)}<path d="M-17 -9L-8 -11.6M18 -11.6L9 -9" stroke="${INK}" stroke-width="2.2" stroke-linecap="round"/><ellipse cx="1" cy="12" rx="2.6" ry="3.2" fill="#8f3a35" stroke="${INK}" stroke-width="1.8"/>`,
  ssst: `<path d="M-17 1Q-12.4 6 -8 1M8 1Q12.4 6 17 1" fill="none" stroke="${INK}" stroke-width="2.6" stroke-linecap="round"/><circle cy="11" r="2.2" fill="#8f3a35" stroke="${INK}" stroke-width="1.6"/>`,
  kaget: `<circle cx="-12" cy="0" r="6.4" fill="#fff" stroke="${INK}" stroke-width="2"/><circle cx="12" cy="0" r="6.4" fill="#fff" stroke="${INK}" stroke-width="2"/><circle cx="-12" cy="0" r="2.4" fill="#2d2528"/><circle cx="12" cy="0" r="2.4" fill="#2d2528"/><ellipse cy="14" rx="4" ry="5.4" fill="#8f3a35" stroke="${INK}" stroke-width="1.8"/>`,
}

export const kittyHead = (fur: string, mood: KittyMood) =>
  `<path d="${HEAD}" fill="${fur}" stroke="${INK}" stroke-width="3" ${RL}/>${EARS}<ellipse cx="-19" cy="10" rx="4.4" ry="2.8" fill="#f28fa0" opacity=".65"/><ellipse cx="19" cy="10" rx="4.4" ry="2.8" fill="#f28fa0" opacity=".65"/>${KITTY_FACE[mood]}`
