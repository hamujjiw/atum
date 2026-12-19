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

const SANTA_DEFS = `
  <linearGradient id="se-red" x1="18%" y1="0%" x2="82%" y2="100%">
    <stop offset="0%" stop-color="#fb7185" />
    <stop offset="44%" stop-color="#e11d48" />
    <stop offset="100%" stop-color="#9f1239" />
  </linearGradient>
  <linearGradient id="se-red-deep" x1="18%" y1="0%" x2="82%" y2="100%">
    <stop offset="0%" stop-color="#dc2626" />
    <stop offset="55%" stop-color="#9f1239" />
    <stop offset="100%" stop-color="#6b0f26" />
  </linearGradient>
  <linearGradient id="se-fluff" x1="20%" y1="0%" x2="80%" y2="100%">
    <stop offset="0%" stop-color="#ffffff" />
    <stop offset="68%" stop-color="#f5f9ff" />
    <stop offset="100%" stop-color="#d4e6fc" />
  </linearGradient>
  <radialGradient id="se-gold" cx="35%" cy="28%" r="70%">
    <stop offset="0%" stop-color="#fffdf0" />
    <stop offset="40%" stop-color="#fde047" />
    <stop offset="80%" stop-color="#eab308" />
    <stop offset="100%" stop-color="#b45309" />
  </radialGradient>
  <linearGradient id="se-gold-lin" x1="12%" y1="0%" x2="88%" y2="100%">
    <stop offset="0%" stop-color="#fef08a" />
    <stop offset="48%" stop-color="#f59e0b" />
    <stop offset="100%" stop-color="#b45309" />
  </linearGradient>
  <linearGradient id="se-belt" x1="0%" y1="0%" x2="0%" y2="100%">
    <stop offset="0%" stop-color="#475569" />
    <stop offset="50%" stop-color="#1e293b" />
    <stop offset="100%" stop-color="#0f172a" />
  </linearGradient>
  <linearGradient id="se-holly" x1="0%" y1="0%" x2="100%" y2="100%">
    <stop offset="0%" stop-color="#4ade80" />
    <stop offset="55%" stop-color="#16a34a" />
    <stop offset="100%" stop-color="#14532d" />
  </linearGradient>
  <radialGradient id="se-halo-gold" cx="50%" cy="46%" r="54%">
    <stop offset="0%" stop-color="#fde68a" stop-opacity="0.62" />
    <stop offset="55%" stop-color="#fecdd3" stop-opacity="0.26" />
    <stop offset="100%" stop-color="#fff1f2" stop-opacity="0" />
  </radialGradient>
`

interface SantaFlakeSeed {
  dx: number
  baseY: number
  r: number
  phase: number
  kind: 'flake' | 'pellet' | 'star'
}

const SANTA_FLAKES: readonly SantaFlakeSeed[] = [
  { dx: -102, baseY: -74, r: 8.6, phase: 0.2, kind: 'flake' },
  { dx: 100, baseY: -78, r: 8.2, phase: 1.5, kind: 'flake' },
  { dx: -72, baseY: -108, r: 6.4, phase: 2.3, kind: 'star' },
  { dx: 74, baseY: -104, r: 6.8, phase: 0.8, kind: 'flake' },
  { dx: -116, baseY: -12, r: 7.4, phase: 1.1, kind: 'flake' },
  { dx: 118, baseY: -16, r: 7.2, phase: 2.8, kind: 'star' },
  { dx: -108, baseY: 56, r: 6.8, phase: 0.5, kind: 'flake' },
  { dx: 112, baseY: 52, r: 6.6, phase: 1.9, kind: 'flake' },
  { dx: -86, baseY: -42, r: 4.0, phase: 0.9, kind: 'pellet' },
  { dx: 88, baseY: -46, r: 4.2, phase: 2.1, kind: 'pellet' },
  { dx: -94, baseY: 22, r: 3.8, phase: 1.4, kind: 'pellet' },
  { dx: 96, baseY: 20, r: 3.8, phase: 0.4, kind: 'pellet' },
  { dx: -68, baseY: 96, r: 5.8, phase: 2.6, kind: 'star' },
  { dx: 76, baseY: 94, r: 5.6, phase: 1.2, kind: 'flake' },
]

const SANTA_RUFF: readonly (readonly [number, number, number])[] = [
  [-38, -2.5, 8.8],
  [-23, 0.8, 9.6],
  [-7.5, 2.2, 9.8],
  [7.5, 2.2, 9.8],
  [23, 0.8, 9.6],
  [38, -2.5, 8.8],
]

