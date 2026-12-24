import { drawNightBackdropStars, f, f2, floorRing, INK, RL } from './helpers'
import { roundHood } from './hood'
import type { Costume25DBatch, Costume25DEntry, Costume25DSleevePalette } from './types'

/*
 * Bintang Jatuh: kucingnya jadi bintang yang turun di malam 七夕. Tudungnya bintang gembul, bajunya langit malam, dan di
 * belakangnya ada ekor bintang jatuh tiga warna yang melambai.
 */

const DEFS = `
  <radialGradient id="bt-halo" cx="50%" cy="46%" r="52%">
    <stop offset="0%" stop-color="#fff0b8" stop-opacity="0.95" />
    <stop offset="56%" stop-color="#e8e2ff" stop-opacity="0.4" />
    <stop offset="100%" stop-color="#e8e2ff" stop-opacity="0" />
  </radialGradient>
  <radialGradient id="bt-star" gradientUnits="userSpaceOnUse" cx="-30" cy="-66" r="190">
    <stop offset="0%" stop-color="#fff3b4" />
    <stop offset="46%" stop-color="#ffd95e" />
    <stop offset="100%" stop-color="#f5ac3c" />
  </radialGradient>
  <linearGradient id="bt-robe" gradientUnits="userSpaceOnUse" x1="0" y1="160" x2="0" y2="236">
    <stop offset="0%" stop-color="#4a5fae" />
    <stop offset="60%" stop-color="#5d58ae" />
    <stop offset="100%" stop-color="#9a6cc0" />
  </linearGradient>
  <linearGradient id="bt-pink" gradientUnits="userSpaceOnUse" x1="110" y1="90" x2="290" y2="-40">
    <stop offset="0%" stop-color="#ff8fab" />
    <stop offset="100%" stop-color="#ffc6d6" />
  </linearGradient>
  <linearGradient id="bt-cream" gradientUnits="userSpaceOnUse" x1="110" y1="90" x2="300" y2="0">
    <stop offset="0%" stop-color="#ffe07a" />
    <stop offset="100%" stop-color="#fff6cf" />
  </linearGradient>
  <linearGradient id="bt-blue" gradientUnits="userSpaceOnUse" x1="120" y1="130" x2="300" y2="50">
    <stop offset="0%" stop-color="#74bdf0" />
    <stop offset="100%" stop-color="#cbe9ff" />
  </linearGradient>
  <clipPath id="bt-upper-clip"><path d="M-120 -140 H360 V174 H-120 Z" /></clipPath>
  <clipPath id="bt-lower-clip"><path d="M-120 172 H360 V320 H-120 Z" /></clipPath>
  <clipPath id="bt-front-clip"><path id="bt-front-clip-path" d="" /></clipPath>
`

const SLEEVE: Costume25DSleevePalette = {
  sleeve: '#5a63b4',
  weld: '#4f60ae',
  cuff: '#ffd95e',
  trim: INK,
  trimW: 1.6,
  shade: '#2b2f66',
  seam: '#a3a9e6',
  seamOpacity: 0.7,
  flare: true,
}

/** Bintang gembul bersudut lima dengan ujung membulat. */
function puffyStar(outer: number, inner: number, soft: number, leg = outer): string {
  const pts = Array.from({ length: 10 }, (_, i) => {
    const r = i % 2 ? inner : i === 4 || i === 6 ? leg : outer
    const a = (Math.PI / 5) * i - Math.PI / 2
    return [Math.cos(a) * r, Math.sin(a) * r] as const
  })
  const near = (from: readonly [number, number], to: readonly [number, number], k: number) =>
    `${f(from[0] + (to[0] - from[0]) * k)} ${f(from[1] + (to[1] - from[1]) * k)}`
  return `${pts
    .map((p, i) => {
      const prev = pts[(i + 9) % 10]!
      const next = pts[(i + 1) % 10]!
      const k = i % 2 ? soft * 0.7 : soft
      return `${i ? 'L' : 'M'}${near(p, prev, k)} Q${f(p[0])} ${f(p[1])} ${near(p, next, k)}`
    })
    .join(' ')} Z`
}

