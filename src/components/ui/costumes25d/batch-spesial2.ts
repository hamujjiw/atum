import {
  INK,
  PAW_SHAPE,
  RL,
  clamp,
  crownYAt,
  drawNightBackdropStars,
  f,
  f2,
  floorRing,
  fourStar,
  lerp,
  quadPt,
  renderPawFill,
} from './helpers'
import type { Costume25DBatch, Costume25DContext, Costume25DEntry, Costume25DSlots } from './types'

const GOLD_MATTE_DEF = `
  <linearGradient id="gold-matte" x1="18%" y1="0%" x2="82%" y2="100%">
    <stop offset="0%" stop-color="#f2dc9b" />
    <stop offset="50%" stop-color="#dcb554" />
    <stop offset="100%" stop-color="#b28228" />
  </linearGradient>
`

const NEKO_MASK_D =
  'M-14.6 -5.2 C-16.4 -11.4 -15.0 -18.8 -11.2 -20.6 C-7.8 -18.8 -5.4 -14.8 -4.0 -12.0 Q0 -13.0 4.0 -12.0 C5.4 -14.8 7.8 -18.8 11.2 -20.6 C15.0 -18.8 16.4 -11.4 14.6 -5.2 C18.2 -1.2 18.8 5.4 15.6 9.8 C12.0 13.8 5.8 14.8 0 14.2 C-5.8 14.8 -12.0 13.8 -15.6 9.8 C-18.8 5.4 -18.2 -1.2 -14.6 -5.2 Z'

const MOMIJI_D =
  'M0 3.2 L-1.6 3.6 L-4.8 4.8 L-3.2 1.8 L-4.4 1.0 L-8.4 0.2 L-4.6 -1.8 L-5.2 -2.8 L-6.8 -6.4 L-2.8 -4.0 L-2.0 -5.2 L0 -9.8 L2.0 -5.2 L2.8 -4.0 L6.8 -6.4 L5.2 -2.8 L4.6 -1.8 L8.4 0.2 L4.4 1.0 L3.2 1.8 L4.8 4.8 L1.6 3.6 Z'

const GINKGO_D =
  'M0 3.8 C-1.8 1.4 -5.4 -0.4 -7.0 -3.4 C-7.4 -5.8 -4.4 -7.8 -1.8 -6.4 C-0.8 -5.8 -0.2 -4.6 0 -3.6 C0.2 -4.6 0.8 -5.8 1.8 -6.4 C4.4 -7.8 7.4 -5.8 7.0 -3.4 C5.4 -0.4 1.8 1.4 0 3.8 Z'

const K_BASKET_D =
  'M-8.6 -2.2 H8.6 C10.4 1.6 9.8 7.8 6.4 10.6 C3.0 12.2 -3.0 12.2 -6.4 10.6 C-9.8 7.8 -10.4 1.6 -8.6 -2.2 Z'
const K_CLOTH_D =
  'M-6.4 -2.2 L-8.6 -8.2 Q-4.6 -11.0 -1.8 -8.6 Q0 -11.2 1.8 -8.6 Q4.6 -11.0 8.6 -8.2 L6.4 -2.2 Z'
const BUNKO_WING_D =
  'M0 -8.2 C-16.5 -19.2 -38.5 -18.5 -46.8 -5.4 C-50.8 1.2 -48.6 10.6 -39.4 14.8 C-28.4 19.6 -13.2 14.6 0 7.8 Z'
const BUNKO_WING_UNDER_D =
  'M0 -3.2 C-16.0 -11.4 -37.2 -10.8 -45.2 0.4 C-48.6 5.6 -46.2 13.4 -37.6 16.8 C-27.0 20.8 -12.6 16.4 0 10.4 Z'

const MAC_TOP_D =
  'M-8.6 -1.8 C-8.8 -7.8 -4.4 -9.8 0 -9.8 C4.4 -9.8 8.8 -7.8 8.6 -1.8 Q0 -0.4 -8.6 -1.8 Z'
const MAC_BOT_D = 'M-8.4 2.4 Q0 3.8 8.4 2.4 C8.2 7.4 4.2 9.2 0 9.2 C-4.2 9.2 -8.2 7.4 -8.4 2.4 Z'
const MAC_CREAM_D =
  'M-9.0 -1.6 Q0 0.2 9.0 -1.6 C9.6 0.2 9.6 1.6 8.8 2.6 Q0 4.4 -8.8 2.6 C-9.6 1.6 -9.6 0.2 -9.0 -1.6 Z'
const LACE_FRILL_D =
  'M-6 -10.4 C-13.5 -16.8 -22.5 -17.6 -29.2 -13.2 C-34.0 -16.4 -40.2 -13.6 -40.8 -8.2 C-45.6 -8.0 -48.0 -2.4 -45.2 2.2 C-47.8 6.8 -44.8 12.4 -39.4 12.2 C-38.4 17.0 -32.2 19.2 -27.2 16.0 C-20.4 19.6 -12.6 17.6 -6 11.6 Z'
const BUSTLE_OUTER_D =
  'M0 -6.2 C-13.0 -16.0 -30.8 -15.4 -39.6 -4.6 C-44.0 0.8 -42.4 10.2 -34.2 13.6 C-24.2 17.8 -11.4 13.0 0 7.0 Z'
const BUSTLE_INNER_D =
  'M-2.2 -2.4 C-12.2 -9.4 -26.2 -9.0 -32.8 -1.4 C-36.0 2.2 -34.4 8.0 -28.0 10.2 C-20.2 12.8 -9.8 9.0 -1.8 4.2 Z'
const PETER_PAN_L =
  'M-1.0 -0.2 C-7.5 -2.6 -16.8 -3.0 -22.8 -0.2 C-26.2 1.8 -25.4 6.2 -21.8 7.8 C-21.0 10.6 -17.2 11.8 -14.2 10.6 C-12.0 12.6 -7.8 12.4 -5.8 10.0 C-3.2 10.4 -1.0 8.2 -0.2 5.4 Z'
const PETER_PAN_R =
  'M1.0 -0.2 C7.5 -2.6 16.8 -3.0 22.8 -0.2 C26.2 1.8 25.4 6.2 21.8 7.8 C21.0 10.6 17.2 11.8 14.2 10.6 C12.0 12.6 7.8 12.4 5.8 10.0 C3.2 10.4 1.0 8.2 0.2 5.4 Z'

const NATSUME_D = 'M-6.4 -2.2 C-7.2 -6.8 -5.2 -9.8 0 -10.2 C5.2 -9.8 7.2 -6.8 6.4 -2.2 Z'
const SHIFUKU_D =
  'M-8.0 -2.4 Q0 -0.6 8.0 -2.4 C10.0 1.4 9.2 7.6 5.8 10.2 C2.6 11.8 -2.6 11.8 -5.8 10.2 C-9.2 7.6 -10.0 1.4 -8.0 -2.4 Z'
const KUSHI_SPINE_D =
  'M-14.2 1.2 C-14.8 -7.4 -7.8 -12.0 0 -12.2 C7.8 -12.0 14.8 -7.4 14.2 1.2 Q0 -1.6 -14.2 1.2 Z'

const GAMA_BODY_D =
  'M-7.0 -3.4 Q0 -4.8 7.0 -3.4 C10.4 0.6 9.8 7.6 5.6 9.8 C2.4 11.2 -2.4 11.2 -5.6 9.8 C-9.8 7.6 -10.4 0.6 -7.0 -3.4 Z'
const GAMA_FRAME_D =
  'M-7.4 -2.8 C-7.2 -5.8 -3.8 -6.6 0 -6.6 C3.8 -6.6 7.2 -5.8 7.4 -2.8 Q0 -4.2 -7.4 -2.8 Z'
const TIPPET_WRAP_D =
  'M-24.2 -1.8 C-26.8 2.2 -22.2 8.4 -12.6 10.2 Q0 12.2 12.6 10.2 C22.2 8.4 26.8 2.2 24.2 -1.8 Q11.4 2.4 0 2.6 Q-11.4 2.4 -24.2 -1.8 Z'

const YUKA_HOTARU: readonly (readonly [number, number, number, number])[] = [
  [26, 92, 0.4, 1.0],
  [214, 78, 2.5, 0.92],
  [202, 148, 4.6, 0.84],
]

const DING_SNOW: readonly (readonly [number, number, number, number, number, number])[] = [
  [-106, 0.1, 0.068, 12, 5.2, 0.7],
  [108, 0.46, 0.062, 11, 4.6, 2.6],
  [-22, 0.8, 0.074, 9, 4.0, 4.4],
]

const DING_RIM_HALF: readonly (readonly [number, number, number])[] = [
  [-0.58, 53.5, 7.6],
  [-0.72, 48.2, 8.0],
  [-0.84, 39.6, 8.3],
  [-0.94, 28.4, 8.5],
  [-0.99, 15.8, 8.6],
  [-1.01, 2.4, 8.6],
  [-0.99, -11.2, 8.5],
  [-0.93, -24.0, 8.4],
  [-0.84, -35.6, 8.1],
  [-0.71, -42.8, 7.8],
  [-0.55, -47.4, 7.5],
  [-0.41, -49.8, 7.2],
  [-0.27, -51.2, 7.0],
  [-0.13, -52.0, 7.0],
]

const DING_RIM_SPECS: readonly (readonly [number, number, number])[] = [
  ...DING_RIM_HALF,
  [0.0, -52.2, 7.1],
  ...[...DING_RIM_HALF]
    .reverse()
    .map(([ux, dy, r]): readonly [number, number, number] => [-ux, dy, r]),
]

const DING_TUFT_IDXS: readonly number[] = [3, 6, 9, 12, 14, 16, 19, 22, 25]
const DING_NORDIC_XS: readonly number[] = [-28, -14, 0, 14, 28]
const DING_CUFF_US: readonly number[] = [0.02, 0.18, 0.34, 0.5, 0.66, 0.82, 0.98]

const PARF_FLOATERS: readonly (readonly [
  number,
  number,
  number,
  number,
  string,
  string,
  'heart' | 'petal',
  number,
])[] = [
  [-104, 0.12, 0.062, 11, '#f29eb3', '#c86a82', 'heart', 0.8],
  [106, 0.48, 0.058, 10, '#edd084', '#b8943c', 'petal', 2.4],
  [-26, 0.82, 0.066, 9, '#a8cfb0', '#6d9976', 'petal', 4.5],
]

const MAT_LEAVES: readonly (readonly [number, number, number, number, string, string, number])[] = [
  [-106, 0.16, 0.056, 11, '#7aa66a', '#4c7540', 0.9],
  [108, 0.6, 0.052, 10, '#94b878', '#5e8246', 3.1],
]

const MOMI_FLOATERS: readonly (readonly [
  number,
  number,
  number,
  number,
  string,
  string,
  'momiji' | 'ginkgo',
  number,
  number,
])[] = [
  [-104, 0.14, 0.056, 12, '#cf4a34', '#8a2719', 'momiji', 0.66, 0.7],
  [106, 0.52, 0.052, 11, '#de7a32', '#994916', 'momiji', 0.62, 2.8],
  [38, 0.84, 0.058, 10, '#ecc66a', '#a87d24', 'ginkgo', 0.68, 4.9],
]

const PARF_VANILLA_FLOWER = `<g transform="translate(5.8 2.0) scale(0.86)">${[0, 72, 144, 216, 288]
  .map(
    (deg) =>
      `<circle cx="${f2(Math.cos((deg * Math.PI) / 180) * 1.9)}" cy="${f2(Math.sin((deg * Math.PI) / 180) * 1.9)}" r="1.45" fill="#fbf4ea" stroke="${INK}" stroke-width="0.65"/>`,
  )
  .join('')}<circle cx="0" cy="0" r="1.15" fill="#e5be62"/></g>`

const MAT_COMB_TEETH = (() => {
  let ol = ''
  let fill = ''
  for (let i = -4; i <= 4; i++) {
    const tx = i * 2.75
    const y0 = -0.2 + i * i * 0.045
    const y1 = 3.0 - Math.abs(i) * 0.14
    ol += `<line x1="${f2(tx)}" y1="${f2(y0)}" x2="${f2(tx)}" y2="${f2(y1)}" stroke="${INK}" stroke-width="2.6" stroke-linecap="round"/>`
    fill += `<line x1="${f2(tx)}" y1="${f2(y0)}" x2="${f2(tx)}" y2="${f2(y1)}" stroke="#e0bc60" stroke-width="1.15" stroke-linecap="round"/>`
  }
  return { ol, fill }
})()

interface CustomSleeveSpec {
  sleeve: string
  shade: string
  seam: string
  tube: string
  openEdge: string
  olExtra?: string
  pawFill?: string
  detail: string
}

const FUR_CUFF_PUFFS: readonly (readonly [number, number, number])[] = [
  [-8.0, 9.4, 4.1],
  [-2.7, 10.7, 4.5],
  [2.7, 10.7, 4.5],
  [8.0, 9.4, 4.1],
]

const LACE_CUFF_PUFFS: readonly (readonly [number, number, number])[] = [
  [-7.6, 10.0, 3.3],
  [-2.5, 11.2, 3.6],
  [2.5, 11.2, 3.6],
  [7.6, 10.0, 3.3],
]

const YUKA_SLEEVE: CustomSleeveSpec = {
  sleeve: 'url(#yuka-indigo)',
  shade: '#0d1629',
  seam: '#496596',
  tube: 'M-10.6 -3.5 C-15.4 4.0 -17.6 11.2 -14.2 14.8 C-9.8 17.6 -1.4 15.8 10.2 12.0 C11.4 9.2 11.4 4.4 10.2 -3.5 C9.4 -9.2 -9.4 -9.2 -10.6 -3.5 Z',
  openEdge: 'M-11.0 3 C-12.8 8.0 -12.6 11.6 -10.8 14.0 C-9.4 15.8 -8 18.8 0 19.8',
  detail: `
    <path d="M-12.6 12.6 Q-1.5 16.6 9.8 11.4 L9.2 13.8 Q-1.5 18.4 -12.0 14.8 Z" fill="url(#yuka-sky)" stroke="${INK}" stroke-width="1.1" ${RL}/>
    <path d="M-14.2 9.2 Q-1.8 13.0 10.6 7.8 L10.2 12.0 Q-1.4 15.8 -14.2 14.8 Z" fill="#182745"/>
    <path d="M-14.8 9.0 Q-1.8 12.8 10.6 7.8" fill="none" stroke="#e86c5a" stroke-width="1.45" ${RL}/>
    <path d="M-14.2 11.4 Q-1.8 15.0 10.4 10.2" fill="none" stroke="#f2dc9b" stroke-width="1.0" stroke-dasharray="2.4 2.0" ${RL} opacity="0.88"/>
    <path d="M-14.2 14.8 C-9.8 17.6 -1.4 15.8 10.2 12.0" fill="none" stroke="${INK}" stroke-width="1.3" ${RL}/>
    <circle cx="-7.2" cy="3.6" r="1.45" fill="#f7efe2" opacity="0.82"/>
    <circle cx="-11.0" cy="6.4" r="0.95" fill="#9eb0e2" opacity="0.78"/>
    <circle cx="1.8" cy="3.8" r="1.1" fill="#f7efe2" opacity="0.70"/>`,
}

const DING_SLEEVE: CustomSleeveSpec = {
  sleeve: 'url(#ding-parka)',
  shade: '#182838',
  seam: '#6f92b3',
  tube: 'M-10.8 -3.5 C-12.6 3.6 -12.0 8.2 -10.2 10.6 Q0 12.6 10.2 10.6 C12.0 8.2 12.6 3.6 10.8 -3.5 C9.8 -9.4 -9.8 -9.4 -10.8 -3.5 Z',
  openEdge: 'M-10.4 3 C-11.0 7.4 -10.2 10.2 -9.0 12.0 C-9.0 14.2 -8 18.8 0 19.8',
  olExtra: FUR_CUFF_PUFFS.map(
    ([cx, cy, r]) =>
      `<circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="${INK}" stroke-width="7.2"/>`,
  ).join(''),
  pawFill: `<path d="${PAW_SHAPE}" fill="url(#ding-berry)"/>
    <g clip-path="url(#arm-clip)">
      <path d="M-9.5 13.4 Q0 15.6 9.5 13.4" fill="none" stroke="#f4ead8" stroke-width="1.35" stroke-dasharray="2.1 2.0" stroke-linecap="round" opacity="0.88"/>
      <path d="M-8.8 14.8 Q-4.6 15.2 -3.6 18.0" fill="none" stroke="#691a24" stroke-width="1.25" stroke-linecap="round" opacity="0.72"/>
      <path d="M9.4 13.0 Q4.2 14.4 0.8 16.4" fill="none" stroke="#691a24" stroke-width="2.0" stroke-linecap="round" opacity="0.35"/>
    </g>`,
  detail: `
    <path d="M-10.6 0.6 Q0 2.8 10.6 0.6 M-11.2 4.8 Q0 7.0 11.2 4.8" fill="none" stroke="#203245" stroke-width="1.2" stroke-linecap="round" opacity="0.68"/>
    <path d="M-10.0 1.8 Q0 3.9 10.0 1.8 M-10.4 6.0 Q0 8.1 10.4 6.0" fill="none" stroke="#7598b8" stroke-width="0.95" stroke-linecap="round" opacity="0.30"/>
    ${FUR_CUFF_PUFFS.map(([cx, cy, r]) => `<circle cx="${cx}" cy="${cy}" r="${r}" fill="url(#ding-fur)"/>`).join('')}
    <path d="M-11.2 10.4 Q-7.6 14.0 -3.2 13.3 Q0 15.8 3.2 13.3 Q7.6 14.0 11.2 10.4" fill="none" stroke="#c8b69c" stroke-width="2.1" ${RL}/>
    <path d="M-11.4 10.7 Q-7.6 14.4 -3.2 13.6 Q0 16.2 3.2 13.6 Q7.6 14.4 11.4 10.7" fill="none" stroke="${INK}" stroke-width="1.25" ${RL}/>
    <path d="M-8.0 6.8 Q-2.6 5.6 2.6 6.8 Q6.4 5.9 9.0 7.4" fill="none" stroke="#c8b69c" stroke-width="1.15" stroke-linecap="round" opacity="0.72"/>`,
}

const PARF_SLEEVE: CustomSleeveSpec = {
  sleeve: 'url(#parf-pink)',
  shade: '#8d3a51',
  seam: '#b55670',
  tube: 'M-10.8 -3.6 C-15.2 0.8 -14.8 6.8 -10.6 9.8 Q0 12.2 10.6 9.8 C14.8 6.8 15.2 0.8 10.8 -3.6 C9.6 -9.4 -9.6 -9.4 -10.8 -3.6 Z',
  openEdge: 'M-10.2 3.2 C-10.8 7.6 -10.0 10.2 -8.8 12.0 C-8.8 14.2 -8 18.8 0 19.8',
  olExtra: LACE_CUFF_PUFFS.map(
    ([cx, cy, r]) =>
      `<circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="${INK}" stroke-width="6.8"/>`,
  ).join(''),
  detail: `
    <path d="M-5.8 -4.4 Q-7.2 1.2 -5.4 6.2 M0 -5.0 Q0 1.0 0 6.8 M5.8 -4.4 Q7.2 1.2 5.4 6.2" fill="none" stroke="#b85670" stroke-width="0.95" stroke-linecap="round" opacity="0.52"/>
    <path d="M-9.8 2.4 Q0 5.0 9.8 2.4" fill="none" stroke="#f7c4d0" stroke-width="0.9" stroke-linecap="round" opacity="0.42"/>
    ${LACE_CUFF_PUFFS.map(([cx, cy, r]) => `<circle cx="${cx}" cy="${cy}" r="${r}" fill="url(#parf-cream)"/>`).join('')}
    <path d="M-10.2 8.2 Q0 10.6 10.2 8.2 L9.6 11.4 Q0 14.0 -9.6 11.4 Z" fill="url(#parf-cream)"/>
    <path d="M-10.6 10.8 Q-7.6 13.8 -3.0 13.2 Q0 15.4 3.0 13.2 Q7.6 13.8 10.6 10.8" fill="none" stroke="${INK}" stroke-width="1.25" ${RL}/>
    <path d="M-10.2 8.2 Q0 10.6 10.2 8.2" fill="none" stroke="#6b4235" stroke-width="1.65" stroke-linecap="round"/>
    <path d="M-8.8 8.5 Q0 10.8 8.8 8.5" fill="none" stroke="#e9cb86" stroke-width="0.7" stroke-dasharray="1.8 1.8" stroke-linecap="round" opacity="0.86"/>
    <circle cx="-6.8" cy="11.2" r="0.65" fill="#d3bca2"/>
    <circle cx="-2.2" cy="12.2" r="0.65" fill="#d3bca2"/>
    <circle cx="2.2" cy="12.2" r="0.65" fill="#d3bca2"/>
    <circle cx="6.8" cy="11.2" r="0.65" fill="#d3bca2"/>
    <circle cx="0" cy="9.6" r="1.45" fill="#c9415f" stroke="${INK}" stroke-width="0.7"/>
    <circle cx="-3.6" cy="9.2" r="0.95" fill="#c9415f" opacity="0.88"/>
    <circle cx="3.6" cy="9.2" r="0.95" fill="#c9415f" opacity="0.88"/>`,
}

const MAT_SLEEVE: CustomSleeveSpec = {
  sleeve: 'url(#mat-green)',
  shade: '#182b15',
  seam: '#2e4c29',
  tube: 'M-10.6 -3.5 C-14.8 3.6 -16.4 10.6 -13.4 14.0 C-8.8 16.4 -1.0 15.2 10.4 11.8 C11.4 9.0 11.4 4.2 10.4 -3.5 C9.4 -9.2 -9.4 -9.2 -10.6 -3.5 Z',
  openEdge: 'M-10.8 3.2 C-12.6 8.0 -12.4 11.4 -10.6 13.8 C-9.2 15.6 -8 18.8 0 19.8',
  detail: `
    <path d="M-6.4 -3.2 L-8.6 8.2 M-0.8 -3.8 L-1.8 8.8 M4.8 -3.2 L4.6 7.4" fill="none" stroke="#2c4727" stroke-width="0.85" stroke-linecap="round" opacity="0.42"/>
    <path d="M-11.2 4.0 Q-1.2 6.8 10.6 2.8" fill="none" stroke="#76a16c" stroke-width="0.85" stroke-linecap="round" opacity="0.28"/>
    <path d="M-14.0 9.4 Q-1.8 13.0 10.6 7.8 L10.2 12.0 Q-1.2 15.8 -13.4 14.0 Z" fill="url(#mat-ivory)" stroke="${INK}" stroke-width="1.25" ${RL}/>
    <path d="M-14.0 9.4 Q-1.8 13.0 10.6 7.8" fill="none" stroke="#243c20" stroke-width="1.65" ${RL}/>
    <path d="M-13.2 11.4 Q-1.6 14.8 10.2 9.8" fill="none" stroke="#2b4726" stroke-width="0.9" stroke-dasharray="2.2 2.2" stroke-linecap="round" opacity="0.72"/>
    <path d="M-13.0 13.2 Q-1.4 16.0 9.8 11.4" fill="none" stroke="#d8b970" stroke-width="0.8" stroke-linecap="round" opacity="0.78"/>`,
}

const MOMI_SLEEVE: CustomSleeveSpec = {
  sleeve: 'url(#momi-russet)',
  shade: '#331209',
  seam: '#4a2114',
  tube: 'M-10.8 -3.6 C-15.6 3.8 -17.6 11.4 -14.2 14.8 C-9.2 17.4 -0.8 15.6 10.6 12.0 C11.6 9.0 11.6 4.0 10.6 -3.6 C9.4 -9.4 -9.6 -9.4 -10.8 -3.6 Z',
  openEdge: 'M-11.0 3.2 C-13.2 8.2 -13.0 11.8 -11.0 14.4 C-9.4 16.2 -8 18.8 0 19.8',
  detail: `
    <path d="M-8.6 -0.8 L-6.2 2.2 L-3.8 -0.8 M-9.6 4.2 L-7.2 7.2 L-4.8 4.2 M-1.4 -1.8 L1.0 1.2 L3.4 -1.8 M-2.2 3.2 L0.2 6.2 L2.6 3.2 M5.4 -1.2 L7.6 1.6 L9.4 -1.0" fill="none" stroke="#f4e4c8" stroke-width="1.05" stroke-linecap="round" stroke-linejoin="round" opacity="0.62"/>
    <path d="M-7.2 2.4 L-7.6 5.2 M0.2 1.4 L0 4.2" fill="none" stroke="#e4c26e" stroke-width="0.7" stroke-linecap="round" opacity="0.58"/>
    <path d="M-11.4 -2.2 Q-0.6 2.0 10.6 -2.6 L10.0 -5.4 Q-0.6 -1.6 -10.8 -5.0 Z" fill="url(#momi-chestnut)" stroke="${INK}" stroke-width="1.05" ${RL}/>
    <path d="M-10.8 -2.8 Q-0.6 1.2 10.0 -3.2" fill="none" stroke="#e4c06c" stroke-width="0.85" stroke-linecap="round"/>
    <path d="M-14.8 9.8 Q-1.8 13.8 10.8 8.0 L10.2 12.4 Q-1.4 16.6 -14.2 14.8 Z" fill="url(#momi-ivory)" stroke="${INK}" stroke-width="1.25" ${RL}/>
    <path d="M-14.8 9.8 Q-1.8 13.8 10.8 8.0" fill="none" stroke="#8a2419" stroke-width="1.75" ${RL}/>
    <path d="M-14.0 12.0 Q-1.6 15.6 10.4 10.2" fill="none" stroke="#d9b252" stroke-width="0.95" stroke-dasharray="2.2 2.0" stroke-linecap="round" opacity="0.86"/>
    <path d="M-13.6 13.8 Q-1.4 16.8 9.8 11.8" fill="none" stroke="#9e2f22" stroke-width="0.8" stroke-linecap="round" opacity="0.72"/>`,
}

/** Siluet badan persis prototipe spesial batch 2 (`shoulderDelta = 1.8`, bahu `y = 168.5`). */
function makeBatchBodySil(shoulderHalf: number, absS: number, hemBase: number): string {
  const bW = shoulderHalf + 1.8
  const hemW = hemBase * (1 - 0.1 * absS)
  return `M${f(120 - bW)} 168.5 C${f(120 - bW - 2.6)} 188 ${f(120 - hemW)} 203 ${f(120 - hemW)} 214.5 C${f(120 - hemW)} 220.8 ${f(120 - 30)} 222.4 120 222.4 C${f(120 + 30)} 222.4 ${f(120 + hemW)} 220.8 ${f(120 + hemW)} 214.5 C${f(120 + hemW)} 203 ${f(120 + bW + 2.6)} 188 ${f(120 + bW)} 168.5 Z`
}

function renderCustomSleevePair(
  ctx: Costume25DContext,
  cfg: CustomSleeveSpec,
): Pick<Costume25DSlots, 'armOl' | 'armFar' | 'armNear'> {
  const { yawRad, s, absS, shoulderHalf, breath, patActive, patElapsed, palette } = ctx
  const buildSide = (side: -1 | 1, lift: number) => {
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

    const ol = `<g transform="${tf}"><path d="${PAW_SHAPE}" fill="none" stroke="${INK}" stroke-width="7.2" ${RL}/><path d="${cfg.tube}" fill="none" stroke="${INK}" stroke-width="7.2" ${RL}/>${cfg.olExtra ?? ''}</g>`
    const pawFill = cfg.pawFill ?? renderPawFill(palette, side)
    const fill = `<g transform="${tf}">${pawFill}<circle cx="-1" cy="-2" r="10.4" fill="${cfg.sleeve}"/><path d="${cfg.tube}" fill="${cfg.sleeve}"/>${cfg.detail}${armShade ? `<path d="${cfg.tube}" fill="${cfg.shade}" opacity="${f2(armShade)}"/>` : ''}${edgeOp > 0.04 ? `<path d="${cfg.openEdge}" fill="none" stroke="${INK}" stroke-width="1.75" ${RL} opacity="${f2(edgeOp)}"/>` : ''}</g>`

    const sx1 = 120 + side * (shoulderHalf - 9.5) + s * 1.4
    const sx2 = 120 + side * (shoulderHalf + 2.5) + s * 1.4
    const seam = `<path d="M${f(sx1)} 174 Q${f((sx1 + sx2) * 0.5 - side * 1.5)} 183.5 ${f(sx2)} 188" fill="none" stroke="${cfg.seam}" stroke-width="1.2" stroke-linecap="round" opacity="0.56" />`
    return { isFar, ol, fill, seam }
  }

  const left = buildSide(-1, ctx.armLiftL)
  const right = buildSide(1, ctx.armLiftR)
  return {
    armOl: left.ol + right.ol,
    armFar: (left.isFar ? left.fill : '') + (right.isFar ? right.fill : ''),
    armNear:
      (!left.isFar ? left.fill + left.seam : '') + (!right.isFar ? right.fill + right.seam : ''),
  }
}

