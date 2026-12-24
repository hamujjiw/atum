import { cubic, drawNightBackdropStars, f, f2, floorRing, INK, RL } from './helpers'
import type { Costume25DBatch, Costume25DEntry, Costume25DSleevePalette } from './types'

/*
 * Oni Mungil: hoodie monster oni. Wajah kucing berada di dalam mulut oni kain (mata cemas, gigi, telinga samping,
 * tanduk besar); badannya hoodie bertali dengan saku depan penuh kacang dan celana motif macan, ditemani oni kecil dari komiknya.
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
  <radialGradient id="oni-kid" cx="40%" cy="26%" r="84%">
    <stop offset="0%" stop-color="#ffb5a5" />
    <stop offset="60%" stop-color="#fb937f" />
    <stop offset="100%" stop-color="#ec7664" />
  </radialGradient>
  <radialGradient id="oni-bean" cx="36%" cy="30%" r="72%">
    <stop offset="0%" stop-color="#fff3cf" />
    <stop offset="60%" stop-color="#f4cf87" />
    <stop offset="100%" stop-color="#d79d4b" />
  </radialGradient>
`

/** Kacang panggang (福豆) dengan garis belah di tengah. */
const bean = (x: number, y: number, r: number, rot: number) =>
  `<g transform="translate(${f(x)} ${f(y)}) rotate(${f(rot)})"><ellipse rx="${f(r)}" ry="${f(r * 0.84)}" fill="url(#oni-bean)" stroke="${INK}" stroke-width="1.8"/><path d="M${f(-r * 0.5)} ${f(r * 0.1)} Q0 ${f(r * 0.42)} ${f(r * 0.5)} ${f(r * 0.1)}" fill="none" stroke="#a86f2b" stroke-width="1.3" stroke-linecap="round"/></g>`

/** Oni kecil dari komiknya, senang karena akhirnya punya kembaran; ia memeluk sebutir kacang. */
const KID = `<g>
    <path d="M-16 24 C-19 10 -14 2 0 2 C14 2 19 10 16 24 Q0 29 -16 24 Z" fill="url(#oni-kid)" stroke="${INK}" stroke-width="2.8" ${RL}/>
    <path d="M-16.4 16 Q0 21 16.4 16 L16 24 Q0 29 -16 24 Z" fill="url(#oni-tiger)" stroke="${INK}" stroke-width="2.2" ${RL}/><path d="M-9 19 v5 M0 20.4 v5 M9 19 v5" stroke="${TIGER}" stroke-width="2.4" stroke-linecap="round"/>
    <path d="M-14 -31 C-15 -40 -11 -46 -8 -49 C-5 -45 -3 -40 -4 -33 Z M14 -31 C15 -40 11 -46 8 -49 C5 -45 3 -40 4 -33 Z" fill="url(#oni-horn)" stroke="${INK}" stroke-width="2.4" ${RL}/>
    <path d="M-22 -14 C-22 -28 -12 -35 0 -35 C12 -35 22 -28 22 -14 C22 0 12 6 0 6 C-12 6 -22 0 -22 -14 Z" fill="url(#oni-kid)" stroke="${INK}" stroke-width="3" ${RL}/>
    <path d="M-14 -26 Q-9 -31 -3 -31.4" fill="none" stroke="#ffffff" stroke-width="3" stroke-linecap="round" opacity="0.8"/>
    <path d="M-12 -14 q3.6 -5 7.2 0 M4.8 -14 q3.6 -5 7.2 0" fill="none" stroke="${INK}" stroke-width="2.3" stroke-linecap="round"/><path d="M-5 -9 H5 Q4 -2 0 -2 Q-4 -2 -5 -9 Z" fill="#8f2f3a" stroke="${INK}" stroke-width="1.9" ${RL}/><path d="M-3.4 -8.4 l1.4 3 l1.4 -3 Z" fill="#fff"/>
    <ellipse cx="-14" cy="-8" rx="3.6" ry="2.2" fill="#e8604e" opacity="0.6"/><ellipse cx="14" cy="-8" rx="3.6" ry="2.2" fill="#e8604e" opacity="0.6"/>
    ${bean(0, 12, 7, 10)}
    <ellipse cx="-7.6" cy="12" rx="4.6" ry="4" fill="url(#oni-kid)" stroke="${INK}" stroke-width="2.2"/><ellipse cx="7.6" cy="12" rx="4.6" ry="4" fill="url(#oni-kid)" stroke="${INK}" stroke-width="2.2"/>
  </g>`