/** Kaki bintangnya lebih pendek, supaya terbaca sebagai tudung dan bajunya tidak tertutup. */
const STAR = puffyStar(143, 87, 0.3, 120)
const TINY = puffyStar(10, 5.4, 0.3)
const tiny = (x: number, y: number, k: number, rot: number, fill = '#ffe27a', op = 1) =>
  `<path d="${TINY}" transform="translate(${f(x)} ${f(y)}) rotate(${f(rot)}) scale(${f2(k)})" fill="${fill}" stroke="${INK}" stroke-width="${f2(2.4 / k)}" opacity="${f2(op)}" ${RL}/>`

/** Kertas harapan 短冊 yang tergantung di ujung selendang. */
const wish = (fill: string, sway: number) =>
  `<g transform="rotate(${f(sway)})"><path d="M0 0 V12" stroke="${INK}" stroke-width="2.6" stroke-linecap="round"/><path d="M-9 12 H9 V48 H-9 Z" fill="${fill}" stroke="${INK}" stroke-width="3" ${RL}/><path d="M0 20 V38" stroke="#ffffff" stroke-width="3" stroke-linecap="round" opacity="0.9"/></g>`

const bintang: Costume25DEntry = {
  id: 'bintang',
  ears: 'hide',
  hideTail: true,
  hover: 6,
  viewBox: '-46 -72 350 350',
  ringLight: '#e2a63a',
  ringDark: '#ffe27a',
  patColors: ['#ffe27a', '#ffffff', '#c9b8ff'],
  sleeve: SLEEVE,
  defs: DEFS,
  render(ctx) {
    const { at, s, absS, headScaleX, frontShift, frontScaleX, shoulderHalf } = ctx
    const { patActive, patElapsed, surgeEnv, night, still, reducedMotion } = ctx
    const calm = still || reducedMotion
    const bounce = !calm && patActive ? Math.sin(patElapsed * 14) * 0.03 : 0

    const aura = `${drawNightBackdropStars(at, s, night)}<ellipse class="glow-add" cx="${f(120 - s * 8)}" cy="120" rx="${f(168 * (1 + surgeEnv * 0.06))}" ry="150" fill="url(#bt-halo)" opacity="${night ? '0.5' : '0.95'}"/>`

    // Ekor bintang jatuh: tiga jalur warna yang menempel jadi satu, ujungnya melambai bergantian.
    const gust = !calm && patActive ? 1.7 : 1
    const wave = (ph: number, amp: number) =>
      (calm ? Math.sin(ph) * 0.4 : Math.sin(at * 2.2 + ph)) * amp * gust
    const ox = -s * 14
    const lane = (i: number, tipX: number, tipY: number) => {
      const dx = i * 11
      const dy = i * 23
      return `M${f(112 + dx)} ${f(48 + dy)} C${f(168 + dx + ox * 0.4)} ${f(44 + dy)} ${f(196 + dx + ox)} ${f(-2 + dy + wave(i * 0.5 + 0.8, 4))} ${f(tipX + ox)} ${f(tipY + wave(i * 0.5, 6))}`
    }
    const lanes = [
      { d: lane(0, 244, -34), fill: 'url(#bt-pink)' },
      { d: lane(1, 278, -20), fill: 'url(#bt-cream)' },
      { d: lane(2, 270, 14), fill: 'url(#bt-blue)' },
    ]
    const back = `<g fill="none" stroke-linecap="round">${lanes.map((l) => `<path d="${l.d}" stroke="${INK}" stroke-width="33.6"/>`).join('')}${lanes.map((l) => `<path d="${l.d}" stroke="${l.fill}" stroke-width="26"/>`).join('')}</g>`

    const silW = shoulderHalf + 9 * (1 - 0.3 * absS)
    const sil = `M${f(120 - shoulderHalf + 3)} 164 C${f(120 - silW - 2)} 180 ${f(120 - silW - 10)} 210 ${f(120 - silW - 14)} 229 Q120 244 ${f(120 + silW + 14)} 229 C${f(120 + silW + 10)} 210 ${f(120 + silW + 2)} 180 ${f(120 + shoulderHalf - 3)} 164 Z`
    const mid = 120 + frontShift
    const X = (u: number) => f(mid + u * frontScaleX)
    const body = ctx.buildBody(
      sil,
      `<path d="${sil}" fill="url(#bt-robe)"/>
      <path d="M${X(-30)} 158 L${X(4)} 200 L${X(-6)} 206 L${X(-44)} 164 Z" fill="#ffffff" stroke="${INK}" stroke-width="2.4" ${RL}/>
      <path d="M${X(30)} 158 L${X(-8)} 206 L${X(4)} 210 L${X(44)} 164 Z" fill="#ffffff" stroke="${INK}" stroke-width="2.4" ${RL}/>
      <path d="M44 199 Q${f(mid)} 211 196 199 V213 Q${f(mid)} 225 44 213 Z" fill="#ffd95e" stroke="${INK}" stroke-width="2.8"/>
      <g fill="#ffffff" opacity="0.9"><circle cx="${X(-42)}" cy="190" r="2"/><circle cx="${X(43)}" cy="188" r="2.2"/><circle cx="${X(-34)}" cy="229" r="2.2"/><circle cx="${X(34)}" cy="230" r="1.9"/><circle cx="${X(12)}" cy="233" r="1.6"/></g>`,
      '#2b2f66',
      { neckOp: 0.18, rimBase: 0.05, rimAmp: 0.16 },
    )

    const hood = roundHood(ctx, { fill: 'url(#bt-star)', lining: '#e99b36', seam: '#d58a24' })
    const { hx, hy, bx, by } = hood
    const place = `translate(${f(hx)} ${f(hy - 6)}) scale(${f2(headScaleX * (1 + bounce))} ${f2(1 - bounce)})`
    const starBack = `<path d="${STAR}" transform="${place}" fill="none" stroke="${INK}" stroke-width="7.6" ${RL}/><path d="${STAR}" transform="${place}" fill="url(#bt-star)"/>`
    const headFront = `<g clip-path="url(#bt-front-clip)"><path d="${STAR}" transform="${place}" fill="url(#bt-star)"/></g>${hood.lipPart}
      <path d="M${bx(-17)} ${by(-96)} Q${bx(-8)} ${by(-114)} ${bx(-2)} ${by(-121)}" fill="none" stroke="#ffffff" stroke-width="7" stroke-linecap="round" opacity="0.9"/>
      <path d="M${bx(-110)} ${by(-36)} Q${bx(-90)} ${by(-46)} ${bx(-72)} ${by(-50)}" fill="none" stroke="#ffffff" stroke-width="7" stroke-linecap="round" opacity="0.9"/>
      <circle cx="${bx(-25)}" cy="${by(-82)}" r="3.4" fill="#ffffff" opacity="0.9"/>
      ${tiny(+bx(46), +by(-64), 1.25, 14, '#ff9fb4')}`

    const twinkle = (x: number, y: number, k: number, ph: number, fill: string) =>
      tiny(
        x - s * 9,
        y + (calm ? 0 : Math.sin(at * 1.3 + ph) * 4),
        k,
        ph * 22 + (calm ? 0 : Math.sin(at + ph) * 14),
        fill,
        calm ? 1 : 0.72 + Math.sin(at * 2.2 + ph) * 0.28,
      )
    const orbitFront = `${twinkle(-14, 22, 1.2, 0, '#ffe27a')}${twinkle(-22, 178, 0.85, 4, '#ffffff')}${twinkle(268, 150, 1, 2, '#ffe27a')}`

    return {
      aura,
      auraFloor: floorRing(night, '#f2c04e', '#ffe9a6'),
      back: `${back}<g transform="rotate(${f2(ctx.headTilt)} 120 174)"><g clip-path="url(#bt-lower-clip)">${starBack}</g></g>`,
      ...body,
      // Kaki bintangnya di belakang baju dan miring bareng kepala; bagian atasnya digambar lagi di sini supaya ikut kepala yang miring.
      hoodBackOl: `<g clip-path="url(#bt-upper-clip)">${starBack}</g>`,
      headBack: hood.liningPart,
      headFront,
      hatCastShadow: hood.hatCastShadow,
      orbitFront,
      clipPaths: { 'bt-front-clip-path': hood.aboveLip },
    }
  },
}

export const BATCH_BINTANG: Costume25DBatch = { bintang }

/** Bintang dan kertas harapan untuk komik event Juli. */
export const STAR_ART = { tiny, wish, puffyStar }