function asagaoBlossom(
  x: number,
  y: number,
  sc: number,
  petalFill: string,
  rayCol: string,
  centerCol: string,
  rot = 0,
  outline = false,
): string {
  let d = ''
  let rays = ''
  for (let i = 0; i < 5; i++) {
    const a0 = ((i * 72 - 90) * Math.PI) / 180
    const aMid = ((i * 72 + 36 - 90) * Math.PI) / 180
    const a1 = (((i + 1) * 72 - 90) * Math.PI) / 180
    const rIn = 4.6
    const rOut = 6.2
    const x0 = Math.cos(a0) * rIn
    const y0 = Math.sin(a0) * rIn
    const cx1 = Math.cos(a0 + 0.34) * rOut
    const cy1 = Math.sin(a0 + 0.34) * rOut
    const cx2 = Math.cos(a1 - 0.34) * rOut
    const cy2 = Math.sin(a1 - 0.34) * rOut
    const x1 = Math.cos(a1) * rIn
    const y1 = Math.sin(a1) * rIn
    d +=
      (i === 0 ? `M${f2(x0)} ${f2(y0)} ` : '') +
      `C${f2(cx1)} ${f2(cy1)} ${f2(cx2)} ${f2(cy2)} ${f2(x1)} ${f2(y1)} `
    const rx = Math.cos(aMid) * 4.5
    const ry = Math.sin(aMid) * 4.5
    const lx = Math.cos(aMid - 0.42) * 1.45
    const ly = Math.sin(aMid - 0.42) * 1.45
    const kx = Math.cos(aMid + 0.42) * 1.45
    const ky = Math.sin(aMid + 0.42) * 1.45
    rays += `M0 0 L${f2(lx)} ${f2(ly)} L${f2(rx)} ${f2(ry)} L${f2(kx)} ${f2(ky)} Z `
  }
  d += 'Z'
  return `<g transform="translate(${f(x)} ${f(y)}) rotate(${f(rot)}) scale(${f2(sc)})">
    <path d="${d}" fill="${petalFill}"${outline ? ` stroke="${INK}" stroke-width="1.25" ${RL}` : ''}/>
    <path d="${rays}" fill="${rayCol}" opacity="0.92"/>
    <circle cx="0" cy="0" r="1.55" fill="${centerCol}"/>
    ${outline ? '<circle cx="-0.45" cy="-0.45" r="0.45" fill="#f7efe2"/>' : ''}
  </g>`
}

function tsumamiBlossom(
  x: number,
  y: number,
  sc: number,
  petalFill: string,
  centerCol: string,
  rot = 0,
): string {
  let petals = ''
  for (let i = 0; i < 5; i++) {
    const deg = i * 72 + rot
    petals += `<g transform="rotate(${f(deg)})">
      <path d="M0 0 C-2.5 -1.4 -3.1 -4.8 0 -6.4 C3.1 -4.8 2.5 -1.4 0 0 Z" fill="${petalFill}" stroke="${INK}" stroke-width="1.1" ${RL}/>
      <path d="M0 -1.0 V-4.6" fill="none" stroke="#f7efe2" stroke-width="0.65" stroke-linecap="round" opacity="0.62"/>
    </g>`
  }
  return `<g transform="translate(${f(x)} ${f(y)}) scale(${f2(sc)})">${petals}<circle cx="0" cy="0" r="1.75" fill="${centerCol}" stroke="${INK}" stroke-width="0.85"/></g>`
}

function snowCrystal(
  x: number,
  y: number,
  r: number,
  col: string,
  stroke: string,
  rot: number,
  op: number,
): string {
  let arms = ''
  for (let i = 0; i < 3; i++) {
    const a = (i * 60 * Math.PI) / 180
    const dx = Math.cos(a)
    const dy = Math.sin(a)
    const px = -dy
    const py = dx
    arms += `M${f2(-dx * r)} ${f2(-dy * r)} L${f2(dx * r)} ${f2(dy * r)} `
    const b = r * 0.56
    const tip = r * 0.28
    arms += `M${f2(dx * (b + tip * 0.8) + px * tip)} ${f2(dy * (b + tip * 0.8) + py * tip)} L${f2(dx * b)} ${f2(dy * b)} L${f2(dx * (b + tip * 0.8) - px * tip)} ${f2(dy * (b + tip * 0.8) - py * tip)} `
    arms += `M${f2(-dx * (b + tip * 0.8) + px * tip)} ${f2(-dy * (b + tip * 0.8) + py * tip)} L${f2(-dx * b)} ${f2(-dy * b)} L${f2(-dx * (b + tip * 0.8) - px * tip)} ${f2(-dy * (b + tip * 0.8) - py * tip)} `
  }
  return `<g transform="translate(${f(x)} ${f(y)}) rotate(${f(rot)})" opacity="${f2(op)}">
    <path d="${arms}" fill="none" stroke="${stroke}" stroke-width="1.05" stroke-linecap="round" stroke-linejoin="round"/>
    <circle cx="0" cy="0" r="${f2(r * 0.22)}" fill="${col}" stroke="${stroke}" stroke-width="0.55"/>
  </g>`
}

function furPom(x: number, y: number, r: number): string {
  const bumps: readonly (readonly [number, number, number])[] = [
    [0, -r * 0.42, r * 0.68],
    [r * 0.44, -r * 0.14, r * 0.64],
    [r * 0.3, r * 0.38, r * 0.66],
    [-r * 0.3, r * 0.38, r * 0.66],
    [-r * 0.44, -r * 0.14, r * 0.64],
  ]
  return `<g transform="translate(${f(x)} ${f(y)})">
    ${bumps.map(([bx, by, br]) => `<circle cx="${f2(bx)}" cy="${f2(by)}" r="${f2(br)}" fill="none" stroke="${INK}" stroke-width="3.6"/>`).join('')}
    ${bumps.map(([bx, by, br]) => `<circle cx="${f2(bx)}" cy="${f2(by)}" r="${f2(br)}" fill="url(#ding-fur)"/>`).join('')}
    <circle cx="0" cy="0" r="${f2(r * 0.72)}" fill="#f6eee1"/>
    <path d="M${f2(-r * 0.56)} ${f2(r * 0.26)} Q0 ${f2(r * 0.76)} ${f2(r * 0.56)} ${f2(r * 0.24)}" fill="none" stroke="#c8b69c" stroke-width="1.35" stroke-linecap="round" opacity="0.82"/>
  </g>`
}

function tsubakiBlossom(x: number, y: number, sc: number, rot: number): string {
  const outer = [0, 72, 144, 216, 288]
  const inner = [36, 108, 180, 252, 324]
  const leaf1 = 'M1.8 0.4 C7.8 1.6 12.6 -1.2 13.4 -5.4 C8.4 -5.8 4.0 -3.2 1.8 0.4 Z'
  const leaf2 = 'M-2.0 2.0 C-5.8 4.8 -6.4 8.8 -2.8 10.2 C0.6 8.6 1.4 4.8 -2.0 2.0 Z'
  const leaf3 = 'M-1.2 -1.6 C-3.6 -6.8 -8.0 -9.4 -11.2 -6.8 C-9.4 -2.8 -5.2 -0.8 -1.2 -1.6 Z'
  const budD = 'M-7.2 -2.6 C-9.8 -5.0 -9.4 -8.8 -6.6 -9.4 C-4.0 -9.8 -2.8 -6.4 -4.6 -3.2 Z'
  const outerOl = outer
    .map(
      (deg) =>
        `<path d="M0 -0.6 C-3.8 -1.6 -5.4 -6.4 -2.2 -8.6 C-0.8 -9.4 0.8 -9.4 2.2 -8.6 C5.4 -6.4 3.8 -1.6 0 -0.6 Z" fill="none" stroke="${INK}" stroke-width="3.8" ${RL} transform="rotate(${deg})"/>`,
    )
    .join('')
  const outerFill = outer
    .map(
      (deg) => `<g transform="rotate(${deg})">
        <path d="M0 -0.6 C-3.8 -1.6 -5.4 -6.4 -2.2 -8.6 C-0.8 -9.4 0.8 -9.4 2.2 -8.6 C5.4 -6.4 3.8 -1.6 0 -0.6 Z" fill="url(#mat-petal)" stroke="${INK}" stroke-width="0.95" ${RL}/>
        <path d="M0 -1.0 C-1.4 -1.8 -2.0 -3.6 -0.8 -4.4 Q0 -4.8 0.8 -4.4 C2.0 -3.6 1.4 -1.8 0 -1.0 Z" fill="#b7c8ae" opacity="0.48"/>
        <path d="M-1.5 -6.0 Q0 -7.4 1.5 -6.0" fill="none" stroke="#d5c6ad" stroke-width="0.7" stroke-linecap="round" opacity="0.76"/>
      </g>`,
    )
    .join('')
  const innerFill = inner
    .map(
      (deg) => `<g transform="rotate(${deg})">
        <path d="M0 -0.4 C-2.5 -1.2 -3.6 -4.6 -1.4 -6.0 Q0 -6.6 1.4 -6.0 C3.6 -4.6 2.5 -1.2 0 -0.4 Z" fill="#f7efe1" stroke="#c8b89d" stroke-width="0.72" ${RL}/>
        <path d="M0 -0.8 Q-0.8 -2.2 0 -3.0 Q0.8 -2.2 0 -0.8 Z" fill="#aebe9f" opacity="0.42"/>
      </g>`,
    )
    .join('')
  const stamens = [0, 51.4, 102.8, 154.2, 205.6, 257.0, 308.4]
    .map((deg, idx) => {
      const a = (deg * Math.PI) / 180
      return `<circle cx="${f2(Math.cos(a) * 1.75)}" cy="${f2(Math.sin(a) * 1.75)}" r="0.62" fill="${idx % 2 === 0 ? '#f3d685' : '#e6b84f'}"/>`
    })
    .join('')
  return `<g transform="translate(${f(x)} ${f(y)}) rotate(${f(rot)}) scale(${f2(sc)})">
    <path d="${leaf1}" fill="none" stroke="${INK}" stroke-width="3.6" ${RL}/>
    <path d="${leaf2}" fill="none" stroke="${INK}" stroke-width="3.4" ${RL}/>
    <path d="${leaf3}" fill="none" stroke="${INK}" stroke-width="3.4" ${RL}/>
    <path d="${budD}" fill="none" stroke="${INK}" stroke-width="3.2" ${RL}/>
    <path d="${leaf1}" fill="url(#mat-leaf)" stroke="${INK}" stroke-width="1.0" ${RL}/>
    <path d="M3.2 -0.6 Q7.6 -2.2 11.2 -4.2" fill="none" stroke="#dec276" stroke-width="0.68" stroke-linecap="round" opacity="0.82"/>
    <path d="${leaf2}" fill="url(#mat-leaf)" stroke="${INK}" stroke-width="1.0" ${RL}/>
    <path d="M-2.2 3.8 Q-3.0 6.6 -2.6 8.4" fill="none" stroke="#dec276" stroke-width="0.62" stroke-linecap="round" opacity="0.78"/>
    <path d="${leaf3}" fill="url(#mat-leaf)" stroke="${INK}" stroke-width="1.0" ${RL}/>
    <path d="M-2.8 -2.6 Q-6.0 -4.8 -9.0 -6.0" fill="none" stroke="#dec276" stroke-width="0.62" stroke-linecap="round" opacity="0.78"/>
    <path d="${budD}" fill="url(#mat-bud)" stroke="${INK}" stroke-width="0.9" ${RL}/>
    <path d="M-7.2 -5.0 Q-6.8 -7.2 -5.4 -7.8" fill="none" stroke="#c9a594" stroke-width="0.65" stroke-linecap="round" opacity="0.78"/>
    <path d="M-7.4 -2.8 Q-6.0 -4.6 -4.6 -3.2 Q-5.8 -1.8 -7.4 -2.8 Z" fill="#2e4f28" stroke="${INK}" stroke-width="0.7"/>
    ${outerOl}
    ${outerFill}
    ${innerFill}
    <circle cx="0" cy="0" r="2.55" fill="#c9932e" stroke="${INK}" stroke-width="0.8"/>
    ${stamens}
    <circle cx="0" cy="0" r="0.9" fill="#f7e4a8"/>
  </g>`
}

function momijiLeaf(
  x: number,
  y: number,
  sc: number,
  rot: number,
  fill: string,
  stroke: string,
  veinCol: string,
  olW = 0,
  stem = false,
): string {
  return `<g transform="translate(${f(x)} ${f(y)}) rotate(${f(rot)}) scale(${f2(sc)})">
    ${olW > 0 ? `<path d="${MOMIJI_D}" fill="none" stroke="${INK}" stroke-width="${f(olW)}" ${RL}/>` : ''}
    ${stem ? `<path d="M0 2.8 Q0.4 5.2 1.2 6.8" fill="none" stroke="${stroke}" stroke-width="0.85" stroke-linecap="round"/>` : ''}
    <path d="${MOMIJI_D}" fill="${fill}" stroke="${stroke}" stroke-width="${olW > 0 ? '0.95' : '0.75'}" ${RL}/>
    ${veinCol ? `<path d="M0 2.0 V-7.0 M0 2.0 L-4.8 -4.2 M0 2.0 L4.8 -4.2 M0 2.2 L-5.8 0.2 M0 2.2 L5.8 0.2" fill="none" stroke="${veinCol}" stroke-width="0.6" stroke-linecap="round" opacity="0.72"/>` : ''}
  </g>`
}

function ginkgoLeaf(
  x: number,
  y: number,
  sc: number,
  rot: number,
  fill: string,
  stroke: string,
  veinCol: string,
  olW = 0,
  stem = false,
): string {
  return `<g transform="translate(${f(x)} ${f(y)}) rotate(${f(rot)}) scale(${f2(sc)})">
    ${olW > 0 ? `<path d="${GINKGO_D}" fill="none" stroke="${INK}" stroke-width="${f(olW)}" ${RL}/>` : ''}
    ${stem ? `<path d="M0 3.2 Q-0.3 5.2 -0.8 6.8" fill="none" stroke="${stroke}" stroke-width="0.85" stroke-linecap="round"/>` : ''}
    <path d="${GINKGO_D}" fill="${fill}" stroke="${stroke}" stroke-width="${olW > 0 ? '0.95' : '0.75'}" ${RL}/>
    ${veinCol ? `<path d="M0 2.6 L-4.4 -3.2 M0 2.6 L-2.2 -4.8 M0 2.6 L2.2 -4.8 M0 2.6 L4.4 -3.2" fill="none" stroke="${veinCol}" stroke-width="0.55" stroke-linecap="round" opacity="0.68"/>` : ''}
  </g>`
}

function drawShidareTassel(
  capX: number,
  capY: number,
  brushH: number,
  halfW: number,
  tiltDeg: number,
): string {
  const brushD = `M${f(-halfW * 0.44)} 2.8 C${f(-halfW * 0.88)} ${f(brushH * 0.44)} ${f(-halfW)} ${f(brushH * 0.84)} ${f(-halfW * 0.62)} ${f(brushH)} C${f(-halfW * 0.24)} ${f(brushH + 1.4)} ${f(halfW * 0.24)} ${f(brushH + 1.4)} ${f(halfW * 0.62)} ${f(brushH)} C${f(halfW)} ${f(brushH * 0.84)} ${f(halfW * 0.88)} ${f(brushH * 0.44)} ${f(halfW * 0.44)} 2.8 Z`
  return `<g transform="translate(${f(capX)} ${f(capY)}) rotate(${f(tiltDeg)})">
    <circle cx="0" cy="-0.4" r="2.75" fill="none" stroke="${INK}" stroke-width="3.6"/>
    <path d="${brushD}" fill="none" stroke="${INK}" stroke-width="3.8" ${RL}/>
    <path d="${brushD}" fill="url(#mat-tassel)" stroke="${INK}" stroke-width="1.05" ${RL}/>
    <path d="M${f(-halfW * 0.38)} 4.4 L${f(-halfW * 0.46)} ${f(brushH - 0.8)} M0 4.2 V${f(brushH + 0.1)} M${f(halfW * 0.38)} 4.4 L${f(halfW * 0.46)} ${f(brushH - 0.8)}" fill="none" stroke="#466e4c" stroke-width="0.68" stroke-linecap="round" opacity="0.66"/>
    <path d="M${f(-halfW * 0.18)} 4.4 L${f(-halfW * 0.22)} ${f(brushH - 0.4)} M${f(halfW * 0.18)} 4.4 L${f(halfW * 0.22)} ${f(brushH - 0.4)}" fill="none" stroke="#e8cc7c" stroke-width="0.58" stroke-linecap="round" opacity="0.72"/>
    <rect x="${f(-halfW * 0.52)}" y="1.8" width="${f(halfW * 1.04)}" height="2.4" rx="1.1" fill="url(#gold-matte)" stroke="${INK}" stroke-width="0.8"/>
    <circle cx="0" cy="-0.4" r="2.55" fill="url(#mat-jade)" stroke="${INK}" stroke-width="0.95"/>
    <path d="M-1.1 -0.9 A1.2 1.2 0 0 1 0.5 -1.4" fill="none" stroke="#c3e8c9" stroke-width="0.7" stroke-linecap="round" opacity="0.76"/>
    <circle cx="0" cy="-3.1" r="1.0" fill="url(#gold-matte)" stroke="${INK}" stroke-width="0.65"/>
  </g>`
}

