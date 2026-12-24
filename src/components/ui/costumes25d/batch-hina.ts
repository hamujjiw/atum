import { drawNightBackdropStars, f, f2, floorRing, INK, RL } from './helpers'
import type { Costume25DBatch, Costume25DEntry } from './types'

/*
 * Boneka Hina: kucingnya duduk di panggung boneka Hinamatsuri. Jubah berlapis yang melebar sampai ke tepi panggung,
 * kipas bunga persik, mahkota berjuntai, sekat lukis di belakang, dan dua lentera bonbori yang menyala bergantian.
 */

const CORAL = '#f0707f'
const LAYERS = ['#c9b6ee', '#fff6dc', '#a9dcb8', '#ffffff'] as const

const DEFS = `
  <radialGradient id="hn-halo" cx="50%" cy="46%" r="54%">
    <stop offset="0%" stop-color="#ffe0d2" stop-opacity="0.8" />
    <stop offset="58%" stop-color="#ffe6df" stop-opacity="0.32" />
    <stop offset="100%" stop-color="#ffe6df" stop-opacity="0" />
  </radialGradient>
  <radialGradient id="hn-glow" cx="50%" cy="50%" r="50%">
    <stop offset="0%" stop-color="#ffd98a" stop-opacity="0.85" />
    <stop offset="55%" stop-color="#ffcf8a" stop-opacity="0.28" />
    <stop offset="100%" stop-color="#ffcf8a" stop-opacity="0" />
  </radialGradient>
  <linearGradient id="hn-screen" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0%" stop-color="#fffaf0" />
    <stop offset="62%" stop-color="#fff0dc" />
    <stop offset="100%" stop-color="#ffd9cf" />
  </linearGradient>
  <linearGradient id="hn-screen-dim" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0%" stop-color="#fbeedb" />
    <stop offset="62%" stop-color="#f8e2cb" />
    <stop offset="100%" stop-color="#f6c4ba" />
  </linearGradient>
  <linearGradient id="hn-robe" gradientUnits="userSpaceOnUse" x1="70" y1="166" x2="150" y2="228">
    <stop offset="0%" stop-color="#ffb3bd" />
    <stop offset="60%" stop-color="#f88d9c" />
    <stop offset="100%" stop-color="#ea6d81" />
  </linearGradient>
  <linearGradient id="hn-sleeve" gradientUnits="userSpaceOnUse" x1="36" y1="180" x2="74" y2="230">
    <stop offset="0%" stop-color="#ff9dab" />
    <stop offset="100%" stop-color="#ec7286" />
  </linearGradient>
  <linearGradient id="hn-felt" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0%" stop-color="#e8515f" />
    <stop offset="100%" stop-color="#bf3247" />
  </linearGradient>
  <linearGradient id="hn-gold" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0%" stop-color="#fff1bd" />
    <stop offset="55%" stop-color="#f8cd62" />
    <stop offset="100%" stop-color="#dd9f38" />
  </linearGradient>
  <linearGradient id="hn-lamp" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0%" stop-color="#fff3d2" />
    <stop offset="55%" stop-color="#ffe3a6" />
    <stop offset="100%" stop-color="#ffc3b1" />
  </linearGradient>
`

/** Bunga persik (桃の花): lima kelopak meruncing. */
const peach = (x: number, y: number, r: number, rot = 0, fill = '#ffc2cf', sw = 1.7) =>
  `<g transform="translate(${f(x)} ${f(y)}) rotate(${f(rot)}) scale(${f2(r / 10)})"><g fill="${fill}" stroke="${INK}" stroke-width="${f2((sw * 10) / r)}" ${RL}>${[0, 72, 144, 216, 288].map((a) => `<path d="M0 0 C-6.6 -3 -5.8 -9 0 -11.4 C5.8 -9 6.6 -3 0 0 Z" transform="rotate(${a})"/>`).join('')}</g><circle r="2.7" fill="#ffd873"/>${[36, 108, 180, 252, 324].map((a) => `<path d="M0 -2.4 V-5" transform="rotate(${a})" stroke="#e8707f" stroke-width="1.2" stroke-linecap="round"/>`).join('')}</g>`

