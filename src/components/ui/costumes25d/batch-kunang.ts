import { drawNightBackdropStars, f, f2, floorRing, INK, RL } from './helpers'
import { roundHood } from './hood'
import type { Costume25DBatch, Costume25DEntry, Costume25DSleevePalette } from './types'

/*
 * Lampion Kunang: kucingnya jadi kunang-kunang. Tudung biru malam dengan antena menyala, kerah koral, sayap bening
 * di balik tempurung yang terbuka, dan badan bundar yang berpendar seperti lampion.
 */

const DEFS = `
  <radialGradient id="kn-halo" cx="50%" cy="58%" r="52%">
    <stop offset="0%" stop-color="#eaff9e" stop-opacity="0.95" />
    <stop offset="52%" stop-color="#d9f7a4" stop-opacity="0.38" />
    <stop offset="100%" stop-color="#d9f7a4" stop-opacity="0" />
  </radialGradient>
  <radialGradient id="kn-hood" gradientUnits="userSpaceOnUse" cx="88" cy="52" r="160">
    <stop offset="0%" stop-color="#7f8fd0" />
    <stop offset="46%" stop-color="#5665a8" />
    <stop offset="100%" stop-color="#3b477f" />
  </radialGradient>
  <radialGradient id="kn-glow" gradientUnits="userSpaceOnUse" cx="120" cy="206" r="66">
    <stop offset="0%" stop-color="#ffffe6" />
    <stop offset="42%" stop-color="#f6ff9a" />
    <stop offset="100%" stop-color="#b6e04f" />
  </radialGradient>
  <linearGradient id="kn-wing" x1="0" y1="0" x2="1" y2="1">
    <stop offset="0%" stop-color="#f6ffd9" stop-opacity="0.95" />
    <stop offset="60%" stop-color="#c9f2c6" stop-opacity="0.85" />
    <stop offset="100%" stop-color="#a5e3dc" stop-opacity="0.8" />
  </linearGradient>
  <linearGradient id="kn-shell" x1="0" y1="0" x2="1" y2="1">
    <stop offset="0%" stop-color="#7f8fd0" />
    <stop offset="100%" stop-color="#3f4b86" />
  </linearGradient>
  <radialGradient id="kn-spark" cx="50%" cy="50%" r="50%">
    <stop offset="0%" stop-color="#fbffcf" />
    <stop offset="34%" stop-color="#e6ff7a" stop-opacity="0.85" />
    <stop offset="100%" stop-color="#d9f76a" stop-opacity="0" />
  </radialGradient>
`

const SLEEVE: Costume25DSleevePalette = {
  sleeve: '#5665a8',
  weld: '#ff9a8a',
  cuff: '#eaff9e',
  trim: INK,
  trimW: 1.6,
  shade: '#28315f',
  seam: '#93a1dc',
  seamOpacity: 0.7,
}

/** Titik cahaya kecil yang berkedip pelan. */
const spark = (x: number, y: number, r: number, op: number) =>
  `<g transform="translate(${f(x)} ${f(y)})" opacity="${f2(op)}"><circle r="${f(r * 2.6)}" fill="url(#kn-spark)"/><circle r="${f(r)}" fill="#fdffd8" stroke="#b9cf3f" stroke-width="1.6"/></g>`