const SLEEVE: Costume25DSleevePalette = {
  sleeve: '#f98974',
  weld: '#fb927d',
  cuff: '#ffd064',
  trim: INK,
  trimW: 1.6,
  shade: '#8a3a30',
  seam: SEAM,
  seamOpacity: 0.6,
}

/** Tanduk kain gemuk di pundak tudung. */
const HORN_D =
  'M-16 16 C-17 1 -10.5 -17 -4 -24.5 C-1.6 -27.4 2.4 -27.2 4.4 -24 C10.4 -15 16 1 16 16 Q0 21 -16 16 Z'
const HORN = `<path d="${HORN_D}" fill="url(#oni-horn)"/><path d="M-15.8 4.6 Q0 10.6 15.4 4.6 L13.6 -2 Q0 3.6 -14 -2 Z M-10.6 -12.4 Q0 -7.6 9.8 -12.4 L7 -18.4 Q0 -14.8 -7.4 -18.4 Z" fill="#f2b650"/><path d="M-10.4 5 C-10 -5 -6 -14 -1.4 -20" fill="none" stroke="#fffdf2" stroke-width="2.8" stroke-linecap="round" opacity="0.85"/><path d="${HORN_D}" fill="none" stroke="${INK}" stroke-width="3" ${RL}/>`

/** Telinga samping oni: daun kecil bulat meruncing di tinggi pipi. */
const EAR_D = 'M-4 -15 C8 -22 22 -19 27 -11 C24 -8 24 -4 23 0 C21 9 9 13 -4 11 Z'

/** Gigi kain tumpul di tepi atas tudung: [posisi sepanjang bibir 0 sampai 1, setengah lebar, panjang]. */
const TEETH: readonly (readonly [number, number, number])[] = [
  [0.2, 6.6, 15],
  [0.37, 4.6, 7.5],
  [0.5, 4.6, 7.5],
  [0.63, 4.6, 7.5],
  [0.8, 6.6, 15],
]