const leaf = (x: number, y: number, k: number, rot: number) =>
  `<path d="M0 0 C-5 -5 -4 -13 0 -17 C4 -13 5 -5 0 0 Z" transform="translate(${f(x)} ${f(y)}) rotate(${f(rot)}) scale(${f2(k)})" fill="#8fcf9f" stroke="${INK}" stroke-width="${f2(1.6 / k)}" ${RL}/>`

const petal = (x: number, y: number, r: number, rot: number, op = 1) =>
  `<path d="M0 -6 C5 -4 5 3 0 6 C-5 3 -5 -4 0 -6 Z" transform="translate(${f(x)} ${f(y)}) rotate(${f(rot)}) scale(${f2(r / 6)})" fill="#ffc2cf" stroke="#d9788a" stroke-width="1.3" opacity="${f2(op)}"/>`

/** Sekat lipat empat panel dengan lukisan ranting persik. */
const SCREEN = (() => {
  const xs = [-112, -56, 0, 56, 112]
  const top = [-188, -198, -188, -198, -188]
  const base = [16, 8, 16, 8, 16]
  const panel = (i: number) =>
    `M${xs[i]} ${top[i]} L${xs[i + 1]} ${top[i + 1]} L${xs[i + 1]} ${base[i + 1]} L${xs[i]} ${base[i]} Z`
  const outline = `M${xs.map((x, i) => `${x} ${top[i]}`).join(' L')} L${xs
    .map((x, i) => `${x} ${base[i]}`)
    .reverse()
    .join(' L')} Z`
  return `<path d="${outline}" fill="none" stroke="${INK}" stroke-width="7" ${RL}/>
    ${[0, 1, 2, 3].map((i) => `<path d="${panel(i)}" fill="url(#hn-screen${i % 2 ? '-dim' : ''})"/>`).join('')}
    <path d="M-112 -74 Q-84 -92 -56 -80 Q-28 -92 0 -78 Q28 -92 56 -80 Q84 -92 112 -74 V8 H-112 Z" fill="#ffc9c2" opacity="0.55"/>
    <path d="${outline}" fill="none" stroke="${CORAL}" stroke-width="6.4" stroke-linejoin="round" transform="translate(0 0.4) scale(0.976 0.98)"/>
    <path d="M-56 -194 V8 M0 -184 V12 M56 -194 V8" fill="none" stroke="${INK}" stroke-width="2" opacity="0.55"/>
    <g fill="none" stroke="${INK}" stroke-width="7" stroke-linecap="round"><path d="M-104 -96 C-92 -120 -96 -146 -76 -164 M-94 -128 C-86 -132 -82 -138 -80 -146"/><path d="M104 -88 C94 -112 98 -138 78 -160 M95 -122 C88 -126 84 -132 82 -140"/></g>
    <g fill="none" stroke="#a8765c" stroke-width="3.4" stroke-linecap="round"><path d="M-104 -96 C-92 -120 -96 -146 -76 -164 M-94 -128 C-86 -132 -82 -138 -80 -146"/><path d="M104 -88 C94 -112 98 -138 78 -160 M95 -122 C88 -126 84 -132 82 -140"/></g>
    ${leaf(-88, -160, 0.8, -40)}${leaf(92, -154, 0.8, 40)}${leaf(-100, -112, 0.7, -70)}${leaf(101, -106, 0.7, 70)}
    ${peach(-74, -168, 10.5, 10)}${peach(-97, -138, 9, 40, '#ffffff')}${peach(-80, -143, 6.6, 0)}${peach(-101, -98, 8, 20)}
    ${peach(77, -164, 10.5, -10, '#ffffff')}${peach(98, -132, 9, 30)}${peach(82, -137, 6.6, 12)}${peach(102, -92, 8, 0, '#ffffff')}`
})()

