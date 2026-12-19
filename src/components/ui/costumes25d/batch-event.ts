import { drawNightBackdropStars, f, f2, floorRing, fourStar, INK, RL } from './helpers'
import type { Costume25DBatch, Costume25DEntry } from './types'

const BODY_OPTS = { neckOp: 0.18, rimBase: 0.08, rimAmp: 0.14 } as const

const OSH_DEFS = `
  <linearGradient id="osh-gold" x1="15%" y1="0%" x2="85%" y2="100%">
    <stop offset="0%" stop-color="#fff8d6" />
    <stop offset="48%" stop-color="#f7cd55" />
    <stop offset="100%" stop-color="#d4931d" />
  </linearGradient>
  <linearGradient id="osh-crimson" x1="18%" y1="0%" x2="82%" y2="100%">
    <stop offset="0%" stop-color="#fb7185" />
    <stop offset="52%" stop-color="#e11d48" />
    <stop offset="100%" stop-color="#9f1239" />
  </linearGradient>
  <linearGradient id="osh-snow" x1="22%" y1="0%" x2="78%" y2="100%">
    <stop offset="0%" stop-color="#ffffff" />
    <stop offset="68%" stop-color="#eef7ff" />
    <stop offset="100%" stop-color="#cde6fb" />
  </linearGradient>
  <linearGradient id="osh-snow-bank" x1="0%" y1="0%" x2="0%" y2="100%">
    <stop offset="0%" stop-color="#ffffff" />
    <stop offset="58%" stop-color="#e6f4fe" />
    <stop offset="100%" stop-color="#bae0fc" />
  </linearGradient>
  <radialGradient id="osh-belly" cx="38%" cy="32%" r="68%">
    <stop offset="0%" stop-color="#ffffff" />
    <stop offset="62%" stop-color="#eef7ff" />
    <stop offset="100%" stop-color="#c3e2fc" />
  </radialGradient>
  <radialGradient id="osh-halo" cx="50%" cy="46%" r="54%">
    <stop offset="0%" stop-color="#bae6fd" stop-opacity="0.62" />
    <stop offset="58%" stop-color="#e0f2fe" stop-opacity="0.28" />
    <stop offset="100%" stop-color="#e0f2fe" stop-opacity="0" />
  </radialGradient>
  <radialGradient id="osh-mikan" cx="35%" cy="30%" r="70%">
    <stop offset="0%" stop-color="#fde047" />
    <stop offset="46%" stop-color="#fb923c" />
    <stop offset="100%" stop-color="#ea580c" />
  </radialGradient>
`

interface FlakeSeed {
  dx: number
  baseY: number
  r: number
  crystal?: boolean
  speed: number
  sway: number
  phase: number
}

const NEAR_FLAKES: readonly FlakeSeed[] = [
  { dx: -86, baseY: -50, r: 7.4, crystal: true, speed: 13, sway: 4.5, phase: 0.5 },
  { dx: 88, baseY: -44, r: 7.0, crystal: true, speed: 12, sway: 4.2, phase: 2.1 },
  { dx: -96, baseY: 16, r: 5.6, crystal: true, speed: 11, sway: 3.5, phase: 1.4 },
  { dx: 96, baseY: 22, r: 5.8, crystal: true, speed: 12, sway: 3.8, phase: 3.6 },
  { dx: -78, baseY: 66, r: 3.8, speed: 10, sway: 3.0, phase: 0.8 },
  { dx: 80, baseY: 70, r: 3.7, speed: 11, sway: 3.0, phase: 2.8 },
  { dx: -64, baseY: -78, r: 4.4, crystal: true, speed: 10, sway: 2.5, phase: 1.9 },
  { dx: 66, baseY: -76, r: 4.4, crystal: true, speed: 11, sway: 2.5, phase: 4.0 },
]