const yukata: Costume25DEntry = {
  id: 'yukata',
  ears: 'show',
  ringLight: '#4a5c94',
  ringDark: '#d4dcf7',
  patColors: ['#e86c5a', '#f2dc9b', '#7b8ed4'],
  defs: `
    ${GOLD_MATTE_DEF}
    <clipPath id="yuka-mask-clip"><path id="yuka-mask-clip-path" d="" /></clipPath>
    <radialGradient id="yuka-halo" cx="50%" cy="46%" r="52%">
      <stop offset="0%" stop-color="#f7efe2" stop-opacity="0.48" />
      <stop offset="58%" stop-color="#c4cde8" stop-opacity="0.16" />
      <stop offset="100%" stop-color="#c4cde8" stop-opacity="0" />
    </radialGradient>
    <linearGradient id="yuka-indigo" x1="20%" y1="0%" x2="80%" y2="100%">
      <stop offset="0%" stop-color="#2c426e" />
      <stop offset="52%" stop-color="#1f3154" />
      <stop offset="100%" stop-color="#14213b" />
    </linearGradient>
    <linearGradient id="yuka-sky" x1="0%" y1="0%" x2="0%" y2="100%">
      <stop offset="0%" stop-color="#a2c3e2" />
      <stop offset="100%" stop-color="#769ec4" />
    </linearGradient>
    <linearGradient id="yuka-ivory" x1="22%" y1="0%" x2="78%" y2="100%">
      <stop offset="0%" stop-color="#f8f1e5" />
      <stop offset="62%" stop-color="#efe3d0" />
      <stop offset="100%" stop-color="#e3d2ba" />
    </linearGradient>
    <linearGradient id="yuka-coral" x1="18%" y1="0%" x2="82%" y2="100%">
      <stop offset="0%" stop-color="#e86c5a" />
      <stop offset="52%" stop-color="#d14d3d" />
      <stop offset="100%" stop-color="#a83428" />
    </linearGradient>
    <linearGradient id="yuka-coral-deep" x1="0%" y1="0%" x2="0%" y2="100%">
      <stop offset="0%" stop-color="#bd3f31" />
      <stop offset="100%" stop-color="#84241b" />
    </linearGradient>
    <linearGradient id="yuka-peach" x1="18%" y1="0%" x2="82%" y2="100%">
      <stop offset="0%" stop-color="#f4a99b" />
      <stop offset="56%" stop-color="#e38274" />
      <stop offset="100%" stop-color="#c46053" />
    </linearGradient>
    <radialGradient id="yuka-asagao" cx="50%" cy="50%" r="58%">
      <stop offset="0%" stop-color="#8a9be0" />
      <stop offset="58%" stop-color="#5668b5" />
      <stop offset="100%" stop-color="#3a498a" />
    </radialGradient>
    <linearGradient id="yuka-leaf" x1="12%" y1="0%" x2="88%" y2="100%">
      <stop offset="0%" stop-color="#80ab96" />
      <stop offset="100%" stop-color="#547e6a" />
    </linearGradient>
    <radialGradient id="yuka-jade" cx="38%" cy="34%" r="66%">
      <stop offset="0%" stop-color="#78c4ba" />
      <stop offset="58%" stop-color="#3d8a80" />
      <stop offset="100%" stop-color="#255d56" />
    </radialGradient>
    <linearGradient id="yuka-bamboo" x1="15%" y1="0%" x2="85%" y2="100%">
      <stop offset="0%" stop-color="#e5c896" />
      <stop offset="56%" stop-color="#c8a162" />
      <stop offset="100%" stop-color="#9c763c" />
    </linearGradient>
    <radialGradient id="yuka-hotaru" cx="50%" cy="50%" r="50%">
      <stop offset="0%" stop-color="#f7e29c" stop-opacity="0.88" />
      <stop offset="46%" stop-color="#e8b84b" stop-opacity="0.28" />
      <stop offset="100%" stop-color="#e8b84b" stop-opacity="0" />
    </radialGradient>
  `,
  render(ctx) {
    const {
      at,
      s,
      c,
      absS,
      hCx,
      hTop,
      headScaleX,
      frontShift,
      frontScaleX,
      shoulderHalf,
      pitchPx,
      breath,
      hatLagY,
      hatLagRot,
      propAng,
      backLagX,
      patActive,
      patElapsed,
      surgeEnv,
      night,
      still,
      reducedMotion,
      buildBody,
    } = ctx
    const calm = still || reducedMotion

    const aura = `${drawNightBackdropStars(at, s, night)}<ellipse class="glow-add" cx="${f(120 - s * 10)}" cy="120" rx="148" ry="134" fill="url(#yuka-halo)" opacity="${night ? '0.44' : '0.92'}"/>`
    const auraFloor = floorRing(night, '#4a5c94', '#d4dcf7')
    const headRimLight = night
      ? {
          stroke: '#c9d4f5',
          transform: `translate(${f(s >= 0 ? -1.8 : 1.8)} -0.6)`,
          opacity: f2(0.18 + surgeEnv * 0.08),
        }
      : null

    // Kantong serut kinchaku anyaman bambu dan kain koral (urut kedalaman di pinggul kiri)
    const pouchBehind = s < -0.18
    const pX = 120 - 52 * c + 12 * s + backLagX * 0.24
    const pY = 207.8 + breath * 0.4
    const pRot = 8 + propAng * 0.22 - s * 5
    const tasRot = -8 + propAng * 0.34 + (calm ? 0 : Math.sin(at * 2.4) * 3.0)
    const kinchakuHtml = `<g transform="translate(${f(pX)} ${f(pY)}) rotate(${f(pRot)}) scale(0.88)">
      <path d="${K_CLOTH_D}" fill="none" stroke="${INK}" stroke-width="5.2" ${RL}/>
      <path d="${K_BASKET_D}" fill="none" stroke="${INK}" stroke-width="5.4" ${RL}/>
      <path d="${K_CLOTH_D}" fill="url(#yuka-coral)" stroke="${INK}" stroke-width="1.3" ${RL}/>
      <path d="M-4.0 -8.2 L-2.8 -2.8 M0 -8.6 L0 -2.6 M4.0 -8.2 L2.8 -2.8" fill="none" stroke="#8a281f" stroke-width="0.85" stroke-linecap="round" opacity="0.62"/>
      <circle cx="-4.8" cy="-5.4" r="0.85" fill="#f7efe2" opacity="0.90"/>
      <circle cx="0.2" cy="-6.2" r="0.75" fill="#f7efe2" opacity="0.88"/>
      <circle cx="4.8" cy="-5.0" r="0.85" fill="#f7efe2" opacity="0.90"/>
      <path d="${K_BASKET_D}" fill="url(#yuka-bamboo)" stroke="${INK}" stroke-width="1.35" ${RL}/>
      <path d="M-9.0 1.4 Q0 3.2 9.0 1.4 M-8.6 5.4 Q0 7.2 8.6 5.4 M-6.8 9.0 Q0 10.6 6.8 9.0" fill="none" stroke="#8c6730" stroke-width="0.9" opacity="0.68"/>
      <path d="M-5.4 -1.6 L-4.8 10.6 M-1.8 -1.6 L-1.6 11.4 M1.8 -1.6 L1.6 11.4 M5.4 -1.6 L4.8 10.6" fill="none" stroke="#8c6730" stroke-width="0.85" opacity="0.58"/>
      <path d="M-8.6 -2.2 Q0 -0.4 8.6 -2.2" fill="none" stroke="#e9cf9f" stroke-width="1.8" stroke-linecap="round"/>
      <path d="M-7.2 -3.4 Q0 -1.6 7.2 -3.4" fill="none" stroke="${INK}" stroke-width="2.6" stroke-linecap="round"/>
      <path d="M-7.2 -3.4 Q0 -1.6 7.2 -3.4" fill="none" stroke="#f0d586" stroke-width="1.35" stroke-linecap="round"/>
      <g transform="translate(-6.2 -3.2) rotate(${f(tasRot)})">
        <path d="M0 0 C-2.4 2.2 -3.2 5.4 -2.2 8.2" fill="none" stroke="#e6c468" stroke-width="1.25" stroke-linecap="round"/>
        <path d="M-2.2 7.8 L-4.0 12.0 Q-2.2 12.8 -0.4 12.0 Z" fill="url(#yuka-coral)" stroke="${INK}" stroke-width="0.95" ${RL}/>
        <circle cx="-2.2" cy="8.2" r="1.2" fill="url(#gold-matte)" stroke="${INK}" stroke-width="0.7"/>
      </g>
      <circle cx="-6.0" cy="-3.2" r="1.55" fill="url(#gold-matte)" stroke="${INK}" stroke-width="0.85"/>
    </g>`

    // Pita obi kupu-kupu bunko belakang
    const obX = 120 - s * 28 + backLagX * 0.5
    const bowBob = calm
      ? 0
      : patActive
        ? -Math.abs(Math.sin(patElapsed * 12)) * 2.8
        : Math.sin(at * 1.9) * 0.7
    const obY = Math.min(198.0, 196.6 - pitchPx * 0.14 + bowBob)
    const bowL = clamp(0.96 + s * 0.28, 0.74, 1.1)
    const bowR = clamp(0.96 - s * 0.28, 0.74, 1.1)
    const ribSway = calm
      ? 0
      : propAng * 0.14 + (patActive ? Math.sin(patElapsed * 11) * 3.0 : Math.sin(at * 1.8) * 0.9)
    const drawBunkoWing = (dir: -1 | 1, sc: number) =>
      `<g transform="translate(${dir * 34} 0) scale(${f2(-dir * sc)} ${f2(1 + (patActive ? Math.sin(patElapsed * 12) * 0.04 : 0))})">
        <path d="M-8 8.0 C-18 10.8 -28 14.8 -35 20.0 C-32.4 21.6 -26.4 21.8 -21.8 19.8 C-16.0 16.0 -8.8 13.2 0 11.8 Z" fill="url(#yuka-coral-deep)" stroke="${INK}" stroke-width="2.6" ${RL} transform="rotate(${f(dir * ribSway * 0.32)} -6 10)"/>
        <path d="M-12 11.0 C-20 13.6 -26.5 16.6 -30.8 19.2" fill="none" stroke="#f2c98a" stroke-width="1.2" stroke-linecap="round" opacity="0.82" transform="rotate(${f(dir * ribSway * 0.32)} -6 10)"/>
        <path d="${BUNKO_WING_UNDER_D}" fill="url(#yuka-coral-deep)" stroke="${INK}" stroke-width="2.6" ${RL}/>
        <path d="${BUNKO_WING_D}" fill="url(#yuka-coral)" stroke="${INK}" stroke-width="2.8" ${RL}/>
        <path d="M-6.0 -11.0 C-20.5 -17.6 -37.2 -15.6 -43.6 -4.6 C-46.8 0.8 -44.8 8.6 -37.2 12.0 C-27.8 16.0 -14.8 12.2 -4.5 7.4" fill="none" stroke="#f2c98a" stroke-width="1.7" stroke-linecap="round" opacity="0.88"/>
        <path d="M-12.0 -11.2 C-24.0 -15.4 -36.5 -12.6 -40.8 -3.8 C-43.2 1.0 -41.4 6.8 -35.2 9.6" fill="none" stroke="#f7efe2" stroke-width="0.9" stroke-dasharray="2.4 2.4" stroke-linecap="round" opacity="0.72"/>
        <path d="M-3.5 -3.6 Q-18.5 -8.2 -33.0 -4.8 M-3.0 0.6 Q-20.0 -0.8 -35.8 1.8 M-3.5 4.4 Q-17.8 6.8 -30.5 7.2" fill="none" stroke="#84241b" stroke-width="1.45" stroke-linecap="round" opacity="0.74"/>
        <path d="M-5.5 -5.2 Q-18.5 -9.6 -31.0 -6.6 M-5.2 -0.9 Q-19.5 -2.2 -33.2 0.2 M-5.5 3.0 Q-17.2 5.2 -28.0 5.6" fill="none" stroke="#f49a8b" stroke-width="1.05" stroke-linecap="round" opacity="0.54"/>
        <circle cx="-36.5" cy="-7.6" r="1.15" fill="#f5de9f" opacity="0.82"/>
        <circle cx="-39.0" cy="-2.2" r="0.9" fill="#f7efe2" opacity="0.78"/>
      </g>`

    const back = `<g transform="translate(${f(obX)} ${f(obY)})">
      ${drawBunkoWing(-1, bowL)}
      ${drawBunkoWing(1, bowR)}
    </g>${pouchBehind ? kinchakuHtml : ''}`

    // Badan yukata indigo tua bermotif bunga asagao, titik mizutama, obi koral, dan obidome giok
    const sil = makeBatchBodySil(shoulderHalf, absS, 57.8)
    const body = buildBody(
      sil,
      `<path d="${sil}" fill="url(#yuka-indigo)"/>
      <g transform="translate(${f(frontShift)} 0) translate(120 196) scale(${f2(frontScaleX)} 1) translate(-120 -196)">
        <path d="M74 170 L70 224 M92 170 L89 224 M148 170 L151 224 M166 170 L170 224" stroke="#466094" stroke-width="0.9" opacity="0.22"/>
        <path d="M116 208 L113.5 224" stroke="#0d1629" stroke-width="1.5" opacity="0.72"/>
        <path d="M40 218.8 Q120 222.6 200 218.8" fill="none" stroke="#8fb5d9" stroke-width="1.05" stroke-dasharray="3.2 2.8" opacity="0.48"/>
        <g opacity="0.94">
          <path d="M89 183 C94 179 99 180 99 184 C95 186 91 186 89 183 Z" fill="url(#yuka-leaf)"/>
          ${asagaoBlossom(84, 185.5, 0.92, '#f4ecdc', '#7d90d6', '#dcb554', -14, false)}
          ${asagaoBlossom(156, 184.5, 0.84, '#8b9de0', '#f6efe0', '#e5be5e', 20, false)}
          <path d="M144 214 C139 211 135 213 136 217 C140 218 143 217 144 214 Z" fill="url(#yuka-leaf)"/>
          ${asagaoBlossom(152.5, 215.2, 0.98, '#f5edde', '#687bc7', '#dcb554', 12, false)}
          ${asagaoBlossom(95.5, 216.2, 0.86, '#7c8fd4', '#f6efe0', '#e5be5e', -22, false)}
        </g>
        <circle cx="74" cy="191.5" r="1.55" fill="#f7efe2" opacity="0.82"/>
        <circle cx="96" cy="190.5" r="1.2" fill="#a8b7e6" opacity="0.78"/>
        <circle cx="144.5" cy="189.5" r="1.4" fill="#f7efe2" opacity="0.80"/>
        <circle cx="165" cy="190.8" r="1.15" fill="#a8b7e6" opacity="0.76"/>
        <circle cx="79.5" cy="212.5" r="1.35" fill="#a8b7e6" opacity="0.76"/>
        <circle cx="109.5" cy="216.8" r="1.45" fill="#f7efe2" opacity="0.82"/>
        <circle cx="122.5" cy="219.2" r="1.15" fill="#a8b7e6" opacity="0.78"/>
        <circle cx="136.5" cy="219.0" r="1.2" fill="#f49a8b" opacity="0.72"/>
        <circle cx="165.5" cy="211.8" r="1.45" fill="#f7efe2" opacity="0.82"/>
        <path d="M90 168 H150 L120 198 Z" fill="#f7efe2"/>
        <path d="M90 168 L124 196 L116 198 L82 168 Z" fill="url(#yuka-indigo)" stroke="${INK}" stroke-width="1.35" ${RL}/>
        <path d="M150 168 L116 196 L124 198 L158 168 Z" fill="url(#yuka-indigo)" stroke="${INK}" stroke-width="1.35" ${RL}/>
        <path d="M94 194.2 Q120 201.0 146 194.2 L143 199.6 Q120 205.8 97 199.6 Z" fill="#f3de9e" stroke="${INK}" stroke-width="1.15" ${RL}/>
        <path d="M100 196.8 Q120 202.4 140 196.8" fill="none" stroke="#c99c3c" stroke-width="0.75" stroke-linecap="round" opacity="0.72"/>
        <path d="M40 194.0 Q120 202.6 200 194.0 L200 205.0 Q120 213.6 40 205.0 Z" fill="url(#yuka-coral)" stroke="${INK}" stroke-width="1.9" ${RL}/>
        <path d="M62 197.2 L70 206.4 M74 198.4 L82 207.6 M86 199.6 L94 208.8 M98 200.6 L106 209.6 M134 200.6 L142 209.6 M146 199.6 L154 208.8 M158 198.4 L166 207.6 M170 197.2 L178 206.4" fill="none" stroke="#8a281f" stroke-width="0.95" opacity="0.34"/>
        <path d="M44 196.0 Q120 204.5 196 196.0 M44 203.0 Q120 211.5 196 203.0" fill="none" stroke="#f2c98a" stroke-width="1.05" opacity="0.80"/>
        <path d="M42 199.5 Q120 208.0 198 199.5" fill="none" stroke="${INK}" stroke-width="4.1" stroke-linecap="round"/>
        <path d="M42 199.5 Q120 208.0 198 199.5" fill="none" stroke="#f7efe2" stroke-width="2.4" stroke-linecap="round"/>
        <path d="M46 199.6 Q120 208.0 194 199.6" fill="none" stroke="#dcb554" stroke-width="1.25" stroke-dasharray="2.8 2.6" stroke-linecap="round"/>
        <g transform="translate(120 203.8)">
          <circle cx="-5.8" cy="-0.2" r="1.45" fill="url(#gold-matte)" stroke="${INK}" stroke-width="0.75"/>
          <circle cx="5.8" cy="-0.2" r="1.45" fill="url(#gold-matte)" stroke="${INK}" stroke-width="0.75"/>
          <circle cx="0" cy="0" r="4.9" fill="url(#gold-matte)" stroke="${INK}" stroke-width="1.5"/>
          <circle cx="0" cy="0" r="3.4" fill="#1e4e48"/>
          <circle cx="0" cy="0" r="3.05" fill="url(#yuka-jade)"/>
          <path d="M-1.8 -0.6 A2.0 2.0 0 0 1 0.8 -1.8" fill="none" stroke="#a6dfd7" stroke-width="0.95" stroke-linecap="round" opacity="0.72"/>
        </g>
      </g>`,
      '#0d1629',
      { neckOp: 0.22, rimBase: 0.06, afterClip: pouchBehind ? '' : kinchakuHtml },
    )

    // Kerah berlapis migimae (sisi kiri pemakai di atas kanan pemakai)
    const colX = 120 + frontShift * 0.72
    const colY = 176.2 + pitchPx * 0.16
    const collarFront = `<g transform="translate(${f(colX)} ${f(colY)}) scale(${f2(frontScaleX)} 1)">
      <path d="M-21.0 -0.2 Q0 2.2 21.0 -0.2 L0 19.6 Z" fill="url(#yuka-ivory)"/>
      <path d="M-27.5 -2.2 L-18.8 -0.2 L2.6 19.0 L-3.6 20.6 Z" fill="url(#yuka-indigo)" stroke="${INK}" stroke-width="1.55" ${RL}/>
      <path d="M-20.2 -0.6 L1.4 18.8" fill="none" stroke="#f29c8e" stroke-width="2.1" stroke-linecap="round"/>
      <path d="M-22.2 -1.0 L-0.4 18.6" fill="none" stroke="#f2dc9b" stroke-width="0.95" stroke-linecap="round"/>
      <path d="M-18.0 -0.1 L2.0 17.8" fill="none" stroke="${INK}" stroke-width="0.9" stroke-linecap="round" opacity="0.75"/>
      <path d="M27.5 -2.2 L18.8 -0.2 L-3.4 20.6 L2.8 21.2 Z" fill="url(#yuka-indigo)" stroke="${INK}" stroke-width="1.6" ${RL}/>
      <path d="M20.2 -0.6 L-2.2 19.8" fill="none" stroke="#f29c8e" stroke-width="2.15" stroke-linecap="round"/>
      <path d="M22.2 -1.0 L-0.2 19.8" fill="none" stroke="#f2dc9b" stroke-width="0.95" stroke-linecap="round"/>
      <path d="M18.0 -0.1 L-3.2 19.6" fill="none" stroke="${INK}" stroke-width="1.15" stroke-linecap="round"/>
    </g>`

    // Tali kumihimo pilin merah tua dan emas melengkung tinggi di mahkota
    const cLy = hTop + 19.5 + hatLagY * 0.14
    const cMy = hTop + 11.2 + hatLagY * 0.14
    const cRy = hTop + 14.5 + hatLagY * 0.14
    const cLx = hCx - 58 * headScaleX
    const cRx = hCx + 46 * headScaleX
    const cCx = hCx + s * 10
    const cordD = `M${f(cLx)} ${f(cLy)} Q${f(cCx)} ${f(cMy)} ${f(cRx)} ${f(cRy)}`
    const headBand = `
      <path d="${cordD}" fill="none" stroke="${INK}" stroke-width="4.0" stroke-linecap="round"/>
      <path d="${cordD}" fill="none" stroke="#b8322a" stroke-width="2.3" stroke-linecap="round"/>
      <path d="${cordD}" fill="none" stroke="#ebd07c" stroke-width="1.2" stroke-dasharray="2.8 2.6" stroke-linecap="round"/>`

    const kX = hCx - 64 * headScaleX - s * 4.5
    const kY = hTop + 23 + hatLagY * 0.14
    const kSway = calm ? 0 : propAng * 0.22 + Math.sin(at * 2.1) * 2.2
    const headBack =
      s > -0.45
        ? `<g transform="translate(${f(kX)} ${f(kY)}) rotate(${f(-12 + kSway * 0.3)})">
            <ellipse cx="-3.6" cy="-1.4" rx="4.2" ry="2.6" fill="#b8322a" stroke="${INK}" stroke-width="1.8" transform="rotate(-24 -3.6 -1.4)"/>
            <ellipse cx="-3.4" cy="2.6" rx="3.8" ry="2.4" fill="#992620" stroke="${INK}" stroke-width="1.8" transform="rotate(26 -3.4 2.6)"/>
            <circle cx="-1.2" cy="0.6" r="2.1" fill="url(#gold-matte)" stroke="${INK}" stroke-width="1.15"/>
          </g>`
        : ''

    // Topeng kucing matsuri (neko men) + gugusan bunga asagao
    const mx = hCx + 15.0 * headScaleX + s * 12.5
    const my = hTop - 2.8 + hatLagY * 0.26
    const mRot = 23 + s * 4.0 + hatLagRot * 0.26
    const mSc = 0.88

    const fx = hCx - 12.0 * headScaleX + s * 12.0
    const fy = hTop + 6.8 + hatLagY * 0.22
    const fRot = -12 + s * 3.5 + hatLagRot * 0.22
    const shSway = calm
      ? 0
      : propAng * 0.28 +
        Math.sin(at * 2.3) * 2.5 +
        (patActive ? Math.sin(patElapsed * 14) * 5.2 : 0)

    const hatCastShadow = {
      d: `M${f(fx - 18)} ${f(fy + 6)} Q${f(hCx + s * 12)} ${f(hTop + 20)} ${f(mx + 22)} ${f(my + 18)} Q${f(hCx + s * 12)} ${f(hTop + 12)} ${f(fx - 18)} ${f(fy + 6)} Z`,
      opacity: '0.18',
    }

    const headFront = `
      <g transform="translate(${f(mx)} ${f(my)}) rotate(${f(mRot)}) scale(${f2(frontScaleX * mSc)} ${f2(mSc)})">
        <path d="${NEKO_MASK_D}" fill="#3b2838" opacity="0.22" transform="translate(1.4 3.4)"/>
        <path d="${NEKO_MASK_D}" fill="none" stroke="${INK}" stroke-width="5.2" ${RL}/>
        <g clip-path="url(#yuka-mask-clip)">
          <path d="${NEKO_MASK_D}" fill="url(#yuka-ivory)"/>
          <path d="M12 -18 C20 -8 22 6 14 14 C6 18 -8 18 -16 12 C-4 13 8 10 13 3 C16 -3 15 -11 12 -18 Z" fill="#d8c5aa" opacity="0.58"/>
          <path d="M-12.2 -8.6 C-13.2 -12.8 -12.2 -16.2 -10.6 -17.4 C-8.8 -16.0 -7.6 -13.2 -6.8 -10.4 Z" fill="#de5847"/>
          <path d="M12.2 -8.6 C13.2 -12.8 12.2 -16.2 10.6 -17.4 C8.8 -16.0 7.6 -13.2 6.8 -10.4 Z" fill="#de5847"/>
          <path d="M-11.2 4.8 C-12.6 4.4 -13.0 2.6 -11.4 2.2 C-9.6 1.8 -8.8 3.8 -10.0 5.0 C-11.0 6.0 -13.0 5.4 -13.4 3.6" fill="none" stroke="#d14d3d" stroke-width="1.3" stroke-linecap="round"/>
          <path d="M11.2 4.8 C12.6 4.4 13.0 2.6 11.4 2.2 C9.6 1.8 8.8 3.8 10.0 5.0 C11.0 6.0 13.0 5.4 13.4 3.6" fill="none" stroke="#d14d3d" stroke-width="1.3" stroke-linecap="round"/>
          <path d="M-3.2 -7.4 Q0 -9.6 3.2 -7.4" fill="none" stroke="#4558a6" stroke-width="1.25" stroke-linecap="round"/>
          <path d="M-2.2 -5.4 Q0 -7.0 2.2 -5.4" fill="none" stroke="#3d8a80" stroke-width="1.15" stroke-linecap="round"/>
          <circle cx="0" cy="-3.6" r="0.85" fill="#d14d3d"/>
          <circle cx="-6.6" cy="-5.2" r="1.2" fill="#d9ab42"/>
          <circle cx="6.6" cy="-5.2" r="1.2" fill="#d9ab42"/>
          <path d="M-11.0 -0.4 Q-6.8 -4.0 -2.6 0.2" fill="none" stroke="${INK}" stroke-width="1.75" stroke-linecap="round"/>
          <path d="M-11.6 -0.8 Q-12.8 -1.8 -13.0 -2.8" fill="none" stroke="#d14d3d" stroke-width="1.2" stroke-linecap="round"/>
          <path d="M2.6 0.2 Q6.8 -4.0 11.0 -0.4" fill="none" stroke="${INK}" stroke-width="1.75" stroke-linecap="round"/>
          <path d="M11.6 -0.8 Q12.8 -1.8 13.0 -2.8" fill="none" stroke="#d14d3d" stroke-width="1.2" stroke-linecap="round"/>
          <path d="M-1.8 3.2 Q0 2.4 1.8 3.2 Q0 5.0 -1.8 3.2 Z" fill="#d14d3d"/>
          <path d="M-3.4 6.0 Q-1.7 7.8 0 5.8 Q1.7 7.8 3.4 6.0" fill="none" stroke="${INK}" stroke-width="1.2" ${RL}/>
          <path d="M-14.6 7.8 L-11.4 7.6 M-14.0 9.6 L-11.0 9.0 M14.6 7.8 L11.4 7.6 M14.0 9.6 L11.0 9.0" stroke="#c44738" stroke-width="0.95" stroke-linecap="round" opacity="0.82"/>
        </g>
        <path d="${NEKO_MASK_D}" fill="none" stroke="${INK}" stroke-width="1.55" ${RL}/>
        <circle cx="-16.2" cy="1.6" r="1.7" fill="url(#gold-matte)" stroke="${INK}" stroke-width="0.9"/>
        <circle cx="16.2" cy="1.6" r="1.7" fill="url(#gold-matte)" stroke="${INK}" stroke-width="0.9"/>
      </g>
      <g transform="translate(${f(fx)} ${f(fy)}) rotate(${f(fRot)}) scale(${f2(frontScaleX)} 1)">
        <g transform="translate(-5.8 5.2) rotate(${f(8 + shSway * 0.42)})">
          <line x1="0" y1="0" x2="0" y2="9.6" stroke="#dcb554" stroke-width="1.15" stroke-linecap="round"/>
          <ellipse cx="0" cy="4.0" rx="1.7" ry="2.2" fill="#f4a99b" stroke="${INK}" stroke-width="0.8"/>
          <ellipse cx="0" cy="8.2" rx="1.6" ry="2.1" fill="#f7efe2" stroke="${INK}" stroke-width="0.8"/>
          <circle cx="0" cy="10.8" r="0.95" fill="#dcb554"/>
        </g>
        <g transform="translate(-2.0 6.2) rotate(${f(-4 + shSway * 0.5)})">
          <line x1="0" y1="0" x2="0" y2="7.2" stroke="#dcb554" stroke-width="1.1" stroke-linecap="round"/>
          <ellipse cx="0" cy="3.6" rx="1.65" ry="2.0" fill="#8b9de0" stroke="${INK}" stroke-width="0.8"/>
          <ellipse cx="0" cy="7.2" rx="1.5" ry="1.9" fill="#f4a99b" stroke="${INK}" stroke-width="0.8"/>
        </g>
        <path d="M-4 0 C-11.5 1.2 -15.5 -2.4 -13.2 -6.8 C-8.4 -6.8 -4.4 -3.6 -4 0 Z" fill="none" stroke="${INK}" stroke-width="4.4" ${RL}/>
        <path d="M-3 3.2 C-9.2 6.8 -13.4 4.8 -12.6 0.6 C-8.4 0.2 -4.6 1.2 -3 3.2 Z" fill="none" stroke="${INK}" stroke-width="4.2" ${RL}/>
        <circle cx="-1.5" cy="0.2" r="7.8" fill="none" stroke="${INK}" stroke-width="4.6"/>
        <circle cx="7.4" cy="-2.8" r="5.4" fill="none" stroke="${INK}" stroke-width="4.2"/>
        <path d="M-4 0 C-11.5 1.2 -15.5 -2.4 -13.2 -6.8 C-8.4 -6.8 -4.4 -3.6 -4 0 Z" fill="url(#yuka-leaf)" stroke="${INK}" stroke-width="1.15" ${RL}/>
        <path d="M-5.6 -1.4 Q-9.4 -2.8 -11.6 -5.2" fill="none" stroke="#3c604e" stroke-width="0.75" stroke-linecap="round"/>
        <path d="M-3 3.2 C-9.2 6.8 -13.4 4.8 -12.6 0.6 C-8.4 0.2 -4.6 1.2 -3 3.2 Z" fill="url(#yuka-leaf)" stroke="${INK}" stroke-width="1.15" ${RL}/>
        <path d="M-4.8 3.0 Q-8.2 3.2 -10.8 1.6" fill="none" stroke="#3c604e" stroke-width="0.75" stroke-linecap="round"/>
        ${tsumamiBlossom(7.4, -2.8, 0.9, 'url(#yuka-peach)', '#f2dc9b', 18)}
        ${asagaoBlossom(-1.5, 0.2, 1.38, 'url(#yuka-asagao)', '#f6efe0', '#e5be5e', -10, true)}
        <g transform="translate(5.0 5.4) rotate(${f(shSway * 0.28)})">
          <circle cx="0" cy="0" r="3.2" fill="url(#gold-matte)" stroke="${INK}" stroke-width="1.2"/>
          <path d="M-2.2 0.8 Q0 1.8 2.2 0.8" fill="none" stroke="#7d5814" stroke-width="0.9" stroke-linecap="round"/>
          <circle cx="0" cy="1.2" r="0.65" fill="#7d5814"/>
          <path d="M-1.4 -1.4 Q-0.4 -2.0 0.8 -1.5" fill="none" stroke="#f7ebd0" stroke-width="0.75" stroke-linecap="round" opacity="0.75"/>
        </g>
      </g>`

    const orbitBack = YUKA_HOTARU.map(([gx, gy, ph, sc]) => {
      const pulse = 0.5 + 0.5 * Math.sin(at * 1.9 + ph)
      const baseOp = night ? 0.28 + pulse * 0.16 : 0.2 + pulse * 0.16
      const op = clamp(baseOp + surgeEnv * 0.08, 0.16, 0.5)
      const xx = gx - s * 8 + Math.sin(at * 0.78 + ph) * 5.2
      const yy = gy + Math.cos(at * 0.95 + ph * 1.3) * 4.8
      return `<g transform="translate(${f(xx)} ${f(yy)}) scale(${f2(sc * (0.88 + pulse * 0.18))})" opacity="${f2(op)}">
        <circle class="glow-add" cx="0" cy="0" r="9.5" fill="url(#yuka-hotaru)"/>
        <circle cx="0" cy="0" r="2.0" fill="#f5dc8c"/>
      </g>`
    }).join('')

    return {
      aura,
      auraFloor,
      back,
      ...body,
      ...renderCustomSleevePair(ctx, YUKA_SLEEVE),
      collarFront,
      headBack,
      headBand,
      headFront,
      orbitBack,
      hatCastShadow,
      headRimLight,
      clipPaths: { 'yuka-mask-clip-path': NEKO_MASK_D },
    }
  },
}