const oni: Costume25DEntry = {
  id: 'oni',
  ears: 'hide',
  viewBox: '-38 -46 316 300',
  ringLight: '#f98974',
  ringDark: '#ffd166',
  patColors: ['#f4cf87', '#ffa795', '#fff3cf'],
  sleeve: SLEEVE,
  defs: DEFS,
  render(ctx) {
    const { at, s, absS, hCx, headRx, hBot, headYOff, headScaleX, pitchPx } = ctx
    const { frontShift, frontScaleX, shoulderHalf, hatLagY, propAng, breath } = ctx
    const { patActive, patElapsed, surgeEnv, night, still, reducedMotion } = ctx
    const { makeHeadPath, buildBody } = ctx
    const calm = still || reducedMotion

    const aura = `${drawNightBackdropStars(at, s, night)}<ellipse class="glow-add" cx="${f(120 - s * 8)}" cy="118" rx="${f(150 * (1 + surgeEnv * 0.06))}" ry="132" fill="url(#oni-halo)" opacity="${night ? '0.42' : '0.95'}"/>`

    const bW = shoulderHalf + 1
    const hem = 55 * (1 - 0.1 * absS)
    const sil = `M${f(120 - bW)} 168 C${f(120 - bW - 4)} 190 ${f(120 - hem - 3)} 204 ${f(120 - hem)} 214 C${f(120 - hem + 6)} 226 ${f(120 + hem - 6)} 226 ${f(120 + hem)} 214 C${f(120 + hem + 3)} 204 ${f(120 + bW + 4)} 190 ${f(120 + bW)} 168 Z`
    const waist = `M44 208 Q${f(120 + frontShift)} 217 196 208`
    const body = buildBody(
      sil,
      `<path d="${sil}" fill="url(#oni-plush)"/>
      <path d="${waist} V232 H44 Z" fill="url(#oni-tiger)"/>
      <path d="${waist}" fill="none" stroke="${INK}" stroke-width="2.4" stroke-linecap="round"/>
      <g transform="translate(${f(frontShift)} 0) translate(120 210) scale(${f2(frontScaleX)} 1) translate(-120 -210)">
        <path d="M66 212 l3 8 M80 215 l2 7 M94 216.5 l1.4 7 M108 217 l0.6 7 M132 217 l-0.6 7 M146 216.5 l-1.4 7 M160 215 l-2 7 M174 212 l-3 8" fill="none" stroke="${TIGER}" stroke-width="3.6" stroke-linecap="round"/>
      </g>`,
      '#8a3a30',
      { neckOp: 0.2, rimBase: 0.05, rimAmp: 0.16, rimTop: 164, rimBot: 230 },
    )

    // Tudung: kepala oni kain yang lebih besar dari kepala aslinya.
    const hx = hCx
    const hy = 122 + headYOff + pitchPx * 0.25
    const rx = headRx + 14.5
    const top = 90
    const hood = `M${f(hx - rx)} ${f(hy + 2)} C${f(hx - rx)} ${f(hy - 52)} ${f(hx - rx * 0.6)} ${f(hy - top)} ${f(hx)} ${f(hy - top)} C${f(hx + rx * 0.6)} ${f(hy - top)} ${f(hx + rx)} ${f(hy - 52)} ${f(hx + rx)} ${f(hy + 2)} C${f(hx + rx)} ${f(hy + 48)} ${f(hx + rx * 0.64)} ${f(hy + 60)} ${f(hx)} ${f(hy + 60)} C${f(hx - rx * 0.64)} ${f(hy + 60)} ${f(hx - rx)} ${f(hy + 48)} ${f(hx - rx)} ${f(hy + 2)} Z`
    const inX = hx + s * 6
    const inR = headRx + 7
    const lining = `M${f(inX - inR)} ${f(hy + 2)} C${f(inX - inR)} ${f(hy - 42)} ${f(inX - inR * 0.56)} ${f(hy - 68)} ${f(inX)} ${f(hy - 68)} C${f(inX + inR * 0.56)} ${f(hy - 68)} ${f(inX + inR)} ${f(hy - 42)} ${f(inX + inR)} ${f(hy + 2)} C${f(inX + inR)} ${f(hy + 46)} ${f(inX + inR * 0.64)} ${f(hBot + 2)} ${f(inX)} ${f(hBot + 2)} C${f(inX - inR * 0.64)} ${f(hBot + 2)} ${f(inX - inR)} ${f(hy + 46)} ${f(inX - inR)} ${f(hy + 2)} Z`
    const twitch = calm ? 0 : Math.max(0, Math.sin(at * 1.7) - 0.9) * 60
    const ear = (side: -1 | 1) =>
      `<g transform="translate(${f(hx + side * (rx - 3) - s * 5)} ${f(hy - 6)}) scale(${f2(side * headScaleX * 0.88)} 0.88) rotate(${f(-twitch)})"><path d="${EAR_D}" fill="#ff9f8d" stroke="${INK}" stroke-width="3.4" ${RL}/><path d="M3 -8 C10 -12 15 -11 18 -8 C17 -3 14 3 4 4" fill="#ea7462"/></g>`
    const horn = (side: -1 | 1) =>
      `<g transform="translate(${f(hx + side * 53 * headScaleX + s * 3)} ${f(hy - 77 + hatLagY * 0.2)}) scale(${f2(side * headScaleX)} 1) rotate(26)">${HORN}</g>`
    const hoodBackOl = `${ear(-1)}${ear(1)}${horn(-1)}${horn(1)}<path d="${hood}" fill="none" stroke="${INK}" stroke-width="7.2" ${RL}/>`
    const headBack = `
      <path d="${hood}" fill="url(#oni-plush)"/>
      <path d="${lining}" fill="#b5483d" stroke="${INK}" stroke-width="2.4" ${RL}/>
      <path d="${makeHeadPath(0)}" fill="none" stroke="${INK}" stroke-width="6.6" ${RL}/>`

    const bx = (u: number) => f(hx + u * headScaleX + s * 7)
    const by = (v: number) => f(hy + v + hatLagY * 0.14)
    // Bibir atas mulut oni: satu lengkung polos dengan deretan gigi di bawahnya.
    const lip = `M${f(inX - inR)} ${f(hy + 4)} Q${f(inX - inR)} ${by(-6)} ${bx(-77)} ${by(-14)} C${bx(-66)} ${by(-36)} ${bx(-38)} ${by(-45)} ${bx(0)} ${by(-45)} C${bx(38)} ${by(-45)} ${bx(66)} ${by(-36)} ${bx(77)} ${by(-14)} Q${f(inX + inR)} ${by(-6)} ${f(inX + inR)} ${f(hy + 4)}`
    const cap = `${lip} L${f(hx + rx - 4)} ${f(hy + 4)} C${f(hx + rx - 4)} ${by(-54)} ${bx(50)} ${by(-top + 3)} ${f(hx)} ${by(-top + 3)} C${bx(-50)} ${by(-top + 3)} ${f(hx - rx + 4)} ${by(-54)} ${f(hx - rx + 4)} ${f(hy + 4)} Z`
    const lipAt = (part: number) => {
      const u = Math.abs(part - 0.5) * 2
      const side = part < 0.5 ? -1 : 1
      return [side * cubic(0, 38, 66, 77, u), cubic(-45, -45, -36, -14, u)] as const
    }
    const teeth = TEETH.map(([part, half, long]) => {
      const [u, v] = lipAt(part)
      const lean = u * 0.0075
      const [a, b] = [f(half), f(half * 0.42)]
      return `<path d="M-${a} -5 L-${b} ${f(long - 2.6)} Q0 ${f(long + 2)} ${b} ${f(long - 2.6)} L${a} -5 Z" transform="translate(${bx(u)} ${by(v)}) rotate(${f(lean * 57.3 * 0.7)})" fill="#fffdf6" stroke="${INK}" stroke-width="2.4" ${RL}/>`
    }).join('')
    // Tudungnya takut kacang: matanya sebentar-sebentar melirik kacang yang nyangkut di kepala, lalu berkeringat.
    const glance = calm ? 1 : Math.min(1, Math.max(0, Math.sin(at * 0.9 + 0.6) * 2.2 - 0.5))
    const eye = (side: -1 | 1) =>
      `<g transform="translate(${bx(side * (25 - glance * 2.6))} ${by(-59 - glance * 3.4)})"><ellipse rx="${f(5.4 * headScaleX)}" ry="6.6" fill="${INK}"/><circle cx="${f(-1.4 - side * glance * 0.8)}" cy="${f(-2.4 - glance * 0.8)}" r="2.1" fill="#ffffff"/><circle cx="2" cy="2.8" r="1" fill="#ffffff"/></g><path d="M${bx(side * 35)} ${by(-68 - glance)} Q${bx(side * 28)} ${by(-73 - glance * 2)} ${bx(side * 19)} ${by(-74 - glance * 3)}" fill="none" stroke="${TIGER}" stroke-width="4.4" stroke-linecap="round"/><ellipse cx="${bx(side * 40)}" cy="${by(-52)}" rx="${f(5.6 * headScaleX)}" ry="3.4" fill="#e8604e" opacity="0.5"/>`
    const sweat = `<path d="M0 -7 C4 -2 5.4 1 5.4 3.4 A5.4 5.4 0 0 1 -5.4 3.4 C-5.4 1 -4 -2 0 -7 Z" transform="translate(${bx(54)} ${by(-60 + glance * 3)}) rotate(-14)" fill="#bfe6fb" stroke="${INK}" stroke-width="2.2" ${RL} opacity="${f2(glance)}"/>`
    const headFront = `
      ${teeth}
      <path d="${cap}" fill="url(#oni-plush)"/>
      <path d="${lip}" fill="none" stroke="#cf5a4b" stroke-width="5" ${RL} transform="translate(0 -3)" opacity="0.4"/>
      <path d="${lip}" fill="none" stroke="${INK}" stroke-width="2.8" ${RL}/>
      ${eye(-1)}${eye(1)}${sweat}
      <path d="M${bx(-66)} ${by(-44)} Q${bx(-61)} ${by(-56)} ${bx(-52)} ${by(-64)}" fill="none" stroke="#ffd8cc" stroke-width="4.6" stroke-linecap="round"/>
      <g transform="translate(${bx(1)} ${f(hy - top - 3)}) rotate(${f(propAng * 0.2)})">${bean(0, 0, 7.4, 16)}</g>`
    const hatCastShadow = {
      d: `M${bx(-77)} ${by(-8)} Q${bx(-44)} ${by(-34)} ${bx(0)} ${by(-34)} Q${bx(44)} ${by(-34)} ${bx(77)} ${by(-8)} V${by(-76)} H${bx(-77)} Z`,
      opacity: '0.14',
    }

    // Rahang bawah tudung dengan dua taring, tali hoodie, dan saku kanguru.
    const k = 1 - 0.09 * absS
    const jaw = `M${f(-50 * k)} -9 Q0 15 ${f(50 * k)} -9`
    const swing = calm ? 0 : Math.sin(at * 2.2) * 3 + propAng * 0.3
    const lowerFang = (side: -1 | 1) =>
      `<path d="M-6 6 L-2.6 -9 Q0 -13 2.6 -9 L6 6 Z" transform="translate(${f(side * 31 * k)} -5) rotate(${side * -6})" fill="#fffdf6" stroke="${INK}" stroke-width="2.4" ${RL}/>`
    const string = (side: -1 | 1) =>
      `<g transform="translate(${side * 27} 5) rotate(${f(side * -4 + swing)})"><path d="M0 0 V8" stroke="${INK}" stroke-width="5" stroke-linecap="round"/><path d="M0 0 V8" stroke="#fff3cf" stroke-width="2.2" stroke-linecap="round"/><circle cy="10" r="3.2" fill="#ffd064" stroke="${INK}" stroke-width="1.9"/></g>`
    const collarFront = `
      <g transform="translate(${f(120 + frontShift)} ${f(199.5 + breath * 0.4)}) scale(${f2(frontScaleX)} 1)">
        ${bean(-13, -7, 5.6, -20)}${bean(13, -7, 5.6, 24)}${bean(0, -10, 6.2, 10)}${bean(-6.5, -5, 5.4, 60)}${bean(7, -5, 5.4, -50)}
        <path d="M-25 -3 Q0 1.6 25 -3 L31 7 Q30 11 25 11.6 Q0 15 -25 11.6 Q-30 11 -31 7 Z" fill="#fb927d" stroke="${INK}" stroke-width="2.6" ${RL}/>
        <g fill="#fff3cf"><ellipse cx="0" cy="8.8" rx="3.6" ry="2.6"/><circle cx="-4.6" cy="5.2" r="1.5"/><circle cx="-1.7" cy="3.6" r="1.6"/><circle cx="1.7" cy="3.6" r="1.6"/><circle cx="4.6" cy="5.2" r="1.5"/></g>
      </g>
      <g transform="translate(${f(120 + frontShift * 0.5)} ${f(177 + headYOff * 0.45 + pitchPx * 0.18)})">
        ${string(-1)}${string(1)}
        ${lowerFang(-1)}${lowerFang(1)}
        <path d="${jaw}" fill="none" stroke="${INK}" stroke-width="16" stroke-linecap="round"/>
        <path d="${jaw}" fill="none" stroke="#fb927d" stroke-width="10.4" stroke-linecap="round"/>
        <path d="M${f(-42 * k)} -7 Q-20 2.6 -8 3" fill="none" stroke="#ffd8cc" stroke-width="2.2" stroke-linecap="round" opacity="0.8"/>
      </g>`

    const hop = !calm && patActive ? Math.abs(Math.sin(patElapsed * 9)) * -9 : 0
    const flying = [
      [2, 74, 6.4, -20],
      [-12, 150, 5.2, 34],
      [236, 60, 5.4, 20],
      [250, 118, 6.4, -30],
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
    const orbitFront = `${flying}<g transform="translate(${f(238 - s * 9)} ${f(210 + (calm ? 0 : -Math.abs(Math.sin(at * 2.1)) * 3) + hop * 1.4)}) rotate(6)">${KID}</g>`

    return {
      aura,
      auraFloor: floorRing(night, '#f98974', '#ffd166'),
      orbitFront,
      ...body,
      hoodBackOl,
      headBack,
      headFront,
      hatCastShadow,
      collarFront,
    }
  },
}

export const BATCH_ONI: Costume25DBatch = { oni }