/** Kristal salju 6 sudut bercabang berbingkai biru es agar jelas di latar terang, gelap, maupun bulu putih. */
function crispSnowflake(x: number, y: number, r: number, op = 1, rot = 0): string {
  const br = r * 0.58
  const bLen = r * 0.34
  const arms: string[] = []
  for (let i = 0; i < 3; i++) {
    const a = (i * Math.PI) / 3
    const ca = Math.cos(a)
    const sa = Math.sin(a)
    arms.push(`M${f(-r * ca)} ${f(-r * sa)} L${f(r * ca)} ${f(r * sa)}`)
    for (const dir of [-1, 1]) {
      const bx = dir * br * ca
      const by = dir * br * sa
      const a1 = a + 0.65
      const a2 = a - 0.65
      arms.push(
        `M${f(bx + dir * bLen * Math.cos(a1))} ${f(by + dir * bLen * Math.sin(a1))} L${f(bx)} ${f(by)} L${f(bx + dir * bLen * Math.cos(a2))} ${f(by + dir * bLen * Math.sin(a2))}`,
      )
    }
  }
  const d = arms.join(' ')
  const outerW = Math.max(2.4, r * 0.44)
  const innerW = Math.max(1.35, r * 0.22)
  return `<g transform="translate(${f(x)} ${f(y)}) rotate(${f(rot)})" opacity="${f2(op)}" stroke-linecap="round" stroke-linejoin="round" fill="none">
    <path d="${d}" stroke="#38bdf8" stroke-width="${f2(outerW)}" opacity="0.72" />
    <path d="${d}" stroke="#ffffff" stroke-width="${f2(innerW)}" />
    <circle cx="0" cy="0" r="${f2(Math.max(1.2, r * 0.19))}" fill="#ffffff" stroke="#38bdf8" stroke-width="0.9" />
  </g>`
}

function snowPellet(x: number, y: number, r: number, op = 0.96): string {
  return `<circle cx="${f(x)}" cy="${f(y)}" r="${f2(r)}" fill="#ffffff" stroke="#60a5fa" stroke-width="${f2(Math.max(0.95, r * 0.34))}" opacity="${f2(op)}" />`
}

function pineSprig(x: number, y: number, rot: number, sc = 1): string {
  return `<g transform="translate(${f(x)} ${f(y)}) rotate(${f(rot)}) scale(${f2(sc)})" stroke-linecap="round">
    <path d="M0 0 L-8 -9 M0 0 L-2 -12 M0 0 L5 -10 M0 0 L10 -5" fill="none" stroke="${INK}" stroke-width="3.6" />
    <path d="M0 0 L-8 -9 M0 0 L-2 -12 M0 0 L5 -10 M0 0 L10 -5" fill="none" stroke="#16a34a" stroke-width="2" />
  </g>`
}

function newYearMikan(x: number, y: number, sc = 1): string {
  return `<g transform="translate(${f(x)} ${f(y)}) scale(${f2(sc)})">
    <ellipse cx="0" cy="0" rx="8.4" ry="7" fill="url(#osh-mikan)" stroke="${INK}" stroke-width="2.1" />
    <ellipse cx="-2.8" cy="-2.2" rx="2.5" ry="1.4" transform="rotate(-24 -2.8 -2.2)" fill="#fffbeb" opacity="0.85" />
    <path d="M0 -6.8 Q4 -12 9 -9.5 Q5 -5.8 0 -6.8 Z" fill="#22c55e" stroke="${INK}" stroke-width="1.6" ${RL} />
    <line x1="0" y1="-6.8" x2="-1" y2="-10.2" stroke="${INK}" stroke-width="1.8" stroke-linecap="round" />
  </g>`
}

