import { drawNightBackdropStars, f, f2, floorRing, INK, RL } from './helpers'
import { roundHood } from './hood'
import type { Costume25DBatch, Costume25DEntry, Costume25DSleevePalette } from './types'

/*
 * Es Serut: kucingnya jadi かき氷. Kepalanya gunungan es lembut bersiram sirup stroberi, badannya masuk gelas kaca
 * berkaki, lengkap dengan sendok dan bendera 氷 kecil.
 */

const DEFS = `
  <radialGradient id="kg-halo" cx="50%" cy="48%" r="52%">
    <stop offset="0%" stop-color="#d3f1ff" stop-opacity="0.95" />
    <stop offset="58%" stop-color="#e6f7ff" stop-opacity="0.4" />
    <stop offset="100%" stop-color="#e6f7ff" stop-opacity="0" />
  </radialGradient>
  <linearGradient id="kg-ice" gradientUnits="userSpaceOnUse" x1="-50" y1="-110" x2="40" y2="70">
    <stop offset="0%" stop-color="#ffffff" />
    <stop offset="55%" stop-color="#eaf7ff" />
    <stop offset="100%" stop-color="#bfe2f7" />
  </linearGradient>
  <linearGradient id="kg-syrup" gradientUnits="userSpaceOnUse" x1="-40" y1="-116" x2="20" y2="-40">
    <stop offset="0%" stop-color="#ff8f9f" />
    <stop offset="60%" stop-color="#fb5f78" />
    <stop offset="100%" stop-color="#ff96a5" />
  </linearGradient>
  <linearGradient id="kg-glass" gradientUnits="userSpaceOnUse" x1="50" y1="180" x2="190" y2="250">
    <stop offset="0%" stop-color="#d9f3ff" />
    <stop offset="50%" stop-color="#9fd9f5" />
    <stop offset="100%" stop-color="#6bb9e6" />
  </linearGradient>
  <clipPath id="kg-front-clip"><path id="kg-front-clip-path" d="" /></clipPath>
`

const SLEEVE: Costume25DSleevePalette = {
  sleeve: '#eaf7ff',
  weld: '#f7fcff',
  cuff: '#ff8f9f',
  trim: INK,
  trimW: 1.6,
  shade: '#4d7f9c',
  seam: '#a9d3ea',
  seamOpacity: 0.8,
}

/** Gunungan es bergelombang seperti awan, dari sisi kiri ke kanan. */
const MOUND =
  'M-92 22 C-108 10 -106 -12 -90 -20 C-98 -38 -84 -54 -68 -54 C-70 -74 -52 -86 -38 -82 C-36 -104 -14 -118 2 -112 C20 -118 38 -104 38 -84 C54 -88 72 -74 68 -56 C86 -54 98 -38 90 -20 C106 -12 108 10 92 22'
const SYRUP =
  'M-64 -50 C-72 -66 -56 -84 -38 -80 C-36 -102 -14 -116 2 -110 C20 -116 38 -102 38 -82 C56 -86 72 -70 64 -50 C62 -40 50 -40 48 -52 C46 -62 36 -60 36 -50 C36 -38 22 -36 20 -50 C18 -62 6 -64 4 -52 C2 -38 -14 -38 -16 -52 C-18 -62 -28 -62 -30 -50 C-32 -34 -46 -34 -48 -46 C-50 -54 -60 -40 -64 -50 Z'

/** Bendera 氷 kecil dengan ombak biru. */
const flag = (sway: number, mirror = false) =>
  `<path d="M0 58 V-34" stroke="${INK}" stroke-width="7" stroke-linecap="round"/><path d="M0 58 V-34" stroke="#e8b978" stroke-width="3" stroke-linecap="round"/><g transform="translate(2 -32) skewY(${f(sway)})"><path d="M0 0 H44 V50 H0 Z" fill="#ffffff" stroke="${INK}" stroke-width="3" ${RL}/><path d="M1.6 34 C8 28 13 28 17 33 C21 38 25 37 29 32 C33 28 38 28 42.4 32 V48.4 H1.6 Z" fill="#69b7ea"/><path d="M1.6 41 C8 36 13 36 17 40 C21 44 25 43 29 39 C33 36 38 36 42.4 39" fill="none" stroke="#ffffff" stroke-width="2.4"/><g transform="translate(22 17)${mirror ? ' scale(-1 1)' : ''}" fill="none" stroke="#ef4f5f" stroke-width="3.8" stroke-linecap="round" stroke-linejoin="round"><path d="M0 -11 V11 Q0 13 -3.4 11.4 M-11 -3 H-4.4 Q-6 6 -12 9.4 M11 -7 L3.4 -1.4 Q7 6 12 9.4 M-8.6 -10 L-5.6 -7.4"/></g></g>`

