import { drawNightBackdropStars, f, f2, INK, RL } from './helpers'
import type { Costume25DBatch, Costume25DEntry, Costume25DSleevePalette } from './types'

/*
 * Penunggang Koi: kucingnya naik koinobori raksasa yang berkibar. Kepala dan ekor koinya bergelombang tertiup angin,
 * kucingnya pakai topi lipat dari kertas dan jubah festival biru, dengan pita lima warna dan koi kecil di belakang.
 */

const DEFS = `
  <radialGradient id="ko-halo" cx="50%" cy="48%" r="52%">
    <stop offset="0%" stop-color="#cfeaff" stop-opacity="0.85" />
    <stop offset="60%" stop-color="#def1ff" stop-opacity="0.34" />
    <stop offset="100%" stop-color="#def1ff" stop-opacity="0" />
  </radialGradient>
  <linearGradient id="ko-blue" gradientUnits="userSpaceOnUse" x1="0" y1="196" x2="0" y2="270">
    <stop offset="0%" stop-color="#7cc0f2" />
    <stop offset="52%" stop-color="#4b98dc" />
    <stop offset="100%" stop-color="#3376be" />
  </linearGradient>
  <linearGradient id="ko-belly" gradientUnits="userSpaceOnUse" x1="0" y1="240" x2="0" y2="276">
    <stop offset="0%" stop-color="#fffaf0" />
    <stop offset="100%" stop-color="#ffdcd0" />
  </linearGradient>
  <linearGradient id="ko-coat" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0%" stop-color="#4f7fc9" />
    <stop offset="100%" stop-color="#345da3" />
  </linearGradient>
  <linearGradient id="ko-paper" x1="0" y1="0" x2="1" y2="1">
    <stop offset="0%" stop-color="#fff7e2" />
    <stop offset="100%" stop-color="#ffdf9e" />
  </linearGradient>
  <clipPath id="ko-body-clip"><path id="ko-body-clip-path" d="" /></clipPath>
`

const SLEEVE: Costume25DSleevePalette = {
  sleeve: '#4a79c2',
  weld: '#4f7fc9',
  cuff: '#ffffff',
  trim: INK,
  trimW: 1.6,
  shade: '#213d70',
  seam: '#8fb3e8',
  seamOpacity: 0.6,
  flare: true,
}

const cloud = (x: number, y: number, k: number, op = 1) =>
  `<path d="M-26 8 C-36 8 -36 -5 -25 -5 C-24 -16 -8 -19 -2 -10 C5 -17 19 -14 18 -3 C30 -5 33 8 22 8 Z" transform="translate(${f(x)} ${f(y)}) scale(${f2(k)})" fill="#ffffff" stroke="#8fc3e8" stroke-width="${f2(2.4 / k)}" opacity="${f2(op)}" ${RL}/>`

/** Koi kecil di belakang, ekornya ikut berkibar. */
const smallKoi = (fill: string, light: string, wag: number) =>
  `<path d="M34 -11 C12 -15 -8 -11 -26 ${f(-7 + wag * 0.5)} L-44 ${f(-13 + wag)} L-37 ${f(wag)} L-44 ${f(13 + wag)} L-26 ${f(7 + wag * 0.5)} C-8 11 12 15 34 11 Z" fill="${fill}" stroke="${INK}" stroke-width="3" ${RL}/>
  <path d="M18 -10 Q11 0 18 10 M6 -10.4 Q-1 0 6 10.4 M-6 -9.4 Q-13 0 -6 9.4 M-18 -7 Q-24 0 -18 7" fill="none" stroke="${light}" stroke-width="2.6" stroke-linecap="round"/>
  <ellipse cx="34" cy="0" rx="4.4" ry="11" fill="#fffaf0" stroke="${INK}" stroke-width="2.6"/>
  <circle cx="24.6" cy="-3" r="4.4" fill="#ffffff" stroke="${INK}" stroke-width="1.8"/><circle cx="25.4" cy="-3" r="2.2" fill="${INK}"/>`