function miniYukidaruma(x: number, y: number, sc: number, op = 1, rot = 0): string {
  return `<g transform="translate(${f(x)} ${f(y)}) rotate(${f(rot)}) scale(${f2(sc)})" opacity="${f2(op)}">
    <ellipse cx="0" cy="2" rx="19" ry="22" fill="#bae6fd" opacity="0.34" class="glow-add" />
    <ellipse cx="0" cy="10" rx="12.5" ry="10.8" fill="url(#osh-snow)" stroke="${INK}" stroke-width="2.3" />
    <circle cx="0" cy="7.5" r="1.5" fill="${INK}" />
    <circle cx="0" cy="12.5" r="1.5" fill="${INK}" />
    <path d="M-9.5 -0.5 Q0 4.5 9.5 -0.5 L10 3.2 Q0 7.6 -10 3.2 Z" fill="url(#osh-crimson)" stroke="${INK}" stroke-width="1.8" ${RL} />
    <path d="M5.5 2.5 L9.5 11.5 L4.2 11.8 L2.2 3.5 Z" fill="url(#osh-crimson)" stroke="${INK}" stroke-width="1.6" ${RL} />
    <line x1="-6" y1="2.2" x2="6" y2="2.2" stroke="#fde047" stroke-width="1.2" stroke-linecap="round" />
    <circle cx="0" cy="-7" r="9.2" fill="url(#osh-snow)" stroke="${INK}" stroke-width="2.3" />
    <circle cx="-3.3" cy="-7.6" r="1.45" fill="${INK}" />
    <circle cx="3.3" cy="-7.6" r="1.45" fill="${INK}" />
    <ellipse cx="-5.6" cy="-5.4" rx="1.8" ry="1.1" fill="#fda4af" opacity="0.82" />
    <ellipse cx="5.6" cy="-5.4" rx="1.8" ry="1.1" fill="#fda4af" opacity="0.82" />
    <path d="M0 -6.4 L3.6 -5.2 L0 -4.2 Z" fill="#fb923c" stroke="${INK}" stroke-width="0.9" ${RL} />
    <g transform="translate(2.5 -15) rotate(14)">
      <path d="M-7 0 L-5.2 -9.5 L5.2 -9.5 L7 0 Z" fill="url(#osh-crimson)" stroke="${INK}" stroke-width="2" ${RL} />
      <rect x="-8" y="-1.2" width="16" height="3" rx="1.4" fill="url(#osh-gold)" stroke="${INK}" stroke-width="1.6" />
      <path d="M-3.5 -9.5 Q0 -13 3.5 -9.5" fill="none" stroke="#ffffff" stroke-width="2.2" stroke-linecap="round" />
    </g>
  </g>`
}

function renderNearSnow(
  seeds: readonly FlakeSeed[],
  hx: number,
  hy: number,
  t: number,
  calm: boolean,
): string {
  return seeds
    .map((fl) => {
      const span = 148
      const yOff = calm ? fl.baseY : ((((fl.baseY + 84 + t * fl.speed) % span) + span) % span) - 84
      const xOff = fl.dx + (calm ? 0 : Math.sin(t * 1.6 + fl.phase) * fl.sway)
      if (Math.abs(xOff) < 58 && yOff > -46 && yOff < 46) return ''
      const x = hx + xOff
      const y = hy + yOff
      const rot = calm ? fl.phase * 16 : fl.phase * 16 + t * 24
      return fl.crystal ? crispSnowflake(x, y, fl.r, 0.96, rot) : snowPellet(x, y, fl.r, 0.94)
    })
    .join('')
}

function renderOuterSnow(
  at: number,
  calm: boolean,
  count: number,
): { back: string; front: string } {
  let back = ''
  let front = ''
  for (let i = 0; i < count; i++) {
    const side = i % 2 === 0 ? -1 : 1
    const band = Math.floor(i / 2)
    const sway = calm ? 0 : Math.sin(at * 1.35 + i * 1.1) * 7
    const rad = 104 + (band % 3) * 18
    const sx = 120 + side * rad + sway
    const baseY = 18 + ((band * 46 + (side > 0 ? 18 : 0)) % 186)
    const sy = calm ? baseY : 10 + ((((baseY - 10 + at * (11 + (i % 3) * 4)) % 206) + 206) % 206)
    const inBack = i % 4 === 1
    const sc = inBack ? 0.82 : 1.02
    const piece =
      i % 3 === 0
        ? crispSnowflake(sx, sy, 7.2 * sc, inBack ? 0.78 : 0.98, i * 25 + (calm ? 0 : at * 22))
        : i % 3 === 1
          ? snowPellet(sx, sy, 3.8 * sc, inBack ? 0.72 : 0.95)
          : fourStar(sx, sy, 5.6 * sc, '#fde047', INK, 1.15, inBack ? 0.68 : 0.96)
    if (inBack) back += piece
    else front += piece
  }
  return { back, front }
}

/**
 * Boneka Salju Tahun Baru (お正月 · 雪だるま):
 * Badan boneka salju gembul putih salju berkancing arang emas, syal rajut merah emas,
 * ranting kayu bersalju, bukit salju bawah, ember merah mini bermikan di antara kedua
 * telinga (`ears: 'show'`), hujan kristal salju lebat, dan Boneka Salju mini di sisi kanan.
 */