const dingin: Costume25DEntry = {
  id: 'dingin',
  ears: 'show',
  ringLight: '#4c7194',
  ringDark: '#c7dff2',
  patColors: ['#c94b59', '#f2c470', '#8cb4d6'],
  defs: `
    <clipPath id="ding-ear-clip-0"><path id="ding-ear-clip-path-0" d="" /></clipPath>
    <clipPath id="ding-ear-clip-1"><path id="ding-ear-clip-path-1" d="" /></clipPath>
    <clipPath id="ding-lenses-clip">
      <rect x="-18.6" y="-5.0" width="13.6" height="10.0" rx="4.3" transform="rotate(-3 -11.8 0)" />
      <rect x="5.0" y="-5.0" width="13.6" height="10.0" rx="4.3" transform="rotate(3 11.8 0)" />
    </clipPath>
    <radialGradient id="ding-halo" cx="50%" cy="46%" r="52%">
      <stop offset="0%" stop-color="#f8f4ec" stop-opacity="0.48" />
      <stop offset="58%" stop-color="#bdd4e8" stop-opacity="0.16" />
      <stop offset="100%" stop-color="#bdd4e8" stop-opacity="0" />
    </radialGradient>
    <linearGradient id="ding-parka" x1="20%" y1="0%" x2="80%" y2="100%">
      <stop offset="0%" stop-color="#527594" />
      <stop offset="52%" stop-color="#3b5874" />
      <stop offset="100%" stop-color="#283e54" />
    </linearGradient>
    <linearGradient id="ding-parka-back" x1="0%" y1="0%" x2="0%" y2="100%">
      <stop offset="0%" stop-color="#324c66" />
      <stop offset="100%" stop-color="#1f3246" />
    </linearGradient>
    <linearGradient id="ding-fur" x1="18%" y1="0%" x2="82%" y2="100%">
      <stop offset="0%" stop-color="#f8f1e5" />
      <stop offset="62%" stop-color="#ece0cd" />
      <stop offset="100%" stop-color="#d8c9b2" />
    </linearGradient>
    <linearGradient id="ding-placket" x1="0%" y1="0%" x2="0%" y2="100%">
      <stop offset="0%" stop-color="#f5ede0" />
      <stop offset="100%" stop-color="#e4d6c0" />
    </linearGradient>
    <linearGradient id="ding-berry" x1="18%" y1="0%" x2="82%" y2="100%">
      <stop offset="0%" stop-color="#c94b59" />
      <stop offset="52%" stop-color="#a83442" />
      <stop offset="100%" stop-color="#7e222e" />
    </linearGradient>
    <linearGradient id="ding-berry-deep" x1="0%" y1="0%" x2="0%" y2="100%">
      <stop offset="0%" stop-color="#9e2f3d" />
      <stop offset="100%" stop-color="#691a24" />
    </linearGradient>
    <linearGradient id="ding-brass" x1="18%" y1="0%" x2="82%" y2="100%">
      <stop offset="0%" stop-color="#dcba74" />
      <stop offset="50%" stop-color="#b48638" />
      <stop offset="100%" stop-color="#7e5a1f" />
    </linearGradient>
    <linearGradient id="ding-wood" x1="18%" y1="0%" x2="82%" y2="100%">
      <stop offset="0%" stop-color="#ab6b3a" />
      <stop offset="54%" stop-color="#844d24" />
      <stop offset="100%" stop-color="#5c3214" />
    </linearGradient>
    <linearGradient id="ding-amber" x1="20%" y1="0%" x2="80%" y2="100%">
      <stop offset="0%" stop-color="#f2c470" />
      <stop offset="52%" stop-color="#da943a" />
      <stop offset="100%" stop-color="#ae6920" />
    </linearGradient>
    <linearGradient id="ding-shimmer" x1="0%" y1="0%" x2="100%" y2="35%">
      <stop offset="0%" stop-color="#f9e8c6" stop-opacity="0" />
      <stop offset="46%" stop-color="#f9e8c6" stop-opacity="0.58" />
      <stop offset="54%" stop-color="#f9e8c6" stop-opacity="0.58" />
      <stop offset="100%" stop-color="#f9e8c6" stop-opacity="0" />
    </linearGradient>
    <radialGradient id="ding-breath" cx="42%" cy="38%" r="64%">
      <stop offset="0%" stop-color="#f7f2ea" stop-opacity="0.92" />
      <stop offset="68%" stop-color="#e8eff5" stop-opacity="0.80" />
      <stop offset="100%" stop-color="#d2dfe9" stop-opacity="0.56" />
    </radialGradient>
  `,
  render(ctx) {
    const {
      at,
      s,
      absS,
      yawRad,
      hCx,
      headRx,
      hTop,
      hBot,
      headYOff,
      headScaleX,
      frontShift,
      frontScaleX,
      shoulderHalf,
      pitchPx,
      hatLagY,
      hatLagRot,
      propAng,
      backLagX,
      patActive,
      patElapsed,
      surgeEnv,
      surgeAge,
      night,
      still,
      reducedMotion,
      palette,
      ears,
      makeHeadPath,
      buildBody,
    } = ctx
    const calm = still || reducedMotion

    const aura = `${drawNightBackdropStars(at, s, night)}<ellipse class="glow-add" cx="${f(120 - s * 10)}" cy="120" rx="148" ry="134" fill="url(#ding-halo)" opacity="${night ? '0.44' : '0.92'}"/>`
    const auraFloor = floorRing(night, '#4c7194', '#c7dff2')
    const headRimLight = night
      ? {
          stroke: '#c2dcf2',
          transform: `translate(${f(s >= 0 ? -1.8 : 1.8)} -0.6)`,
          opacity: f2(0.18 + surgeEnv * 0.08),
        }
      : null

    // Lapisan belakang parka mengembang lembut dengan keliman bulu shearling krem
    const bx = -s * 11 + backLagX * 0.42
    const coatSway = calm
      ? 0
      : patActive
        ? Math.sin(patElapsed * 12) * 2.0
        : Math.sin(at * 1.7) * 0.65
    const pL = 55 + bx - coatSway * 0.35
    const pR = 185 + bx + coatSway * 0.35
    const back = `<g>
      <path d="M${f(62 + bx * 0.35)} 166 Q${f(120 + bx * 0.2)} 158 ${f(178 + bx * 0.35)} 166 L${f(174 + bx * 0.45)} 184 Q${f(120 + bx * 0.2)} 190 ${f(66 + bx * 0.45)} 184 Z" fill="url(#ding-parka-back)" stroke="${INK}" stroke-width="2.8" ${RL}/>
      <path d="M${f(70 + bx * 0.3)} 172 C${f(58 + bx * 0.78)} 190 ${f(pL - 2)} 206 ${f(pL + 2)} 217.5 Q${f(86 + bx * 0.52)} 223.2 ${f(120 + bx * 0.24)} 222.6 Q${f(154 + bx * 0.52)} 223.2 ${f(pR - 2)} 217.5 C${f(pR + 2)} 206 ${f(182 + bx * 0.78)} 190 ${f(170 + bx * 0.3)} 172 Z" fill="url(#ding-parka-back)" stroke="${INK}" stroke-width="3.0" ${RL}/>
      <path d="M${f(pL + 4)} 213.5 Q${f(86 + bx * 0.52)} 218.2 ${f(120 + bx * 0.24)} 217.8 Q${f(154 + bx * 0.52)} 218.2 ${f(pR - 4)} 213.5 L${f(pR - 3)} 217.0 Q${f(120 + bx * 0.24)} 221.4 ${f(pL + 3)} 217.0 Z" fill="#8a2633"/>
      <path d="M${f(pL + 1.5)} 216.2 Q${f(pL + 8)} 221.6 ${f(pL + 15)} 219.4 Q${f(pL + 22)} 222.8 ${f(pL + 30)} 220.4 Q${f(120 + bx * 0.24)} 223.4 ${f(pR - 30)} 220.4 Q${f(pR - 22)} 222.8 ${f(pR - 15)} 219.4 Q${f(pR - 8)} 221.6 ${f(pR - 1.5)} 216.2 L${f(pR - 3.5)} 213.0 Q${f(120 + bx * 0.24)} 217.5 ${f(pL + 3.5)} 213.0 Z" fill="#dfd2be" stroke="${INK}" stroke-width="1.35" ${RL}/>
    </g>`

    const sil = makeBatchBodySil(shoulderHalf, absS, 58.4)
    const drawToggle = (ty: number) => `<g transform="translate(120 ${f(ty)})">
      <rect x="-7.4" y="-1.7" width="3.0" height="3.4" rx="1.0" fill="#6b3b18" stroke="${INK}" stroke-width="0.7"/>
      <rect x="4.4" y="-1.7" width="3.0" height="3.4" rx="1.0" fill="#6b3b18" stroke="${INK}" stroke-width="0.7"/>
      <path d="M-5.8 0 H5.8" fill="none" stroke="#d8c3a3" stroke-width="1.55" stroke-dasharray="1.8 1.2" stroke-linecap="round"/>
      <path d="M-4.6 -0.8 C-4.8 -1.9 -2.2 -2.2 0 -2.1 C2.2 -2.2 4.8 -1.9 4.6 -0.8 L4.4 0.8 C4.6 1.9 2.2 2.2 0 2.1 C-2.2 2.2 -4.6 1.9 -4.4 0.8 Z" fill="url(#ding-wood)" stroke="${INK}" stroke-width="1.15" ${RL}/>
      <path d="M-2.4 -0.8 H2.2" fill="none" stroke="#c88c58" stroke-width="0.7" stroke-linecap="round" opacity="0.65"/>
    </g>`

    const drawPocket = (px: number, py: number, rot: number) =>
      `<g transform="translate(${f(px)} ${f(py)}) rotate(${f(rot)})">
        <rect x="-7.8" y="-3.2" width="15.6" height="10.4" rx="3.2" fill="#324c66" stroke="${INK}" stroke-width="1.35"/>
        <rect x="-6.0" y="-1.2" width="12.0" height="6.8" rx="2.0" fill="none" stroke="#6f92b3" stroke-width="0.65" stroke-dasharray="1.8 1.6" opacity="0.62"/>
        <path d="M-8.4 -3.6 H8.4 C8.8 -0.6 7.4 1.6 4.4 2.0 L0 3.0 L-4.4 2.0 C-7.4 1.6 -8.8 -0.6 -8.4 -3.6 Z" fill="#4b6e8e" stroke="${INK}" stroke-width="1.3" ${RL}/>
        <circle cx="0" cy="0.2" r="1.35" fill="url(#ding-brass)" stroke="${INK}" stroke-width="0.75"/>
      </g>`

    const body = buildBody(
      sil,
      `<path d="${sil}" fill="url(#ding-parka)"/>
      <g transform="translate(${f(frontShift)} 0) translate(120 196) scale(${f2(frontScaleX)} 1) translate(-120 -196)">
        <path d="M40 185.0 Q120 191.2 200 185.0 M40 195.8 Q120 201.8 200 195.8 M40 206.4 Q120 212.2 200 206.4" fill="none" stroke="#1e3042" stroke-width="1.35" opacity="0.68"/>
        <path d="M42 186.6 Q120 192.6 198 186.6 M42 197.3 Q120 203.2 198 197.3 M42 207.8 Q120 213.6 198 207.8" fill="none" stroke="#769aba" stroke-width="1.05" opacity="0.28"/>
        ${drawPocket(89.5, 206.0, 7)}
        ${drawPocket(150.5, 206.0, -7)}
        <rect x="113.8" y="170" width="12.4" height="47.5" rx="1.6" fill="url(#ding-placket)" stroke="${INK}" stroke-width="1.45"/>
        <line x1="120" y1="173" x2="120" y2="215" stroke="#c8b69c" stroke-width="0.9" stroke-dasharray="2.4 2.0" opacity="0.78"/>
        ${drawToggle(193.2)}
        ${drawToggle(201.8)}
        ${drawToggle(210.4)}
        <path d="M40 213.8 Q50 210.8 60 214.2 Q70 211.0 80 214.6 Q90 211.8 100 215.2 Q110 212.4 120 215.4 Q130 212.4 140 215.2 Q150 211.8 160 214.6 Q170 211.0 180 214.2 Q190 210.8 200 213.8 L200 226 H40 Z" fill="url(#ding-fur)"/>
        <path d="M40 215.6 Q50 212.8 60 216.0 Q70 213.0 80 216.4 Q90 213.6 100 216.8 Q110 214.2 120 217.0 Q130 214.2 140 216.8 Q150 213.6 160 216.4 Q170 213.0 180 216.0 Q190 212.8 200 215.6" fill="none" stroke="#c8b69c" stroke-width="1.35" opacity="0.72"/>
        <path d="M40 213.8 Q50 210.8 60 214.2 Q70 211.0 80 214.6 Q90 211.8 100 215.2 Q110 212.4 120 215.4 Q130 212.4 140 215.2 Q150 211.8 160 214.6 Q170 211.0 180 214.2 Q190 210.8 200 213.8" fill="none" stroke="${INK}" stroke-width="1.4" ${RL}/>
      </g>`,
      '#182838',
      { neckOp: 0.24, rimBase: 0.06 },
    )

    // Syal rajut Nordik cranberry berlapis + ekor berumbai + 2 tali tudung berpom-pom krem
    const colX = 120 + frontShift * 0.56
    const scHalf = 52 * (1 - 0.11 * absS)
    const tailRot =
      5 +
      propAng * 0.2 +
      (calm ? 0 : patActive ? Math.sin(patElapsed * 13) * 3.8 : Math.sin(at * 2.0) * 1.1)
    const pomBounce = calm
      ? 0
      : patActive
        ? Math.sin(patElapsed * 15) * 2.8 + Math.abs(Math.sin(patElapsed * 7.5)) * 2.2
        : Math.sin(at * 2.0 + 0.6) * 0.6
    const cordSway = calm ? 0 : propAng * 0.16

    const nordicMotif = DING_NORDIC_XS.map((dx) => {
      const dy = (1 - (dx / 42) * (dx / 42)) * 4.8
      return `<path d="M${f(dx)} ${f(dy - 2.3)} L${f(dx + 2.4)} ${f(dy)} L${f(dx)} ${f(dy + 2.3)} L${f(dx - 2.4)} ${f(dy)} Z" fill="#f4ead8" opacity="0.88"/>
        <circle cx="${f(dx + 7)}" cy="${f(dy - 0.4)}" r="0.85" fill="#f4ead8" opacity="0.72"/>`
    }).join('')

    const collarFront = `
      <g transform="translate(${f(colX - 18 * frontScaleX)} ${f(181.5 + pitchPx * 0.16)}) rotate(${f(tailRot)}) scale(${f2(frontScaleX)} 1)">
        <path d="M-4.6 19.6 L-5.2 24.4 M-1.6 20.2 L-1.8 25.0 M1.6 20.2 L1.8 25.0 M4.6 19.6 L5.2 24.4" fill="none" stroke="${INK}" stroke-width="2.4" stroke-linecap="round"/>
        <path d="M-4.6 19.6 L-5.2 24.4 M-1.6 20.2 L-1.8 25.0 M1.6 20.2 L1.8 25.0 M4.6 19.6 L5.2 24.4" fill="none" stroke="#f0e4cf" stroke-width="1.25" stroke-linecap="round"/>
        <path d="M-6.2 -1.0 H5.6 C6.8 6.8 7.2 14.2 6.0 20.4 Q0 22.0 -6.0 20.4 C-7.0 14.2 -6.8 6.8 -6.2 -1.0 Z" fill="url(#ding-berry-deep)" stroke="${INK}" stroke-width="1.95" ${RL}/>
        <path d="M-5.8 14.6 Q0 16.0 5.8 14.6 M-5.8 17.6 Q0 19.0 5.8 17.6" fill="none" stroke="#f4ead8" stroke-width="1.3" opacity="0.86"/>
        <path d="M0 7.2 L2.5 9.8 L0 12.4 L-2.5 9.8 Z" fill="#f4ead8" opacity="0.86"/>
        <circle cx="-3.6" cy="9.8" r="0.7" fill="#f4ead8" opacity="0.74"/>
        <circle cx="3.6" cy="9.8" r="0.7" fill="#f4ead8" opacity="0.74"/>
      </g>
      <path d="M${f(120 - scHalf - 1)} 172.0 Q${f(120 + frontShift * 0.25)} ${f(184.5 + pitchPx * 0.18)} ${f(120 + scHalf + 1)} 172.0 L${f(120 + scHalf - 4)} 184.2 Q${f(120 + frontShift * 0.25)} ${f(195.8 + pitchPx * 0.18)} ${f(120 - scHalf + 4)} 184.2 Z" fill="url(#ding-berry-deep)" stroke="${INK}" stroke-width="2.6" ${RL}/>
      <path d="M${f(120 - scHalf + 8)} 182.2 Q${f(120 + frontShift * 0.25)} ${f(192.4 + pitchPx * 0.18)} ${f(120 + scHalf - 8)} 182.2" fill="none" stroke="#e9d8be" stroke-width="1.05" stroke-dasharray="2.4 2.4" opacity="0.72"/>
      <path d="M${f(120 - scHalf)} 169.5 Q${f(120 + frontShift * 0.25)} ${f(180.5 + pitchPx * 0.18)} ${f(120 + scHalf)} 169.5 L${f(120 + scHalf - 3.5)} 179.4 Q${f(120 + frontShift * 0.25)} ${f(190.4 + pitchPx * 0.18)} ${f(120 - scHalf + 3.5)} 179.4 Z" fill="url(#ding-berry)" stroke="${INK}" stroke-width="2.5" ${RL}/>
      <g transform="translate(${f(120 + frontShift * 0.34)} ${f(179.0 + pitchPx * 0.18)}) scale(${f2(frontScaleX * 0.92)} 1)">
        ${nordicMotif}
      </g>
      <path d="M${f(120 - scHalf + 14)} 173.4 Q${f(120 + frontShift * 0.25)} ${f(181.6 + pitchPx * 0.18)} ${f(120 + scHalf - 14)} 173.4" fill="none" stroke="#df6e7a" stroke-width="1.5" stroke-linecap="round" opacity="0.48"/>
      ${([-1, 1] as const)
        .map((side) => {
          const ax = hCx + side * 38 * headScaleX + frontShift * 0.22
          const ay = 171.5 + pitchPx * 0.16
          const px = ax - side * 5.2 + cordSway * 0.45
          const py = 188.5 + pitchPx * 0.16 + pomBounce * (side === -1 ? 1.0 : 0.85)
          return `<g>
            <path d="M${f(ax)} ${f(ay)} Q${f(ax - side * 1.2 + cordSway * 0.15)} ${f((ay + py) * 0.52)} ${f(px)} ${f(py)}" fill="none" stroke="${INK}" stroke-width="4.0" stroke-linecap="round"/>
            <path d="M${f(ax)} ${f(ay)} Q${f(ax - side * 1.2 + cordSway * 0.15)} ${f((ay + py) * 0.52)} ${f(px)} ${f(py)}" fill="none" stroke="#f0e4cf" stroke-width="2.3" stroke-linecap="round"/>
            <path d="M${f(ax)} ${f(ay + 2)} Q${f(ax - side * 1.2 + cordSway * 0.15)} ${f((ay + py) * 0.52)} ${f(px)} ${f(py - 2)}" fill="none" stroke="#c8b69c" stroke-width="1.15" stroke-dasharray="1.8 2.2" stroke-linecap="round"/>
            ${furPom(px, py + 2.2, 5.2)}
          </g>`
        })
        .join('')}`

    // Tudung parka biru gletser + rim bulu shearling + bukaan telinga bermanset + kacamata salju amber
    const hx = hCx
    const hy = 122 + headYOff + pitchPx * 0.25
    const hoodCx = hx - s * 4.0
    const hoodRx = headRx + 11.5
    const hoodTop = hTop - 13.0
    const hoodBot = hBot + 3.0
    const hoodD = `M${f(hoodCx - hoodRx)} ${f(hy + 1)} C${f(hoodCx - hoodRx)} ${f(hoodTop + 34)} ${f(hoodCx - hoodRx * 0.56)} ${f(hoodTop)} ${f(hoodCx)} ${f(hoodTop)} C${f(hoodCx + hoodRx * 0.56)} ${f(hoodTop)} ${f(hoodCx + hoodRx)} ${f(hoodTop + 34)} ${f(hoodCx + hoodRx)} ${f(hy + 1)} C${f(hoodCx + hoodRx)} ${f(hoodBot - 11)} ${f(hoodCx + hoodRx * 0.62)} ${f(hoodBot)} ${f(hoodCx)} ${f(hoodBot)} C${f(hoodCx - hoodRx * 0.62)} ${f(hoodBot)} ${f(hoodCx - hoodRx)} ${f(hoodBot - 11)} ${f(hoodCx - hoodRx)} ${f(hy + 1)} Z`
    const inCx = hx + s * 6.0
    const inRx = headRx + 4.0
    const hoodInner = `M${f(inCx - inRx)} ${f(hy + 2)} C${f(inCx - inRx)} ${f(hTop + 28)} ${f(inCx - inRx * 0.56)} ${f(hTop - 4)} ${f(inCx)} ${f(hTop - 4)} C${f(inCx + inRx * 0.56)} ${f(hTop - 4)} ${f(inCx + inRx)} ${f(hTop + 28)} ${f(inCx + inRx)} ${f(hy + 2)} C${f(inCx + inRx)} ${f(hBot - 10)} ${f(inCx + inRx * 0.64)} ${f(hBot + 1)} ${f(inCx)} ${f(hBot + 1)} C${f(inCx - inRx * 0.64)} ${f(hBot + 1)} ${f(inCx - inRx)} ${f(hBot - 10)} ${f(inCx - inRx)} ${f(hy + 2)} Z`

    const rimCx = hx + s * 6.0
    const rimPuffs = DING_RIM_SPECS.map(([ux, dy, r]) => {
      const ax = Math.abs(ux)
      const topBlend = clamp((0.78 - ax) / 0.32, 0, 1)
      const baseCx = lerp(hx, rimCx, lerp(0.7, 1.0, topBlend))
      const rx = headRx + lerp(4.0, 2.6, topBlend)
      const px = baseCx + ux * rx
      const py = hy + dy + hatLagY * 0.14 * topBlend
      const turnBoost = 1 - Math.sign(ux) * s * 0.07
      return { x: px, y: py, r: r * (1 - 0.03 * absS) * (ux === 0 ? 1 : turnBoost), ux }
    })
    const rimRibbonD = rimPuffs.map((p, i) => `${i === 0 ? 'M' : 'L'}${f(p.x)} ${f(p.y)}`).join(' ')
    const sidePuffs = rimPuffs.filter((p) => Math.abs(p.ux) >= 0.7)

    const hoodBackOl = `
      <path d="${hoodD}" fill="none" stroke="${INK}" stroke-width="7.2" ${RL}/>
      ${sidePuffs.map((p) => `<circle cx="${f(p.x)}" cy="${f(p.y)}" r="${f(p.r + 0.5)}" fill="none" stroke="${INK}" stroke-width="7.2"/>`).join('')}`

    const headBack = `
      <path d="${hoodD}" fill="url(#ding-parka)"/>
      <path d="M${f(hoodCx - hoodRx + 6)} ${f(hy - 8)} C${f(hoodCx - hoodRx + 4)} ${f(hy + 14)} ${f(hoodCx - hoodRx + 8)} ${f(hy + 32)} ${f(hoodCx - hoodRx + 18)} ${f(hy + 44)}" fill="none" stroke="#769aba" stroke-width="2.8" stroke-linecap="round" opacity="0.28"/>
      <path d="M${f(hoodCx + hoodRx - 6)} ${f(hy - 8)} C${f(hoodCx + hoodRx - 4)} ${f(hy + 14)} ${f(hoodCx + hoodRx - 8)} ${f(hy + 32)} ${f(hoodCx + hoodRx - 18)} ${f(hy + 44)}" fill="none" stroke="#1b2b3b" stroke-width="2.8" stroke-linecap="round" opacity="0.34"/>
      <path d="${hoodInner}" fill="#1b2c3d" stroke="${INK}" stroke-width="2.2" ${RL}/>
      ${sidePuffs.map((p) => `<circle cx="${f(p.x)}" cy="${f(p.y)}" r="${f(p.r + 0.3)}" fill="url(#ding-fur)"/>`).join('')}
      <path d="${makeHeadPath(0)}" fill="none" stroke="${INK}" stroke-width="6.4" ${RL}/>`

    const shMid = (rimPuffs[14]?.y ?? hy - 52.2) + 5.2
    const shSideY = (rimPuffs[6]?.y ?? hy - 11.2) + 2.0
    const shCtrlY = 2 * shMid - shSideY
    const hatCastShadow = {
      d: `M${f(hx - headRx - 2)} ${f(shSideY)} Q${f(rimCx)} ${f(shCtrlY)} ${f(hx + headRx + 2)} ${f(shSideY)} L${f(hx + headRx + 2)} ${f(shSideY + 7.5)} Q${f(rimCx)} ${f(shCtrlY + 7.5)} ${f(hx - headRx - 2)} ${f(shSideY + 7.5)} Z`,
      opacity: '0.18',
    }

    const capBottomPts = rimPuffs
      .slice(6, 23)
      .reverse()
      .map((p) => `L${f(p.x)} ${f(p.y)}`)
      .join(' ')
    const capD = `M${f(hoodCx - hoodRx)} ${f(hy - 12)} C${f(hoodCx - hoodRx)} ${f(hoodTop + 34)} ${f(hoodCx - hoodRx * 0.56)} ${f(hoodTop)} ${f(hoodCx)} ${f(hoodTop)} C${f(hoodCx + hoodRx * 0.56)} ${f(hoodTop)} ${f(hoodCx + hoodRx)} ${f(hoodTop + 34)} ${f(hoodCx + hoodRx)} ${f(hy - 12)} ${capBottomPts} Z`

    const gCx = hx + s * 9.5
    const gCy = hTop + 0.8 + hatLagY * 0.24
    const gRot = s * 3.8 + hatLagRot * 0.24
    const stY = hTop + 26.5 + hatLagY * 0.16
    const stCtrlY = 2 * (gCy - 0.5) - stY
    const strapD = `M${f(hoodCx - hoodRx * 0.8)} ${f(stY)} Q${f(gCx)} ${f(stCtrlY)} ${f(hoodCx + hoodRx * 0.8)} ${f(stY)}`

    const clipPaths: Record<string, string> = {}
    let earHolesHtml = ''
    ears.forEach((er) => {
      const tOut = 0.24
      const tIn = 0.2
      const tL = er.side === -1 ? tOut : tIn
      const tR = er.side === -1 ? tIn : tOut
      const eLx = lerp(er.ptL.x, er.tip.x, tL)
      const eLy = lerp(er.ptL.y, er.tip.y, tL)
      const eRx = lerp(er.ptR.x, er.tip.x, tR)
      const eRy = lerp(er.ptR.y, er.tip.y, tR)
      const midX = (eLx + eRx) * 0.5
      const midY = (eLy + eRy) * 0.5
      const dx = er.tip.x - midX
      const dy = er.tip.y - midY
      const len = Math.hypot(dx, dy) || 1
      const ux = dx / len
      const uy = dy / len
      const cX = midX - ux * 3.0
      const cY = midY - uy * 3.0
      const ext = 52
      clipPaths[`ding-ear-clip-path-${er.idx}`] =
        `M${f(eLx - ux * 2.5 - (eRx - eLx) * 0.18)} ${f(eLy - uy * 2.5 - (eRy - eLy) * 0.18)} Q${f(cX)} ${f(cY)} ${f(eRx - ux * 2.5 + (eRx - eLx) * 0.18)} ${f(eRy - uy * 2.5 + (eRy - eLy) * 0.18)} L${f(eRx + ux * ext + (eRx - eLx) * 0.45)} ${f(eRy + uy * ext + (eRy - eLy) * 0.45)} L${f(eLx + ux * ext - (eRx - eLx) * 0.45)} ${f(eLy + uy * ext - (eRy - eLy) * 0.45)} Z`

      const cuffPuffs = DING_CUFF_US.map((u) => {
        const pt = quadPt(eLx, eLy, cX, cY, eRx, eRy, u)
        return [pt.x, pt.y, u > 0.15 && u < 0.85 ? 4.6 : 3.9] as const
      })
      const cuffArcD = `M${f(eLx)} ${f(eLy)} Q${f(cX)} ${f(cY)} ${f(eRx)} ${f(eRy)}`
      const ang = (Math.atan2(eRy - eLy, eRx - eLx) * 180) / Math.PI
      const halfSpan = Math.hypot(eRx - eLx, eRy - eLy) * 0.52
      const earFill = er.side < 0 ? palette.earL : palette.earR

      earHolesHtml += `<g>
        <ellipse cx="${f(midX - ux * 0.8)}" cy="${f(midY - uy * 0.8)}" rx="${f(halfSpan + 3.0)}" ry="4.8" fill="#dfd2be" stroke="${INK}" stroke-width="1.8" transform="rotate(${f(ang)} ${f(midX - ux * 0.8)} ${f(midY - uy * 0.8)})"/>
        <ellipse cx="${f(midX - ux * 0.6)}" cy="${f(midY - uy * 0.6)}" rx="${f(halfSpan + 0.2)}" ry="2.8" fill="#172636" transform="rotate(${f(ang)} ${f(midX - ux * 0.6)} ${f(midY - uy * 0.6)})"/>
        <g clip-path="url(#ding-ear-clip-${er.idx})">
          <path d="${er.outerPath}" fill="none" stroke="${INK}" stroke-width="5.6" ${RL}/>
          <path d="${er.outerPath}" fill="${earFill}"/>
          ${er.innerPath ? `<g clip-path="url(#ear-clip-${er.idx})"><path d="${er.innerPath}" fill="#F4B5C0"/></g>` : ''}
        </g>
        <g>
          ${cuffPuffs.map(([px, py, r]) => `<circle cx="${f(px)}" cy="${f(py)}" r="${f(r)}" fill="none" stroke="${INK}" stroke-width="3.6"/>`).join('')}
          <path d="${cuffArcD}" fill="none" stroke="${INK}" stroke-width="9.4" ${RL}/>
          <path d="${cuffArcD}" fill="none" stroke="url(#ding-fur)" stroke-width="6.8" ${RL}/>
          ${cuffPuffs.map(([px, py, r]) => `<circle cx="${f(px)}" cy="${f(py)}" r="${f(r)}" fill="url(#ding-fur)"/>`).join('')}
          <path d="${cuffArcD}" fill="none" stroke="#c8b69c" stroke-width="1.3" stroke-linecap="round" opacity="0.72"/>
        </g>
      </g>`
    })

    let goggleShimmer = ''
    if (surgeEnv > 0.02) {
      const uSweep = clamp(surgeAge / 1.0, 0, 1)
      const sx = lerp(-30, 30, uSweep)
      const sOp = clamp(Math.sin(uSweep * Math.PI) * 0.72, 0, 0.72)
      goggleShimmer = `<rect x="${f(sx - 9)}" y="-10" width="18" height="20" fill="url(#ding-shimmer)" opacity="${f2(sOp)}"/>`
    }
    const sheenShift = s * 2.4

    const furTufts = DING_TUFT_IDXS.map((idx) => {
      const p = rimPuffs[idx]
      if (!p) return ''
      const nx = hx - p.x
      const ny = hy - p.y
      const nl = Math.hypot(nx, ny) || 1
      const tx = p.x + (nx / nl) * (p.r * 0.42)
      const ty = p.y + (ny / nl) * (p.r * 0.42)
      const px = -ny / nl
      const py = nx / nl
      return `<path d="M${f(tx - px * 2.8)} ${f(ty - py * 2.8)} Q${f(tx + (nx / nl) * 1.8)} ${f(ty + (ny / nl) * 1.8)} ${f(tx + px * 2.8)} ${f(ty + py * 2.8)}" fill="none" stroke="#c8b69c" stroke-width="1.25" stroke-linecap="round" opacity="0.78"/>`
    }).join('')

    const headFront = `
      <path d="${capD}" fill="url(#ding-parka)" stroke="${INK}" stroke-width="2.6" ${RL}/>
      <path d="M${f(hoodCx - 34 + s * 8)} ${f(hoodTop + 8)} Q${f(hoodCx + s * 6)} ${f(hoodTop + 3)} ${f(hoodCx + 34 + s * 6)} ${f(hoodTop + 8)}" fill="none" stroke="#769aba" stroke-width="2.8" stroke-linecap="round" opacity="0.28"/>
      <path d="M${f(hoodCx + s * 4)} ${f(hoodTop + 1)} L${f(gCx)} ${f(gCy)}" fill="none" stroke="#223548" stroke-width="1.2" stroke-dasharray="2.4 2.2" opacity="0.52"/>
      <path d="${strapD}" fill="none" stroke="${INK}" stroke-width="8.4" stroke-linecap="round"/>
      <path d="${strapD}" fill="none" stroke="url(#ding-wood)" stroke-width="5.2" stroke-linecap="round"/>
      <path d="${strapD}" fill="none" stroke="#c99562" stroke-width="1.05" stroke-dasharray="2.8 2.6" stroke-linecap="round" opacity="0.76"/>
      ${earHolesHtml}
      <g>
        ${rimPuffs.map((p) => `<circle cx="${f(p.x)}" cy="${f(p.y)}" r="${f(p.r)}" fill="none" stroke="${INK}" stroke-width="4.2"/>`).join('')}
        <path d="${rimRibbonD}" fill="none" stroke="${INK}" stroke-width="14.8" ${RL}/>
        <path d="${rimRibbonD}" fill="none" stroke="url(#ding-fur)" stroke-width="11.8" ${RL}/>
        ${rimPuffs.map((p) => `<circle cx="${f(p.x)}" cy="${f(p.y)}" r="${f(p.r)}" fill="url(#ding-fur)"/>`).join('')}
        ${furTufts}
      </g>
      <g transform="translate(${f(gCx)} ${f(gCy)}) rotate(${f(gRot)}) scale(${f2(frontScaleX)} 0.94)">
        <rect x="-21.6" y="-7.4" width="19.6" height="14.8" rx="6.2" fill="none" stroke="${INK}" stroke-width="5.0" transform="rotate(-3 -11.8 0)"/>
        <rect x="2.0" y="-7.4" width="19.6" height="14.8" rx="6.2" fill="none" stroke="${INK}" stroke-width="5.0" transform="rotate(3 11.8 0)"/>
        <rect x="-24.2" y="-3.2" width="3.8" height="6.4" rx="1.2" fill="url(#ding-brass)" stroke="${INK}" stroke-width="1.2"/>
        <rect x="20.4" y="-3.2" width="3.8" height="6.4" rx="1.2" fill="url(#ding-brass)" stroke="${INK}" stroke-width="1.2"/>
        <rect x="-21.6" y="-7.0" width="19.6" height="14.8" rx="6.2" fill="#6b3b18" transform="rotate(-3 -11.8 0.4)"/>
        <rect x="2.0" y="-7.0" width="19.6" height="14.8" rx="6.2" fill="#6b3b18" transform="rotate(3 11.8 0.4)"/>
        <rect x="-21.2" y="-7.4" width="18.8" height="14.6" rx="6.0" fill="url(#ding-brass)" stroke="${INK}" stroke-width="1.55" transform="rotate(-3 -11.8 0)"/>
        <rect x="2.4" y="-7.4" width="18.8" height="14.6" rx="6.0" fill="url(#ding-brass)" stroke="${INK}" stroke-width="1.55" transform="rotate(3 11.8 0)"/>
        <rect x="-4.0" y="-2.2" width="8.0" height="4.4" rx="1.5" fill="url(#ding-wood)" stroke="${INK}" stroke-width="1.25"/>
        <circle cx="-2.0" cy="0" r="0.85" fill="#e8c882"/>
        <circle cx="2.0" cy="0" r="0.85" fill="#e8c882"/>
        <rect x="-18.6" y="-5.0" width="13.6" height="10.0" rx="4.3" fill="url(#ding-amber)" stroke="#7a4612" stroke-width="1.05" transform="rotate(-3 -11.8 0)"/>
        <rect x="5.0" y="-5.0" width="13.6" height="10.0" rx="4.3" fill="url(#ding-amber)" stroke="#7a4612" stroke-width="1.05" transform="rotate(3 11.8 0)"/>
        <g clip-path="url(#ding-lenses-clip)">
          <polygon points="${f(-16.5 + sheenShift)},-6 ${f(-12.2 + sheenShift)},-6 ${f(-8.8 + sheenShift)},6 ${f(-13.1 + sheenShift)},6" fill="#f8deb0" opacity="0.44"/>
          <polygon points="${f(-10.8 + sheenShift)},-6 ${f(-9.0 + sheenShift)},-6 ${f(-5.6 + sheenShift)},6 ${f(-7.4 + sheenShift)},6" fill="#f8deb0" opacity="0.24"/>
          <polygon points="${f(7.2 + sheenShift)},-6 ${f(11.5 + sheenShift)},-6 ${f(14.9 + sheenShift)},6 ${f(10.6 + sheenShift)},6" fill="#f8deb0" opacity="0.44"/>
          <polygon points="${f(12.9 + sheenShift)},-6 ${f(14.7 + sheenShift)},-6 ${f(18.1 + sheenShift)},6 ${f(16.3 + sheenShift)},6" fill="#f8deb0" opacity="0.24"/>
          ${goggleShimmer}
        </g>
        <path d="M-17.8 -5.4 Q-11.8 -7.0 -6.0 -5.6 M6.0 -5.6 Q11.8 -7.0 17.8 -5.4" fill="none" stroke="#f0d59a" stroke-width="1.05" stroke-linecap="round" opacity="0.72"/>
      </g>`

    const flCol = night ? '#e2edf7' : '#d6e5f2'
    const flStr = night ? '#a0c2de' : '#80a6c4'
    const orbitBack = DING_SNOW.map(([xBase, ph, spd, drift, r, seed]) => {
      const u = (ph + at * spd * (1 + surgeEnv * 0.24)) % 1
      const xx = 120 + xBase + Math.sin(at * 0.85 + seed) * drift - u * 14 - s * 8
      const yy = -26 + u * 234
      const rot = (calm ? 0 : at * 18) + seed * 42
      const op = clamp(Math.sin(u * Math.PI) * (night ? 0.46 : 0.44), 0, 0.48)
      return snowCrystal(xx, yy, r, flCol, flStr, rot, op)
    }).join('')

    let orbitFront = ''
    if (patActive && patElapsed < 0.85) {
      const pu = patElapsed / 0.85
      const pSc =
        pu < 0.24 ? 0.28 + 0.72 * Math.sin((pu / 0.24) * Math.PI * 0.5) : 1.0 + (pu - 0.24) * 0.28
      const pOp =
        pu < 0.18
          ? (pu / 0.18) * 0.72
          : clamp((1 - Math.pow((pu - 0.18) / 0.82, 1.3)) * 0.72, 0, 0.72)
      const brX = hCx + Math.sin(yawRad) * 58 + 11 + pu * 22
      const brY = 134 + headYOff + pitchPx * 0.85 - pu * 16
      orbitFront = `<g transform="translate(${f(brX)} ${f(brY)}) scale(${f2(pSc)})" opacity="${f2(pOp)}">
        <circle cx="-6.2" cy="1.6" r="3.4" fill="url(#ding-breath)" stroke="#b3c7d8" stroke-width="0.75"/>
        <circle cx="-1.6" cy="-1.4" r="4.6" fill="url(#ding-breath)" stroke="#b3c7d8" stroke-width="0.75"/>
        <circle cx="3.8" cy="-0.6" r="4.0" fill="url(#ding-breath)" stroke="#b3c7d8" stroke-width="0.75"/>
        <circle cx="1.2" cy="2.2" r="3.6" fill="url(#ding-breath)"/>
        <circle cx="-1.2" cy="-0.6" r="3.8" fill="#f7f2ea" opacity="0.78"/>
      </g>`
    }

    return {
      aura,
      auraFloor,
      back,
      hoodBackOl,
      ...body,
      ...renderCustomSleevePair(ctx, DING_SLEEVE),
      collarFront,
      headBack,
      headFront,
      orbitBack,
      orbitFront,
      hatCastShadow,
      headRimLight,
      clipPaths,
    }
  },
}