function hollyAccent(x: number, y: number, sc = 1, rot = 0): string {
  return `<g transform="translate(${f(x)} ${f(y)}) rotate(${f(rot)}) scale(${f2(sc)})">
    <path d="M0 0 C-8 -9 -17 -7 -18 -1 C-14 2 -14 6 -9 5 C-6 8 -2 5 0 0 Z" fill="url(#se-holly)" stroke="${INK}" stroke-width="1.9" ${RL} />
    <path d="M0 0 C8 -9 17 -7 18 -1 C14 2 14 6 9 5 C6 8 2 5 0 0 Z" fill="url(#se-holly)" stroke="${INK}" stroke-width="1.9" ${RL} />
    <circle cx="-2.8" cy="1.6" r="2.8" fill="#ef4444" stroke="${INK}" stroke-width="1.5" />
    <circle cx="2.8" cy="1.6" r="2.8" fill="#ef4444" stroke="${INK}" stroke-width="1.5" />
    <circle cx="0" cy="-1.6" r="3.0" fill="#f87171" stroke="${INK}" stroke-width="1.5" />
    <circle cx="-0.8" cy="-2.4" r="0.9" fill="#ffffff" />
  </g>`
}

function goldenBell(x: number, y: number, r = 6.4, rot = 0): string {
  return `<g transform="translate(${f(x)} ${f(y)}) rotate(${f(rot)})">
    <circle cx="0" cy="0" r="${f2(r)}" fill="url(#se-gold)" stroke="${INK}" stroke-width="2.2" />
    <path d="M${f(-r * 0.9)} ${f(-r * 0.08)} Q0 ${f(r * 0.22)} ${f(r * 0.9)} ${f(-r * 0.08)}" fill="none" stroke="#b45309" stroke-width="1.6" opacity="0.72" />
    <path d="M${f(-r * 0.42)} ${f(r * 0.34)} Q0 ${f(r * 0.6)} ${f(r * 0.42)} ${f(r * 0.34)}" fill="none" stroke="${INK}" stroke-width="1.6" stroke-linecap="round" />
    <circle cx="0" cy="${f(r * 0.46)}" r="${f2(r * 0.16)}" fill="${INK}" />
    <ellipse cx="${f(-r * 0.34)}" cy="${f(-r * 0.36)}" rx="${f2(r * 0.26)}" ry="${f2(r * 0.16)}" transform="rotate(-26 ${f(-r * 0.34)} ${f(-r * 0.36)})" fill="#ffffff" opacity="0.94" />
  </g>`
}

function miniPineTree(x: number, y: number, sc = 1): string {
  return `<g transform="translate(${f(x)} ${f(y)}) scale(${f2(sc)})">
    <rect x="-4" y="14" width="8" height="10" rx="2" fill="#92400e" stroke="${INK}" stroke-width="2" />
    <path d="M0 -24 L-16 0 L-9 0 L-20 16 L20 16 L9 0 L16 0 Z" fill="url(#se-holly)" stroke="${INK}" stroke-width="2.4" ${RL} />
    <path d="M-8 -12 Q0 -8 8 -12 M-14 4 Q0 9 14 4" fill="none" stroke="#ffffff" stroke-width="2.6" stroke-linecap="round" />
    <circle cx="-6" cy="9" r="2.6" fill="#fb7185" stroke="${INK}" stroke-width="1.2" />
    <circle cx="7" cy="6" r="2.6" fill="#fde047" stroke="${INK}" stroke-width="1.2" />
    <circle cx="1" cy="-4" r="2.3" fill="#7dd3fc" stroke="${INK}" stroke-width="1.2" />
    ${fourStar(0, -27, 6.2, '#fde047', INK, 1.3, 1)}
  </g>`
}

function renderSantaSnow(cx: number, cy: number, at: number, calm: boolean): string {
  let out = ''
  for (const fl of SANTA_FLAKES) {
    const dy = calm ? 0 : Math.sin(at * 1.9 + fl.phase) * 6
    const dx = calm ? 0 : Math.sin(at * 1.4 + fl.phase) * 4
    const x = cx + fl.dx + dx
    const y = cy + fl.baseY + dy
    if (Math.abs(x - cx) < 62 && y > cy - 44 && y < cy + 48) continue
    const op = calm ? 0.95 : 0.68 + 0.3 * (0.5 + 0.5 * Math.sin(at * 2.3 + fl.phase))
    if (fl.kind === 'flake') {
      out += crispSnowflake(x, y, fl.r, op, calm ? fl.phase * 18 : at * 22 + fl.phase * 20)
    } else if (fl.kind === 'star') {
      out += fourStar(x, y, fl.r, '#fde047', INK, 1.3, op)
    } else {
      out += snowPellet(x, y, fl.r, op)
    }
  }
  return out
}

