import { drawNightBackdropStars, f, f2, floorRing, INK, RL } from './helpers'
import type { Costume25DBatch, Costume25DEntry, Costume25DSleevePalette } from './types'

/*
 * Dango Tiga Warna: kucingnya jadi setusuk hanami dango. Tudung mochi merah muda, badan dua bulatan putih dan hijau,
 * dan tusuk bambu yang menembus dari puncak kepala sampai ke bawah kaki.
 */

const SEAM_PINK = '#d97f92'

const DEFS = `
  <radialGradient id="dg-halo" cx="50%" cy="50%" r="50%">
    <stop offset="0%" stop-color="#ffe3ea" stop-opacity="0.75" />
    <stop offset="58%" stop-color="#eef8e4" stop-opacity="0.3" />
    <stop offset="100%" stop-color="#eef8e4" stop-opacity="0" />
  </radialGradient>
  <radialGradient id="dg-pink" gradientUnits="userSpaceOnUse" cx="88" cy="58" r="150">
    <stop offset="0%" stop-color="#ffd9e1" />
    <stop offset="55%" stop-color="#ffb8c7" />
    <stop offset="100%" stop-color="#f294a8" />
  </radialGradient>
  <linearGradient id="dg-white" gradientUnits="userSpaceOnUse" x1="84" y1="168" x2="140" y2="208">
    <stop offset="0%" stop-color="#ffffff" />
    <stop offset="100%" stop-color="#f6ead9" />
  </linearGradient>
  <linearGradient id="dg-green" gradientUnits="userSpaceOnUse" x1="84" y1="200" x2="140" y2="232">
    <stop offset="0%" stop-color="#c5e3a4" />
    <stop offset="100%" stop-color="#8fc07c" />
  </linearGradient>
  <linearGradient id="dg-stick" x1="0" y1="0" x2="1" y2="0">
    <stop offset="0%" stop-color="#ffe6b8" />
    <stop offset="100%" stop-color="#e0ab69" />
  </linearGradient>
`

const SLEEVE: Costume25DSleevePalette = {
  sleeve: '#fffaf2',
  weld: '#ffffff',
  cuff: '#ffb8c7',
  trim: INK,
  trimW: 1.5,
  shade: '#8a6a52',
  seam: '#d8c3a8',
  seamOpacity: 0.7,
}

const blossom = (x: number, y: number, r: number, rot: number, fill = '#ffd3dc') =>
  `<g transform="translate(${f(x)} ${f(y)}) rotate(${f(rot)}) scale(${f2(r / 10)})"><g fill="${fill}" stroke="${INK}" stroke-width="${f2(17 / r)}" ${RL}>${[0, 72, 144, 216, 288].map((a) => `<path d="M0 0 C-7 -3 -6.4 -10 -2.4 -11 L0 -8.8 L2.4 -11 C6.4 -10 7 -3 0 0 Z" transform="rotate(${a})"/>`).join('')}</g>${[36, 108, 180, 252, 324].map((a) => `<path d="M0 -2 V-4.8" transform="rotate(${a})" stroke="#e36f86" stroke-width="1.3" stroke-linecap="round"/>`).join('')}<circle r="2.2" fill="#ffd873"/></g>`

const petal = (x: number, y: number, r: number, rot: number, op: number) =>
  `<path d="M0 6 C-5 2 -5 -4 -2 -6 L0 -4 L2 -6 C5 -4 5 2 0 6 Z" transform="translate(${f(x)} ${f(y)}) rotate(${f(rot)}) scale(${f2(r / 6)})" fill="#ffc9d5" stroke="#db8498" stroke-width="1.3" opacity="${f2(op)}"/>`