/** Lentera bonbori: tudung kertas enam sisi di atas tiang kayu. */
const lantern = (light: number, swing: number) =>
  `<ellipse class="glow-add" cx="0" cy="-88" rx="50" ry="52" fill="url(#hn-glow)" opacity="${f2(0.35 + light * 0.6)}"/>
  <path d="M0 -54 V-2 M-13 2 Q0 -9 13 2" fill="none" stroke="${INK}" stroke-width="8.6" ${RL}/>
  <path d="M0 -54 V-2 M-13 2 Q0 -9 13 2" fill="none" stroke="#d9695f" stroke-width="4" ${RL}/>
  <path d="M-12 -62 H12 L9 -53 H-9 Z" fill="url(#hn-gold)" stroke="${INK}" stroke-width="2.6" ${RL}/>
  <path d="M-21 -112 Q0 -118 21 -112 L12.5 -62 Q0 -58.6 -12.5 -62 Z" fill="url(#hn-lamp)" stroke="${INK}" stroke-width="3" ${RL}/>
  <path d="M-7.4 -114.6 L-4.4 -60.6 M7.4 -114.6 L4.4 -60.6" fill="none" stroke="#e7a878" stroke-width="1.5" stroke-linecap="round"/>
  ${peach(0, -89, 7.4, 6, '#ff9fb1', 1.5)}
  <path d="M-24 -112 Q0 -121 24 -112 L20 -119.4 Q0 -127 -20 -119.4 Z" fill="${CORAL}" stroke="${INK}" stroke-width="2.6" ${RL}/>
  <g transform="translate(0 -56) rotate(${f(swing)})"><path d="M10 0 V13" stroke="${INK}" stroke-width="4.4" stroke-linecap="round"/><path d="M10 0 V13" stroke="#ffd873" stroke-width="1.8" stroke-linecap="round"/><path d="M7 12 H13 L14.4 24 H5.6 Z" fill="${CORAL}" stroke="${INK}" stroke-width="2" ${RL}/></g>`

/** Panggung dua undak berkain merah; hishimochi di undak bawah. */
const STAGE = `
  <path d="M-150 26 H150 L156 56 Q0 62 -156 56 Z" fill="url(#hn-felt)" stroke="${INK}" stroke-width="3.4" ${RL}/>
  <path d="M-150 26 H150 L151 32 H-151 Z" fill="#ff7f86"/>
  <path d="M-118 34 L-120 56 M-62 34 L-63 58 M62 34 L63 58 M118 34 L120 56" fill="none" stroke="#a42a40" stroke-width="2.2" stroke-linecap="round" opacity="0.6"/>
  <path d="M-128 -2 H128 L132 26 H-132 Z" fill="url(#hn-felt)" stroke="${INK}" stroke-width="3.4" ${RL}/>
  <path d="M-128 -2 H128 L130.4 14 H-130.4 Z" fill="#fff6dc" stroke="${INK}" stroke-width="2.4" ${RL}/>
  ${Array.from({ length: 17 }, (_, i) => `<path d="M0 -4.6 L6.4 0 L0 4.6 L-6.4 0 Z" transform="translate(${-120 + i * 15} 6)" fill="${['#f88d9c', '#8fcf9f', '#c9b6ee'][i % 3]}"/>`).join('')}`

const mochi = (x: number, y: number) =>
  `<g transform="translate(${x} ${y})"><path d="M-17 15 H17 L13 21 H-13 Z" fill="#fff6dc" stroke="${INK}" stroke-width="2.4" ${RL}/>${(
    [
      ['#9ed8ae', 11],
      ['#ffffff', 5],
      ['#ffa9b9', -1],
    ] as const
  )
    .map(
      ([fill, dy]) =>
        `<path d="M-19 ${dy} L0 ${dy - 8} L19 ${dy} V${dy + 5} L0 ${dy + 13} L-19 ${dy + 5} Z" fill="${fill}" stroke="${INK}" stroke-width="2.2" ${RL}/>`,
    )
    .join(
      '',
    )}<path d="M-13 -1 L0 -6.4 L6 -4" fill="none" stroke="#ffe1e7" stroke-width="2" ${RL}/></g>`