/**
 * Santa Kereta Salju (そりサンタ · Event Desember):
 * Atum naik kereta luncur Santa merah emas penuh kado, permen tongkat, dan cemara mini,
 * topi Santa bertajuk emas di antara telinga (`ears: 'show'`), kerah bulu awan 6 bulatan rapat
 * + pita beludru merah dan lonceng emas, serta hujan salju kristal.
 */
const santa: Costume25DEntry = {
  id: 'santa',
  ears: 'show',
  hover: 4.0,
  viewBox: '-52 -60 344 330',
  ringLight: '#e11d48',
  ringDark: '#fde68a',
  patColors: ['#fde047', '#fb7185', '#ffffff'],
  sleeve: {
    sleeve: '#e11d48',
    weld: '#f43f5e',
    cuff: '#ffffff',
    trim: '#fde047',
    trimW: 1.8,
    shade: '#7f1d1d',
    seam: '#fda4af',
    seamOpacity: 0.48,
    glove: '#ffffff',
    shoulderBase: 48,
  },
  defs: SANTA_DEFS,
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
      propAng,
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
    const patBounce = !calm && patActive ? Math.abs(Math.sin(patElapsed * 10)) * -7 : 0
    const bellSwing = calm ? 0 : Math.sin(at * 2.8) * 4.5 + propAng * 0.34
    const ribbonSwing = calm ? 0 : Math.sin(at * 2.4) * 3 + propAng * 0.24

    const aura = `${drawNightBackdropStars(at, s, night)}<ellipse class="glow-add" cx="${f(120 - s * 10)}" cy="122" rx="${f(162 * (1 + surgeEnv * 0.08))}" ry="146" fill="url(#se-halo-gold)" opacity="${night ? '0.66' : '0.95'}" />`
    const auraFloor = floorRing(night, '#f59e0b', '#fde68a')
    const orbitFront = renderSantaSnow(120, 114, at, calm)

    const bx = -s * 8 + backLagX * 0.35
    const by = 186 - pitchPx * 0.22
    const back = `<g transform="translate(${f(120 + bx)} ${f(by)})">
      <path d="M-98 -6 C-108 -34 -96 -52 -78 -44 C-66 -38 -62 -20 -58 -6 L58 -6 C62 -20 68 -36 80 -44 C98 -52 110 -32 98 -6 Z" fill="url(#se-red-deep)" stroke="${INK}" stroke-width="3.2" ${RL} />
      <path d="M-92 -28 C-98 -42 -84 -46 -76 -36 M92 -28 C98 -42 84 -46 76 -36" fill="none" stroke="url(#se-gold-lin)" stroke-width="3.4" stroke-linecap="round" />
      <g transform="translate(-72 -26) rotate(-14)">
        <rect x="-15" y="-14" width="30" height="26" rx="4" fill="url(#se-holly)" stroke="${INK}" stroke-width="2.5" />
        <rect x="-3.5" y="-14" width="7" height="26" fill="url(#se-gold-lin)" />
        <rect x="-15" y="-3.5" width="30" height="6" fill="url(#se-gold-lin)" />
        <circle cx="0" cy="-16" r="4" fill="url(#se-gold)" stroke="${INK}" stroke-width="1.8" />
      </g>
      <g transform="translate(74 -24) rotate(12)">
        <path d="M10 -10 L14 -28 C16 -35 25 -34 25 -26" fill="none" stroke="${INK}" stroke-width="6.2" stroke-linecap="round" />
        <path d="M10 -10 L14 -28 C16 -35 25 -34 25 -26" fill="none" stroke="#ffffff" stroke-width="3.4" stroke-linecap="round" />
        <path d="M12 -18 L14 -24 M18 -32 L22 -31" fill="none" stroke="#dc2626" stroke-width="3.0" stroke-linecap="round" />
        <rect x="-15" y="-14" width="30" height="26" rx="4" fill="#38bdf8" stroke="${INK}" stroke-width="2.5" />
        <rect x="-3.5" y="-14" width="7" height="26" fill="#fef08a" />
        <rect x="-15" y="-3.5" width="30" height="6" fill="#fef08a" />
        <circle cx="0" cy="-16" r="4" fill="#fb7185" stroke="${INK}" stroke-width="1.8" />
      </g>
      ${miniPineTree(-96, -34, 0.72)}
      <path d="M-104 38 C-118 38 -122 20 -106 16 C-98 14 -94 24 -102 28 C-74 44 74 44 102 28 C94 24 98 14 106 16 C122 20 118 38 104 38 C76 54 -76 54 -104 38 Z" fill="url(#se-gold-lin)" stroke="${INK}" stroke-width="3.0" ${RL} />
      <line x1="-58" y1="22" x2="-62" y2="39" stroke="${INK}" stroke-width="4.2" stroke-linecap="round" />
      <line x1="58" y1="22" x2="62" y2="39" stroke="${INK}" stroke-width="4.2" stroke-linecap="round" />
      <line x1="-58" y1="22" x2="-62" y2="39" stroke="#fde047" stroke-width="2.0" stroke-linecap="round" />
      <line x1="58" y1="22" x2="62" y2="39" stroke="#fde047" stroke-width="2.0" stroke-linecap="round" />
      <path d="M-94 -2 Q0 12 94 -2 C90 22 68 32 0 34 C-68 32 -90 22 -94 -2 Z" fill="url(#se-red)" stroke="${INK}" stroke-width="3.2" ${RL} />
      <path d="M-86 4 Q0 18 86 4" fill="none" stroke="url(#se-gold-lin)" stroke-width="4.4" stroke-linecap="round" />
    </g>`

    const bW = shoulderHalf + 3
    const waistW = 62 * (1 - 0.1 * absS)
    const sil = `M${f(120 - bW)} 166 C${f(120 - waistW - 3)} 188 ${f(120 - waistW)} 212 ${f(120 - bW + 8)} 220 Q120 226 ${f(120 + bW - 8)} 220 C${f(120 + waistW)} 212 ${f(120 + waistW + 3)} 188 ${f(120 + bW)} 166 Z`
    const body = buildBody(
      sil,
      `<path d="${sil}" fill="url(#se-red)"/>
      <g transform="translate(${f(frontShift)} 0) translate(120 198) scale(${f2(frontScaleX)} 1) translate(-120 -198)">
        <rect x="113" y="179" width="14" height="42" rx="6" fill="url(#se-fluff)" stroke="${INK}" stroke-width="2.0" />
        <path d="M68 200 Q120 207 172 200 L170 209 Q120 216 70 209 Z" fill="url(#se-belt)" stroke="${INK}" stroke-width="2.1" />
        <rect x="110" y="198.5" width="20" height="12.5" rx="3.8" fill="url(#se-gold-lin)" stroke="${INK}" stroke-width="2.2" />
        <rect x="114.5" y="201.5" width="11" height="6.5" rx="1.6" fill="#1e293b" stroke="${INK}" stroke-width="1.3" />
      </g>`,
      '#7f1d1d',
      BODY_OPTS,
    )

    const hatX = hCx + hatLagX * 0.55 + s * 5
    const hatY = 57 + headYOff + pitchPx * 0.28 + hatLagY * 0.55
    const pb = patBounce * 0.5
    const headFront = `
      <g transform="translate(${f(hatX)} ${f(hatY)}) scale(${f2(headScaleX)} 1) rotate(${f(-4 + hatLagRot * 0.85)})">
        <ellipse cx="0" cy="5" rx="30" ry="5.5" fill="${INK}" opacity="0.18" />
        <path d="M-29 -3 C-28 -32 -11 -52 12 -52 C29 -52 44 -38 45 -18 C45 -13 38 -11 33 -15 C30 -27 19 -34 8 -31 C15 -22 24 -15 29 -3 Z" fill="url(#se-red)" stroke="${INK}" stroke-width="3.2" ${RL} />
        <path d="M-19 -15 C-17 -30 -6 -41 8 -44" fill="none" stroke="#fecdd3" stroke-width="3.6" stroke-linecap="round" opacity="0.68" />
        <path d="M-26 -7 Q0 -15 26 -7" fill="none" stroke="url(#se-gold-lin)" stroke-width="4.2" stroke-linecap="round" />
        <g transform="translate(43 ${f(-13 + pb)})">
          <circle cx="0" cy="0" r="12" fill="url(#se-fluff)" stroke="${INK}" stroke-width="3.0" />
          <ellipse cx="-3.8" cy="-3.8" rx="3.8" ry="2.4" transform="rotate(-28 -3.8 -3.8)" fill="#ffffff" opacity="0.95" />
        </g>
        <path d="M-33 1 C-35 -9 -22 -13 -14 -6 C-5 -13 5 -13 14 -6 C22 -13 35 -9 33 1 C31 10 19 11 12 7 C4 12 -4 12 -12 7 C-19 11 -31 10 -33 1 Z" fill="url(#se-fluff)" stroke="${INK}" stroke-width="3.0" ${RL} />
        <path d="M-22 -1 Q0 -5 22 -1" fill="none" stroke="#ffffff" stroke-width="2.4" stroke-linecap="round" opacity="0.9" />
        ${hollyAccent(-18, -4, 0.85, -18)}
        ${fourStar(6, -34, 6.8, '#fde047', INK, 1.4, 1)}
      </g>`

    const ruffY = 179.0 + headYOff * 0.45 + pitchPx * 0.18
    const ruffX = 120 + frontShift * 0.22
    const ruffScale = 1 - 0.1 * absS
    const bowX = 120 + frontShift * 0.68
    const bowY = ruffY + 6.4
    const lipX = s * 5 + backLagX * 0.25
    const lipY = -pitchPx * 0.15
    const collarFront = `
      <g transform="translate(${f(ruffX)} ${f(ruffY)})">
        ${SANTA_RUFF.map(([rx, ry, rr]) => `<circle cx="${f(rx * ruffScale)}" cy="${ry}" r="${rr}" fill="none" stroke="${INK}" stroke-width="5.2" />`).join('')}
        ${SANTA_RUFF.map(([rx, ry, rr]) => `<circle cx="${f(rx * ruffScale)}" cy="${ry}" r="${rr}" fill="url(#se-fluff)" />`).join('')}
        <path d="M${f(-36 * ruffScale)} 2.5 Q${f(-18 * ruffScale)} 9.5 0 10.2 Q${f(18 * ruffScale)} 9.5 ${f(36 * ruffScale)} 2.5" fill="none" stroke="#c3dcf7" stroke-width="2.4" stroke-linecap="round" opacity="0.72" />
        <path d="M${f(-26 * ruffScale)} -3.5 Q${f(-12 * ruffScale)} -1.5 ${f(-4 * ruffScale)} -2.2 M${f(4 * ruffScale)} -2.2 Q${f(12 * ruffScale)} -1.5 ${f(26 * ruffScale)} -3.5" fill="none" stroke="#ffffff" stroke-width="2.0" stroke-linecap="round" opacity="0.92" />
      </g>
      <g transform="translate(${f(bowX)} ${f(bowY)}) scale(${f2(frontScaleX)} 1)">
        <g transform="rotate(${f(ribbonSwing)})">
          <path d="M-2.2 1.5 C-6 7.5 -9.5 11.5 -11.5 14.5 L-6.2 12.6 L-3.8 15.8 C-2.2 11.5 -0.8 7.5 0 2.5 Z" fill="url(#se-red)" stroke="${INK}" stroke-width="1.8" ${RL} />
          <path d="M2.2 1.5 C6 7.5 9.5 11.5 11.5 14.5 L6.2 12.6 L3.8 15.8 C2.2 11.5 0.8 7.5 0 2.5 Z" fill="url(#se-red)" stroke="${INK}" stroke-width="1.8" ${RL} />
        </g>
        <path d="M-1 0 C-8.5 -7.5 -17.5 -4.5 -15 2.2 C-12.8 7.6 -5.5 5.2 -1 0.8 Z" fill="url(#se-red)" stroke="${INK}" stroke-width="2.0" ${RL} />
        <path d="M1 0 C8.5 -7.5 17.5 -4.5 15 2.2 C12.8 7.6 5.5 5.2 1 0.8 Z" fill="url(#se-red)" stroke="${INK}" stroke-width="2.0" ${RL} />
        <path d="M-10.5 -1.6 Q-6.8 -2.8 -3.5 -0.8 M10.5 -1.6 Q6.8 -2.8 3.5 -0.8" fill="none" stroke="#fecdd3" stroke-width="1.5" stroke-linecap="round" opacity="0.78" />
        ${goldenBell(0, 0.6, 6.4, bellSwing)}
      </g>
      <g transform="translate(${f(lipX)} ${f(lipY)})">
        <path d="M42 213 Q120 230 198 213 C192 230 166 240 120 242 C74 240 48 230 42 213 Z" fill="url(#se-red)" stroke="${INK}" stroke-width="3.0" ${RL} />
        <path d="M50 217 Q120 232 190 217" fill="none" stroke="url(#se-gold-lin)" stroke-width="4.2" stroke-linecap="round" />
        ${fourStar(120, 231, 6.8, '#fde047', INK, 1.5, 1)}
      </g>`

    return {
      aura,
      auraFloor,
      orbitBack: '',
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
  santa,
  oshogatsu,
}