const parfait: Costume25DEntry = {
  id: 'parfait',
  ears: 'show',
  ringLight: '#c4687f',
  ringDark: '#f3c9d4',
  patColors: ['#e36582', '#f0d48a', '#9fc9a6'],
  defs: `
    ${GOLD_MATTE_DEF}
    <radialGradient id="parf-halo" cx="50%" cy="46%" r="52%">
      <stop offset="0%" stop-color="#fbf4ea" stop-opacity="0.48" />
      <stop offset="58%" stop-color="#f2c4d0" stop-opacity="0.18" />
      <stop offset="100%" stop-color="#f2c4d0" stop-opacity="0" />
    </radialGradient>
    <linearGradient id="parf-pink" x1="20%" y1="0%" x2="80%" y2="100%">
      <stop offset="0%" stop-color="#f3a6b9" />
      <stop offset="52%" stop-color="#e588a0" />
      <stop offset="100%" stop-color="#cf6c86" />
    </linearGradient>
    <linearGradient id="parf-rose" x1="18%" y1="0%" x2="82%" y2="100%">
      <stop offset="0%" stop-color="#df6d89" />
      <stop offset="54%" stop-color="#c64e6c" />
      <stop offset="100%" stop-color="#9e3550" />
    </linearGradient>
    <linearGradient id="parf-berry" x1="18%" y1="0%" x2="82%" y2="100%">
      <stop offset="0%" stop-color="#cc4766" />
      <stop offset="52%" stop-color="#ad314e" />
      <stop offset="100%" stop-color="#832037" />
    </linearGradient>
    <linearGradient id="parf-berry-deep" x1="0%" y1="0%" x2="0%" y2="100%">
      <stop offset="0%" stop-color="#a22e49" />
      <stop offset="100%" stop-color="#6e1a2e" />
    </linearGradient>
    <linearGradient id="parf-cream" x1="20%" y1="0%" x2="80%" y2="100%">
      <stop offset="0%" stop-color="#fbf4ea" />
      <stop offset="60%" stop-color="#f4e8d7" />
      <stop offset="100%" stop-color="#e6d5be" />
    </linearGradient>
    <linearGradient id="parf-whip" x1="24%" y1="0%" x2="76%" y2="100%">
      <stop offset="0%" stop-color="#fcf6ed" />
      <stop offset="64%" stop-color="#f1e3cf" />
      <stop offset="100%" stop-color="#dfc9ae" />
    </linearGradient>
    <linearGradient id="parf-cocoa" x1="18%" y1="0%" x2="82%" y2="100%">
      <stop offset="0%" stop-color="#7c4f3e" />
      <stop offset="54%" stop-color="#5f3a2c" />
      <stop offset="100%" stop-color="#42261c" />
    </linearGradient>
    <linearGradient id="parf-strawb" x1="24%" y1="8%" x2="78%" y2="96%">
      <stop offset="0%" stop-color="#ef6c75" />
      <stop offset="54%" stop-color="#d44552" />
      <stop offset="100%" stop-color="#a32b38" />
    </linearGradient>
    <linearGradient id="parf-mint" x1="12%" y1="0%" x2="88%" y2="100%">
      <stop offset="0%" stop-color="#9cc99e" />
      <stop offset="100%" stop-color="#65946a" />
    </linearGradient>
    <radialGradient id="parf-pearl" cx="38%" cy="32%" r="66%">
      <stop offset="0%" stop-color="#fcf5ea" />
      <stop offset="62%" stop-color="#f0dfcb" />
      <stop offset="100%" stop-color="#d8bea2" />
    </radialGradient>
  `,
  render(ctx) {
    const {
      at,
      s,
      c,
      absS,
      hCx,
      hTop,
      headYOff,
      headScaleX,
      frontShift,
      frontScaleX,
      shoulderHalf,
      pitchPx,
      breath,
      hatLagY,
      hatLagRot,
      propAng,
      backLagX,
      patActive,
      patElapsed,
      surgeEnv,
      night,
      still,
      reducedMotion,
      ears,
      buildBody,
    } = ctx
    const calm = still || reducedMotion
    const earL = ears.find((er) => er.side === -1)
    const earR = ears.find((er) => er.side === 1)

    const aura = `${drawNightBackdropStars(at, s, night)}<ellipse class="glow-add" cx="${f(120 - s * 10)}" cy="120" rx="148" ry="134" fill="url(#parf-halo)" opacity="${night ? '0.44' : '0.92'}"/>`
    const auraFloor = floorRing(night, '#c4687f', '#f3c9d4')
    const headRimLight = night
      ? {
          stroke: '#f3c8d4',
          transform: `translate(${f(s >= 0 ? -1.8 : 1.8)} -0.6)`,
          opacity: f2(0.18 + surgeEnv * 0.08),
        }
      : null

    // Tas selempang makaron stroberi krim
    const pouchBehind = s < -0.18
    const pX = 120 - 52 * c + 12 * s + backLagX * 0.24
    const pY = 207.2 + breath * 0.4
    const pRot = 10 + propAng * 0.22 - s * 5
    const macaronHtml = `<g transform="translate(${f(pX)} ${f(pY)}) rotate(${f(pRot)}) scale(0.88)">
      <path d="${MAC_TOP_D}" fill="none" stroke="${INK}" stroke-width="5.2" ${RL}/>
      <path d="${MAC_CREAM_D}" fill="none" stroke="${INK}" stroke-width="5.0" ${RL}/>
      <path d="${MAC_BOT_D}" fill="none" stroke="${INK}" stroke-width="5.2" ${RL}/>
      <circle cx="-7.6" cy="-5.2" r="1.45" fill="url(#gold-matte)" stroke="${INK}" stroke-width="0.9"/>
      <circle cx="7.6" cy="-5.2" r="1.45" fill="url(#gold-matte)" stroke="${INK}" stroke-width="0.9"/>
      <path d="${MAC_BOT_D}" fill="url(#parf-pink)" stroke="${INK}" stroke-width="1.25" ${RL}/>
      <path d="M-7.4 3.4 Q-5.2 4.8 -3.0 3.6 Q0 5.0 3.0 3.6 Q5.2 4.8 7.4 3.4" fill="none" stroke="#c86882" stroke-width="1.05" stroke-linecap="round"/>
      <path d="${MAC_CREAM_D}" fill="url(#parf-cream)" stroke="${INK}" stroke-width="1.15" ${RL}/>
      <path d="M-7.8 0.5 Q-4.8 2.0 -1.8 0.6 Q1.2 2.2 4.2 0.7 Q6.4 1.8 7.8 0.4" fill="none" stroke="#d8c3aa" stroke-width="0.95" stroke-linecap="round"/>
      <path d="${MAC_TOP_D}" fill="url(#parf-pink)" stroke="${INK}" stroke-width="1.25" ${RL}/>
      <path d="M-7.4 -2.2 Q-5.0 -0.8 -2.6 -2.0 Q0 -0.6 2.6 -2.0 Q5.0 -0.8 7.4 -2.2" fill="none" stroke="#c86882" stroke-width="1.1" stroke-linecap="round"/>
      <path d="M-5.2 -6.2 Q-1.6 -8.0 3.0 -7.0" fill="none" stroke="#f9d0da" stroke-width="1.35" stroke-linecap="round" opacity="0.72"/>
      <circle cx="0" cy="-9.6" r="1.75" fill="url(#gold-matte)" stroke="${INK}" stroke-width="0.85"/>
    </g>`

    // Pita bustle belakang empuk dengan renda krem berlekuk
    const obX = 120 - s * 22 + backLagX * 0.46
    const bowBob = calm
      ? 0
      : patActive
        ? -Math.abs(Math.sin(patElapsed * 12.5)) * 2.8
        : Math.sin(at * 1.9) * 0.7
    const obY = Math.min(196.6, 195.4 - pitchPx * 0.14 + bowBob)
    const bowL = clamp(0.98 + s * 0.24, 0.76, 1.1)
    const bowR = clamp(0.98 - s * 0.24, 0.76, 1.1)
    const ribSway = calm
      ? 0
      : propAng * 0.15 +
        (patActive ? Math.sin(patElapsed * 11.5) * 3.0 : Math.sin(at * 1.85) * 0.95)
    const bowPulseY = 1 + (patActive ? Math.sin(patElapsed * 12.5) * 0.04 : 0)

    const drawBustleSide = (dir: -1 | 1, sc: number) =>
      `<g transform="translate(${f(dir * 30.2)} 0) rotate(${f(dir * 8.5)}) scale(${f2(-dir * sc)} ${f2(bowPulseY)})">
        <g transform="rotate(${f(dir * ribSway * 0.28)} -8 10)">
          <path d="M-10 8.6 C-18 10.4 -25.5 12.6 -31.8 15.6 C-33.0 16.8 -31.0 18.2 -28.0 18.0 C-23.4 17.6 -19.0 15.8 -14.8 14.0 C-10.8 12.4 -6.4 11.4 -2 11.0 Z" fill="url(#parf-berry-deep)" stroke="${INK}" stroke-width="2.4" ${RL}/>
          <path d="M-7 9.6 C-13 12.2 -18 14.8 -22.2 17.8 C-23.0 18.8 -21.0 19.8 -18.2 19.2 C-14.6 18.2 -10.8 16.2 -7.6 14.2 C-4.8 12.4 -2.2 11.6 0 11.4 Z" fill="url(#parf-rose)" stroke="${INK}" stroke-width="2.2" ${RL}/>
          <path d="M-12 10.8 C-18.5 12.4 -24.5 14.2 -28.8 16.6" fill="none" stroke="#f4e0c8" stroke-width="1.05" stroke-linecap="round" opacity="0.78"/>
        </g>
        <path d="${LACE_FRILL_D}" fill="url(#parf-cream)" stroke="${INK}" stroke-width="2.5" ${RL}/>
        <path d="M-16 -12.6 Q-26 -14.8 -34 -9.6 M-42 -2.6 Q-45.8 3.2 -42.2 8.0 M-34 14.4 Q-24 17.2 -14 13.0" fill="none" stroke="#d5bfa4" stroke-width="1.0" stroke-dasharray="1.8 2.2" stroke-linecap="round" opacity="0.82"/>
        <path d="${BUSTLE_OUTER_D}" fill="url(#parf-berry)" stroke="${INK}" stroke-width="2.6" ${RL}/>
        <path d="${BUSTLE_INNER_D}" fill="url(#parf-rose)" stroke="#7a1f35" stroke-width="1.25" ${RL}/>
        <path d="M-4.2 -1.2 Q-17.5 -4.2 -29.0 -0.2 M-4.0 2.6 Q-16.8 4.8 -27.2 5.4" fill="none" stroke="#761c32" stroke-width="1.3" stroke-linecap="round" opacity="0.66"/>
        <path d="M-8.5 -8.8 C-21.0 -13.4 -34.0 -11.4 -38.8 -3.4" fill="none" stroke="#f4a8ba" stroke-width="1.25" stroke-linecap="round" opacity="0.56"/>
      </g>`

    const back = `<g transform="translate(${f(obX)} ${f(obY)})">
      ${drawBustleSide(-1, bowL)}
      ${drawBustleSide(1, bowR)}
    </g>${pouchBehind ? macaronHtml : ''}`

    const sil = makeBatchBodySil(shoulderHalf, absS, 58.2)
    const strapEndX = pouchBehind ? 44 : 67
    const strapEndY = pouchBehind ? 202 : 206
    const body = buildBody(
      sil,
      `<path d="${sil}" fill="url(#parf-pink)"/>
      <g transform="translate(${f(frontShift)} 0) translate(120 196) scale(${f2(frontScaleX)} 1) translate(-120 -196)">
        <path d="M98 171 Q101 184 99 197 M142 171 Q139 184 141 197" fill="none" stroke="#b3536c" stroke-width="1.05" stroke-linecap="round" opacity="0.58"/>
        <line x1="120" y1="184" x2="120" y2="196" stroke="#b3536c" stroke-width="0.95" opacity="0.50"/>
        <circle cx="120" cy="189.2" r="1.45" fill="url(#parf-pearl)" stroke="#8c3c51" stroke-width="0.65"/>
        <circle cx="120" cy="194.2" r="1.45" fill="url(#parf-pearl)" stroke="#8c3c51" stroke-width="0.65"/>
        <path d="M40 207 Q120 214 200 207 L200 226 H40 Z" fill="url(#parf-rose)"/>
        <path d="M40 215.2 Q120 222.0 200 215.2" fill="none" stroke="#9cc99e" stroke-width="3.2"/>
        <path d="M40 213.6 Q120 220.4 200 213.6 M40 217.2 Q120 224.0 200 217.2" fill="none" stroke="#623c2e" stroke-width="1.25"/>
        <path d="M42 219.2 Q50 223.8 58 219.8 Q66 224.4 74 220.4 Q82 224.8 90 221.0 Q98 225.2 106 221.4 Q114 225.4 120 221.6 Q126 225.4 134 221.4 Q142 225.2 150 221.0 Q158 224.8 166 220.4 Q174 224.4 182 219.8 Q190 223.8 198 219.2 L198 226 H42 Z" fill="url(#parf-cream)"/>
        <path d="M42 219.2 Q50 223.8 58 219.8 Q66 224.4 74 220.4 Q82 224.8 90 221.0 Q98 225.2 106 221.4 Q114 225.4 120 221.6 Q126 225.4 134 221.4 Q142 225.2 150 221.0 Q158 224.8 166 220.4 Q174 224.4 182 219.8 Q190 223.8 198 219.2" fill="none" stroke="#8e3148" stroke-width="1.15"/>
        <path d="M77 198.2 Q120 205.2 163 198.2 C168 205.0 170 210.8 167.5 215.2 Q159 218.2 151 215.2 Q143 219.0 135 216.2 Q127 219.8 120 216.8 Q113 219.8 105 216.2 Q97 219.0 89 215.2 Q81 218.2 72.5 215.2 C70 210.8 72 205.0 77 198.2 Z" fill="url(#parf-cream)" stroke="${INK}" stroke-width="1.5" ${RL}/>
        <path d="M89 201.4 L84 214.2 M103 203.2 L100 215.4 M114 204.0 L113 216.0 M126 204.0 L127 216.0 M137 203.2 L140 215.4 M151 201.4 L156 214.2" fill="none" stroke="#d5c0a6" stroke-width="0.95" stroke-linecap="round" opacity="0.78"/>
        <path d="M74 212.8 Q120 218.6 166 212.8" fill="none" stroke="#e588a0" stroke-width="1.15" stroke-dasharray="2.4 2.0" stroke-linecap="round"/>
        <path d="M76 210.8 Q120 216.4 164 210.8" fill="none" stroke="#85b589" stroke-width="0.9" opacity="0.78"/>
        <g transform="translate(145.5 208.2) rotate(10)">
          <path d="M0 -2.4 C2.0 -2.4 2.8 -0.4 1.8 1.6 C1.0 3.0 -1.0 3.0 -1.8 1.6 C-2.8 -0.4 -2.0 -2.4 0 -2.4 Z" fill="#dc4e5b" stroke="${INK}" stroke-width="0.65"/>
          <path d="M-2.2 -2.2 L0 -1.2 L2.2 -2.2 L1.0 -3.4 L0 -2.6 L-1.0 -3.4 Z" fill="#6f9e73"/>
          <circle cx="-0.7" cy="-0.4" r="0.32" fill="#f3d892"/>
          <circle cx="0.7" cy="-0.2" r="0.32" fill="#f3d892"/>
          <circle cx="0" cy="1.2" r="0.32" fill="#f3d892"/>
        </g>
        <path d="M40 194.2 Q120 202.2 200 194.2 L200 200.6 Q120 208.6 40 200.6 Z" fill="url(#parf-berry)" stroke="${INK}" stroke-width="1.65" ${RL}/>
        <path d="M42 199.6 Q120 207.4 198 199.6" fill="none" stroke="#533226" stroke-width="2.1"/>
        <path d="M44 196.4 Q120 204.2 196 196.4" fill="none" stroke="#f0d594" stroke-width="0.85" stroke-dasharray="2.4 2.4" opacity="0.82"/>
        <path d="M148 167 L153.2 167 L${strapEndX + 2.8} ${strapEndY + 2.5} L${strapEndX - 1.6} ${strapEndY - 1.4} Z" fill="url(#parf-cocoa)" stroke="${INK}" stroke-width="1.25" ${RL}/>
        <path d="M150.4 168 L${strapEndX + 1.0} ${strapEndY + 0.5}" fill="none" stroke="#e4c27c" stroke-width="0.7" stroke-dasharray="2.2 2.4" opacity="0.72"/>
        <rect x="130.5" y="176.2" width="4.4" height="3.2" rx="0.9" fill="url(#gold-matte)" stroke="${INK}" stroke-width="0.7" transform="rotate(-24 132.7 177.8)"/>
      </g>`,
      '#7c2f44',
      { neckOp: 0.22, rimBase: 0.06, afterClip: pouchBehind ? '' : macaronHtml },
    )

    // Kerah Peter Pan renda krem + pita dada beri + bros hati emas mutiara
    const colX = 120 + frontShift * 0.72
    const colY = 176.4 + pitchPx * 0.16
    const collarFront = `<g transform="translate(${f(colX)} ${f(colY)}) scale(${f2(frontScaleX)} 1)">
      <path d="${PETER_PAN_L}" fill="url(#parf-cream)" stroke="${INK}" stroke-width="1.45" ${RL} transform="translate(-1.2 1.6) scale(1.06)"/>
      <path d="${PETER_PAN_R}" fill="url(#parf-cream)" stroke="${INK}" stroke-width="1.45" ${RL} transform="translate(1.2 1.6) scale(1.06)"/>
      <path d="${PETER_PAN_L}" fill="url(#parf-cream)" stroke="${INK}" stroke-width="1.45" ${RL}/>
      <path d="${PETER_PAN_R}" fill="url(#parf-cream)" stroke="${INK}" stroke-width="1.45" ${RL}/>
      <path d="M-21.6 1.2 C-23.4 4.2 -20.2 7.8 -14.8 8.6 C-10.2 9.4 -5.2 8.2 -2.2 5.2" fill="none" stroke="#623c2e" stroke-width="1.3" stroke-linecap="round"/>
      <path d="M21.6 1.2 C23.4 4.2 20.2 7.8 14.8 8.6 C10.2 9.4 5.2 8.2 2.2 5.2" fill="none" stroke="#623c2e" stroke-width="1.3" stroke-linecap="round"/>
      <circle cx="-16.5" cy="5.2" r="0.65" fill="#d3bca0"/>
      <circle cx="-11.0" cy="6.2" r="0.65" fill="#d3bca0"/>
      <circle cx="-6.2" cy="5.2" r="0.65" fill="#d3bca0"/>
      <circle cx="16.5" cy="5.2" r="0.65" fill="#d3bca0"/>
      <circle cx="11.0" cy="6.2" r="0.65" fill="#d3bca0"/>
      <circle cx="6.2" cy="5.2" r="0.65" fill="#d3bca0"/>
      <g transform="translate(0 7.2)">
        <path d="M-1.6 1.6 C-4.2 5.2 -6.0 8.6 -6.2 11.4 C-5.4 12.6 -3.2 12.4 -2.2 11.0 C-1.0 8.6 -0.2 5.4 0.2 2.4 Z" fill="url(#parf-berry-deep)" stroke="${INK}" stroke-width="1.25" ${RL}/>
        <path d="M1.6 1.6 C4.2 5.2 6.0 8.6 6.2 11.4 C5.4 12.6 3.2 12.4 2.2 11.0 C1.0 8.6 0.2 5.4 -0.2 2.4 Z" fill="url(#parf-berry-deep)" stroke="${INK}" stroke-width="1.25" ${RL}/>
        <path d="M-0.8 0 C-5.2 -5.4 -12.6 -4.0 -11.4 1.6 C-10.4 6.0 -4.6 5.0 -0.8 1.4 Z" fill="url(#parf-berry)" stroke="${INK}" stroke-width="1.35" ${RL}/>
        <path d="M0.8 0 C5.2 -5.4 12.6 -4.0 11.4 1.6 C10.4 6.0 4.6 5.0 0.8 1.4 Z" fill="url(#parf-berry)" stroke="${INK}" stroke-width="1.35" ${RL}/>
        <path d="M-8.2 0.2 Q-5.2 1.2 -2.6 0.8 M8.2 0.2 Q5.2 1.2 2.6 0.8" fill="none" stroke="#751c31" stroke-width="0.95" stroke-linecap="round"/>
        <path d="M-9.0 -1.6 Q-6.0 -2.8 -3.4 -1.4 M9.0 -1.6 Q6.0 -2.8 3.4 -1.4" fill="none" stroke="#f092a8" stroke-width="0.8" stroke-linecap="round" opacity="0.65"/>
        <path d="M0 4.2 C-2.4 2.2 -4.0 0.6 -4.0 -1.1 A2.15 2.15 0 0 1 0 -2.2 A2.15 2.15 0 0 1 4.0 -1.1 C4.0 0.6 2.4 2.2 0 4.2 Z" fill="url(#gold-matte)" stroke="${INK}" stroke-width="1.15" ${RL}/>
        <path d="M0 2.9 C-1.6 1.5 -2.6 0.4 -2.6 -0.8 A1.35 1.35 0 0 1 0 -1.5 A1.35 1.35 0 0 1 2.6 -0.8 C2.6 0.4 1.6 1.5 0 2.9 Z" fill="url(#parf-pearl)"/>
        <circle cx="-0.85" cy="-0.8" r="0.45" fill="#fbf4ea"/>
      </g>
    </g>`

    // Bando renda kachusha krem & pita mawar beludru di antara kedua telinga
    const eLiIx = earL ? earL.iI.x : hCx - 34
    const eRiIx = earR ? earR.iI.x : hCx + 34
    const hdLx = eLiIx + 8.0
    const hdRx = eRiIx - 8.0
    const hdSpan = Math.max(36, hdRx - hdLx)
    const hdSc = clamp(hdSpan / 52, 0.78, 1.0)
    const hdLy = hTop + 9.2 + hatLagY * 0.22
    const hdRy = hTop + 9.2 + hatLagY * 0.22
    const hdMx = (hdLx + hdRx) * 0.5 + s * 1.8
    const hdMy = hTop - 1.2 + hatLagY * 0.28
    const hdCtrlY = 2 * hdMy - (hdLy + hdRy) * 0.5
    const archPt = (u: number) => {
      const m1 = 1 - u
      const pt = quadPt(hdLx, hdLy, hdMx, hdCtrlY, hdRx, hdRy, u)
      return {
        x: pt.x,
        y: pt.y,
        tx: 2 * m1 * (hdMx - hdLx) + 2 * u * (hdRx - hdMx),
        ty: 2 * m1 * (hdCtrlY - hdLy) + 2 * u * (hdRy - hdCtrlY),
      }
    }

    const bandL = `M${f(hdLx + 4)} ${f(hdLy + 0.5)} Q${f(hdLx - 4)} ${f(hdLy + 4.5)} ${f(eLiIx - 2)} ${f(hdLy + 9.5)}`
    const bandR = `M${f(hdRx - 4)} ${f(hdRy + 0.5)} Q${f(hdRx + 4)} ${f(hdRy + 4.5)} ${f(eRiIx + 2)} ${f(hdRy + 9.5)}`
    const headBand = `
      <path d="${bandL}" fill="none" stroke="${INK}" stroke-width="3.6" stroke-linecap="round"/>
      <path d="${bandL}" fill="none" stroke="#c64e6c" stroke-width="1.9" stroke-linecap="round"/>
      <path d="${bandR}" fill="none" stroke="${INK}" stroke-width="3.6" stroke-linecap="round"/>
      <path d="${bandR}" fill="none" stroke="#c64e6c" stroke-width="1.9" stroke-linecap="round"/>`

    const rw1 = calm
      ? 0
      : Math.sin(at * 2.2) * 3.2 +
        propAng * 0.24 +
        (patActive ? Math.sin(patElapsed * 13) * 4.5 : 0)
    const rw2 = calm
      ? 0
      : Math.sin(at * 2.2 - 1.1) * 3.6 +
        propAng * 0.28 +
        (patActive ? Math.sin(patElapsed * 13 - 0.8) * 5.0 : 0)
    const bowLAnchor = archPt(0.18)
    const rAx = bowLAnchor.x - 4.0
    const rAy = bowLAnchor.y - 1.5
    const rt1X = hCx - 88 * headScaleX - s * 5.0 + rw1 * 0.72
    const rt1Y = hTop + 52 + hatLagY * 0.16 + Math.abs(rw1) * 0.25
    const rt2X = hCx - 78 * headScaleX - s * 4.2 + rw2 * 0.65
    const rt2Y = hTop + 69 + hatLagY * 0.16 + Math.abs(rw2) * 0.25
    const headBack = `<g>
      <path d="M${f(rAx)} ${f(rAy + 3)} C${f(rAx - 26)} ${f(rAy + 4)} ${f(rt2X + 10)} ${f(rt2Y - 26 + rw2 * 0.35)} ${f(rt2X)} ${f(rt2Y)} C${f(rt2X + 1.2)} ${f(rt2Y + 4.8)} ${f(rt2X + 6.2)} ${f(rt2Y + 6.4)} ${f(rt2X + 9.2)} ${f(rt2Y + 3.2)} C${f(rt2X + 18)} ${f(rt2Y - 20 + rw2 * 0.25)} ${f(rAx - 18)} ${f(rAy + 12)} ${f(rAx + 2)} ${f(rAy + 10)} Z" fill="url(#parf-berry-deep)" stroke="${INK}" stroke-width="2.2" ${RL}/>
      <path d="M${f(rAx)} ${f(rAy)} C${f(rAx - 28)} ${f(rAy - 2)} ${f(rt1X + 8)} ${f(rt1Y - 22 + rw1 * 0.35)} ${f(rt1X)} ${f(rt1Y)} C${f(rt1X + 0.8)} ${f(rt1Y + 4.8)} ${f(rt1X + 6.0)} ${f(rt1Y + 6.8)} ${f(rt1X + 9.4)} ${f(rt1Y + 3.8)} C${f(rt1X + 17)} ${f(rt1Y - 16 + rw1 * 0.25)} ${f(rAx - 20)} ${f(rAy + 7)} ${f(rAx + 2)} ${f(rAy + 7.5)} Z" fill="url(#parf-rose)" stroke="${INK}" stroke-width="2.3" ${RL}/>
      <path d="M${f(rAx - 12)} ${f(rAy + 3.2)} C${f(rAx - 30)} ${f(rAy + 6)} ${f(rt1X + 10)} ${f(rt1Y - 14 + rw1 * 0.3)} ${f(rt1X + 5.2)} ${f(rt1Y + 2.2)}" fill="none" stroke="#f0d592" stroke-width="0.95" stroke-linecap="round" opacity="0.78"/>
    </g>`

    const hatCastShadow = {
      d: `M${f(hdLx - 4)} ${f(hdLy + 4)} Q${f(hdMx)} ${f(hdCtrlY + 9.5)} ${f(hdRx + 4)} ${f(hdRy + 4)} L${f(hdRx + 2)} ${f(hdRy + 9)} Q${f(hdMx)} ${f(hdCtrlY + 14.5)} ${f(hdLx - 2)} ${f(hdLy + 9)} Z`,
      opacity: '0.16',
    }

    const topPuffs: { x: number; y: number; r: number }[] = []
    const botPuffs: { x: number; y: number; r: number }[] = []
    const nPuff = 9
    for (let i = 0; i < nPuff; i++) {
      const u = i / (nPuff - 1)
      const p = archPt(u)
      const tl = Math.hypot(p.tx, p.ty) || 1
      const nx = p.ty / tl
      const ny = -p.tx / tl
      const env = 0.72 + 0.28 * Math.sin(u * Math.PI)
      topPuffs.push({ x: p.x + nx * (4.2 * env), y: p.y + ny * (4.2 * env), r: 4.3 * env * hdSc })
      botPuffs.push({ x: p.x - nx * (3.6 * env), y: p.y - ny * (3.6 * env), r: 3.2 * env * hdSc })
    }
    const archD = `M${f(hdLx)} ${f(hdLy)} Q${f(hdMx)} ${f(hdCtrlY)} ${f(hdRx)} ${f(hdRy)}`
    const allPuffs = [...topPuffs, ...botPuffs]

    const stPt = archPt(0.7)
    const stAng = (Math.atan2(stPt.ty, stPt.tx) * 180) / Math.PI
    const bowLAng = (Math.atan2(bowLAnchor.ty, bowLAnchor.tx) * 180) / Math.PI

    const headFront = `
      <path d="M${f(bowLAnchor.x - 1.5)} ${f(bowLAnchor.y - 2.6)} Q${f(eLiIx + 5.5)} ${f(hdLy - 3.6)} ${f(eLiIx + 2.2)} ${f(hdLy - 1.0)} L${f(eLiIx + 4.4)} ${f(hdLy + 2.4)} Q${f(eLiIx + 7.4)} ${f(hdLy + 0.6)} ${f(bowLAnchor.x)} ${f(bowLAnchor.y + 1.6)} Z" fill="url(#parf-rose)" stroke="${INK}" stroke-width="1.3" ${RL}/>
      <g>
        ${allPuffs.map((p) => `<circle cx="${f(p.x)}" cy="${f(p.y)}" r="${f(p.r)}" fill="none" stroke="${INK}" stroke-width="4.2"/>`).join('')}
        <path d="${archD}" fill="none" stroke="${INK}" stroke-width="11.2" stroke-linecap="round"/>
        <path d="${archD}" fill="none" stroke="url(#parf-cream)" stroke-width="8.2" stroke-linecap="round"/>
        ${allPuffs.map((p) => `<circle cx="${f(p.x)}" cy="${f(p.y)}" r="${f(p.r)}" fill="url(#parf-cream)"/>`).join('')}
        ${topPuffs
          .slice(1, -1)
          .map((p) => `<circle cx="${f(p.x)}" cy="${f(p.y - 0.5)}" r="0.65" fill="#d3bca0"/>`)
          .join('')}
        ${botPuffs
          .slice(1, -1)
          .map((p) => `<circle cx="${f(p.x)}" cy="${f(p.y + 0.4)}" r="0.55" fill="#d3bca0"/>`)
          .join('')}
      </g>
      <path d="${archD}" fill="none" stroke="${INK}" stroke-width="7.4" stroke-linecap="round"/>
      <path d="${archD}" fill="none" stroke="url(#parf-rose)" stroke-width="5.0" stroke-linecap="round"/>
      <path d="${archD}" fill="none" stroke="#683f31" stroke-width="1.2" stroke-linecap="round" opacity="0.55"/>
      <path d="${archD}" fill="none" stroke="#f0d592" stroke-width="0.85" stroke-dasharray="2.4 2.4" stroke-linecap="round" opacity="0.86"/>
      <g transform="translate(${f(bowLAnchor.x + 1.0)} ${f(bowLAnchor.y - 2.2)}) rotate(${f(bowLAng - 10 + hatLagRot * 0.22)}) scale(${f2(hdSc)})">
        <path d="M-1.0 -0.6 C-5.4 -6.0 -10.8 -4.4 -9.8 1.0 C-9.0 4.8 -4.2 4.2 -1.0 1.2 Z" fill="none" stroke="${INK}" stroke-width="4.0" ${RL}/>
        <path d="M1.0 -0.6 C5.8 -6.2 12.2 -4.2 11.0 1.4 C10.0 5.6 4.6 4.8 1.0 1.2 Z" fill="none" stroke="${INK}" stroke-width="4.0" ${RL}/>
        <path d="M-1.2 1.8 C-3.0 4.6 -3.8 7.2 -2.6 8.2 C-1.4 8.8 -0.2 6.6 0.4 2.6 Z" fill="url(#parf-berry-deep)" stroke="${INK}" stroke-width="1.05" ${RL}/>
        <path d="M1.2 1.8 C3.4 4.2 5.2 6.4 6.2 5.6 C7.0 4.6 4.8 2.4 1.6 1.2 Z" fill="url(#parf-berry-deep)" stroke="${INK}" stroke-width="1.05" ${RL}/>
        <path d="M-1.0 -0.6 C-5.4 -6.0 -10.8 -4.4 -9.8 1.0 C-9.0 4.8 -4.2 4.2 -1.0 1.2 Z" fill="url(#parf-berry)" stroke="${INK}" stroke-width="1.2" ${RL}/>
        <path d="M1.0 -0.6 C5.8 -6.2 12.2 -4.2 11.0 1.4 C10.0 5.6 4.6 4.8 1.0 1.2 Z" fill="url(#parf-berry)" stroke="${INK}" stroke-width="1.2" ${RL}/>
        <path d="M-7.2 0.2 Q-4.6 1.0 -2.4 0.6 M8.0 0.2 Q5.2 1.2 2.6 0.6" fill="none" stroke="#751c31" stroke-width="0.9" stroke-linecap="round"/>
        <path d="M-7.6 -1.8 Q-5.0 -3.0 -2.8 -1.4 M8.4 -1.8 Q5.6 -3.0 3.0 -1.4" fill="none" stroke="#f298ad" stroke-width="0.75" stroke-linecap="round" opacity="0.65"/>
        <rect x="-2.5" y="-2.2" width="5.0" height="4.8" rx="2.0" fill="url(#parf-rose)" stroke="${INK}" stroke-width="1.1"/>
        <circle cx="0" cy="0.2" r="0.95" fill="#f5e6d2"/>
      </g>
      <g transform="translate(${f(stPt.x)} ${f(stPt.y - 2.6)}) rotate(${f(stAng + hatLagRot * 0.2)}) scale(${f2(hdSc)})">
        <circle cx="-1.5" cy="0.8" r="5.2" fill="none" stroke="${INK}" stroke-width="3.8"/>
        <path d="M2.2 -0.6 C7.6 0.2 11.4 -2.2 10.6 -5.6 C6.8 -5.6 3.4 -3.2 2.2 -0.6 Z" fill="none" stroke="${INK}" stroke-width="3.4" ${RL}/>
        <path d="M-1.0 -2.4 C2.6 -7.8 6.8 -6.6 5.8 -0.8 C5.0 3.2 0.8 4.4 -1.4 2.2 C-3.0 0.6 -2.6 -1.2 -1.0 -2.4 Z" fill="none" stroke="${INK}" stroke-width="3.8" ${RL}/>
        <path d="M2.2 -0.6 C7.6 0.2 11.4 -2.2 10.6 -5.6 C6.8 -5.6 3.4 -3.2 2.2 -0.6 Z" fill="url(#parf-mint)" stroke="${INK}" stroke-width="1.0" ${RL}/>
        <path d="M3.6 -1.4 Q6.8 -2.8 9.0 -4.4" fill="none" stroke="#456e4a" stroke-width="0.65" stroke-linecap="round"/>
        <path d="M-4.6 1.2 C-9.2 1.8 -11.4 -0.4 -10.2 -3.2 C-7.2 -3.2 -5.0 -1.2 -4.6 1.2 Z" fill="url(#parf-mint)" stroke="${INK}" stroke-width="1.0" ${RL}/>
        <ellipse cx="-2.2" cy="1.6" rx="4.8" ry="3.2" fill="url(#parf-whip)" stroke="${INK}" stroke-width="1.0"/>
        <ellipse cx="-2.6" cy="-0.4" rx="3.4" ry="2.2" fill="url(#parf-whip)" stroke="${INK}" stroke-width="0.9"/>
        <path d="M-4.4 0.4 Q-2.6 1.6 -0.8 0.2 M-3.6 -1.2 Q-2.6 -3.0 -1.2 -1.6" fill="none" stroke="#d4bda2" stroke-width="0.75" stroke-linecap="round"/>
        <g transform="translate(1.8 -1.8) rotate(18)">
          <path d="M0 -4.6 C3.4 -4.6 4.8 -1.0 3.2 2.8 C2.0 5.0 -2.0 5.0 -3.2 2.8 C-4.8 -1.0 -3.4 -4.6 0 -4.6 Z" fill="url(#parf-strawb)" stroke="${INK}" stroke-width="1.05" ${RL}/>
          <path d="M-2.2 -1.8 Q-2.6 0.6 -1.4 2.4" fill="none" stroke="#f5a2a8" stroke-width="0.95" stroke-linecap="round" opacity="0.58"/>
          <path d="M-3.6 -4.0 L-1.2 -2.6 L0 -3.8 L1.2 -2.6 L3.6 -4.0 L2.0 -5.6 L0 -4.6 L-2.0 -5.6 Z" fill="url(#parf-mint)" stroke="${INK}" stroke-width="0.75" ${RL}/>
          <circle cx="-1.3" cy="-1.2" r="0.48" fill="#f4d892"/>
          <circle cx="0.2" cy="-1.5" r="0.48" fill="#f4d892"/>
          <circle cx="1.6" cy="-1.0" r="0.48" fill="#f4d892"/>
          <circle cx="-0.8" cy="0.8" r="0.48" fill="#f4d892"/>
          <circle cx="1.0" cy="1.0" r="0.48" fill="#f4d892"/>
          <circle cx="0.1" cy="2.6" r="0.46" fill="#f4d892"/>
        </g>
        ${PARF_VANILLA_FLOWER}
      </g>`

    const orbitBack = PARF_FLOATERS.map(([xBase, ph, spd, drift, fill, stroke, kind, seed]) => {
      const u = (ph + at * spd * (1 + surgeEnv * 0.22)) % 1
      const xx = 120 + xBase + Math.sin(at * 0.82 + seed) * drift - s * 8
      const yy = -20 + u * 224
      const rot = (calm ? 0 : Math.sin(at * 1.1 + seed) * 24) + seed * 18
      const op = clamp(Math.sin(u * Math.PI) * (night ? 0.44 : 0.42), 0, 0.46)
      const shape =
        kind === 'heart'
          ? `<path d="M0 3.6 S-4.2 0.8 -4.2 -1.6 A2.2 2.2 0 0 1 0 -2.9 A2.2 2.2 0 0 1 4.2 -1.6 C4.2 0.8 0 3.6 0 3.6 Z" fill="${fill}" stroke="${stroke}" stroke-width="0.75"/>`
          : `<path d="M0 -4.2 C2.8 -2.8 3.2 1.8 0 4.2 C-3.2 1.8 -2.8 -2.8 0 -4.2 Z" fill="${fill}" stroke="${stroke}" stroke-width="0.75"/>`
      return `<g transform="translate(${f(xx)} ${f(yy)}) rotate(${f(rot)})" opacity="${f2(op)}">${shape}</g>`
    }).join('')

    let orbitFront = ''
    if (patActive && patElapsed < 0.85) {
      const pu = patElapsed / 0.85
      const pOp = clamp(Math.sin(pu * Math.PI) * 0.72, 0, 0.72)
      const pSc = 0.45 + 0.65 * Math.sin(Math.min(1, pu * 1.35) * Math.PI * 0.5)
      const lx = (earL ? earL.tip.x : 61) - 10 - pu * 5
      const ly = (earL ? earL.tip.y : 42 + headYOff) - 14 - pu * 10
      const rx = (earR ? earR.tip.x : 179) + 10 + pu * 5
      const ry = (earR ? earR.tip.y : 42 + headYOff) - 14 - pu * 10
      orbitFront =
        fourStar(lx, ly, 5.2 * pSc, '#f4d992', '#c89b3c', 0.9, pOp) +
        fourStar(rx, ry, 4.8 * pSc, '#f4a8bc', '#c9627d', 0.9, pOp * 0.94)
    }

    return {
      aura,
      auraFloor,
      back,
      ...body,
      ...renderCustomSleevePair(ctx, PARF_SLEEVE),
      collarFront,
      headBack,
      headBand,
      headFront,
      orbitBack,
      orbitFront,
      hatCastShadow,
      headRimLight,
    }
  },
}