const kakigori: Costume25DEntry = {
  id: 'kakigori',
  ears: 'hide',
  hideTail: true,
  hover: 3,
  viewBox: '-58 -78 356 356',
  ringLight: '#6bb9e6',
  ringDark: '#d3f1ff',
  patColors: ['#ffffff', '#bfe2f7', '#ff8f9f'],
  sleeve: SLEEVE,
  defs: DEFS,
  render(ctx) {
    const { at, s, absS, headScaleX, frontShift, frontScaleX, shoulderHalf } = ctx
    const { hatLagRot, hatLagY, propAng, patActive, patElapsed, surgeEnv, night } = ctx
    const calm = ctx.still || ctx.reducedMotion
    const shake = !calm && patActive ? Math.sin(patElapsed * 18) * 1.6 : 0

    const aura = `${drawNightBackdropStars(at, s, night)}<ellipse class="glow-add" cx="${f(120 - s * 8)}" cy="110" rx="${f(162 * (1 + surgeEnv * 0.06))}" ry="150" fill="url(#kg-halo)" opacity="${night ? '0.42' : '0.95'}"/>`

    const w = 1 - 0.05 * absS
    const sil = `M${f(120 - shoulderHalf + 2)} 164 C${f(120 - shoulderHalf - 8)} 176 ${f(120 - shoulderHalf - 10)} 200 ${f(120 - shoulderHalf - 6)} 232 H${f(120 + shoulderHalf + 6)} C${f(120 + shoulderHalf + 10)} 200 ${f(120 + shoulderHalf + 8)} 176 ${f(120 + shoulderHalf - 2)} 164 Z`
    const body = ctx.buildBody(sil, `<path d="${sil}" fill="#eaf7ff"/>`, '#4d7f9c', {
      neckOp: 0.16,
      rimBase: 0.04,
      rimAmp: 0.12,
    })

    // Gelas: bibir bergelombang, badan mengecil, lalu kaki bundar.
    const X = (u: number) => f(120 + u * w)
    const rim = `M${X(-76)} 200 C${X(-64)} 190 ${X(-52)} 190 ${X(-40)} 199 C${X(-28)} 208 ${X(-14)} 208 ${X(0)} 200 C${X(14)} 192 ${X(28)} 192 ${X(40)} 200 C${X(52)} 208 ${X(64)} 206 ${X(76)} 197`
    const cup = `${rim} C${X(76)} 224 ${X(56)} 246 ${X(24)} 249 L${X(22)} 255 H${X(38)} C${X(46)} 256 ${X(48)} 266 ${X(38)} 267 H${X(-38)} C${X(-48)} 266 ${X(-46)} 256 ${X(-38)} 255 H${X(-22)} L${X(-24)} 249 C${X(-56)} 246 ${X(-76)} 224 ${X(-76)} 200 Z`
    const ribs = [-46, -23, 0, 23, 46]
      .map((u) => {
        const v = u + (frontShift / Math.max(0.3, frontScaleX)) * 0.5
        return `<path d="M${X(v)} 213 C${X(v)} 228 ${X(v * 0.8)} 238 ${X(v * 0.42)} 245" fill="none" stroke="#5aa6d2" stroke-width="2.6" stroke-linecap="round" opacity="0.6"/>`
      })
      .join('')
    const front = `<path d="${cup}" fill="none" stroke="${INK}" stroke-width="7" ${RL}/><path d="${cup}" fill="url(#kg-glass)"/>${ribs}
      <path d="${rim}" fill="none" stroke="#2f8ccc" stroke-width="7" stroke-linecap="round"/><path d="${rim}" fill="none" stroke="#bfe8fb" stroke-width="2.4" stroke-linecap="round"/>
      <path d="M${X(-62)} 214 C${X(-60)} 226 ${X(-54)} 234 ${X(-46)} 238" fill="none" stroke="#ffffff" stroke-width="6" stroke-linecap="round" opacity="0.95"/>
      <path d="M${X(-28)} 261 H${X(-8)}" stroke="#ffffff" stroke-width="3.4" stroke-linecap="round" opacity="0.9"/>`

    const hood = roundHood(ctx, {
      fill: 'url(#kg-ice)',
      lining: '#a9d8f2',
      seam: '#86bfe0',
      top: 86,
    })
    const { hx, hy } = hood
    const place = `translate(${f(hx + shake)} ${f(hy + hatLagY * 0.1)}) rotate(${f(hatLagRot * 0.25)}) scale(${f2(headScaleX * 1.02)} 1.1)`
    const moundBack = `${MOUND} C78 62 -78 62 -92 22 Z`
    const spoon = `<g transform="translate(${f(hx + 52 * headScaleX - s * 8)} ${f(hy - 70)}) rotate(${f(30 + propAng * 0.2)})"><path d="M0 22 V-44" stroke="${INK}" stroke-width="13" stroke-linecap="round"/><path d="M0 22 V-44" stroke="#c9d7e2" stroke-width="6.4" stroke-linecap="round"/><ellipse cy="-58" rx="13" ry="17" fill="#dfe8ef" stroke="${INK}" stroke-width="3.4"/><path d="M-5 -63 Q-4 -69 2 -70" fill="none" stroke="#ffffff" stroke-width="3" stroke-linecap="round"/></g>`
    const headFront = `<g clip-path="url(#kg-front-clip)"><path d="${moundBack}" transform="${place}" fill="url(#kg-ice)"/></g>
      <g transform="${place}">
        <g transform="translate(0 -5)"><path d="${SYRUP}" fill="url(#kg-syrup)" stroke="${INK}" stroke-width="3" ${RL}/></g>
        <path d="M-44 -66 C-42 -72 -38 -74 -33 -74 M-22 -90 C-18 -99 -10 -104 -2 -104" fill="none" stroke="#ffffff" stroke-width="5.4" stroke-linecap="round" opacity="0.9"/>
        <path d="M-86 -2 C-88 -10 -84 -15 -78 -17 M80 -26 C86 -22 90 -14 88 -8" fill="none" stroke="#a9d3ea" stroke-width="3.4" stroke-linecap="round"/>
        <path d="M4 -122 C6 -134 14 -142 26 -144" fill="none" stroke="${INK}" stroke-width="4.4" stroke-linecap="round"/>
        <circle cx="2" cy="-116" r="13.6" fill="#ef3f57" stroke="${INK}" stroke-width="3.2"/><path d="M-5 -120 Q-3 -125 2 -125.6" fill="none" stroke="#ffffff" stroke-width="3.2" stroke-linecap="round"/>
      </g>${hood.lipPart}`

    const orbitFront = (
      [
        [-24, 34, 1.1, 0],
        [-30, 150, 0.8, 2.2],
        [262, 176, 0.95, 4],
      ] as const
    )
      .map(([x, y, k, ph]) => {
        const turn = ph * 20 + (calm ? 0 : at * 14)
        return `<g transform="translate(${f(x - s * 8)} ${f(y + (calm ? 0 : Math.sin(at * 1.1 + ph) * 6))}) rotate(${f(turn)}) scale(${f2(k)})">${[0, 60, 120].map((a) => `<path d="M0 -11 V11 M-3.6 -8 L0 -4.6 L3.6 -8 M-3.6 8 L0 4.6 L3.6 8" transform="rotate(${a})" fill="none" stroke="#7fc3ea" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round"/>`).join('')}</g>`
      })
      .join('')
    const pennant = `<g transform="translate(${f(hx - 60 * headScaleX - s * 8)} ${f(hy - 82)}) rotate(${f(-14 + propAng * 0.2)}) scale(-1 1)">${flag(calm ? 0 : Math.sin(at * 2) * 5, true)}</g>`

    return {
      aura,
      auraFloor: floorRing(night, '#7fc3ea', '#d3f1ff'),
      ...body,
      hoodBackOl: `${pennant}${spoon}<path d="${moundBack}" transform="${place}" fill="none" stroke="${INK}" stroke-width="7.4" ${RL}/>`,
      headBack: `<path d="${moundBack}" transform="${place}" fill="url(#kg-ice)"/>${hood.liningPart}`,
      headFront,
      collarFront: front,
      hatCastShadow: hood.hatCastShadow,
      orbitFront,
      clipPaths: { 'kg-front-clip-path': hood.aboveLip },
    }
  },
}

export const BATCH_KAKIGORI: Costume25DBatch = { kakigori }

/** Bendera es serut untuk komik event Agustus. */
export const ICE_ART = { flag }