const oshogatsu: Costume25DEntry = {
  id: 'oshogatsu',
  ears: 'show',
  hover: 3.5,
  viewBox: '-46 -58 332 320',
  ringLight: '#38bdf8',
  ringDark: '#fde68a',
  patColors: ['#ffffff', '#7dd3fc', '#fb7185'],
  sleeve: {
    sleeve: '#ffffff',
    weld: '#eef7ff',
    cuff: '#e11d48',
    trim: '#fde047',
    trimW: 1.7,
    shade: '#64748b',
    seam: '#bae6fd',
    seamOpacity: 0.72,
    glove: '#e11d48',
    shoulderBase: 48,
  },
  defs: OSH_DEFS,
  render(ctx) {
    const {
      at,
      s,
      absS,
      hCx,
      headYOff,
      headScaleX,
      pitchPx,
      frontShift,
      frontScaleX,
      shoulderHalf,
      hatLagX,
      hatLagY,
      hatLagRot,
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

    const aura = `${drawNightBackdropStars(at, s, night)}<ellipse class="glow-add" cx="${f(120 - s * 10)}" cy="122" rx="${f(154 * (1 + surgeEnv * 0.08))}" ry="140" fill="url(#osh-halo)" opacity="${night ? '0.62' : '0.95'}" />`
    const auraFloor = floorRing(night, '#38bdf8', '#fde68a')

    const outer = renderOuterSnow(at, calm, 14)
    const orbitBack = outer.back
    let orbitFront = outer.front + renderNearSnow(NEAR_FLAKES, 120, 106, at, calm)

    const patBounce = !calm && patActive ? Math.abs(Math.sin(patElapsed * 10)) * -7 : 0
    const lx = 236 - s * 10 + (calm ? 0 : Math.sin(at * 1.3) * 4.5)
    const ly = 148 + (calm ? 0 : Math.sin(at * 2.0) * 5.5) + patBounce
    orbitFront += miniYukidaruma(lx, ly, 0.92, 1, calm ? 6 : Math.sin(at * 2) * 6 + 4)

    const bx = -s * 14 + backLagX * 0.5
    const by = 198 - pitchPx * 0.25
    const back = `<g transform="translate(${f(120 + bx)} ${f(by)})">
      <path d="M-54 -14 L-88 -34 M-76 -27 L-84 -42 M-74 -26 L-94 -24" fill="none" stroke="${INK}" stroke-width="5.6" stroke-linecap="round" />
      <path d="M-54 -14 L-88 -34 M-76 -27 L-84 -42 M-74 -26 L-94 -24" fill="none" stroke="#92400e" stroke-width="2.6" stroke-linecap="round" />
      <path d="M54 -14 L88 -34 M76 -27 L84 -42 M74 -26 L94 -24" fill="none" stroke="${INK}" stroke-width="5.6" stroke-linecap="round" />
      <path d="M54 -14 L88 -34 M76 -27 L84 -42 M74 -26 L94 -24" fill="none" stroke="#92400e" stroke-width="2.6" stroke-linecap="round" />
      <circle cx="-87" cy="-36" r="4.2" fill="#ffffff" stroke="#60a5fa" stroke-width="1.3" />
      <circle cx="87" cy="-36" r="4.2" fill="#ffffff" stroke="#60a5fa" stroke-width="1.3" />
      <path d="M-84 18 C-98 18 -102 -2 -82 -8 C-78 -26 -50 -28 -36 -14 C-18 -30 18 -30 36 -14 C50 -28 78 -26 82 -8 C102 -2 98 18 84 18 C64 30 -64 30 -84 18 Z" fill="url(#osh-snow-bank)" stroke="${INK}" stroke-width="3.2" ${RL} />
      <path d="M-74 8 Q-44 16 0 14 Q44 16 74 8" fill="none" stroke="#93c5fd" stroke-width="3" stroke-linecap="round" opacity="0.7" />
    </g>`

    const bW = shoulderHalf + 5
    const waistW = 63 * (1 - 0.1 * absS)
    const sil = `M${f(120 - bW)} 172 C${f(120 - waistW - 4)} 192 ${f(120 - waistW)} 214 ${f(120 - bW + 10)} 222 Q120 228 ${f(120 + bW - 10)} 222 C${f(120 + waistW)} 214 ${f(120 + waistW + 4)} 192 ${f(120 + bW)} 172 Z`
    const body = buildBody(
      sil,
      `<path d="${sil}" fill="url(#osh-belly)"/>
      <g transform="translate(${f(frontShift)} 0) translate(120 198) scale(${f2(frontScaleX)} 1) translate(-120 -198)">
        <ellipse cx="96" cy="196" rx="14" ry="11" fill="#ffffff" opacity="0.82" />
        <circle cx="120" cy="193" r="5.6" fill="#334155" stroke="${INK}" stroke-width="2.1" />
        <circle cx="118.4" cy="191.4" r="1.4" fill="#fde047" />
        <circle cx="120" cy="210" r="5.6" fill="#334155" stroke="${INK}" stroke-width="2.1" />
        <circle cx="118.4" cy="208.4" r="1.4" fill="#fde047" />
        ${crispSnowflake(92, 206, 4.4, 0.9, 12)}
        ${crispSnowflake(148, 204, 4.0, 0.85, -18)}
      </g>`,
      '#64748b',
      BODY_OPTS,
    )

    const hatX = hCx + hatLagX * 0.55 + s * 5
    const hatY = 58 + headYOff + pitchPx * 0.28 + hatLagY * 0.55
    const headFront = `
      <g transform="translate(${f(hatX)} ${f(hatY)}) scale(${f2(headScaleX)} 1) rotate(${f(8 + hatLagRot * 0.85)})">
        <ellipse cx="0" cy="3" rx="26" ry="5.5" fill="#60a5fa" opacity="0.22" />
        ${pineSprig(-20, -14, -42, 0.95)}
        ${pineSprig(20, -16, 36, 0.9)}
        <path d="M-24 0 L-19 -34 L19 -34 L24 0 Z" fill="url(#osh-crimson)" stroke="${INK}" stroke-width="3.2" ${RL} />
        <path d="M-21 -12 Q0 -8 21 -12 L22 -5 Q0 -1 -22 -5 Z" fill="url(#osh-gold)" stroke="${INK}" stroke-width="2" />
        <path d="M-13 -28 L-15 -7" fill="none" stroke="#fff1f2" stroke-width="3.2" stroke-linecap="round" opacity="0.65" />
        <path d="M-27 -1 C-28 -7 -16 -9 -8 -4 C0 -9 10 -9 16 -4 C24 -8 29 -5 27 1 C24 6 -24 6 -27 -1 Z" fill="url(#osh-snow)" stroke="${INK}" stroke-width="2.6" ${RL} />
        <path d="M-19 -34 C-18 -44 -6 -46 0 -42 C8 -47 19 -44 19 -34 Z" fill="url(#osh-snow)" stroke="${INK}" stroke-width="2.5" ${RL} />
        ${newYearMikan(0, -47, 1.05)}
        <path d="M-23 -3 Q0 10 23 -3" fill="none" stroke="${INK}" stroke-width="2.2" stroke-linecap="round" />
      </g>`

    const sway = calm ? 0 : Math.sin(at * 2.5) * 4
    const collarFront = `
      <g transform="translate(${f(frontShift * 0.55)} ${f(pitchPx * 0.2)})">
        <path d="M142 178 C154 194 162 ${f(210 + sway)} 154 ${f(222 + sway)} L136 ${f(218 + sway * 0.6)} C139 204 134 190 128 180 Z" fill="url(#osh-crimson)" stroke="${INK}" stroke-width="2.8" ${RL} />
        <path d="M137 ${f(212 + sway * 0.7)} L154 ${f(215 + sway)}" fill="none" stroke="#fde047" stroke-width="3" stroke-linecap="round" />
        <circle cx="145" cy="${f(224 + sway)}" r="5.5" fill="#ffffff" stroke="${INK}" stroke-width="2" />
        <path d="M66 167 Q120 186 174 167 C178 176 174 184 166 187 Q120 202 74 187 C66 184 62 176 66 167 Z" fill="url(#osh-crimson)" stroke="${INK}" stroke-width="3.1" ${RL} />
        <path d="M78 176 Q120 191 162 176" fill="none" stroke="#fde047" stroke-width="2.8" stroke-dasharray="8 6" stroke-linecap="round" />
        <circle cx="136" cy="184" r="6.5" fill="url(#osh-gold)" stroke="${INK}" stroke-width="2.1" />
        <path d="M132.2 185.6 Q136 187.8 139.8 185.6" fill="none" stroke="${INK}" stroke-width="1.4" stroke-linecap="round" />
      </g>`

    return {
      aura,
      auraFloor,
      orbitBack,
      orbitFront,
      back,
      ...body,
      headBack: '',
      headFront,
      collarFront,
    }
  },
}

export const BATCH_EVENT: Costume25DBatch = {
  oshogatsu,
}