const matcha: Costume25DEntry = {
  id: 'matcha',
  ears: 'show',
  ringLight: '#5c7c54',
  ringDark: '#c6dec0',
  patColors: ['#cf5a3c', '#e6c572', '#7ba66d'],
  defs: `
    ${GOLD_MATTE_DEF}
    <radialGradient id="mat-halo" cx="50%" cy="46%" r="52%">
      <stop offset="0%" stop-color="#f8f4ea" stop-opacity="0.48" />
      <stop offset="58%" stop-color="#bdd2b7" stop-opacity="0.18" />
      <stop offset="100%" stop-color="#bdd2b7" stop-opacity="0" />
    </radialGradient>
    <linearGradient id="mat-green" x1="18%" y1="0%" x2="82%" y2="100%">
      <stop offset="0%" stop-color="#5d8853" />
      <stop offset="52%" stop-color="#486e40" />
      <stop offset="100%" stop-color="#33522d" />
    </linearGradient>
    <linearGradient id="mat-cypress" x1="0%" y1="0%" x2="0%" y2="100%">
      <stop offset="0%" stop-color="#33512d" />
      <stop offset="56%" stop-color="#243c20" />
      <stop offset="100%" stop-color="#172814" />
    </linearGradient>
    <linearGradient id="mat-ivory" x1="20%" y1="0%" x2="80%" y2="100%">
      <stop offset="0%" stop-color="#f8f2e6" />
      <stop offset="60%" stop-color="#ece3d2" />
      <stop offset="100%" stop-color="#dbd0ba" />
    </linearGradient>
    <linearGradient id="mat-petal" x1="20%" y1="0%" x2="80%" y2="100%">
      <stop offset="0%" stop-color="#faf3e6" />
      <stop offset="62%" stop-color="#f2e8d6" />
      <stop offset="100%" stop-color="#eadec8" />
    </linearGradient>
    <linearGradient id="mat-bud" x1="20%" y1="0%" x2="80%" y2="100%">
      <stop offset="0%" stop-color="#f8ece5" />
      <stop offset="58%" stop-color="#efdcd2" />
      <stop offset="100%" stop-color="#e0c5b8" />
    </linearGradient>
    <linearGradient id="mat-sage" x1="18%" y1="0%" x2="82%" y2="100%">
      <stop offset="0%" stop-color="#c4d6bc" />
      <stop offset="58%" stop-color="#a2ba98" />
      <stop offset="100%" stop-color="#7f9a75" />
    </linearGradient>
    <linearGradient id="mat-walnut" x1="18%" y1="0%" x2="82%" y2="100%">
      <stop offset="0%" stop-color="#674632" />
      <stop offset="54%" stop-color="#4d3222" />
      <stop offset="100%" stop-color="#342015" />
    </linearGradient>
    <linearGradient id="mat-kushi" x1="14%" y1="0%" x2="86%" y2="100%">
      <stop offset="0%" stop-color="#7a4c2a" />
      <stop offset="48%" stop-color="#533018" />
      <stop offset="100%" stop-color="#331b0c" />
    </linearGradient>
    <linearGradient id="mat-fukusa" x1="18%" y1="0%" x2="82%" y2="100%">
      <stop offset="0%" stop-color="#d66345" />
      <stop offset="56%" stop-color="#b8482c" />
      <stop offset="100%" stop-color="#8c311b" />
    </linearGradient>
    <linearGradient id="mat-urushi" x1="22%" y1="6%" x2="78%" y2="94%">
      <stop offset="0%" stop-color="#3b3336" />
      <stop offset="52%" stop-color="#262022" />
      <stop offset="100%" stop-color="#161214" />
    </linearGradient>
    <linearGradient id="mat-leaf" x1="10%" y1="0%" x2="90%" y2="100%">
      <stop offset="0%" stop-color="#4f7c46" />
      <stop offset="100%" stop-color="#2b4c26" />
    </linearGradient>
    <linearGradient id="mat-tassel" x1="18%" y1="0%" x2="82%" y2="100%">
      <stop offset="0%" stop-color="#b8d5b6" />
      <stop offset="52%" stop-color="#85b088" />
      <stop offset="100%" stop-color="#56825c" />
    </linearGradient>
    <radialGradient id="mat-jade" cx="38%" cy="32%" r="66%">
      <stop offset="0%" stop-color="#8fd19c" />
      <stop offset="58%" stop-color="#4d945c" />
      <stop offset="100%" stop-color="#2c6137" />
    </radialGradient>
  `,
  render(ctx) {
    const {
      at,
      s,
      c,
      absS,
      hCx,
      headRx,
      hTop,
      hMid,
      headScaleX,
      frontShift,
      frontScaleX,
      shoulderHalf,
      pitchPx,
      breath,
      hatLagY,
      hatLagRot,
      propAng,
      backLagX,
      patActive,
      patElapsed,
      surgeEnv,
      night,
      still,
      reducedMotion,
      ears,
      buildBody,
    } = ctx
    const calm = still || reducedMotion
    const hL = hCx - headRx
    const earL = ears.find((er) => er.side === -1)
    const earR = ears.find((er) => er.side === 1)
    const gapL = earL ? earL.iI.x : hCx - 34
    const gapR = earR ? earR.iI.x : hCx + 34

    const aura = `${drawNightBackdropStars(at, s, night)}<ellipse class="glow-add" cx="${f(120 - s * 10)}" cy="120" rx="148" ry="134" fill="url(#mat-halo)" opacity="${night ? '0.44' : '0.92'}"/>`
    const auraFloor = floorRing(night, '#5c7c54', '#c6dec0')
    const headRimLight = night
      ? {
          stroke: '#c7dfc2',
          transform: `translate(${f(s >= 0 ? -1.8 : 1.8)} -0.6)`,
          opacity: f2(0.18 + surgeEnv * 0.08),
        }
      : null

    // Wadah teh pernis hitam emas (natsume) dalam kantong shifuku sage
    const pouchBehind = s < -0.18
    const pX = 120 - 52 * c + 12 * s + backLagX * 0.24
    const pY = 207.2 + breath * 0.4
    const pRot = 8 + propAng * 0.22 - s * 5
    const tasRot = -7 + propAng * 0.34 + (calm ? 0 : Math.sin(at * 2.3) * 2.8)
    const natsumeHtml = `<g transform="translate(${f(pX)} ${f(pY)}) rotate(${f(pRot)}) scale(0.88)">
      <path d="${NATSUME_D}" fill="none" stroke="${INK}" stroke-width="5.2" ${RL}/>
      <path d="${SHIFUKU_D}" fill="none" stroke="${INK}" stroke-width="5.4" ${RL}/>
      <path d="${NATSUME_D}" fill="url(#mat-urushi)" stroke="${INK}" stroke-width="1.25" ${RL}/>
      <path d="M-6.0 -6.4 Q0 -4.8 6.0 -6.4" fill="none" stroke="#e2c272" stroke-width="1.25" stroke-linecap="round"/>
      <path d="M-3.6 -8.4 Q-1.4 -9.2 1.8 -8.8" fill="none" stroke="#6c5f63" stroke-width="0.95" stroke-linecap="round" opacity="0.72"/>
      <circle cx="2.0" cy="-3.8" r="0.6" fill="#e6c87a"/>
      <circle cx="3.8" cy="-4.6" r="0.48" fill="#e6c87a"/>
      <path d="${SHIFUKU_D}" fill="url(#mat-sage)" stroke="${INK}" stroke-width="1.3" ${RL}/>
      <path d="M-4.6 -1.6 L-3.8 10.2 M0 -1.2 L0 11.0 M4.6 -1.6 L3.8 10.2" fill="none" stroke="#f2eadb" stroke-width="1.35" opacity="0.72"/>
      <path d="M-7.8 2.4 Q0 4.2 7.8 2.4 M-7.2 6.4 Q0 8.2 7.2 6.4" fill="none" stroke="#c8ab62" stroke-width="0.85" stroke-dasharray="1.8 2.0" opacity="0.78"/>
      <path d="M-8.0 -2.4 Q-4.0 -4.2 0 -2.2 Q4.0 -4.2 8.0 -2.4" fill="none" stroke="#5f7b56" stroke-width="1.05" stroke-linecap="round"/>
      <path d="M-7.8 -2.2 Q0 -0.2 7.8 -2.2" fill="none" stroke="${INK}" stroke-width="2.6" stroke-linecap="round"/>
      <path d="M-7.8 -2.2 Q0 -0.2 7.8 -2.2" fill="none" stroke="#e8c874" stroke-width="1.3" stroke-linecap="round"/>
      <g transform="translate(-6.4 -2.0) rotate(${f(tasRot)})">
        <path d="M0 0 C-2.2 2.2 -3.0 5.0 -2.0 7.6" fill="none" stroke="#e2be66" stroke-width="1.2" stroke-linecap="round"/>
        <path d="M-2.0 7.2 C-3.6 9.2 -3.6 11.2 -2.0 11.8 C-0.4 11.2 -0.4 9.2 -2.0 7.2 Z" fill="url(#mat-fukusa)" stroke="${INK}" stroke-width="0.9" ${RL}/>
        <circle cx="-2.0" cy="7.6" r="1.15" fill="url(#gold-matte)" stroke="${INK}" stroke-width="0.7"/>
      </g>
      <circle cx="-6.2" cy="-2.0" r="1.5" fill="url(#gold-matte)" stroke="${INK}" stroke-width="0.8"/>
    </g>`

    // Lapisan belakang mantel chabaori hijau cemara
    const bx = -s * 12 + backLagX * 0.44
    const coatSway = calm
      ? 0
      : patActive
        ? Math.sin(patElapsed * 12) * 2.2
        : Math.sin(at * 1.7) * 0.65
    const cL = 44.0 + bx - coatSway * 0.36
    const cR = 196.0 + bx + coatSway * 0.36
    const back = `<g>
      <path d="M${f(64 + bx * 0.35)} 167 Q${f(120 + bx * 0.2)} 159 ${f(176 + bx * 0.35)} 167 L${f(174 + bx * 0.45)} 185 Q${f(120 + bx * 0.2)} 191 ${f(66 + bx * 0.45)} 185 Z" fill="url(#mat-cypress)" stroke="${INK}" stroke-width="2.7" ${RL}/>
      <path d="M${f(68 + bx * 0.32)} 172 C${f(54 + bx * 0.72)} 189 ${f(cL - 2.5)} 205 ${f(cL + 1.5)} 217.2 Q${f(84 + bx * 0.5)} 222.0 ${f(120 + bx * 0.24)} 221.6 Q${f(156 + bx * 0.5)} 222.0 ${f(cR - 1.5)} 217.2 C${f(cR + 2.5)} 205 ${f(186 + bx * 0.72)} 189 ${f(172 + bx * 0.32)} 172 Z" fill="url(#mat-cypress)" stroke="${INK}" stroke-width="2.9" ${RL}/>
      <path d="M${f(cL + 9)} 198 Q${f(cL + 6)} 208 ${f(cL + 5)} 217 M${f(cR - 9)} 198 Q${f(cR - 6)} 208 ${f(cR - 5)} 217" fill="none" stroke="#111f0f" stroke-width="1.25" stroke-linecap="round" opacity="0.72"/>
      <path d="M${f(cL + 2.2)} 214.0 Q${f(84 + bx * 0.5)} 218.2 ${f(120 + bx * 0.24)} 217.8 Q${f(156 + bx * 0.5)} 218.2 ${f(cR - 2.2)} 214.0 L${f(cR - 1.5)} 217.4 Q${f(156 + bx * 0.5)} 221.8 ${f(120 + bx * 0.24)} 221.4 Q${f(84 + bx * 0.5)} 221.8 ${f(cL + 1.5)} 217.4 Z" fill="url(#mat-ivory)" stroke="${INK}" stroke-width="1.15" ${RL}/>
      <path d="M${f(cL + 3.0)} 215.6 Q${f(120 + bx * 0.24)} 219.6 ${f(cR - 3.0)} 215.6" fill="none" stroke="#d4b362" stroke-width="1.1" stroke-dasharray="3.0 2.4" stroke-linecap="round"/>
    </g>${pouchBehind ? natsumeHtml : ''}`

    const sil = makeBatchBodySil(shoulderHalf, absS, 58.0)
    const body = buildBody(
      sil,
      `<path d="${sil}" fill="url(#mat-ivory)"/>
      <g transform="translate(${f(frontShift)} 0) translate(120 196) scale(${f2(frontScaleX)} 1) translate(-120 -196)">
        <path d="M96 170 H144 L148 226 H92 Z" fill="url(#mat-sage)"/>
        <path d="M104 172 L102 224 M112 172 L111 224 M120 172 L120 224 M128 172 L129 224 M136 172 L138 224" stroke="#f5eee0" stroke-width="0.9" opacity="0.46"/>
        <path d="M117 207 L115 225" stroke="#4f6b47" stroke-width="1.35" opacity="0.72"/>
        <path d="M92 197.2 Q120 202.2 148 197.2 L149 207.2 Q120 212.2 91 207.2 Z" fill="url(#mat-walnut)" stroke="${INK}" stroke-width="1.5" ${RL}/>
        <path d="M94 200.0 Q120 204.8 146 200.0 M94 204.6 Q120 209.4 146 204.6" fill="none" stroke="#28180e" stroke-width="0.85" opacity="0.62"/>
        <path d="M95 202.2 Q120 207.0 145 202.2" fill="none" stroke="#dec074" stroke-width="1.05" stroke-dasharray="2.6 2.2" stroke-linecap="round" opacity="0.84"/>
        <g transform="translate(131.5 206.5)">
          <path d="M-4.6 -5.2 L5.8 -4.4 L7.4 7.6 L-2.8 10.6 Z" fill="url(#mat-fukusa)" stroke="${INK}" stroke-width="1.25" ${RL}/>
          <path d="M-4.6 -5.2 L-1.6 -5.0 L0.2 9.6 L-2.8 10.6 Z" fill="#f5ebda" stroke="${INK}" stroke-width="0.75" ${RL}/>
          <path d="M0.8 0.2 L2.6 1.8 L0.8 3.4 L-0.8 1.8 Z" fill="#ecd088" opacity="0.86"/>
        </g>
        <path d="M40 168 H106 L101 226 H40 Z" fill="url(#mat-green)"/>
        <path d="M134 168 H200 V226 H139 Z" fill="url(#mat-green)"/>
        <path d="M62 172 L57 224 M76 172 L72 224 M90 172 L87 224 M150 172 L153 224 M164 172 L168 224 M178 172 L183 224" stroke="#2c4727" stroke-width="0.9" opacity="0.34"/>
        <path d="M40 214.0 Q72 217.6 102 217.8 L101 225.0 H40 Z M138 217.8 Q168 217.6 200 214.0 V225.0 H139 Z" fill="url(#mat-cypress)"/>
        <path d="M42 214.4 Q72 218.0 101.5 218.2 M138.5 218.2 Q168 218.0 198 214.4" fill="none" stroke="#dcc072" stroke-width="1.3" stroke-linecap="round"/>
        <path d="M44 217.4 Q72 221.0 100.5 221.2 M139.5 221.2 Q168 221.0 196 217.4" fill="none" stroke="#e4c97e" stroke-width="1.05" stroke-dasharray="2.4 2.8" stroke-linecap="round" opacity="0.88"/>
        <path d="M98.5 168 H106.5 L101.2 226 H93.2 Z" fill="url(#mat-cypress)" stroke="${INK}" stroke-width="1.35" ${RL}/>
        <path d="M133.5 168 H141.5 L146.8 226 H138.8 Z" fill="url(#mat-cypress)" stroke="${INK}" stroke-width="1.35" ${RL}/>
        <path d="M104.2 170 L99.4 224 M135.8 170 L140.6 224" fill="none" stroke="#d8bb6e" stroke-width="0.85" stroke-dasharray="2.6 2.6" opacity="0.78"/>
        <circle cx="103.4" cy="193.0" r="1.8" fill="url(#mat-cypress)" stroke="${INK}" stroke-width="0.9"/>
        <circle cx="136.6" cy="193.0" r="1.8" fill="url(#mat-cypress)" stroke="${INK}" stroke-width="0.9"/>
        <path d="M104.0 193.0 Q120 197.4 136.0 193.0" fill="none" stroke="${INK}" stroke-width="3.9" stroke-linecap="round"/>
        <path d="M104.0 193.0 Q120 197.4 136.0 193.0" fill="none" stroke="#f5eddc" stroke-width="2.2" stroke-linecap="round"/>
        <path d="M106.0 193.4 Q120 197.6 134.0 193.4" fill="none" stroke="#dbb962" stroke-width="1.15" stroke-dasharray="2.2 2.2" stroke-linecap="round"/>
        <g transform="translate(120 195.2)">
          <circle cx="-4.6" cy="-0.2" r="1.25" fill="url(#gold-matte)" stroke="${INK}" stroke-width="0.65"/>
          <circle cx="4.6" cy="-0.2" r="1.25" fill="url(#gold-matte)" stroke="${INK}" stroke-width="0.65"/>
          <circle cx="0" cy="0" r="3.8" fill="url(#gold-matte)" stroke="${INK}" stroke-width="1.25"/>
          <circle cx="0" cy="0" r="2.6" fill="url(#mat-jade)"/>
          <path d="M-1.3 -0.5 A1.5 1.5 0 0 1 0.6 -1.3" fill="none" stroke="#c3e8c9" stroke-width="0.8" stroke-linecap="round" opacity="0.74"/>
        </g>
      </g>`,
      '#142312',
      { neckOp: 0.22, rimBase: 0.06, afterClip: pouchBehind ? '' : natsumeHtml },
    )

    // Kerah dalam samue migimae (tanpa tali dagu)
    const colX = 120 + frontShift * 0.72
    const colY = 175.8 + pitchPx * 0.16
    const collarFront = `<g transform="translate(${f(colX)} ${f(colY)}) scale(${f2(frontScaleX)} 1)">
      <path d="M-19.5 -0.4 Q0 2.0 19.5 -0.4 L0 16.2 Z" fill="url(#mat-ivory)"/>
      <path d="M-24.0 -2.0 L-16.8 -0.2 L2.2 15.8 L-2.8 17.0 Z" fill="url(#mat-sage)" stroke="${INK}" stroke-width="1.4" ${RL}/>
      <path d="M-18.6 -0.6 L0.8 15.4" fill="none" stroke="#d8bb6e" stroke-width="0.85" stroke-linecap="round"/>
      <path d="M24.0 -2.0 L16.8 -0.2 L-2.8 17.0 L2.2 17.4 Z" fill="url(#mat-sage)" stroke="${INK}" stroke-width="1.45" ${RL}/>
      <path d="M18.6 -0.6 L-1.4 16.0" fill="none" stroke="#d8bb6e" stroke-width="0.9" stroke-linecap="round"/>
      <path d="M-27.0 -2.6 L-22.2 -1.8 L-15.6 15.2 L-20.4 16.0 Z" fill="url(#mat-cypress)" stroke="${INK}" stroke-width="1.25" ${RL}/>
      <path d="M27.0 -2.6 L22.2 -1.8 L15.6 15.2 L20.4 16.0 Z" fill="url(#mat-cypress)" stroke="${INK}" stroke-width="1.25" ${RL}/>
    </g>`

    // Sisir kushi bambu emas + bunga tsubaki putih + 2 rumbai shidare giok (tanpa topi)
    const combSc = clamp((gapR - gapL) / 62, 0.86, 1.0)
    const combX = clamp(hCx - 3.4 + s * 7.8, gapL + 27.5 * combSc, gapR - 20.5 * combSc)
    const combY = crownYAt(combX, hCx, headRx, hTop, hMid) + 0.8 + hatLagY * 0.22
    const combRot = -13.6 + s * 4.8 + hatLagRot * 0.22
    const combRad = (combRot * Math.PI) / 180
    const cCos = Math.cos(combRad)
    const cSin = Math.sin(combRad)

    const tsuLx = -11.4 * combSc
    const tsuLy = -3.4 * combSc
    const tsuX = combX + tsuLx * cCos - tsuLy * cSin
    const tsuY = combY + tsuLx * cSin + tsuLy * cCos

    const brStartX = tsuX - 1.6
    const brStartY = tsuY + 1.4
    const rawBrX = earL ? lerp(earL.ptR.x, earL.tip.x, 0.3) : gapL + 4.5
    const brLo = gapL + 4.0
    const brHi = Math.max(brLo, brStartX - 5.5)
    const brEndX = clamp(rawBrX, brLo, brHi)
    const brT = earL
      ? clamp((brEndX - earL.ptR.x) / (earL.tip.x - earL.ptR.x || -1), 0.14, 0.54)
      : 0.3
    const brEndY = earL ? lerp(earL.ptR.y, earL.tip.y, brT) : hTop + 1.0
    const brCx = lerp(brStartX, brEndX, 0.5)
    const brCy = Math.min(brStartY, brEndY) - 2.6
    const bridgeD = `M${f(brStartX)} ${f(brStartY)} Q${f(brCx)} ${f(brCy)} ${f(brEndX)} ${f(brEndY)}`
    const brBead1 = quadPt(brStartX, brStartY, brCx, brCy, brEndX, brEndY, 0.3)
    const brBead2 = quadPt(brStartX, brStartY, brCx, brCy, brEndX, brEndY, 0.7)

    const exLx = earL ? lerp(earL.tip.x, earL.ptL.x, 0.56) : hCx - 64
    const exLy = earL ? lerp(earL.tip.y, earL.ptL.y, 0.56) : hTop + 14
    const knotX = exLx - 6.8 * headScaleX - s * 0.8
    const knotY = exLy + 5.6 + hatLagY * 0.14
    const tSway1 = calm
      ? 0
      : Math.sin(at * 2.15) * 2.4 +
        propAng * 0.24 +
        (patActive ? Math.sin(patElapsed * 13.0) * 5.2 : 0)
    const tSway2 = calm
      ? 0
      : Math.sin(at * 2.15 - 0.9) * 3.0 +
        propAng * 0.3 +
        (patActive ? Math.sin(patElapsed * 13.0 - 0.7) * 6.0 : 0)

    const t1X = Math.min(knotX - 2.4, hL - 4.2) + tSway1 * 0.3
    const t1Y = knotY + 10.2
    const t2X = Math.min(t1X - 8.0, hL - 12.2) + tSway2 * 0.42
    const t2Y = knotY + 20.4
    const backCordD = `M${f(brEndX - 1)} ${f(brEndY + 0.5)} C${f(exLx + 8)} ${f(brEndY + 1.5)} ${f(exLx - 1.5)} ${f(exLy - 1.2)} ${f(knotX)} ${f(knotY)}`
    const c1Cx = lerp(knotX, t1X, 0.82)
    const c1Cy = lerp(knotY, t1Y - 2.6, 0.38)
    const cord1D = `M${f(knotX)} ${f(knotY)} Q${f(c1Cx)} ${f(c1Cy)} ${f(t1X)} ${f(t1Y - 2.6)}`
    const c2Cx = lerp(knotX, t2X, 0.92)
    const c2Cy = lerp(knotY, t2Y - 2.6, 0.34)
    const cord2D = `M${f(knotX)} ${f(knotY)} Q${f(c2Cx)} ${f(c2Cy)} ${f(t2X)} ${f(t2Y - 2.6)}`
    const seed = quadPt(knotX, knotY, c2Cx, c2Cy, t2X, t2Y - 2.6, 0.46)
    const earInkRestoreL = earL
      ? `<path d="${earL.outerPath}" fill="none" stroke="${INK}" stroke-width="7.2" ${RL}/>`
      : ''

    const headBack = `<g>
      <path d="${backCordD}" fill="none" stroke="${INK}" stroke-width="3.6" stroke-linecap="round"/>
      <path d="${backCordD}" fill="none" stroke="#e2be66" stroke-width="1.8" stroke-linecap="round"/>
      <path d="${backCordD}" fill="none" stroke="#b38226" stroke-width="0.85" stroke-dasharray="2.0 2.0" stroke-linecap="round"/>
      <path d="${cord1D}" fill="none" stroke="${INK}" stroke-width="3.0" stroke-linecap="round"/>
      <path d="${cord1D}" fill="none" stroke="#e4c26c" stroke-width="1.45" stroke-linecap="round"/>
      <path d="${cord2D}" fill="none" stroke="${INK}" stroke-width="3.0" stroke-linecap="round"/>
      <path d="${cord2D}" fill="none" stroke="#e4c26c" stroke-width="1.45" stroke-linecap="round"/>
      <circle cx="${f(seed.x)}" cy="${f(seed.y)}" r="1.25" fill="url(#gold-matte)" stroke="${INK}" stroke-width="0.7"/>
      ${drawShidareTassel(t2X, t2Y, 15.0, 3.6, 1.4 + tSway2 * 1.05)}
      ${drawShidareTassel(t1X, t1Y, 12.2, 3.2, 0.6 + tSway1 * 0.95)}
      <circle cx="${f(knotX)}" cy="${f(knotY)}" r="2.35" fill="url(#mat-jade)" stroke="${INK}" stroke-width="1.05"/>
      <circle cx="${f(knotX + 2.1)}" cy="${f(knotY - 1.2)}" r="1.05" fill="url(#gold-matte)" stroke="${INK}" stroke-width="0.65"/>
    </g>${earInkRestoreL}`

    const headFront = `<g>
      <path d="${bridgeD}" fill="none" stroke="${INK}" stroke-width="3.2" stroke-linecap="round"/>
      <path d="${bridgeD}" fill="none" stroke="#e4c26c" stroke-width="1.65" stroke-linecap="round"/>
      <path d="${bridgeD}" fill="none" stroke="#b58428" stroke-width="0.8" stroke-dasharray="1.8 1.8" stroke-linecap="round"/>
      <circle cx="${f(brBead1.x)}" cy="${f(brBead1.y)}" r="1.95" fill="url(#mat-jade)" stroke="${INK}" stroke-width="0.85"/>
      <circle cx="${f(brBead2.x)}" cy="${f(brBead2.y)}" r="1.65" fill="url(#mat-jade)" stroke="${INK}" stroke-width="0.85"/>
      <circle cx="${f(lerp(brBead1.x, brBead2.x, 0.5))}" cy="${f(lerp(brBead1.y, brBead2.y, 0.5) - 0.3)}" r="0.9" fill="url(#gold-matte)" stroke="${INK}" stroke-width="0.55"/>
      <g transform="translate(${f(combX)} ${f(combY)}) rotate(${f(combRot)}) scale(${f2(combSc)})">
        <g transform="translate(10.6 -6.2) rotate(-32)">
          <line x1="-2.5" y1="0" x2="7.2" y2="0" stroke="${INK}" stroke-width="3.4" stroke-linecap="round"/>
          <circle cx="8.2" cy="0" r="2.75" fill="none" stroke="${INK}" stroke-width="3.6"/>
          <line x1="-2.5" y1="0" x2="7.2" y2="0" stroke="url(#gold-matte)" stroke-width="1.5" stroke-linecap="round"/>
          <circle cx="8.2" cy="0" r="2.55" fill="url(#mat-jade)" stroke="${INK}" stroke-width="0.95"/>
          <circle cx="5.9" cy="0" r="1.05" fill="url(#gold-matte)" stroke="${INK}" stroke-width="0.65"/>
          <circle cx="10.4" cy="0" r="0.9" fill="url(#gold-matte)" stroke="${INK}" stroke-width="0.6"/>
          <path d="M7.3 -0.9 A1.1 1.1 0 0 1 8.9 -0.8" fill="none" stroke="#c3e8c9" stroke-width="0.65" stroke-linecap="round" opacity="0.78"/>
        </g>
        ${MAT_COMB_TEETH.ol}
        <path d="${KUSHI_SPINE_D}" fill="none" stroke="${INK}" stroke-width="4.4" ${RL}/>
        ${MAT_COMB_TEETH.fill}
        <path d="${KUSHI_SPINE_D}" fill="url(#mat-kushi)" stroke="${INK}" stroke-width="1.3" ${RL}/>
        <path d="M-12.6 -0.2 C-12.6 -6.8 -6.6 -10.5 0 -10.6 C6.6 -10.5 12.6 -6.8 12.6 -0.2" fill="none" stroke="url(#gold-matte)" stroke-width="2.1" stroke-linecap="round"/>
        <path d="M-13.4 0.8 Q0 -1.8 13.4 0.8" fill="none" stroke="#e4c26c" stroke-width="1.25" stroke-linecap="round"/>
        <path d="M-4.6 -2.2 Q0.8 -5.4 7.8 -4.0" fill="none" stroke="#e8c978" stroke-width="0.95" stroke-linecap="round"/>
        <path d="M-0.4 -5.4 L0.4 -3.2 M4.0 -5.4 L4.4 -3.4" fill="none" stroke="#f2dc9b" stroke-width="0.85" stroke-linecap="round"/>
        <path d="M2.0 -5.0 Q4.2 -7.8 6.8 -7.2 Q5.2 -4.8 2.0 -5.0 Z" fill="#ebd084"/>
        <path d="M6.4 -4.0 Q8.8 -2.8 10.6 -4.0 Q8.6 -5.4 6.4 -4.0 Z" fill="#e0bd66"/>
        <circle cx="-2.2" cy="-7.2" r="0.72" fill="#f0d790" opacity="0.92"/>
        <circle cx="0.6" cy="-7.8" r="0.58" fill="#f0d790" opacity="0.84"/>
        <circle cx="8.8" cy="-6.2" r="0.62" fill="#f0d790" opacity="0.86"/>
      </g>
      ${tsubakiBlossom(tsuX, tsuY, 1.02 * combSc, combRot - 4)}
    </g>`

    const leavesHtml = MAT_LEAVES.map(([xBase, ph, spd, drift, fill, stroke, leafSeed]) => {
      const u = (ph + at * spd * (1 + surgeEnv * 0.22)) % 1
      const xx = 120 + xBase + Math.sin(at * 0.78 + leafSeed) * drift - s * 8
      const yy = -18 + u * 220
      const rot = (calm ? 0 : Math.sin(at * 1.15 + leafSeed) * 28) + leafSeed * 24
      const op = clamp(Math.sin(u * Math.PI) * (night ? 0.42 : 0.4), 0, 0.44)
      return `<g transform="translate(${f(xx)} ${f(yy)}) rotate(${f(rot)})" opacity="${f2(op)}">
        <path d="M0 -5.2 C3.4 -2.8 3.6 2.0 0 4.8 C-3.6 2.0 -3.4 -2.8 0 -5.2 Z" fill="${fill}" stroke="${stroke}" stroke-width="0.8" ${RL}/>
        <path d="M0 -3.6 V6.2" fill="none" stroke="${stroke}" stroke-width="0.7" stroke-linecap="round"/>
      </g>`
    }).join('')

    const stU = (0.34 + at * 0.09) % 1
    const stOp = clamp(Math.sin(stU * Math.PI) * (night ? 0.36 : 0.38), 0, 0.42)
    const stX = 216 - s * 8 + Math.sin(at * 0.9) * 3.5
    const stY = 148 - stU * 42
    const steamCol = night ? '#f1ede2' : '#9eb397'
    const steamWisp = `<g transform="translate(${f(stX)} ${f(stY)})" opacity="${f2(stOp)}">
      <path d="M0 16 C-5.5 10 5.5 4 0 -4 C-4.2 -10 3.0 -14 0.8 -19" fill="none" stroke="${steamCol}" stroke-width="2.4" stroke-linecap="round"/>
    </g>`
    const orbitBack = leavesHtml + steamWisp

    let orbitFront = ''
    if (patActive && patElapsed < 0.9) {
      const pu = patElapsed / 0.9
      const pOp =
        pu < 0.2 ? (pu / 0.2) * 0.68 : clamp((1 - Math.pow((pu - 0.2) / 0.8, 1.25)) * 0.68, 0, 0.68)
      const pSc = 0.68 + pu * 0.42
      const swX = 48 - s * 6 - pu * 8
      const swY = 142 - pu * 30
      const swColA = night ? '#f3efe4' : '#f4efe2'
      const swColB = night ? '#b7d4ae' : '#85a87a'
      orbitFront = `<g transform="translate(${f(swX)} ${f(swY)}) scale(${f2(pSc)})" opacity="${f2(pOp)}">
        <path d="M2 14 C-6 8 6 1 -1 -6 C-5 -10 -1 -15 3 -12 C5.5 -10 3 -6.5 0.5 -7.5" fill="none" stroke="${swColB}" stroke-width="3.2" stroke-linecap="round" opacity="0.62"/>
        <path d="M2 14 C-6 8 6 1 -1 -6 C-5 -10 -1 -15 3 -12 C5.5 -10 3 -6.5 0.5 -7.5" fill="none" stroke="${swColA}" stroke-width="1.7" stroke-linecap="round"/>
        <path d="M-7 10 C-11 5 -5 1 -8 -4" fill="none" stroke="${swColB}" stroke-width="1.9" stroke-linecap="round" opacity="0.58"/>
      </g>`
    }

    return {
      aura,
      auraFloor,
      back,
      ...body,
      ...renderCustomSleevePair(ctx, MAT_SLEEVE),
      collarFront,
      headBack,
      headFront,
      orbitBack,
      orbitFront,
      hatCastShadow: null,
      headRimLight,
    }
  },
}