/** Setusuk dango kecil yang ikut terbang; wajahnya mengantuk. */
const mini = (nod: number) =>
  `<path d="M0 -38 V44" stroke="${INK}" stroke-width="7" stroke-linecap="round"/><path d="M0 -38 V44" stroke="#f0c27f" stroke-width="3.2" stroke-linecap="round"/>${(
    [
      ['#a9d38f', 21],
      ['#fffaf2', 1],
      ['#ffb8c7', -19],
    ] as const
  )
    .map(
      ([fill, y], i) =>
        `<g transform="rotate(${f(nod * (i + 1))})"><ellipse cy="${y}" rx="14.4" ry="12.2" fill="${fill}" stroke="${INK}" stroke-width="2.7"/><path d="M-9 ${y - 3} Q-7 ${y - 8} -2 ${y - 8.6}" fill="none" stroke="#ffffff" stroke-width="2.6" stroke-linecap="round" opacity="0.9"/>${i === 2 ? `<path d="M-7 ${y} q2.4 2.6 4.8 0 M2.2 ${y} q2.4 2.6 4.8 0 M-1.6 ${y + 3.4} q1.6 1.6 3.2 0" fill="none" stroke="${INK}" stroke-width="1.7" stroke-linecap="round"/><ellipse cx="-8.4" cy="${y + 3.6}" rx="2.2" ry="1.3" fill="#ef7f95" opacity="0.7"/><ellipse cx="8.4" cy="${y + 3.6}" rx="2.2" ry="1.3" fill="#ef7f95" opacity="0.7"/>` : ''}</g>`,
    )
    .join('')}`