/** Kipas kayu bergambar persik, gagangnya di titik nol. */
const FAN = (() => {
  const p = (deg: number, r: number) => {
    const a = (deg * Math.PI) / 180
    return `${f(Math.sin(a) * r)} ${f(-Math.cos(a) * r)}`
  }
  const span = 66
  const leafD = `M${p(-span, 13)} L${p(-span, 33)} A33 33 0 0 1 ${p(span, 33)} L${p(span, 13)} A13 13 0 0 0 ${p(-span, 13)} Z`
  return `<path d="M0 2 L${p(-span, 15)} A15 15 0 0 1 ${p(span, 15)} Z" fill="#e6b27c" stroke="${INK}" stroke-width="2.6" ${RL}/>
    <path d="${leafD}" fill="#fffaf0" stroke="${INK}" stroke-width="2.8" ${RL}/>
    <path d="M${p(-span, 29.6)} A29.6 29.6 0 0 1 ${p(span, 29.6)}" fill="none" stroke="#f7bf57" stroke-width="4"/>
    ${[-44, -22, 0, 22, 44].map((a) => `<path d="M${p(a, 14)} L${p(a, 31)}" stroke="#e9cfae" stroke-width="1.3"/>`).join('')}
    ${peach(-13.5, -17.5, 6.2, 8, '#ffa9b9', 1.4)}${peach(12, -19, 7, 20, '#ff93a6', 1.4)}${peach(0, -23, 4.6, 0, '#ffd3db', 1.2)}`
})()

