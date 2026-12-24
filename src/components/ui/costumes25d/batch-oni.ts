import { drawNightBackdropStars, f, f2, floorRing, INK, renderSleeveArm, RL } from './helpers'
import type { Costume25DBatch, Costume25DEntry, Costume25DSleevePalette } from './types'

/*
 * Oni Mungil: hoodie bulu oni merah (tudung bertanduk dan bertaring kain, celana motif macan) yang memeluk
 * kotak kacang Setsubun.
 */

const TIGER = '#6b4032'
const SEAM = '#c4574a'

const DEFS = `
  <radialGradient id="oni-halo" cx="50%" cy="50%" r="50%">
    <stop offset="0%" stop-color="#ffd9b0" stop-opacity="0.66" />
    <stop offset="58%" stop-color="#ffd9c0" stop-opacity="0.24" />
    <stop offset="100%" stop-color="#ffd9c0" stop-opacity="0" />
  </radialGradient>
  <linearGradient id="oni-plush" gradientUnits="userSpaceOnUse" x1="86" y1="36" x2="150" y2="232">
    <stop offset="0%" stop-color="#ffa594" />
    <stop offset="60%" stop-color="#f98974" />
    <stop offset="100%" stop-color="#ea7462" />
  </linearGradient>
  <linearGradient id="oni-lining" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0%" stop-color="#ffe3b3" />
    <stop offset="100%" stop-color="#ffd08a" />
  </linearGradient>
  <linearGradient id="oni-tiger" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0%" stop-color="#ffe08a" />
    <stop offset="100%" stop-color="#f7bd4c" />
  </linearGradient>
  <linearGradient id="oni-horn" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0%" stop-color="#fff6d6" />
    <stop offset="100%" stop-color="#ffd67a" />
  </linearGradient>
  <linearGradient id="oni-wood" x1="0%" y1="0%" x2="100%" y2="100%">
    <stop offset="0%" stop-color="#ffe9c4" />
    <stop offset="100%" stop-color="#e6b878" />
  </linearGradient>
  <radialGradient id="oni-bean" cx="36%" cy="30%" r="72%">
    <stop offset="0%" stop-color="#fff3cf" />
    <stop offset="60%" stop-color="#f4cf87" />
    <stop offset="100%" stop-color="#d79d4b" />
  </radialGradient>
`

/** Kacang panggang (福豆) dengan garis belah di tengah. */
const bean = (x: number, y: number, r: number, rot: number) =>
  `<g transform="translate(${f(x)} ${f(y)}) rotate(${f(rot)})"><ellipse rx="${f(r)}" ry="${f(r * 0.84)}" fill="url(#oni-bean)" stroke="${INK}" stroke-width="1.8"/><path d="M${f(-r * 0.5)} ${f(r * 0.1)} Q0 ${f(r * 0.42)} ${f(r * 0.5)} ${f(r * 0.1)}" fill="none" stroke="#a86f2b" stroke-width="1.3" stroke-linecap="round"/></g>`

const PLUSH = '#f98974'
const SLEEVE: Costume25DSleevePalette = {
  sleeve: PLUSH,
  weld: PLUSH,
  cuff: PLUSH,
  cuffEdge: PLUSH,
  shade: '#8a3a30',
  seam: SEAM,
  seamOpacity: 0.6,
  glove: PLUSH,
  shoulderBase: 47,
}

/** Telinga tudung, bentuknya sama dengan tudung kucing lain; ujungnya sedikit condong ke luar. */
const EAR_D = 'M-25 25 C-26 6 -24 -15 -17 -22 C-13 -26 -8 -25 -3 -21 C9 -12 21 1 27 14 Z'
const EAR_IN_D = 'M-15 16 C-16 4 -15 -8 -12 -12 C-10 -14 -7 -13 -4 -10 C4 -4 11 4 14 11 Z'

/** Tanduk boneka: kerucut kain gemuk dengan satu lilitan. */
const HORN_D =
  'M-12 12 C-12 0 -7.4 -13 -3 -17.6 C-1.2 -19.6 1.2 -19.6 3 -17.6 C7.4 -13 12 0 12 12 Q0 16 -12 12 Z'
const HORN = `<path d="${HORN_D}" fill="url(#oni-horn)"/><path d="M-11.6 1.6 Q0 6.6 11.6 1.6 L10.6 -2.8 Q0 1.8 -10.6 -2.8 Z M-8 -8.6 Q0 -4.8 8 -8.6 L6 -12.6 Q0 -9.6 -6 -12.6 Z" fill="#f2b650"/><path d="${HORN_D}" fill="none" stroke="${INK}" stroke-width="2.8" ${RL}/>`