const sanshoku: Costume25DEntry = {
  id: 'sanshoku',
  ears: 'hide',
  hideTail: true,
  hover: 3,
  viewBox: '-38 -52 316 316',
  ringLight: '#f294a8',
  ringDark: '#ffd3dc',
  patColors: ['#ffc9d5', '#ffffff', '#b5da98'],
  sleeve: SLEEVE,
  defs: DEFS,
  render(ctx) {
    const { at, s, absS, hCx, headRx, hBot, headYOff, headScaleX, pitchPx } = ctx
    const { frontShift, shoulderHalf, hatLagY, hatLagRot, breath } = ctx
    const { patActive, patElapsed, surgeEnv, night, still, reducedMotion } = ctx
    const { makeHeadPath, buildBody } = ctx
    const calm = still || reducedMotion
    // Saat dielus, bulatannya memantul kenyal.
    const jelly = !calm && patActive ? Math.sin(patElapsed * 15) * 3 : 0

    const aura = `${drawNightBackdropStars(at, s, night)}<ellipse class="glow-add" cx="${f(120 - s * 8)}" cy="118" rx="${f(150 * (1 + surgeEnv * 0.06))}" ry="132" fill="url(#dg-halo)" opacity="${night ? '0.42' : '0.95'}"/>`

    const stickX = 120 + s * 2
    const back = `<path d="M${f(stickX)} 210 V252" stroke="${INK}" stroke-width="13" stroke-linecap="round"/><path d="M${f(stickX)} 210 V252" stroke="#f0c27f" stroke-width="6.6" stroke-linecap="round"/>`

    const w = 1 - 0.08 * absS
    const [a, b, c] = [
      (shoulderHalf + 13 + jelly) * w,
      (shoulderHalf + 3) * w,
      (shoulderHalf + 16 - jelly) * w,
    ]
    const nk = shoulderHalf - 4
    const L = (u: number) => f(120 - u)
    const R = (u: number) => f(120 + u)
    const sil = `M${L(nk)} 164 C${L(a + 2)} 170 ${L(a + 5)} 196 ${L(b)} 203 C${L(c + 6)} 208 ${L(c + 4)} 231 ${L(c - 18)} 235 Q120 240 ${R(c - 18)} 235 C${R(c + 4)} 231 ${R(c + 6)} 208 ${R(b)} 203 C${R(a + 5)} 196 ${R(a + 2)} 170 ${R(nk)} 164 Z`
    const seam = `M${L(b + 1)} 203 Q120 215 ${R(b + 1)} 203`
    const body = buildBody(
      sil,
      `<path d="${sil}" fill="url(#dg-white)"/>
      <path d="M${L(c + 12)} 203 H${L(b + 1)} Q120 215 ${R(b + 1)} 203 H${R(c + 12)} V244 H${L(c + 12)} Z" fill="url(#dg-green)"/>
      <path d="${seam}" fill="none" stroke="${INK}" stroke-width="3" stroke-linecap="round"/>
      <path d="M${L(c - 5)} 219 Q${L(c - 9)} 212 ${L(c - 18)} 211.6" fill="none" stroke="#f0fae4" stroke-width="4" stroke-linecap="round"/>
      <g fill="#6fa562">${[
        [-30, 218],
        [-12, 224],
        [14, 219],
        [33, 223],
        [44, 214],
        [2, 214],
      ]
        .map(
          ([u, v]) => `<circle cx="${f(120 + u! * w + frontShift * 0.6)}" cy="${v! + 5}" r="1.5"/>`,
        )
        .join('')}</g>
      ${blossom(120 + frontShift, 196, 7.4, 8, '#ffb8c7')}`,
      '#7a5a4a',
      { neckOp: 0.14, rimBase: 0.04, rimAmp: 0.12, rimTop: 164, rimBot: 234 },
    )

    // Tudung: bola mochi gembul; telinganya menonjol halus dari dalam.
    const hx = hCx
    const hy = 121 + headYOff + pitchPx * 0.25
    const rx = headRx + 16 + jelly * 0.6
    const top = 92 - jelly
    const bump = (side: -1 | 1) =>
      `<path d="M-25 24 C-24 -2 -12 -17 0 -17 C12 -17 24 -2 25 24 Z" transform="translate(${f(hx + side * 47 * headScaleX)} ${f(hy - 76)}) rotate(${side * 20})" fill="#ffb8c7" stroke="${INK}" stroke-width="3.6" ${RL}/>`
    const ball = `M${f(hx - rx)} ${f(hy + 4)} C${f(hx - rx)} ${f(hy - 54)} ${f(hx - rx * 0.6)} ${f(hy - top)} ${f(hx)} ${f(hy - top)} C${f(hx + rx * 0.6)} ${f(hy - top)} ${f(hx + rx)} ${f(hy - 54)} ${f(hx + rx)} ${f(hy + 4)} C${f(hx + rx)} ${f(hy + 50)} ${f(hx + rx * 0.6)} ${f(hy + 61)} ${f(hx)} ${f(hy + 61)} C${f(hx - rx * 0.6)} ${f(hy + 61)} ${f(hx - rx)} ${f(hy + 50)} ${f(hx - rx)} ${f(hy + 4)} Z`
    const inX = hx + s * 6
    const inR = headRx + 6
    const lining = `M${f(inX - inR)} ${f(hy + 2)} C${f(inX - inR)} ${f(hy - 42)} ${f(inX - inR * 0.56)} ${f(hy - 66)} ${f(inX)} ${f(hy - 66)} C${f(inX + inR * 0.56)} ${f(hy - 66)} ${f(inX + inR)} ${f(hy - 42)} ${f(inX + inR)} ${f(hy + 2)} C${f(inX + inR)} ${f(hy + 46)} ${f(inX + inR * 0.64)} ${f(hBot + 2)} ${f(inX)} ${f(hBot + 2)} C${f(inX - inR * 0.64)} ${f(hBot + 2)} ${f(inX - inR)} ${f(hy + 46)} ${f(inX - inR)} ${f(hy + 2)} Z`
    const tip = `translate(${f(hx + s * 3)} ${f(hy - top + 6 + hatLagY * 0.2)}) rotate(${f(5 + hatLagRot * 0.4)})`
    const hoodBackOl = `<g transform="${tip}"><path d="M0 8 V-30" stroke="${INK}" stroke-width="13.4" stroke-linecap="round"/><path d="M0 8 V-30" stroke="#f0c27f" stroke-width="6.8" stroke-linecap="round"/><path d="M-1.6 4 V-29" stroke="#ffe8bd" stroke-width="2" stroke-linecap="round"/></g>${bump(-1)}${bump(1)}<path d="${ball}" fill="none" stroke="${INK}" stroke-width="7.2" ${RL}/>`
    const headBack = `
      <path d="${ball}" fill="url(#dg-pink)"/>
      <path d="${lining}" fill="#e98ba0" stroke="${INK}" stroke-width="2.4" ${RL}/>
      <path d="${makeHeadPath(0)}" fill="none" stroke="${INK}" stroke-width="6.6" ${RL}/>`

    const bx = (u: number) => f(hx + u * headScaleX + s * 7)
    const by = (v: number) => f(hy + v + hatLagY * 0.14)
    const lip = `M${f(inX - inR)} ${f(hy + 4)} C${f(inX - inR)} ${by(-28)} ${bx(-42)} ${by(-47)} ${bx(0)} ${by(-47)} C${bx(42)} ${by(-47)} ${f(inX + inR)} ${by(-28)} ${f(inX + inR)} ${f(hy + 4)}`
    const cap = `${lip} L${f(hx + rx - 3)} ${f(hy + 4)} C${f(hx + rx - 3)} ${by(-54)} ${bx(52)} ${by(-top + 3)} ${f(hx)} ${by(-top + 3)} C${bx(-52)} ${by(-top + 3)} ${f(hx - rx + 3)} ${by(-54)} ${f(hx - rx + 3)} ${f(hy + 4)} Z`
    const headFront = `
      <path d="${cap}" fill="url(#dg-pink)"/>
      <path d="${lip}" fill="none" stroke="${SEAM_PINK}" stroke-width="6" ${RL} transform="translate(0 -4)" opacity="0.35"/>
      <path d="${lip}" fill="none" stroke="${INK}" stroke-width="2.8" ${RL}/>
      <path d="M${bx(-60)} ${by(-52)} Q${bx(-50)} ${by(-70)} ${bx(-32)} ${by(-78)}" fill="none" stroke="#ffffff" stroke-width="8" stroke-linecap="round" opacity="0.9"/>
      <circle cx="${bx(-66)}" cy="${by(-38)}" r="3.6" fill="#ffffff" opacity="0.9"/>
      <path d="M0 0 C-10 -3 -22 -2 -28 6 C-20 13 -7 11 0 0 Z" transform="translate(${bx(38)} ${by(-60)}) rotate(-24)" fill="#a9d38f" stroke="${INK}" stroke-width="2.4" ${RL}/>
      ${blossom(+bx(40), +by(-62), 13, 14, '#fff3f5')}${blossom(+bx(58), +by(-46), 7.6, 40, '#ffd3dc')}`
    const hatCastShadow = {
      d: `M${f(inX - inR - 14)} ${by(20)} C${f(inX - inR + 6)} ${by(-24)} ${bx(-40)} ${by(-38)} ${bx(0)} ${by(-38)} C${bx(40)} ${by(-38)} ${f(inX + inR - 6)} ${by(-24)} ${f(inX + inR + 14)} ${by(20)} V${by(-90)} H${f(inX - inR - 14)} Z`,
      opacity: '0.13',
    }

    const hop = !calm && patActive ? Math.abs(Math.sin(patElapsed * 9)) * -9 : 0
    const orbitFront = `
      <g transform="translate(${f(246 - s * 9)} ${f(150 + hop + breath * 0.6 + (calm ? 0 : Math.sin(at * 1.4) * 4))}) rotate(16)">${mini(calm ? 0 : Math.sin(at * 1.4) * 1.6)}</g>
      ${(
        [
          [-14, 36, 6.6, 0],
          [-24, 116, 5.4, 3],
          [250, 44, 6.4, 1.6],
          [214, -30, 5.2, 4],
          [16, 214, 5.4, 2.4],
        ] as const
      )
        .map(([px, py, r, ph]) => {
          const drop = calm ? 0 : ((at * 9 + ph * 13) % 60) - 30
          return petal(
            px + (calm ? 0 : Math.sin(at * 0.9 + ph) * 8) - s * 8,
            py + drop,
            r,
            ph * 40 + (calm ? 0 : at * 24),
            calm ? 1 : Math.min(1, (30 - Math.abs(drop)) / 9),
          )
        })
        .join('')}`

    return {
      aura,
      auraFloor: floorRing(night, '#f294a8', '#ffd3dc'),
      orbitFront,
      back,
      ...body,
      hoodBackOl,
      headBack,
      headFront,
      hatCastShadow,
    }
  },
}

export const BATCH_DANGO: Costume25DBatch = { sanshoku }

/** Potongan dango untuk komik event April. */
export const DANGO_ART = { mini, blossom, petal }