const hina: Costume25DEntry = {
  id: 'hina',
  ears: 'show',
  hideArms: true,
  hideTail: true,
  hideShadow: true,
  hover: 0,
  viewBox: '-46 -46 332 332',
  ringLight: CORAL,
  ringDark: '#ffd98a',
  patColors: ['#ffc2cf', '#fff6dc', '#ffd873'],
  defs: DEFS,
  render(ctx) {
    const { at, s, absS, hCx, headYOff, headScaleX, pitchPx } = ctx
    const { frontShift, frontScaleX, shoulderHalf, hatLagX, hatLagY, hatLagRot, propAng } = ctx
    const { patActive, patElapsed, surgeEnv, night, still, reducedMotion, breath, buildBody } = ctx
    const calm = still || reducedMotion

    const aura = `${drawNightBackdropStars(at, s, night)}<ellipse class="glow-add" cx="${f(120 - s * 8)}" cy="118" rx="${f(160 * (1 + surgeEnv * 0.06))}" ry="146" fill="url(#hn-halo)" opacity="${night ? '0.5' : '0.95'}"/>`

    // Lentera menyala bergantian; saat dielus dua-duanya terang.
    const glow = (phase: number) =>
      calm ? 0.8 : Math.min(1, 0.62 + 0.3 * Math.sin(at * 1.5 + phase) + surgeEnv * 0.4)
    const tassel = calm ? 0 : Math.sin(at * 1.8) * 4 + propAng * 0.2
    const back = `
      <g transform="translate(${f(120 - s * 12)} 206) scale(${f2(1 - absS * 0.04)} 1)">${SCREEN}</g>
      <g transform="translate(${f(120 - s * 3)} 220)">${STAGE}</g>
      <g transform="translate(${f(-6 - s * 7)} 217)">${lantern(glow(0), tassel)}</g>
      <g transform="translate(${f(246 - s * 7)} 217)">${lantern(glow(Math.PI), tassel)}</g>`

    const k = 1 - 0.06 * absS
    const nk = shoulderHalf - 2
    const wide = 91 * k
    const sil = `M${f(120 - nk)} 164 C${f(120 - nk - 12)} 178 ${f(120 - wide + 4)} 194 ${f(120 - wide)} 212 C${f(120 - wide - 2)} 224 ${f(120 - wide + 12)} 228 ${f(120 - 58 * k)} 227 Q120 232 ${f(120 + 58 * k)} 227 C${f(120 + wide - 12)} 228 ${f(120 + wide + 2)} 224 ${f(120 + wide)} 212 C${f(120 + wide - 4)} 194 ${f(120 + nk + 12)} 178 ${f(120 + nk)} 164 Z`
    const cx = 120 + frontShift * 0.4
    const x = (u: number) => f(cx + u * frontScaleX)
    const body = buildBody(
      sil,
      `<path d="${sil}" fill="url(#hn-robe)"/>
      <path d="M${x(-34)} 160 L${x(0)} 200 L${x(34)} 160 Z" fill="#ffffff"/>
      ${LAYERS.map((fill, i) => `<path d="M${x(-40 + i * 6)} 160 L${x(0)} ${f(206 - i * 7)} L${x(40 - i * 6)} 160" fill="none" stroke="${INK}" stroke-width="7.6" ${RL}/><path d="M${x(-40 + i * 6)} 160 L${x(0)} ${f(206 - i * 7)} L${x(40 - i * 6)} 160" fill="none" stroke="${fill}" stroke-width="4.8" ${RL}/>`).join('')}`,
      '#8f2f49',
      { neckOp: 0.16, rimBase: 0.04, rimAmp: 0.14, rimTop: 160, rimBot: 230 },
    )

    // Dua lengan jubah lebar yang bertemu di depan memegang kipas; lapisan dalamnya terlihat di bukaan lengan.
    const sleeve = (side: -1 | 1) => {
      const near = 1 + side * s * 0.05
      const cuff = LAYERS.map((fill, i) => {
        const d = `M${f(10 + i * 4.2)} ${f(190 - i * 0.6)} C${f(13 + i * 4.4)} 202 ${f(18 + i * 5)} 214 ${f(27 + i * 5.6)} ${f(226 - i * 0.7)}`
        return `<path d="${d}" fill="none" stroke="${INK}" stroke-width="7.4" stroke-linecap="round"/><path d="${d}" fill="none" stroke="${fill}" stroke-width="4.8" stroke-linecap="round"/>`
      }).join('')
      const robe =
        'M28 184 C40 178 52 180 60 186 C74 196 86 208 89 219 C90 226 82 229 70 229 C60 229.4 52 229 46 227 C38 215 31 202 28 184 Z'
      return `<g transform="translate(${f(cx)} 0) scale(${f2(side * frontScaleX * near)} 1)">
        <path d="${robe}" fill="none" stroke="${INK}" stroke-width="6.8" ${RL}/>${cuff}
        <path d="${robe}" fill="url(#hn-sleeve)"/>
        <path d="M34 188 C38 203 45 215 53 225" fill="none" stroke="#ffd0d7" stroke-width="2" stroke-linecap="round"/>
        <path d="M63 196 C71 204 77 212 80 219" fill="none" stroke="#d9566d" stroke-width="2.2" stroke-linecap="round" opacity="0.6"/>
        ${peach(53, 201, 7.4, 12, '#ffffff', 1.5)}${peach(70, 217, 6, -8, '#fff1c4', 1.4)}${peach(44, 190, 4, 0, '#ffd3db', 1.2)}
      </g>`
    }

    const flap = calm ? 0 : Math.sin(at * 1.6) * 3 + (patActive ? Math.sin(patElapsed * 14) * 9 : 0)
    const collarFront = `
      ${sleeve(-1)}${sleeve(1)}
      <g transform="translate(${f(cx)} ${f(223 + breath * 0.5)}) scale(${f2(frontScaleX)} 1) rotate(${f(flap)})">${FAN}</g>
      <g transform="translate(${f(cx)} 0) scale(${f2(frontScaleX)} 1)">${[-1, 1]
        .map(
          (side) =>
            `<ellipse cx="${side * 9}" cy="${f(224 + breath * 0.5)}" rx="7" ry="5.8" fill="${ctx.palette.armColor ?? ctx.palette.fur}" stroke="${INK}" stroke-width="2.6"/>`,
        )
        .join('')}</g>`

    const beads = (side: -1 | 1) => {
      const swing = calm ? 0 : Math.sin(at * 2.1 + side) * 5 + hatLagRot * 0.5
      return `<g transform="translate(${side * 33} -1) rotate(${f(swing)})"><path d="M0 0 V24" stroke="${INK}" stroke-width="3.8" stroke-linecap="round"/><path d="M0 0 V24" stroke="#f8cd62" stroke-width="1.4"/>${[7, 15].map((y, i) => `<circle cy="${y}" r="3.1" fill="${i ? '#a9dcb8' : '#ff93a6'}" stroke="${INK}" stroke-width="1.6"/>`).join('')}${peach(0, 26, 5.6, 0, '#ffc2cf', 1.3)}</g>`
    }
    const headFront = `
      <g transform="translate(${f(hCx + hatLagX * 0.5 + s * 5)} ${f(60 + headYOff + pitchPx * 0.28 + hatLagY * 0.5)}) scale(${f2(headScaleX)} 1) rotate(${f(hatLagRot * 0.6)})">
        ${beads(-1)}${beads(1)}
        <path d="M-34 0 Q-31 -13 -21 -12 Q-17 -26 -7 -23 Q-4 -37 0 -39 Q4 -37 7 -23 Q17 -26 21 -12 Q31 -13 34 0 Q0 9 -34 0 Z" fill="url(#hn-gold)" stroke="${INK}" stroke-width="3" ${RL}/>
        <path d="M-27 -3 Q0 4 27 -3" fill="none" stroke="#fff7d8" stroke-width="2.4" stroke-linecap="round"/>
        <path d="M-15 -14 Q-12 -19 -9 -17 M15 -14 Q12 -19 9 -17" fill="none" stroke="#b97a26" stroke-width="1.6" stroke-linecap="round"/>
        <circle cy="-31" r="3.4" fill="#ff93a6" stroke="${INK}" stroke-width="1.6"/>
        ${leaf(-14, -4, 0.7, -64)}${leaf(14, -4, 0.7, 64)}
        ${peach(-20, -5, 6.6, 14, '#ffd3db', 1.5)}${peach(20, -5, 6.6, -14, '#ffd3db', 1.5)}${peach(0, -11, 9.6, 0, '#ff9fb1', 1.7)}
      </g>`

    const orbitFront = `
      ${mochi(-12 - s * 4, 240)}
      <g transform="translate(${f(252 - s * 4)} 254)">${leaf(-7, -4, 0.8, -38)}${leaf(9, -4, 0.8, 42)}${peach(-7, -9, 8, 0, '#ffffff')}${peach(8, -8, 7.4, 20)}${peach(1, -18, 8.6, 8, '#ffa9b9')}<path d="M-13 -3 H13 L9 13 Q0 16 -9 13 Z" fill="#fff6dc" stroke="${INK}" stroke-width="2.6" ${RL}/><path d="M-10.6 4 Q0 7 10.6 4" fill="none" stroke="${CORAL}" stroke-width="2.6"/></g>
      ${(
        [
          [-30, 20, 6.4, 0],
          [262, 8, 6.8, 2],
          [-20, 78, 5, 4],
          [268, 70, 5.4, 1],
          [22, -26, 5.6, 3],
          [214, -30, 5, 5],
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
      auraFloor: floorRing(night, CORAL, '#ffd98a'),
      orbitFront,
      back,
      ...body,
      headFront,
      collarFront,
    }
  },
}

export const BATCH_HINA: Costume25DBatch = { hina }

/** Potongan panggung untuk komik event Maret. */
export const HINA_ART = { defs: DEFS, screen: SCREEN, stage: STAGE, lantern, peach, petal }
