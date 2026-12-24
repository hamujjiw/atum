import { drawNightBackdropStars, f, f2, floorRing, INK, RL } from './helpers'
import type { Costume25DBatch, Costume25DEntry } from './types'

const TIGER = '#5b3a2e'

const DEFS = `
  <radialGradient id="oni-halo" cx="50%" cy="50%" r="50%">
    <stop offset="0%" stop-color="#ffe7b8" stop-opacity="0.72" />
    <stop offset="58%" stop-color="#ffd2b0" stop-opacity="0.24" />
    <stop offset="100%" stop-color="#ffd2b0" stop-opacity="0" />
  </radialGradient>
  <linearGradient id="oni-suit" x1="18%" y1="0%" x2="82%" y2="100%">
    <stop offset="0%" stop-color="#ff9f86" />
    <stop offset="54%" stop-color="#f0765d" />
    <stop offset="100%" stop-color="#d2523d" />
  </linearGradient>
  <linearGradient id="oni-hair" x1="20%" y1="0%" x2="80%" y2="100%">
    <stop offset="0%" stop-color="#ff8f73" />
    <stop offset="100%" stop-color="#d9503a" />
  </linearGradient>
  <linearGradient id="oni-tiger" x1="18%" y1="0%" x2="82%" y2="100%">
    <stop offset="0%" stop-color="#ffe490" />
    <stop offset="56%" stop-color="#fbc64a" />
    <stop offset="100%" stop-color="#e29c26" />
  </linearGradient>
  <linearGradient id="oni-horn" x1="10%" y1="0%" x2="90%" y2="100%">
    <stop offset="0%" stop-color="#fff4c9" />
    <stop offset="60%" stop-color="#ffd977" />
    <stop offset="100%" stop-color="#efb040" />
  </linearGradient>
  <linearGradient id="oni-club" x1="0%" y1="0%" x2="100%" y2="0%">
    <stop offset="0%" stop-color="#8d7aa8" />
    <stop offset="45%" stop-color="#6b5a87" />
    <stop offset="100%" stop-color="#4c3f66" />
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

/** Tanduk pendek tumpul bercincin, sengaja bukan segitiga supaya tidak terbaca sebagai telinga kedua. */
const horn = (side: -1 | 1) =>
  `<g transform="translate(${side * 14} -12) rotate(${side * 12}) scale(${side * 1.16} 1.16)">
    <path d="M-8.6 5 C-9.4 -6 -8.4 -14 -4 -20.5 C-1.4 -24.6 4.4 -24.4 5.6 -19.8 C7.8 -12 9 -5 8.8 5 Z" fill="url(#oni-horn)" stroke="${INK}" stroke-width="3" ${RL}/>
    <path d="M-8.6 -3 Q0.4 1 8.8 -3.4 L8.2 -8.4 Q0.2 -4.4 -8 -8.2 Z" fill="#e79a2c"/>
    <path d="M-6.4 -13.6 Q0.6 -10.2 7.2 -14 L6 -18 Q0.6 -15 -4.4 -17.6 Z" fill="#e79a2c"/>
    <path d="M-5 1 C-5.4 -6 -4.4 -12 -1.4 -17.4" fill="none" stroke="#fffdf2" stroke-width="2" stroke-linecap="round" opacity="0.75"/>
  </g>`

/** Masu kayu berisi kacang, dipeluk di depan perut. */
const masu = (x: number, y: number) => `<g transform="translate(${f(x)} ${f(y)})">
    ${bean(-11, -13, 5.6, -20)}${bean(11, -13, 5.6, 24)}${bean(0, -16.5, 6, 6)}${bean(-5, -10.5, 5.4, 40)}${bean(6, -10, 5.4, -30)}
    <path d="M-22 -10 L22 -10 L19.5 14 Q0 17.5 -19.5 14 Z" fill="url(#oni-wood)" stroke="${INK}" stroke-width="3" ${RL}/>
    <path d="M-21 -4.6 Q0 -2.2 21 -4.6" fill="none" stroke="#c98f4b" stroke-width="1.6" stroke-linecap="round"/>
    <path d="M-12.5 0 L-11.8 13.4 M12.5 0 L11.8 13.4" fill="none" stroke="#d6a566" stroke-width="1.4" stroke-linecap="round"/>
    <g fill="#d8583f"><ellipse cx="0" cy="7.4" rx="3.7" ry="3"/><circle cx="-4.4" cy="3" r="1.6"/><circle cx="-1.6" cy="0.9" r="1.7"/><circle cx="1.6" cy="0.9" r="1.7"/><circle cx="4.4" cy="3" r="1.6"/></g>
  </g>`

const club = `<g>
    <path d="M-4.6 0 L4.6 0 L5 34 Q0 37.5 -5 34 Z" fill="#fbc64a" stroke="${INK}" stroke-width="3" ${RL}/>
    <path d="M-4.6 9 L4.8 13 M-4.8 17 L4.9 21 M-4.9 25 L5 29" fill="none" stroke="#b9791f" stroke-width="1.8" stroke-linecap="round"/>
    <path d="M-8 2 C-13 -16 -16.5 -38 -14 -52 C-12.5 -62 12.5 -62 14 -52 C16.5 -38 13 -16 8 2 Q0 5.5 -8 2 Z" fill="url(#oni-club)" stroke="${INK}" stroke-width="3.2" ${RL}/>
    <path d="M-9.6 -50 C-11 -38 -9.4 -24 -6 -10" fill="none" stroke="#c9bbe0" stroke-width="2.6" stroke-linecap="round" opacity="0.75"/>
    ${[
      [0, -48],
      [-7, -36],
      [7, -36],
      [0, -25],
      [-5, -13],
      [5.4, -13],
    ]
      .map(
        ([x, y]) =>
          `<circle cx="${x}" cy="${y}" r="3.5" fill="#ffe9a8" stroke="${INK}" stroke-width="1.7"/>`,
      )
      .join('')}
  </g>`

const oni: Costume25DEntry = {
  id: 'oni',
  ears: 'show',
  hover: 0,
  viewBox: '-34 -48 308 300',
  ringLight: '#f0765d',
  ringDark: '#ffd166',
  patColors: ['#f4cf87', '#ff9f86', '#fff3cf'],
  sleeve: {
    sleeve: '#f0826a',
    weld: '#f58f77',
    cuff: '#fbc64a',
    trim: TIGER,
    trimW: 1.5,
    shade: '#7a2f2a',
    seam: '#b8452f',
    seamOpacity: 0.5,
  },
  defs: DEFS,
  render(ctx) {
    const { at, s, absS, hCx, headYOff, headScaleX, pitchPx, frontShift, frontScaleX } = ctx
    const { shoulderHalf, hatLagX, hatLagY, hatLagRot, backLagX, surgeEnv, night } = ctx
    const { still, reducedMotion, patActive, patElapsed, buildBody } = ctx
    const calm = still || reducedMotion

    const aura = `${drawNightBackdropStars(at, s, night)}<ellipse class="glow-add" cx="${f(120 - s * 8)}" cy="126" rx="${f(138 * (1 + surgeEnv * 0.06))}" ry="124" fill="url(#oni-halo)" opacity="${night ? '0.5' : '0.95'}"/>`

    const swing = calm ? 0 : Math.sin(at * 1.6) * 2.2
    const back = `<g transform="translate(${f(196 - s * 26 + backLagX * 0.5)} ${f(178 - pitchPx * 0.2)}) rotate(${f(30 - s * 14 + swing)}) scale(1.16)">${club}</g>`

    const bW = shoulderHalf + 2.5
    const hem = 57 * (1 - 0.1 * absS)
    const sil = `M${f(120 - bW)} 170 C${f(120 - bW - 3)} 188 ${f(120 - hem)} 202 ${f(120 - hem)} 214 C${f(120 - hem)} 222 ${f(120 - 32)} 224 120 224 C${f(120 + 32)} 224 ${f(120 + hem)} 222 ${f(120 + hem)} 214 C${f(120 + hem)} 202 ${f(120 + bW + 3)} 188 ${f(120 + bW)} 170 Z`
    const waist = `M44 200 Q${f(120 + frontShift)} 211 196 200`
    const body = buildBody(
      sil,
      `<path d="${sil}" fill="url(#oni-suit)"/>
      <path d="${waist} L196 232 L44 232 Z" fill="url(#oni-tiger)"/>
      <path d="${waist}" fill="none" stroke="${INK}" stroke-width="2.4" stroke-linecap="round"/>
      <g transform="translate(${f(frontShift)} 0) translate(120 198) scale(${f2(frontScaleX)} 1) translate(-120 -198)">
        <path d="M50 202 Q55 208 52 216 M190 202 Q185 208 188 216 M66 205 Q72 211 69 219 M82 224 Q84 216 80 211 M158 224 Q156 216 160 211 M174 205 Q168 211 171 219 M97 222 Q100 217 97 213 M143 222 Q140 217 143 213" fill="none" stroke="${TIGER}" stroke-width="4" stroke-linecap="round"/>
      </g>`,
      '#7a2f2a',
      { neckOp: 0.16, rimBase: 0.06, rimAmp: 0.14 },
    )

    const collarFront = `
      <g transform="translate(${f(frontShift * 0.6)} ${f(pitchPx * 0.2)})">
        <path d="M73 169 C68 162 76 157 82 163 C86 158 96 160 98 167 C103 162 113 163 116 170 C120 165 128 165 130 170 C135 163 144 162 147 167 C150 160 158 158 162 163 C169 157 174 163 168 170 C172 178 163 183 157 179 C153 187 142 187 138 182 C133 189 121 189 117 184 C111 189 101 188 98 181 C92 186 82 184 81 178 C73 180 69 175 73 169 Z" fill="url(#oni-tiger)" stroke="${INK}" stroke-width="2.9" ${RL}/>
        <path d="M84 168 Q88 172 86 177 M103 171 Q106 176 104 181 M124 173 Q126 178 124 183 M144 171 Q143 176 146 180 M159 167 Q156 172 159 176" fill="none" stroke="${TIGER}" stroke-width="3.2" stroke-linecap="round"/>
      </g>
      ${masu(120 + frontShift * 1.15, 205 + pitchPx * 0.15)}`

    const hatX = hCx + hatLagX * 0.45 + s * 4
    const hatY = 57 + headYOff + pitchPx * 0.28 + hatLagY * 0.45
    const headFront = `
      <g transform="translate(${f(hatX)} ${f(hatY)}) scale(${f2(headScaleX)} 1) rotate(${f(hatLagRot * 0.6)})">
        ${horn(-1)}${horn(1)}
        <path d="M-33 6 C-41 1 -38 -10 -29 -10 C-30 -19 -17 -22 -12 -15 C-8 -23 8 -23 12 -15 C17 -22 30 -19 29 -10 C38 -10 41 1 33 6 C29 12 20 11 17 6 C13 13 4 13 0 7.5 C-4 13 -13 13 -17 6 C-20 11 -29 12 -33 6 Z" fill="url(#oni-hair)" stroke="${INK}" stroke-width="3" ${RL}/>
        <path d="M-27 1 C-29 -4 -22 -7 -20 -2 C-19 1 -23 2 -23.5 -0.4 M-4 -4 C-6 -10 3 -13 5 -7 C6 -3 0 -2 0 -5.4 M20 0 C18 -5 25 -8 27 -3 C28 0 23.6 1 23.4 -1.6" fill="none" stroke="#a83a2a" stroke-width="2" stroke-linecap="round"/>
        <path d="M-15 -13 Q-13 -16 -9 -15 M15 -15 Q19 -17 23 -14" fill="none" stroke="#ffd0c2" stroke-width="2.2" stroke-linecap="round"/>
      </g>`

    const hop = !calm && patActive ? Math.abs(Math.sin(patElapsed * 9)) * -9 : 0
    const fly = (i: number) => (calm ? 0 : Math.sin(at * 1.5 + i * 1.9) * 3.6)
    const orbitFront = [
      [10, 96, 6.2, -24],
      [30, 58, 5, 18],
      [228, 76, 5.6, 34],
      [216, 40, 4.6, -12],
      [2, 142, 4.8, 40],
    ]
      .map(([x, y, r, rot], i) =>
        bean(x! - s * 8, y! + fly(i) + hop, r!, rot! + (calm ? 0 : Math.sin(at + i) * 14)),
      )
      .join('')

    return {
      aura,
      auraFloor: floorRing(night, '#f0765d', '#ffd166'),
      back,
      ...body,
      collarFront,
      headFront,
      orbitFront,
    }
  },
}

export const BATCH_ONI: Costume25DBatch = { oni }