/** Masu kayu berisi kacang yang dipeluk di pangkuan. */
const MASU = `
    <path d="M-22 -8 L-17 -14 L17 -14 L22 -8 L19.5 12.5 Q0 15.5 -19.5 12.5 Z" fill="#a8743a" stroke="${INK}" stroke-width="5.6" ${RL}/>
    ${bean(-12, -13, 5.6, -20)}${bean(12, -13, 5.6, 24)}${bean(0, -17, 6, 10)}${bean(-6, -10, 5.4, 60)}${bean(6.5, -10, 5.4, -50)}
    <path d="M-22 -8 L22 -8 L19.5 12.5 Q0 15.5 -19.5 12.5 Z" fill="url(#oni-wood)" stroke="${INK}" stroke-width="2.6" ${RL}/>
    <path d="M-20 -4 L20 -4" stroke="#fff6df" stroke-width="2" stroke-linecap="round"/>
    <g fill="#e36b59"><ellipse cx="0" cy="7" rx="4.2" ry="3.4"/><circle cx="-5.2" cy="2.4" r="1.8"/><circle cx="-1.9" cy="0" r="1.9"/><circle cx="1.9" cy="0" r="1.9"/><circle cx="5.2" cy="2.4" r="1.8"/></g>`

const oni: Costume25DEntry = {
  id: 'oni',
  ears: 'hide',
  viewBox: '-38 -34 316 288',
  ringLight: '#f98974',
  ringDark: '#ffd166',
  patColors: ['#f4cf87', '#ffa795', '#fff3cf'],
  sleeve: SLEEVE,
  defs: DEFS,
  render(ctx) {
    const { at, s, absS, hCx, headRx, hBot, headYOff, headScaleX, pitchPx } = ctx
    const { frontShift, frontScaleX, shoulderHalf, hatLagY, yawRad, breath, palette } = ctx
    const { patActive, patElapsed, surgeEnv, night, still, reducedMotion } = ctx
    const { makeHeadPath, buildBody } = ctx
    const calm = still || reducedMotion

    const aura = `${drawNightBackdropStars(at, s, night)}<ellipse class="glow-add" cx="${f(120 - s * 8)}" cy="118" rx="${f(150 * (1 + surgeEnv * 0.06))}" ry="132" fill="url(#oni-halo)" opacity="${night ? '0.42' : '0.95'}"/>`

    const bW = shoulderHalf + 1
    const hem = 55 * (1 - 0.1 * absS)
    const sil = `M${f(120 - bW)} 168 C${f(120 - bW - 4)} 190 ${f(120 - hem - 3)} 204 ${f(120 - hem)} 214 C${f(120 - hem + 6)} 226 ${f(120 + hem - 6)} 226 ${f(120 + hem)} 214 C${f(120 + hem + 3)} 204 ${f(120 + bW + 4)} 190 ${f(120 + bW)} 168 Z`
    const waist = `M44 203 Q${f(120 + frontShift)} 213 196 203`
    const body = buildBody(
      sil,
      `<path d="${sil}" fill="url(#oni-plush)"/>
      <path d="${waist} V232 H44 Z" fill="url(#oni-tiger)"/>
      <path d="${waist}" fill="none" stroke="${INK}" stroke-width="2.4" stroke-linecap="round"/>
      <g transform="translate(${f(frontShift)} 0) translate(120 210) scale(${f2(frontScaleX)} 1) translate(-120 -210)">
        <path d="M72 208 Q77 213 74 219 M90 223 Q93 217 89 213 M168 208 Q163 213 166 219 M150 223 Q147 217 151 213" fill="none" stroke="${TIGER}" stroke-width="4" stroke-linecap="round"/>
      </g>`,
      '#8a3a30',
      { neckOp: 0.2, rimBase: 0.05, rimAmp: 0.16, rimTop: 164, rimBot: 230 },
    )

    // Tudung: kepala oni kain yang lebih besar dari kepala aslinya.
    const hx = hCx
    const hy = 122 + headYOff + pitchPx * 0.25
    const rx = headRx + 14.5
    const hood = `M${f(hx - rx)} ${f(hy + 2)} C${f(hx - rx)} ${f(hy - 46)} ${f(hx - rx * 0.58)} ${f(hy - 78)} ${f(hx)} ${f(hy - 78)} C${f(hx + rx * 0.58)} ${f(hy - 78)} ${f(hx + rx)} ${f(hy - 46)} ${f(hx + rx)} ${f(hy + 2)} C${f(hx + rx)} ${f(hy + 48)} ${f(hx + rx * 0.64)} ${f(hy + 60)} ${f(hx)} ${f(hy + 60)} C${f(hx - rx * 0.64)} ${f(hy + 60)} ${f(hx - rx)} ${f(hy + 48)} ${f(hx - rx)} ${f(hy + 2)} Z`
    const inX = hx + s * 6
    const inR = headRx + 7
    const lining = `M${f(inX - inR)} ${f(hy + 2)} C${f(inX - inR)} ${f(hy - 42)} ${f(inX - inR * 0.56)} ${f(hy - 68)} ${f(inX)} ${f(hy - 68)} C${f(inX + inR * 0.56)} ${f(hy - 68)} ${f(inX + inR)} ${f(hy - 42)} ${f(inX + inR)} ${f(hy + 2)} C${f(inX + inR)} ${f(hy + 46)} ${f(inX + inR * 0.64)} ${f(hBot + 2)} ${f(inX)} ${f(hBot + 2)} C${f(inX - inR * 0.64)} ${f(hBot + 2)} ${f(inX - inR)} ${f(hy + 46)} ${f(inX - inR)} ${f(hy + 2)} Z`
    const ear = (side: -1 | 1, inner: string) =>
      `<g transform="translate(${f(hx + side * 57 * headScaleX + s * 5)} ${f(hy - 65 + hatLagY * 0.2)}) scale(${f2(side * headScaleX)} 1) rotate(8) scale(-1 1)">${inner}</g>`
    const ears = (inner: string) => ear(-1, inner) + ear(1, inner)
    const hoodBackOl = `${ears(`<path d="${EAR_D}" fill="none" stroke="${INK}" stroke-width="7.2" ${RL}/>`)}<path d="${hood}" fill="none" stroke="${INK}" stroke-width="7.2" ${RL}/>`
    const headBack = `
      ${ears(`<path d="${EAR_D}" fill="#ff9f8d"/><path d="${EAR_IN_D}" fill="url(#oni-lining)"/>`)}
      <path d="${hood}" fill="url(#oni-plush)"/>
      <path d="M${f(hx - rx + 6)} ${f(hy + 20)} Q${f(hx - rx + 11)} ${f(hy + 42)} ${f(hx - rx + 28)} ${f(hy + 50)} M${f(hx + rx - 6)} ${f(hy + 20)} Q${f(hx + rx - 11)} ${f(hy + 42)} ${f(hx + rx - 28)} ${f(hy + 48)}" fill="none" stroke="#cf5a4b" stroke-width="4" stroke-linecap="round" opacity="0.55"/>
      <path d="${lining}" fill="url(#oni-lining)" stroke="${INK}" stroke-width="2.4" ${RL}/>
      <path d="${makeHeadPath(0)}" fill="none" stroke="${INK}" stroke-width="6.6" ${RL}/>`

    const bx = (u: number) => f(hx + u * headScaleX + s * 7)
    const by = (v: number) => f(hy + v + hatLagY * 0.14)
    const fringe = `M${bx(-76)} ${by(-18)} C${bx(-68)} ${by(-32)} ${bx(-52)} ${by(-42)} ${bx(-33)} ${by(-43)} C${bx(-24)} ${by(-43)} ${bx(-17)} ${by(-41)} ${bx(-12)} ${by(-37)} Q${bx(-8)} ${by(-43)} ${bx(-4)} ${by(-40)} Q${bx(0)} ${by(-33)} ${bx(4)} ${by(-40)} Q${bx(8)} ${by(-43)} ${bx(12)} ${by(-37)} C${bx(17)} ${by(-41)} ${bx(24)} ${by(-43)} ${bx(33)} ${by(-43)} C${bx(52)} ${by(-42)} ${bx(68)} ${by(-32)} ${bx(76)} ${by(-18)}`
    const cap = `${fringe} C${f(hx + rx - 6)} ${by(-50)} ${bx(46)} ${by(-76)} ${f(hx)} ${by(-76)} C${bx(-46)} ${by(-76)} ${f(hx - rx + 6)} ${by(-50)} ${bx(-76)} ${by(-18)} Z`
    const horn = (side: -1 | 1) =>
      `<g transform="translate(${bx(side * 21)} ${by(-73)}) scale(${f2(headScaleX)} 1) rotate(${side * 14})">${HORN}</g>`
    const fang = (side: -1 | 1) =>
      `<path d="M${bx(side * 41 - 5)} ${by(-42.6)} L${bx(side * 41)} ${by(-31)} L${bx(side * 41 + 5)} ${by(-41.4)}" fill="#fffdf6" stroke="${INK}" stroke-width="2.4" ${RL}/>`
    const headFront = `
      ${fang(-1)}${fang(1)}
      <path d="${cap}" fill="url(#oni-plush)"/>
      <path d="${fringe}" fill="none" stroke="#cf5a4b" stroke-width="6" ${RL} transform="translate(0 -3)" opacity="0.4"/>
      <path d="${fringe}" fill="none" stroke="${INK}" stroke-width="2.8" ${RL}/>
      <path d="M${bx(-60)} ${by(-48)} Q${bx(-52)} ${by(-60)} ${bx(-40)} ${by(-65)}" fill="none" stroke="#ffd8cc" stroke-width="4.6" stroke-linecap="round"/>
      ${horn(-1)}${horn(1)}`
    const hatCastShadow = {
      d: `M${bx(-76)} ${by(-14)} Q${bx(-40)} ${by(-40)} ${bx(0)} ${by(-31)} Q${bx(40)} ${by(-40)} ${bx(76)} ${by(-14)} V${by(-76)} H${bx(-76)} Z`,
      opacity: '0.16',
    }

    // Lengan memakai tangan standar rig, tetap memeluk kotak walau dielus.
    const frame = {
      yawRad,
      s,
      absS,
      shoulderHalf,
      breath,
      patActive: false,
      patElapsed: 0,
      palette,
    }
    const armL = renderSleeveArm(-1, frame, SLEEVE)
    const armR = renderSleeveArm(1, frame, SLEEVE)

    const holdX = 121 + frontShift * 0.7
    const holdY = 203.5 + breath * 0.6
    const tip = (side: -1 | 1) =>
      `<g transform="translate(${f(holdX + side * 23 * frontScaleX)} ${f(holdY - 1)}) rotate(${side * 24})"><ellipse rx="7.6" ry="6.4" fill="${PLUSH}" stroke="${INK}" stroke-width="2.8"/><path d="M-2.3 2.6 V5 M2.3 2.6 V5" stroke="${INK}" stroke-width="1.5" stroke-linecap="round"/></g>`
    const crease = (side: -1 | 1) => {
      const sx = 120 + side * (shoulderHalf - 9) + s * 1.4
      const tx = holdX + side * 30 * frontScaleX
      return `<path d="M${f(sx)} ${f(holdY - 14)} Q${f(sx + side)} ${f(holdY - 2)} ${f(tx)} ${f(holdY + 2)}" fill="none" stroke="#cf5a4b" stroke-width="2.6" stroke-linecap="round" opacity="0.8"/>`
    }

    const k = 1 - 0.09 * absS
    const collar = `M${f(-44 * k)} -5 Q0 13 ${f(44 * k)} -5`
    const collarFront = `${crease(-1)}${crease(1)}
      <g transform="translate(${f(120 + frontShift * 0.5)} ${f(178.5 + headYOff * 0.45 + pitchPx * 0.18)})">
        <path d="${collar}" fill="none" stroke="${INK}" stroke-width="14.4" stroke-linecap="round"/>
        <path d="${collar}" fill="none" stroke="#ffd064" stroke-width="8.8" stroke-linecap="round"/>
        <path d="M${f(-35 * k)} -3.6 l1.8 3.4 M${f(-21 * k)} 0.8 l1.2 3.6 M${f(-7 * k)} 2.4 l0.4 3.6 M${f(7 * k)} 2.4 l-0.4 3.6 M${f(21 * k)} 0.8 l-1.2 3.6 M${f(35 * k)} -3.6 l-1.8 3.4" stroke="${TIGER}" stroke-width="3" stroke-linecap="round"/>
      </g>
      <g transform="translate(${f(holdX)} ${f(holdY)}) scale(${f2(frontScaleX)} 1)">${MASU}</g>${tip(-1)}${tip(1)}`

    const hop = !calm && patActive ? Math.abs(Math.sin(patElapsed * 9)) * -9 : 0
    const orbitFront = [
      [2, 74, 6.4, -20],
      [-12, 150, 5.2, 34],
      [236, 60, 5.4, 20],
      [252, 128, 6.4, -30],
    ]
      .map(([x, y, r, rot], i) =>
        bean(
          x! - s * 9,
          y! + hop + (calm ? 0 : Math.sin(at * 1.5 + i * 1.9) * 3.6),
          r!,
          rot! + (calm ? 0 : Math.sin(at + i) * 14),
        ),
      )
      .join('')

    return {
      aura,
      auraFloor: floorRing(night, '#f98974', '#ffd166'),
      orbitFront,
      ...body,
      armOl: armL.ol + armR.ol,
      armFar: (armL.isFar ? armL.fill : '') + (armR.isFar ? armR.fill : ''),
      armNear: (armL.isFar ? '' : armL.fill) + (armR.isFar ? '' : armR.fill),
      hoodBackOl,
      headBack,
      headFront,
      hatCastShadow,
      collarFront,
    }
  },
}

export const BATCH_ONI: Costume25DBatch = { oni }