const koinobori: Costume25DEntry = {
  id: 'koinobori',
  ears: 'show',
  hideShadow: true,
  hideTail: true,
  hover: 6,
  viewBox: '-62 -56 364 364',
  ringLight: '#4b98dc',
  ringDark: '#a8d8ff',
  patColors: ['#7cc0f2', '#ffffff', '#ff9a8c'],
  sleeve: SLEEVE,
  defs: DEFS,
  render(ctx) {
    const { at, s, hCx, headYOff, headScaleX, pitchPx } = ctx
    const { frontShift, frontScaleX, shoulderHalf, hatLagX, hatLagY, hatLagRot, propAng } = ctx
    const { patActive, surgeEnv, night, still, reducedMotion, buildBody } = ctx
    const calm = still || reducedMotion

    const aura = `${drawNightBackdropStars(at, s, night)}<ellipse class="glow-add" cx="${f(120 - s * 8)}" cy="130" rx="${f(172 * (1 + surgeEnv * 0.06))}" ry="150" fill="url(#ko-halo)" opacity="${night ? '0.45' : '0.95'}"/>`

    const gust = !calm && patActive ? 1.8 : 1
    /** Gelombang angin: makin ke ekor makin lebar. */
    const wave = (u: number, amp: number) =>
      calm ? Math.sin(u * 3) * amp : Math.sin(u * 3 - at * 3.2 * (patActive ? 1.5 : 1)) * amp * gust

    const drift = (ph: number, amp: number) => (calm ? 0 : Math.sin(at * 0.7 + ph) * amp)
    const orbitBack = `${cloud(-22 + drift(0, 7) - s * 6, 150, 1.05)}${cloud(262 + drift(2, 7) - s * 6, 128, 0.9)}${cloud(236 + drift(4, 5) - s * 6, 4, 0.7, 0.9)}`
    const back = `
      <g transform="translate(${f(-6 - s * 10 + drift(1, 4))} ${f(30 + drift(3, 5))}) rotate(-12)">${smallKoi('#ff9a8c', '#ffe0d8', wave(1.4, 5))}</g>
      <g transform="translate(${f(252 - s * 10 + drift(5, 4))} ${f(64 + drift(2.4, 5))}) rotate(-12) scale(0.84)">${smallKoi('#8fcf9f', '#e4f6e6', wave(2, 5))}</g>`

    const bW = shoulderHalf + 2
    const sil = `M${f(120 - bW)} 166 C${f(120 - bW - 5)} 186 ${f(120 - bW - 4)} 206 ${f(120 - bW - 2)} 224 H${f(120 + bW + 2)} C${f(120 + bW + 4)} 206 ${f(120 + bW + 5)} 186 ${f(120 + bW)} 166 Z`
    const bx0 = 120 + frontShift
    const X = (u: number) => f(bx0 + u * frontScaleX)
    const body = buildBody(
      sil,
      `<path d="${sil}" fill="url(#ko-coat)"/>
      <path d="M${X(-22)} 160 L${X(-4)} 226 H${X(4)} L${X(22)} 160 Z" fill="#fffaf0" stroke="${INK}" stroke-width="2"/>
      <path d="M${X(-26)} 160 L${X(-9)} 226 M${X(26)} 160 L${X(9)} 226" fill="none" stroke="${INK}" stroke-width="9.4"/>
      <path d="M${X(-26)} 160 L${X(-9)} 226 M${X(26)} 160 L${X(9)} 226" fill="none" stroke="#ff8a7c" stroke-width="5.6"/>
      <path d="M52 200 H188" stroke="#ffffff" stroke-width="3" stroke-dasharray="7 6" opacity="0.8"/>`,
      '#213d70',
      { neckOp: 0.2, rimBase: 0.05, rimAmp: 0.16 },
    )

    // Koi raksasa: punggungnya jadi pelana, kepala di kanan, ekor bercabang di kiri.
    const t1 = wave(0.6, 3)
    const t2 = wave(1.2, 7)
    const t3 = wave(1.9, 12)
    const kx = -s * 6
    const back1 = `C224 200 190 206 150 209 C104 212 56 ${f(208 + t1)} 16 ${f(212 + t2)}`
    const belly = `C-4 ${f(248 + t2)} 40 ${f(276 + t1)} 104 279 C160 281 214 277 256 270`
    const koiD = `M256 198 ${back1} C-2 ${f(214 + t2)} -10 ${f(219 + t2)} -16 ${f(222 + t2 * 0.6 + t3 * 0.4)} L-16 ${f(238 + t2 * 0.6 + t3 * 0.4)} ${belly} Z`
    const tail = `M-8 ${f(219 + t2)} C-24 ${f(212 + t2)} -36 ${f(198 + t3)} -50 ${f(190 + t3)} C-48 ${f(206 + t3)} -44 ${f(218 + t3)} -34 ${f(228 + t3)} C-44 ${f(238 + t3)} -50 ${f(252 + t3)} -50 ${f(268 + t3)} C-34 ${f(262 + t3)} -20 ${f(250 + t2)} -6 ${f(242 + t2)} Z`
    const scales = Array.from({ length: 10 }, (_, col) => {
      const sx = -14 + col * 23
      const odd = col % 2
      const lift = sx < 70 ? (t1 * (70 - sx)) / 34 : 0
      return [0, 1, 2, 3, 4]
        .map((row) => {
          const y = f(191 + row * 18 + odd * 9 + lift)
          const low = f(209 + row * 18 + odd * 9 + lift)
          return `<path d="M${sx + 40} ${y} H${sx + 13} C${sx - 5} ${y} ${sx - 5} ${low} ${sx + 13} ${low} H${sx + 40} Z" fill="${(row + col) % 3 === 0 ? '#b9e0f9' : row < 2 ? '#74b8ee' : '#5ba4e2'}" stroke="#2f69aa" stroke-width="2.2" ${RL}/>`
        })
        .join('')
    }).join('')
    const blink = !calm && Math.sin(at * 0.9) > 0.985 ? 0.15 : 1
    const fin = `M176 252 C164 262 150 280 128 ${f(284 + wave(1, 3))} C134 272 136 262 146 250 Z`
    // Duduk selonjor di punggung koi: celana menggembung, telapak bulat menghadap depan dan bergoyang pelan.
    const fur = ctx.palette.armColor ?? ctx.palette.fur
    const foot = (side: -1 | 1) => {
      const wiggle = calm ? 0 : Math.sin(at * 2.4 + side * 0.9) * (patActive ? 12 : 5)
      return `<g transform="translate(${f(bx0 - kx + side * 27 * frontScaleX)} 212) scale(${side} 1)">
        <path d="M-25 -9 C-20 -20 2 -22 13 -11 C20 -3 18 10 8 13 C-6 17 -24 10 -25 -9 Z" fill="#fffaf0" stroke="${INK}" stroke-width="3" ${RL}/>
        <path d="M-15 -11 C-8 -14 0 -13 5 -9" fill="none" stroke="#d8cdbb" stroke-width="2.4" stroke-linecap="round"/>
        <g transform="translate(4 9) rotate(${f(14 + wiggle)})">
          <path d="M0 -17 C11 -17 17 -9 16.4 1 C16 12 9 17.6 0 17.6 C-9 17.6 -16 12 -16.4 1 C-17 -9 -11 -17 0 -17 Z" fill="${fur}" stroke="${INK}" stroke-width="3.2" ${RL}/>
          <path d="M0 -1 C5 -1 9 3.6 8.4 8 C7.8 11.6 3.6 10.8 0 10.8 C-3.6 10.8 -7.8 11.6 -8.4 8 C-9 3.6 -5 -1 0 -1 Z" fill="#f7a3b1"/>
          <ellipse cx="-9.2" cy="-4.4" rx="2.9" ry="3.6" transform="rotate(-24 -9.2 -4.4)" fill="#f7a3b1"/><ellipse cx="-3.2" cy="-9.2" rx="2.9" ry="3.7" transform="rotate(-8 -3.2 -9.2)" fill="#f7a3b1"/><ellipse cx="3.8" cy="-9.2" rx="2.9" ry="3.7" transform="rotate(8 3.8 -9.2)" fill="#f7a3b1"/><ellipse cx="9.6" cy="-4.2" rx="2.9" ry="3.6" transform="rotate(24 9.6 -4.2)" fill="#f7a3b1"/>
        </g>
      </g>`
    }
    const collarFront = `<g transform="translate(${f(kx)} 0)">
      <path d="${tail}" fill="url(#ko-blue)" stroke="${INK}" stroke-width="3.4" ${RL}/>
      <path d="M-16 ${f(226 + t2)} C-28 ${f(218 + t3)} -36 ${f(208 + t3)} -42 ${f(202 + t3)} M-16 ${f(236 + t2)} C-28 ${f(242 + t3)} -36 ${f(250 + t3)} -42 ${f(257 + t3)}" fill="none" stroke="#cfe9fb" stroke-width="2.8" stroke-linecap="round"/>
      <path d="${koiD}" fill="none" stroke="${INK}" stroke-width="7" ${RL}/>
      <g clip-path="url(#ko-body-clip)">
        <path d="${koiD}" fill="url(#ko-blue)"/>${scales}
        <path d="M-20 ${f(244 + t2)} C30 ${f(266 + t1)} 120 274 214 267 V290 H-20 Z" fill="url(#ko-belly)" stroke="${INK}" stroke-width="2.4"/>
        <path d="M212 190 C200 214 200 254 212 284 H270 V190 Z" fill="#5ba7e6" stroke="${INK}" stroke-width="2.8"/>
        <path d="M205 267 C222 273 240 272 262 266 V290 H205 Z" fill="url(#ko-belly)"/>
        <path d="M-10 ${f(218 + t2)} C40 ${f(214 + t1)} 100 217 150 214 C190 211 220 206 250 203" fill="none" stroke="#e3f4ff" stroke-width="3.4" stroke-linecap="round" opacity="0.85"/>
      </g>
      <path d="${fin}" fill="#ff9a8c" stroke="${INK}" stroke-width="3" ${RL}/>
      <path d="M164 258 C156 267 148 274 140 278" fill="none" stroke="#ffd9d1" stroke-width="2.4" stroke-linecap="round"/>
      <ellipse cx="257" cy="234" rx="11" ry="36" fill="#fffaf0" stroke="${INK}" stroke-width="3.4"/>
      <ellipse cx="259.4" cy="234" rx="5.6" ry="27" fill="#e9776c" stroke="${INK}" stroke-width="2.4"/>
      <g transform="translate(231 226) scale(1 ${blink})"><circle r="14.6" fill="#ffffff" stroke="${INK}" stroke-width="3"/><circle cx="1.6" cy="0.6" r="8.6" fill="${INK}"/><circle cx="-1.6" cy="-3" r="3.2" fill="#ffffff"/><circle cx="4.6" cy="4" r="1.6" fill="#ffffff"/></g>
      <ellipse cx="226" cy="249" rx="7" ry="4" fill="#ff9a8c" opacity="0.75"/>
      <path d="M${f(150 + s * 4)} 205 Q206 ${f(190 + drift(1, 2))} 254 201" fill="none" stroke="${INK}" stroke-width="5.6" stroke-linecap="round"/>
      <path d="M${f(150 + s * 4)} 205 Q206 ${f(190 + drift(1, 2))} 254 201" fill="none" stroke="#ffd873" stroke-width="2.6" stroke-linecap="round"/>
      ${foot(-1)}${foot(1)}
    </g>`

    // Topi lipat kertas (かぶと) dengan dua tanduk dan pita di puncaknya.
    const flutter = calm ? 0 : Math.sin(at * 3.4) * 6 + propAng * 0.3
    const headFront = `
      <g transform="translate(${f(hCx + hatLagX * 0.5 + s * 5)} ${f(64 + headYOff + pitchPx * 0.28 + hatLagY * 0.5)}) scale(${f2(headScaleX)} 1) rotate(${f(hatLagRot * 0.6)})">
        <g transform="translate(0 -46) rotate(${f(flutter)})"><path d="M0 2 C-12 -6 -20 -4 -30 -12 C-26 -2 -28 2 -30 8 C-18 8 -10 10 0 4 Z" fill="#ff8a7c" stroke="${INK}" stroke-width="2.6" ${RL}/></g>
        <path d="M0 -50 L36 -6 H-36 Z" fill="url(#ko-paper)" stroke="${INK}" stroke-width="3.2" ${RL}/>
        <path d="M0 -50 V-8" stroke="#d9a75c" stroke-width="1.8"/>
        <path d="M-3 -10 L-20 -28 L-47 -36 L-31 -8 Z M3 -10 L20 -28 L47 -36 L31 -8 Z" fill="#7cc0f2" stroke="${INK}" stroke-width="3" ${RL}/>
        <path d="M-20 -28 L-31 -8 M20 -28 L31 -8" stroke="#3f7fbe" stroke-width="1.8" stroke-linecap="round"/>
        <path d="M-40 -9 Q0 -14 40 -9 L36 4 Q0 -1 -36 4 Z" fill="#4b98dc" stroke="${INK}" stroke-width="3" ${RL}/>
        <path d="M-32 -3.4 Q0 -8 32 -3.4" fill="none" stroke="#ffffff" stroke-width="2.6" stroke-linecap="round" stroke-dasharray="5 6"/>
        <circle cy="-15" r="6" fill="#ff8a7c" stroke="${INK}" stroke-width="2.4"/><circle cx="-1.6" cy="-16.8" r="1.6" fill="#ffffff"/>
      </g>`

    const gustLine = (x: number, y: number, len: number, ph: number) => {
      const go = calm ? 0 : (((at * 40 + ph * 60) % 120) - 60) * 0.35
      return `<path d="M${f(x - go)} ${y} h${len} q9 0 9 -7 q0 -6 -6 -6" fill="none" stroke="#8fc3e8" stroke-width="3" stroke-linecap="round" opacity="${f2(calm ? 0.8 : Math.max(0, 1 - Math.abs(go) / 21))}"/>`
    }
    const orbitFront = `${cloud(28 + drift(3, 9), 294, 1.1)}${cloud(206 + drift(1.4, 9), 292, 0.95)}${gustLine(-40, 176, 26, 0.3)}${gustLine(232, 170, 24, 1.4)}`

    return {
      aura,
      orbitBack,
      orbitFront,
      back,
      ...body,
      headFront,
      collarFront,
      clipPaths: { 'ko-body-clip-path': koiD },
    }
  },
}

export const BATCH_KOI: Costume25DBatch = { koinobori }

/** Potongan langit untuk komik event Mei. */
export const KOI_ART = { cloud, smallKoi }