const momiji: Costume25DEntry = {
  id: 'momiji',
  ears: 'show',
  ringLight: '#a65438',
  ringDark: '#f0c69a',
  patColors: ['#c84232', '#e8b048', '#d97030'],
  defs: `
    ${GOLD_MATTE_DEF}
    <radialGradient id="momi-halo" cx="50%" cy="46%" r="52%">
      <stop offset="0%" stop-color="#fcf4e8" stop-opacity="0.48" />
      <stop offset="58%" stop-color="#efc092" stop-opacity="0.20" />
      <stop offset="100%" stop-color="#efc092" stop-opacity="0" />
    </radialGradient>
    <linearGradient id="momi-crimson" x1="20%" y1="0%" x2="80%" y2="100%">
      <stop offset="0%" stop-color="#c24132" />
      <stop offset="54%" stop-color="#962a1e" />
      <stop offset="100%" stop-color="#6e1b13" />
    </linearGradient>
    <linearGradient id="momi-crimson-deep" x1="0%" y1="0%" x2="0%" y2="100%">
      <stop offset="0%" stop-color="#8c261b" />
      <stop offset="56%" stop-color="#651810" />
      <stop offset="100%" stop-color="#460f0a" />
    </linearGradient>
    <linearGradient id="momi-hakama" x1="18%" y1="0%" x2="82%" y2="100%">
      <stop offset="0%" stop-color="#b83c2d" />
      <stop offset="56%" stop-color="#8a2419" />
      <stop offset="100%" stop-color="#671810" />
    </linearGradient>
    <linearGradient id="momi-chestnut" x1="18%" y1="0%" x2="82%" y2="100%">
      <stop offset="0%" stop-color="#7c412b" />
      <stop offset="54%" stop-color="#5b2c1c" />
      <stop offset="100%" stop-color="#3c1b10" />
    </linearGradient>
    <linearGradient id="momi-chestnut-deep" x1="0%" y1="0%" x2="0%" y2="100%">
      <stop offset="0%" stop-color="#592a1b" />
      <stop offset="58%" stop-color="#3d1b11" />
      <stop offset="100%" stop-color="#271009" />
    </linearGradient>
    <linearGradient id="momi-russet" x1="16%" y1="0%" x2="84%" y2="100%">
      <stop offset="0%" stop-color="#a84e32" />
      <stop offset="54%" stop-color="#823721" />
      <stop offset="100%" stop-color="#5c2314" />
    </linearGradient>
    <linearGradient id="momi-maple" x1="20%" y1="4%" x2="80%" y2="96%">
      <stop offset="0%" stop-color="#e8943c" />
      <stop offset="50%" stop-color="#d25828" />
      <stop offset="100%" stop-color="#9e3016" />
    </linearGradient>
    <linearGradient id="momi-ginkgo" x1="18%" y1="0%" x2="82%" y2="100%">
      <stop offset="0%" stop-color="#f2cf74" />
      <stop offset="54%" stop-color="#dba53e" />
      <stop offset="100%" stop-color="#b47a1f" />
    </linearGradient>
    <linearGradient id="momi-ivory" x1="20%" y1="0%" x2="80%" y2="100%">
      <stop offset="0%" stop-color="#faf0e0" />
      <stop offset="60%" stop-color="#f0dfc6" />
      <stop offset="100%" stop-color="#dec8a8" />
    </linearGradient>
    <linearGradient id="momi-amber" x1="20%" y1="0%" x2="80%" y2="100%">
      <stop offset="0%" stop-color="#cc7b36" />
      <stop offset="54%" stop-color="#9f541e" />
      <stop offset="100%" stop-color="#6e3410" />
    </linearGradient>
  `,
  render(ctx) {
    const {
      at,
      s,
      c,
      absS,
      hCx,
      headRx,
      hTop,
      hMid,
      headYOff,
      frontShift,
      frontScaleX,
      shoulderHalf,
      pitchPx,
      breath,
      hatLagY,
      hatLagRot,
      propAng,
      backLagX,
      patActive,
      patElapsed,
      surgeEnv,
      night,
      still,
      reducedMotion,
      ears,
      buildBody,
    } = ctx
    const calm = still || reducedMotion
    const hL = hCx - headRx
    const hR = hCx + headRx
    const earL = ears.find((er) => er.side === -1)
    const earR = ears.find((er) => er.side === 1)
    const gapL = earL ? earL.iI.x : hCx - 34
    const gapR = earR ? earR.iI.x : hCx + 34

    const aura = `${drawNightBackdropStars(at, s, night)}<ellipse class="glow-add" cx="${f(120 - s * 10)}" cy="120" rx="148" ry="134" fill="url(#momi-halo)" opacity="${night ? '0.44' : '0.94'}"/>`
    const auraFloor = floorRing(night, '#a65438', '#f0c69a')
    const headRimLight = night
      ? {
          stroke: '#f2c69c',
          transform: `translate(${f(s >= 0 ? -1.8 : 1.8)} -0.6)`,
          opacity: f2(0.18 + surgeEnv * 0.08),
        }
      : null

    // Dompet koin antik gamaguchi kulit amber kastanye
    const pouchBehind = s < -0.18
    const pX = 120 - 52 * c + 12 * s + backLagX * 0.24
    const pY = 207.2 + breath * 0.4
    const pRot = 10 + propAng * 0.22 - s * 5
    const gTasRot = -8 + propAng * 0.34 + (calm ? 0 : Math.sin(at * 2.2) * 2.8)
    const gamaguchiHtml = `<g transform="translate(${f(pX)} ${f(pY)}) rotate(${f(pRot)}) scale(0.88)">
      <path d="${GAMA_BODY_D}" fill="none" stroke="${INK}" stroke-width="5.2" ${RL}/>
      <path d="${GAMA_FRAME_D}" fill="none" stroke="${INK}" stroke-width="4.4" ${RL}/>
      <circle cx="-1.65" cy="-7.6" r="1.65" fill="none" stroke="${INK}" stroke-width="3.2"/>
      <circle cx="1.65" cy="-7.6" r="1.65" fill="none" stroke="${INK}" stroke-width="3.2"/>
      <g transform="translate(-7.2 -3.2) rotate(${f(gTasRot)})">
        <path d="M0 0 C-1.8 2.2 -2.4 4.8 -1.6 7.2" fill="none" stroke="#e2be66" stroke-width="1.2" stroke-linecap="round"/>
        <path d="M-1.6 6.8 C-3.2 8.8 -3.2 10.8 -1.6 11.4 C0 10.8 0 8.8 -1.6 6.8 Z" fill="url(#momi-crimson)" stroke="${INK}" stroke-width="0.9" ${RL}/>
        <circle cx="-1.6" cy="7.2" r="1.05" fill="url(#gold-matte)" stroke="${INK}" stroke-width="0.65"/>
      </g>
      <path d="${GAMA_BODY_D}" fill="url(#momi-amber)" stroke="${INK}" stroke-width="1.25" ${RL}/>
      <path d="M-4.6 -2.8 C-6.2 1.6 -5.8 6.4 -3.2 9.4 M4.6 -2.8 C6.2 1.6 5.8 6.4 3.2 9.4" fill="none" stroke="#5a290d" stroke-width="0.9" stroke-linecap="round" opacity="0.62"/>
      <path d="M-6.4 -0.4 C-6.8 2.6 -6.0 5.4 -4.2 7.2" fill="none" stroke="#ebb06c" stroke-width="1.0" stroke-linecap="round" opacity="0.48"/>
      ${momijiLeaf(0, 3.6, 0.36, -6, '#f0d07a', '#7a4912', '')}
      <path d="${GAMA_FRAME_D}" fill="url(#gold-matte)" stroke="${INK}" stroke-width="1.15" ${RL}/>
      <circle cx="-7.2" cy="-3.2" r="1.35" fill="url(#gold-matte)" stroke="${INK}" stroke-width="0.75"/>
      <circle cx="-1.65" cy="-7.6" r="1.55" fill="url(#gold-matte)" stroke="${INK}" stroke-width="0.85"/>
      <circle cx="1.65" cy="-7.6" r="1.55" fill="url(#gold-matte)" stroke="${INK}" stroke-width="0.85"/>
    </g>`

    // Jubah bahu haikara kastanye mekar lebar di belakang
    const bx = -s * 12 + backLagX * 0.44
    const capeSway = calm
      ? 0
      : patActive
        ? Math.sin(patElapsed * 12) * 2.4
        : Math.sin(at * 1.75) * 0.7
    const capeLift = calm ? 0 : patActive ? Math.abs(Math.sin(patElapsed * 12)) * 2.0 : 0
    const cL = 42.0 + bx - capeSway * 0.42
    const cR = 198.0 + bx + capeSway * 0.42
    const hemY = 215.6 - capeLift * 0.6
    const linY = 219.4 - capeLift * 0.4
    const back = `<g>
      <path d="M${f(62 + bx * 0.34)} 167 Q${f(120 + bx * 0.2)} 158.5 ${f(178 + bx * 0.34)} 167 L${f(175 + bx * 0.44)} 185 Q${f(120 + bx * 0.2)} 191 ${f(65 + bx * 0.44)} 185 Z" fill="url(#momi-chestnut-deep)" stroke="${INK}" stroke-width="2.7" ${RL}/>
      <path d="M${f(68 + bx * 0.32)} 176 C${f(52 + bx * 0.74)} 192 ${f(cL - 3.6)} 207 ${f(cL + 0.6)} ${f(linY - 2.0)} Q${f(82 + bx * 0.52)} ${f(linY + 1.4)} ${f(120 + bx * 0.24)} ${f(linY + 1.0)} Q${f(158 + bx * 0.52)} ${f(linY + 1.4)} ${f(cR - 0.6)} ${f(linY - 2.0)} C${f(cR + 3.6)} 207 ${f(188 + bx * 0.74)} 192 ${f(172 + bx * 0.32)} 176 Z" fill="url(#momi-crimson-deep)" stroke="${INK}" stroke-width="2.9" ${RL}/>
      <path d="M${f(66 + bx * 0.34)} 170 C${f(50 + bx * 0.74)} 186 ${f(cL - 2.6)} 202 ${f(cL + 2.0)} ${f(hemY - 0.8)} Q${f(cL + 11)} ${f(hemY + 3.0)} ${f(cL + 20)} ${f(hemY + 0.8)} Q${f(84 + bx * 0.5)} ${f(hemY + 3.6)} ${f(120 + bx * 0.24)} ${f(hemY + 2.4)} Q${f(156 + bx * 0.5)} ${f(hemY + 3.6)} ${f(cR - 20)} ${f(hemY + 0.8)} Q${f(cR - 11)} ${f(hemY + 3.0)} ${f(cR - 2.0)} ${f(hemY - 0.8)} C${f(cR + 2.6)} 202 ${f(190 + bx * 0.74)} 186 ${f(174 + bx * 0.34)} 170 Z" fill="url(#momi-chestnut-deep)" stroke="${INK}" stroke-width="2.7" ${RL}/>
      <path d="M${f(64 + bx * 0.34)} 169 C${f(53 + bx * 0.62)} 180 ${f(cL + 5.5)} 191 ${f(cL + 7.5)} 198.5 Q${f(82 + bx * 0.44)} 204 ${f(120 + bx * 0.22)} 202 Q${f(158 + bx * 0.44)} 204 ${f(cR - 7.5)} 198.5 C${f(cR - 5.5)} 191 ${f(187 + bx * 0.62)} 180 ${f(176 + bx * 0.34)} 169 Z" fill="url(#momi-chestnut)" stroke="${INK}" stroke-width="1.65" ${RL}/>
      <path d="M${f(cL + 9.0)} 197.2 Q${f(82 + bx * 0.44)} 202.2 ${f(120 + bx * 0.22)} 200.4 Q${f(158 + bx * 0.44)} 202.2 ${f(cR - 9.0)} 197.2" fill="none" stroke="#e4c06c" stroke-width="1.15" stroke-linecap="round"/>
      <path d="M${f(cL + 10)} 199 Q${f(cL + 7)} 208 ${f(cL + 6)} ${f(hemY)} M${f(cL + 18)} 201 Q${f(cL + 17)} 209 ${f(cL + 17)} ${f(hemY + 0.8)} M${f(cR - 10)} 199 Q${f(cR - 7)} 208 ${f(cR - 6)} ${f(hemY)} M${f(cR - 18)} 201 Q${f(cR - 17)} 209 ${f(cR - 17)} ${f(hemY + 0.8)}" fill="none" stroke="#220e08" stroke-width="1.15" stroke-linecap="round" opacity="0.68"/>
      <path d="M${f(cL + 3.2)} ${f(hemY - 3.2)} Q${f(cL + 11)} ${f(hemY + 0.4)} ${f(cL + 20)} ${f(hemY - 1.6)} M${f(cR - 3.2)} ${f(hemY - 3.2)} Q${f(cR - 11)} ${f(hemY + 0.4)} ${f(cR - 20)} ${f(hemY - 1.6)}" fill="none" stroke="#e5c26e" stroke-width="1.4" stroke-linecap="round"/>
      ${ginkgoLeaf(cL + 11.2, hemY - 6.8, 0.36, -18, '#ecc86c', '#7a4f14', '')}
      ${ginkgoLeaf(cR - 11.2, hemY - 6.8, 0.36, 18, '#ecc86c', '#7a4f14', '')}
    </g>${pouchBehind ? gamaguchiHtml : ''}`

    const sil = makeBatchBodySil(shoulderHalf, absS, 58.4)
    const body = buildBody(
      sil,
      `<path d="${sil}" fill="url(#momi-hakama)"/>
      <g transform="translate(${f(frontShift)} 0) translate(120 196) scale(${f2(frontScaleX)} 1) translate(-120 -196)">
        <path d="M74 198 H82 L77 226 H68 Z M94 199 H102 L99 226 H90 Z M116 200 H124 L124 226 H116 Z M138 199 H146 L150 226 H141 Z M158 198 H166 L172 226 H163 Z" fill="#63160f" opacity="0.34"/>
        <path d="M70 198 L63 226 M82 198 L77 226 M94 199 L90 226 M106 200 L104 226 M115.5 200 L115 226 M124.5 200 L125 226 M134 200 L136 226 M146 199 L150 226 M158 198 L163 226 M170 198 L177 226" stroke="#470f0a" stroke-width="1.15" opacity="0.72"/>
        <path d="M88 201 L84 224 M110 202 L109 224 M130 202 L131 224 M152 201 L156 224" stroke="#d95f4c" stroke-width="0.85" opacity="0.30"/>
        <path d="M40 216.0 Q120 223.0 200 216.0" fill="none" stroke="#e4c06c" stroke-width="1.45"/>
        <path d="M40 218.8 Q120 225.8 200 218.8" fill="none" stroke="#cfa448" stroke-width="0.95" stroke-dasharray="2.4 2.4" opacity="0.86"/>
        ${momijiLeaf(92.5, 213.2, 0.34, -18, '#ecc464', '#6d3f10', '')}
        ${ginkgoLeaf(108.5, 215.8, 0.34, 14, '#f2d37c', '#7a4d12', '')}
        ${momijiLeaf(132.0, 215.4, 0.36, 16, '#e89844', '#6d2f10', '')}
        ${ginkgoLeaf(148.0, 212.8, 0.32, -20, '#f2d37c', '#7a4d12', '')}
        <circle cx="100.5" cy="216.6" r="0.7" fill="#f0d280" opacity="0.82"/>
        <circle cx="120.0" cy="217.6" r="0.72" fill="#f0d280" opacity="0.84"/>
        <circle cx="140.2" cy="216.0" r="0.68" fill="#f0d280" opacity="0.80"/>
        <path d="M98 168 H142 L144 198 H96 Z" fill="url(#momi-russet)"/>
        <path d="M107 174 L111 178 L115 174 M107 181 L111 185 L115 181 M107 188 L111 192 L115 188 M125 174 L129 178 L133 174 M125 181 L129 185 L133 181 M125 188 L129 192 L133 188" fill="none" stroke="#f5e6cc" stroke-width="1.0" stroke-linecap="round" stroke-linejoin="round" opacity="0.62"/>
        <path d="M105 168 H135 L120 187 Z" fill="url(#momi-ivory)" stroke="${INK}" stroke-width="0.9" ${RL}/>
        <path d="M40 192.4 Q120 199.6 200 192.4 L200 200.4 Q120 207.6 40 200.4 Z" fill="url(#momi-ginkgo)" stroke="${INK}" stroke-width="1.5" ${RL}/>
        <path d="M42 195.2 Q120 202.4 198 195.2" fill="none" stroke="#f7e2a4" stroke-width="0.9" stroke-dasharray="2.8 2.2" opacity="0.82"/>
        <path d="M42 198.4 Q120 205.6 198 198.4" fill="none" stroke="#8a2419" stroke-width="1.85"/>
        <path d="M117.2 199.8 L120 197.4 L122.8 199.8 L120 202.2 Z" fill="#a83224" stroke="${INK}" stroke-width="0.7"/>
        <circle cx="120" cy="199.8" r="0.8" fill="#f4da90"/>
        <path d="M${pouchBehind ? '56' : '82'} 199 Q${pouchBehind ? '46' : '74'} 203 ${pouchBehind ? '40' : '66'} 207" fill="none" stroke="#e4c06c" stroke-width="1.35" stroke-dasharray="2.0 1.4" stroke-linecap="round"/>
        <path d="M40 168 H108 C108 179 107 187.5 103.5 192.8 C92 196.4 68 196.0 40 191.4 Z" fill="url(#momi-chestnut)" stroke="${INK}" stroke-width="1.45" ${RL}/>
        <path d="M200 168 H132 C132 179 133 187.5 136.5 192.8 C148 196.4 172 196.0 200 191.4 Z" fill="url(#momi-chestnut)" stroke="${INK}" stroke-width="1.45" ${RL}/>
        <path d="M68 170 L62 192 M84 170 L81 193 M172 170 L178 192 M156 170 L159 193" fill="none" stroke="#30140b" stroke-width="1.05" stroke-linecap="round" opacity="0.58"/>
        <path d="M76 171 L72 191 M164 171 L168 191" fill="none" stroke="#9e5a3e" stroke-width="0.9" stroke-linecap="round" opacity="0.34"/>
        <path d="M105.4 170 C105.4 179 104.5 186.2 101.8 190.6 C90.6 193.8 68 193.6 42 189.2" fill="none" stroke="#e6c470" stroke-width="1.3" stroke-linecap="round"/>
        <path d="M103.0 170 C103.0 178.4 102.2 184.8 99.8 188.6 C89.2 191.6 68 191.4 42 187.0" fill="none" stroke="#cfa244" stroke-width="0.78" stroke-dasharray="2.4 2.2" stroke-linecap="round" opacity="0.88"/>
        <path d="M134.6 170 C134.6 179 135.5 186.2 138.2 190.6 C149.4 193.8 172 193.6 198 189.2" fill="none" stroke="#e6c470" stroke-width="1.3" stroke-linecap="round"/>
        <path d="M137.0 170 C137.0 178.4 137.8 184.8 140.2 188.6 C150.8 191.6 172 191.4 198 187.0" fill="none" stroke="#cfa244" stroke-width="0.78" stroke-dasharray="2.4 2.2" stroke-linecap="round" opacity="0.88"/>
        <circle cx="96.8" cy="184.2" r="1.4" fill="url(#gold-matte)" stroke="${INK}" stroke-width="0.7"/>
        <circle cx="143.2" cy="184.2" r="1.4" fill="url(#gold-matte)" stroke="${INK}" stroke-width="0.7"/>
      </g>`,
      '#2b0e0a',
      { neckOp: 0.22, rimBase: 0.06, afterClip: pouchBehind ? '' : gamaguchiHtml },
    )

    // Syal tippet ginkgo emas amber + bros momiji emas
    const colX = 120 + frontShift * 0.72
    const colY = 175.6 + pitchPx * 0.16
    const collarFront = `<g transform="translate(${f(colX)} ${f(colY)}) scale(${f2(frontScaleX)} 1)">
      <path d="M-18.5 -1.0 Q0 1.8 18.5 -1.0 L0 12.2 Z" fill="url(#momi-ivory)" stroke="${INK}" stroke-width="0.95" ${RL}/>
      <path d="M-7.4 6.8 C-9.2 11.4 -8.2 15.6 -4.6 16.4 C-1.8 16.8 -0.2 14.0 0.2 10.2 Z" fill="#c48a26" stroke="${INK}" stroke-width="1.25" ${RL}/>
      <path d="M-0.4 6.6 L6.8 6.8 C8.8 11.6 7.8 16.0 3.8 16.6 C0.4 17.0 -1.8 14.2 -2.0 10.0 Z" fill="url(#momi-ginkgo)" stroke="${INK}" stroke-width="1.3" ${RL}/>
      <path d="M-0.4 13.8 Q3.2 15.2 6.8 13.2" fill="none" stroke="#8f281b" stroke-width="0.95" stroke-linecap="round"/>
      <path d="M-7.0 13.2 Q-4.6 14.8 -1.8 13.8" fill="none" stroke="#8f281b" stroke-width="0.85" stroke-linecap="round"/>
      <path d="${TIPPET_WRAP_D}" fill="url(#momi-ginkgo)" stroke="${INK}" stroke-width="1.45" ${RL}/>
      <path d="M-21.2 1.8 Q-11.0 6.8 0 6.8 Q11.0 6.8 21.2 1.8" fill="none" stroke="#a86f18" stroke-width="0.95" stroke-linecap="round" opacity="0.68"/>
      <path d="M-22.2 0.2 Q-11.2 4.4 0 4.6 Q11.2 4.4 22.2 0.2" fill="none" stroke="#f8e8ba" stroke-width="0.9" stroke-linecap="round" opacity="0.76"/>
      <path d="M-21.8 5.2 Q-11.8 9.6 0 10.4 Q11.8 9.6 21.8 5.2" fill="none" stroke="#8f281b" stroke-width="0.9" stroke-dasharray="2.4 2.2" stroke-linecap="round" opacity="0.74"/>
      ${ginkgoLeaf(-14.6, 5.4, 0.3, -24, '#f7e3a4', '#9e6816', '')}
      ${ginkgoLeaf(14.6, 5.4, 0.3, 24, '#f7e3a4', '#9e6816', '')}
      <g transform="translate(0 7.0)">
        <circle cx="0" cy="0" r="3.9" fill="url(#gold-matte)" stroke="${INK}" stroke-width="1.15"/>
        <circle cx="0" cy="0" r="2.8" fill="#5e1710"/>
        ${momijiLeaf(0, 0.7, 0.3, 0, '#d95432', '#f2d586', '')}
        <circle cx="0" cy="0.2" r="0.72" fill="#faf0e0"/>
      </g>
    </g>`

    // Pita besar Taisho Roman sutra ganda merah maple + pin momiji & ginkgo
    const bowBounce = calm
      ? 0
      : patActive
        ? -Math.abs(Math.sin(patElapsed * 12.5)) * 3.0
        : Math.sin(at * 1.8) * 0.45
    const bowPulseY = 1 + (patActive ? Math.sin(patElapsed * 12.5) * 0.045 : 0)
    const bowX = clamp(hCx + s * 4.5, gapL + 23.0, gapR - 23.0)
    const bowY = hTop - 7.8 + bowBounce + hatLagY * 0.26
    const bowRot = s * 3.2 + hatLagRot * 0.24
    const tailSwayL = calm
      ? 0
      : Math.sin(at * 2.0) * 1.8 +
        propAng * 0.16 +
        (patActive ? Math.sin(patElapsed * 12.5) * 3.8 : 0)
    const tailSwayR = calm
      ? 0
      : Math.sin(at * 2.0 + 0.9) * 1.8 +
        propAng * 0.16 +
        (patActive ? Math.sin(patElapsed * 12.5 - 0.6) * 3.8 : 0)

    const backWingL = clamp(45.5 * (0.94 + s * 0.16), 36, 48)
    const backWingR = clamp(45.5 * (0.94 - s * 0.16), 36, 48)
    const makeOuterWingD = (dir: -1 | 1, w: number) =>
      `M0 -3.2 C${f(dir * w * 0.34)} -16.8 ${f(dir * w * 0.8)} -23.6 ${f(dir * w * 0.98)} -12.6 C${f(dir * w * 1.08)} -4.8 ${f(dir * w * 0.98)} 8.6 ${f(dir * w * 0.72)} 13.8 C${f(dir * w * 0.42)} 19.2 ${f(dir * w * 0.16)} 11.4 0 6.8 Z`
    const outWingLD = makeOuterWingD(-1, backWingL)
    const outWingRD = makeOuterWingD(1, backWingR)

    const exLx = earL ? lerp(earL.tip.x, earL.ptL.x, 0.38) : hCx - 60
    const exLy = earL ? lerp(earL.tip.y, earL.ptL.y, 0.38) : hTop + 7
    const exRx = earR ? lerp(earR.tip.x, earR.ptR.x, 0.38) : hCx + 60
    const exRy = earR ? lerp(earR.tip.y, earR.ptR.y, 0.38) : hTop + 7
    const tlPeek = clamp(12.0 + s * 2.2, 9.8, 13.6)
    const trPeek = clamp(12.0 - s * 2.2, 9.8, 13.6)
    const tlTipX = exLx - tlPeek + tailSwayL * 0.38
    const tlTipY = exLy + 19.5 + hatLagY * 0.14
    const trTipX = exRx + trPeek + tailSwayR * 0.38
    const trTipY = exRy + 19.5 + hatLagY * 0.14

    const tailLD = `M${f(bowX - 18)} ${f(bowY + 6)} C${f(exLx + 2)} ${f(exLy - 3)} ${f(tlTipX + 2)} ${f(tlTipY - 14)} ${f(tlTipX)} ${f(tlTipY)} C${f(tlTipX - 0.2)} ${f(tlTipY + 4.4)} ${f(tlTipX + 4.6)} ${f(tlTipY + 5.8)} ${f(tlTipX + 7.4)} ${f(tlTipY + 2.8)} C${f(tlTipX + 12)} ${f(tlTipY - 8)} ${f(exLx + 6)} ${f(exLy + 4)} ${f(bowX - 12)} ${f(bowY + 13)} Z`
    const tailRD = `M${f(bowX + 18)} ${f(bowY + 6)} C${f(exRx - 2)} ${f(exRy - 3)} ${f(trTipX - 2)} ${f(trTipY - 14)} ${f(trTipX)} ${f(trTipY)} C${f(trTipX + 0.2)} ${f(trTipY + 4.4)} ${f(trTipX - 4.6)} ${f(trTipY + 5.8)} ${f(trTipX - 7.4)} ${f(trTipY + 2.8)} C${f(trTipX - 12)} ${f(trTipY - 8)} ${f(exRx - 6)} ${f(exRy + 4)} ${f(bowX + 12)} ${f(bowY + 13)} Z`

    const crownArchD = `M${f(hL)} ${f(hMid)}C${f(hL)} ${f(hTop + 31.7)} ${f(hCx - headRx * 0.54)} ${f(hTop)} ${f(hCx)} ${f(hTop)}C${f(hCx + headRx * 0.54)} ${f(hTop)} ${f(hR)} ${f(hTop + 31.7)} ${f(hR)} ${f(hMid)}`
    const earInkRestoreAll = ears
      .map(
        (er) => `<path d="${er.outerPath}" fill="none" stroke="${INK}" stroke-width="7.2" ${RL}/>`,
      )
      .join('')

    const headBack = `<g>
        <path d="${tailLD}" fill="url(#momi-crimson-deep)" stroke="${INK}" stroke-width="2.7" ${RL}/>
        <path d="${tailRD}" fill="url(#momi-crimson-deep)" stroke="${INK}" stroke-width="2.7" ${RL}/>
        <path d="M${f(exLx - 3)} ${f(exLy + 4)} Q${f(tlTipX + 3.4)} ${f(tlTipY - 4)} ${f(tlTipX + 3.4)} ${f(tlTipY + 1.8)}" fill="none" stroke="#e4c06c" stroke-width="0.95" stroke-linecap="round" opacity="0.82"/>
        <path d="M${f(exRx + 3)} ${f(exRy + 4)} Q${f(trTipX - 3.4)} ${f(trTipY - 4)} ${f(trTipX - 3.4)} ${f(trTipY + 1.8)}" fill="none" stroke="#e4c06c" stroke-width="0.95" stroke-linecap="round" opacity="0.82"/>
      </g>
      <g transform="translate(${f(bowX)} ${f(bowY)}) rotate(${f(bowRot * 0.85)}) scale(1 ${f2(bowPulseY)})">
        <path d="${outWingLD}" fill="none" stroke="${INK}" stroke-width="5.8" ${RL}/>
        <path d="${outWingRD}" fill="none" stroke="${INK}" stroke-width="5.8" ${RL}/>
        <path d="${outWingLD}" fill="url(#momi-crimson-deep)" stroke="${INK}" stroke-width="1.4" ${RL}/>
        <path d="${outWingRD}" fill="url(#momi-crimson-deep)" stroke="${INK}" stroke-width="1.4" ${RL}/>
        <path d="M${f(-backWingL * 0.42)} -16.8 C${f(-backWingL * 0.78)} -20.2 ${f(-backWingL * 0.94)} -11.4 ${f(-backWingL * 0.9)} -2.0" fill="none" stroke="#e4c06c" stroke-width="1.2" stroke-linecap="round" opacity="0.86"/>
        <path d="M${f(backWingR * 0.42)} -16.8 C${f(backWingR * 0.78)} -20.2 ${f(backWingR * 0.94)} -11.4 ${f(backWingR * 0.9)} -2.0" fill="none" stroke="#e4c06c" stroke-width="1.2" stroke-linecap="round" opacity="0.86"/>
        <path d="M${f(-backWingL * 0.24)} -6.0 Q${f(-backWingL * 0.56)} -10.8 ${f(-backWingL * 0.8)} -7.2 M${f(backWingR * 0.24)} -6.0 Q${f(backWingR * 0.56)} -10.8 ${f(backWingR * 0.8)} -7.2" fill="none" stroke="#420c08" stroke-width="1.15" stroke-linecap="round" opacity="0.72"/>
      </g>${earInkRestoreAll}<path d="${crownArchD}" fill="none" stroke="${INK}" stroke-width="7.2" ${RL}/>`

    const hatCastShadow = {
      d: `M${f(bowX - 28)} ${f(hTop + 1.5)} Q${f(bowX)} ${f(hTop + 12.0)} ${f(bowX + 28)} ${f(hTop + 1.5)} Q${f(bowX)} ${f(hTop + 5.5)} ${f(bowX - 28)} ${f(hTop + 1.5)} Z`,
      opacity: '0.16',
    }

    const wL = clamp(bowX - gapL - 6.0, 17.0, 29.0)
    const wR = clamp(gapR - bowX - 6.0, 17.0, 29.0)
    const makeFrontWingD = (dir: -1 | 1, w: number) =>
      `M${f(dir * 1.4)} -2.4 C${f(dir * w * 0.36)} -14.8 ${f(dir * w * 0.82)} -16.8 ${f(dir * w * 0.96)} -6.4 C${f(dir * w * 1.06)} 1.4 ${f(dir * w * 0.84)} 10.6 ${f(dir * w * 0.44)} 10.8 C${f(dir * w * 0.2)} 10.8 ${f(dir * 4.4)} 7.0 ${f(dir * 1.4)} 4.4 Z`
    const fWingLD = makeFrontWingD(-1, wL)
    const fWingRD = makeFrontWingD(1, wR)

    const headFront = `<g transform="translate(${f(bowX)} ${f(bowY + 1.0)}) rotate(${f(bowRot)}) scale(1 ${f2(bowPulseY)})">
      <path d="${fWingLD}" fill="none" stroke="${INK}" stroke-width="4.4" ${RL}/>
      <path d="${fWingRD}" fill="none" stroke="${INK}" stroke-width="4.4" ${RL}/>
      <path d="${fWingLD}" fill="url(#momi-crimson)" stroke="${INK}" stroke-width="1.35" ${RL}/>
      <path d="${fWingRD}" fill="url(#momi-crimson)" stroke="${INK}" stroke-width="1.35" ${RL}/>
      <path d="M${f(-wL * 0.24)} -6.4 C${f(-wL * 0.56)} -12.0 ${f(-wL * 0.82)} -10.8 ${f(-wL * 0.88)} -4.8" fill="none" stroke="#df6d58" stroke-width="1.35" stroke-linecap="round" opacity="0.52"/>
      <path d="M${f(wR * 0.24)} -6.4 C${f(wR * 0.56)} -12.0 ${f(wR * 0.82)} -10.8 ${f(wR * 0.88)} -4.8" fill="none" stroke="#df6d58" stroke-width="1.35" stroke-linecap="round" opacity="0.52"/>
      <path d="M-3.6 -1.0 Q${f(-wL * 0.44)} -4.2 ${f(-wL * 0.72)} -1.8 M-3.6 1.8 Q${f(-wL * 0.46)} 2.8 ${f(-wL * 0.76)} 3.8 M-3.2 4.0 Q${f(-wL * 0.36)} 7.2 ${f(-wL * 0.54)} 8.0" fill="none" stroke="#5b140e" stroke-width="1.15" stroke-linecap="round" opacity="0.72"/>
      <path d="M3.6 -1.0 Q${f(wR * 0.44)} -4.2 ${f(wR * 0.72)} -1.8 M3.6 1.8 Q${f(wR * 0.46)} 2.8 ${f(wR * 0.76)} 3.8 M3.2 4.0 Q${f(wR * 0.36)} 7.2 ${f(wR * 0.54)} 8.0" fill="none" stroke="#5b140e" stroke-width="1.15" stroke-linecap="round" opacity="0.72"/>
      <path d="M${f(-wL * 0.46)} -11.4 C${f(-wL * 0.78)} -13.0 ${f(-wL * 0.94)} -5.6 ${f(-wL * 0.86)} 2.2 C${f(-wL * 0.78)} 6.8 ${f(-wL * 0.52)} 8.8 ${f(-wL * 0.28)} 8.0" fill="none" stroke="#e5c26e" stroke-width="1.0" stroke-linecap="round" opacity="0.88"/>
      <path d="M${f(wR * 0.46)} -11.4 C${f(wR * 0.78)} -13.0 ${f(wR * 0.94)} -5.6 ${f(wR * 0.86)} 2.2 C${f(wR * 0.78)} 6.8 ${f(wR * 0.52)} 8.8 ${f(wR * 0.28)} 8.0" fill="none" stroke="#e5c26e" stroke-width="1.0" stroke-linecap="round" opacity="0.88"/>
      <rect x="-5.4" y="-4.6" width="10.8" height="10.4" rx="4.0" fill="url(#momi-crimson)" stroke="${INK}" stroke-width="1.5"/>
      <path d="M-2.2 -3.4 Q-3.0 0.6 -2.2 4.6 M2.2 -3.4 Q3.0 0.6 2.2 4.6" fill="none" stroke="#5e150f" stroke-width="0.95" stroke-linecap="round" opacity="0.68"/>
      <path d="M-3.6 -4.0 H3.6 M-3.6 5.2 H3.6" fill="none" stroke="#e4c06c" stroke-width="0.85" stroke-linecap="round" opacity="0.84"/>
      ${ginkgoLeaf(4.6, -2.6, 0.72, 34, 'url(#momi-ginkgo)', INK, '#9e6814', 2.8)}
      ${momijiLeaf(-0.4, 0.8, 0.92, -8, 'url(#momi-maple)', INK, '#f6d884', 3.0)}
      <circle cx="0.2" cy="2.0" r="2.15" fill="none" stroke="#e6c36c" stroke-width="1.15"/>
      <circle cx="0.2" cy="2.0" r="1.45" fill="#faf0e0" stroke="${INK}" stroke-width="0.7"/>
    </g>`

    const orbitBack = MOMI_FLOATERS.map(
      ([xBase, ph, spd, drift, fill, stroke, kind, sc, leafSeed]) => {
        const u = (ph + at * spd * (1 + surgeEnv * 0.22)) % 1
        const xx = 120 + xBase + Math.sin(at * 0.8 + leafSeed) * drift - s * 8
        const yy = -20 + u * 222
        const rot = (calm ? 0 : Math.sin(at * 1.12 + leafSeed) * 28) + leafSeed * 22
        const op = clamp(Math.sin(u * Math.PI) * (night ? 0.46 : 0.44), 0, 0.48)
        const leafSvg =
          kind === 'momiji'
            ? momijiLeaf(0, 0, sc, 0, fill, stroke, '', 0, true)
            : ginkgoLeaf(0, 0, sc, 0, fill, stroke, '', 0, true)
        return `<g transform="translate(${f(xx)} ${f(yy)}) rotate(${f(rot)})" opacity="${f2(op)}">${leafSvg}</g>`
      },
    ).join('')

    let orbitFront = ''
    if (patActive && patElapsed < 0.96) {
      const pu = patElapsed / 0.96
      const pOp =
        pu < 0.18
          ? (pu / 0.18) * 0.72
          : clamp((1 - Math.pow((pu - 0.18) / 0.82, 1.25)) * 0.72, 0, 0.72)
      const pSc = 0.76 + 0.24 * Math.sin(Math.min(1, pu * 1.4) * Math.PI * 0.5)
      const lx = (earL ? earL.tip.x : 61) - 18 - Math.sin(pu * Math.PI * 1.35) * 9
      const ly = (earL ? earL.tip.y : 42 + headYOff) - 16 + pu * 36
      const rx = (earR ? earR.tip.x : 179) + 18 + Math.sin(pu * Math.PI * 1.25) * 9
      const ry = (earR ? earR.tip.y : 42 + headYOff) - 20 + pu * 38
      orbitFront = `<g opacity="${f2(pOp)}">
        ${momijiLeaf(lx, ly, 0.8 * pSc, -28 + pu * 84, '#d95432', '#7a2014', '#f2cf78', 0, true)}
        ${ginkgoLeaf(rx, ry, 0.82 * pSc, 24 - pu * 76, '#f0ca68', '#966516', '#9e6c18', 0, true)}
      </g>`
    }

    return {
      aura,
      auraFloor,
      back,
      ...body,
      ...renderCustomSleevePair(ctx, MOMI_SLEEVE),
      collarFront,
      headBack,
      headFront,
      orbitBack,
      orbitFront,
      hatCastShadow,
      headRimLight,
    }
  },
}

export const BATCH_SPESIAL2: Costume25DBatch = {
  yukata,
  dingin,
  parfait,
  matcha,
  momiji,
}