const kunang: Costume25DEntry = {
  id: 'kunang',
  ears: 'hide',
  hideTail: true,
  hover: 6,
  viewBox: '-52 -58 344 344',
  ringLight: '#a9cc3f',
  ringDark: '#eaff9e',
  patColors: ['#eaff9e', '#ffffff', '#a5e3dc'],
  sleeve: SLEEVE,
  defs: DEFS,
  render(ctx) {
    const { at, s, absS, headYOff, headScaleX, frontShift, frontScaleX, shoulderHalf } = ctx
    const { hatLagRot, hatLagY, patActive, patElapsed, surgeEnv, night, still, reducedMotion } = ctx
    const calm = still || reducedMotion
    const pulse = calm ? 0.8 : 0.72 + Math.sin(at * 1.8) * 0.2 + surgeEnv * 0.12

    const aura = `${drawNightBackdropStars(at, s, night)}<ellipse class="glow-add" cx="${f(120 - s * 8)}" cy="160" rx="${f(158 * (1 + surgeEnv * 0.06))}" ry="140" fill="url(#kn-halo)" opacity="${f2(pulse * (night ? 0.7 : 1))}"/>`

    // Sayap: tempurung biru di atas, dua lembar sayap bening di bawahnya. Mengepak pelan, lebih cepat saat dielus.
    const beat = calm ? 0 : patActive ? Math.sin(patElapsed * 22) * 9 : Math.sin(at * 2.6) * 4
    const wing = (side: -1 | 1) => {
      const near = 1 - 0.34 * absS * (side * Math.sign(s || 1) > 0 ? 1 : 0)
      return `<g transform="translate(${f(120 - s * 14 + side * 30)} 178) scale(${f2(side * near)} 1)">
        <g transform="rotate(${f(-beat * 1.3)})">
          <path d="M-6 4 C30 -38 92 -52 126 -22 C146 -2 128 24 92 28 C58 32 22 26 -6 4 Z" fill="url(#kn-wing)" stroke="${INK}" stroke-width="3.6" ${RL}/>
          <path d="M10 2 C44 -20 82 -26 108 -14 M14 6 C48 0 78 4 100 12" fill="none" stroke="#7fbfae" stroke-width="2.4" stroke-linecap="round" opacity="0.8"/>
          <path d="M-6 14 C26 22 70 26 90 50 C96 70 70 78 46 66 C22 54 2 36 -6 14 Z" fill="url(#kn-wing)" stroke="${INK}" stroke-width="3.6" ${RL}/>
          <path d="M10 26 C34 34 58 42 74 54" fill="none" stroke="#7fbfae" stroke-width="2.4" stroke-linecap="round" opacity="0.8"/>
        </g>
        <g transform="rotate(${f(-beat * 0.5)})">
          <path d="M-10 -2 C4 -52 46 -92 84 -90 C108 -84 104 -44 78 -18 C54 4 20 12 -10 -2 Z" fill="url(#kn-shell)" stroke="${INK}" stroke-width="3.8" ${RL}/>
          <path d="M30 -46 C44 -62 60 -72 74 -74" fill="none" stroke="#c9d3f5" stroke-width="5" stroke-linecap="round" opacity="0.85"/>
          <path d="M6 -8 C32 -14 58 -30 78 -56" fill="none" stroke="#2f3a6b" stroke-width="2.4" stroke-linecap="round" opacity="0.6"/>
        </g>
      </g>`
    }
    const back = `${wing(-1)}${wing(1)}`

    // Badan: bulatan lampion bergaris ruas dengan kerah koral.
    const w = 1 - 0.07 * absS
    const top = shoulderHalf - 4
    const wide = (shoulderHalf + 22) * w
    const L = (u: number) => f(120 - u)
    const R = (u: number) => f(120 + u)
    const sil = `M${L(top)} 164 C${L(wide)} 170 ${L(wide + 8)} 200 ${L(wide - 2)} 216 C${L(wide - 12)} 234 ${L(30)} 242 120 242 C${R(30)} 242 ${R(wide - 12)} 234 ${R(wide - 2)} 216 C${R(wide + 8)} 200 ${R(wide)} 170 ${R(top)} 164 Z`
    const mid = 120 + frontShift * 0.7
    const body = ctx.buildBody(
      sil,
      `<path d="${sil}" fill="url(#kn-glow)"/>
      <path d="M40 200 Q${f(mid)} 214 200 200 M44 219 Q${f(mid)} 233 196 219" fill="none" stroke="#8fb42f" stroke-width="3" stroke-linecap="round"/>
      <ellipse cx="${f(mid)}" cy="213" rx="${f(26 * frontScaleX)}" ry="15" fill="#ffffff" opacity="${f2(0.35 + pulse * 0.4)}"/>
      <path d="M40 156 H200 V178 Q${f(mid)} 200 40 178 Z" fill="#ff9a8a" stroke="${INK}" stroke-width="2.8"/>
      <path d="M58 181 Q${f(mid)} 196 182 181" fill="none" stroke="#ffd3ca" stroke-width="2.6" stroke-linecap="round"/>`,
      '#6d8a26',
      { neckOp: 0.16, rimBase: 0.03, rimAmp: 0.1, rimTop: 164, rimBot: 238 },
    )

    const hood = roundHood(ctx, {
      fill: 'url(#kn-hood)',
      lining: '#ffb3a6',
      seam: '#2f3a6b',
    })
    const { hx, hy, bx, by } = hood
    const antenna = (side: -1 | 1) => {
      const sway = (calm ? 0 : Math.sin(at * 2 + side) * 4) + hatLagRot * 0.5
      const d = 'M0 6 C2 -22 12 -40 34 -46'
      return `<g transform="translate(${f(hx + side * 30 * headScaleX)} ${f(hy - hood.top + 14 + hatLagY * 0.2)}) scale(${side} 1) rotate(${f(sway)})"><path d="${d}" fill="none" stroke="${INK}" stroke-width="10.4" stroke-linecap="round"/><path d="${d}" fill="none" stroke="#7f8fd0" stroke-width="4.8" stroke-linecap="round"/><circle cx="38" cy="-46" r="25" fill="url(#kn-spark)" opacity="${f2(pulse)}"/><circle cx="38" cy="-46" r="11.4" fill="#f6ff9a" stroke="${INK}" stroke-width="3.2"/><circle cx="34.6" cy="-49.6" r="3.4" fill="#ffffff"/></g>`
    }
    const headFront = `${hood.front}
      <path d="M${bx(-30)} ${by(-86)} C${bx(-22)} ${by(-64)} ${bx(-8)} ${by(-58)} ${bx(0)} ${by(-58)} C${bx(8)} ${by(-58)} ${bx(22)} ${by(-64)} ${bx(30)} ${by(-86)}" fill="#ff9a8a" stroke="${INK}" stroke-width="2.8" ${RL}/>
      <circle cx="${bx(0)}" cy="${by(-73)}" r="4.4" fill="#ffffff" opacity="0.92"/>
      ${hood.shine}`

    const orbit = (
      [
        [-28, 30, 5, 0],
        [266, 20, 5.6, 1.7],
        [-34, 236, 4.6, 3.1],
        [270, 232, 5.2, 4.4],
      ] as const
    ).map(([x, y, r, ph]) =>
      spark(
        x + (calm ? 0 : Math.sin(at * 0.8 + ph) * 10) - s * 8,
        y + (calm ? 0 : Math.cos(at * 1.1 + ph) * 8),
        r,
        calm ? 1 : 0.55 + Math.sin(at * 2.1 + ph * 2) * 0.45,
      ),
    )

    return {
      aura,
      auraFloor: floorRing(night, '#b6d84f', '#eaff9e'),
      back,
      ...body,
      hoodBackOl: `<g transform="translate(0 ${f(headYOff * 0)})">${antenna(-1)}${antenna(1)}</g>${hood.outline}`,
      headBack: hood.headBack,
      headFront,
      hatCastShadow: hood.hatCastShadow,
      orbitFront: orbit.join(''),
    }
  },
}

export const BATCH_KUNANG: Costume25DBatch = { kunang }
