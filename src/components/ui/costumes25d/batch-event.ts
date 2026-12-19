import {
  INK,
  PAW_SHAPE,
  RL,
  clamp,
  crownYAt,
  drawNightBackdropStars,
  f,
  f2,
  floorRing,
  fourStar,
  lerp,
  quadPt,
  renderPawFill,
} from './helpers'
import type { Costume25DBatch, Costume25DContext, Costume25DEntry } from './types'

const OSH_BODY_OPTS = {
  neckOp: 0.2,
  rimBase: 0.05,
  rimAmp: 0.14,
  rimTop: 166,
  rimBot: 226,
} as const

// Kilau lembut terbatas di dalam DEFAULT_COSTUME_VIEWBOX (-22.9 -43.4 285.7 285.7).
const OSH_GLINTS: readonly (readonly [number, number, number, number])[] = [
  [12, 84, 0.2, 4.0],
  [214, 48, 2.1, 3.8],
  [18, 150, 4.1, 3.0],
]

const OSH_DEFS = `
  <radialGradient id="osh-halo" cx="50%" cy="48%" r="52%">
    <stop offset="0%" stop-color="#fff8e8" stop-opacity="0.40" />
    <stop offset="56%" stop-color="#f2cf7c" stop-opacity="0.16" />
    <stop offset="100%" stop-color="#f2cf7c" stop-opacity="0" />
  </radialGradient>
  <linearGradient id="osh-ivory" x1="20%" y1="0%" x2="80%" y2="100%">
    <stop offset="0%" stop-color="#fffbf0" />
    <stop offset="54%" stop-color="#f3e6cf" />
    <stop offset="100%" stop-color="#e2ceb0" />
  </linearGradient>
  <linearGradient id="osh-crimson" x1="20%" y1="0%" x2="80%" y2="100%">
    <stop offset="0%" stop-color="#d4353e" />
    <stop offset="54%" stop-color="#b4222b" />
    <stop offset="100%" stop-color="#84161e" />
  </linearGradient>
  <linearGradient id="osh-crimson-deep" x1="0%" y1="0%" x2="0%" y2="100%">
    <stop offset="0%" stop-color="#a21d26" />
    <stop offset="100%" stop-color="#6c1017" />
  </linearGradient>
  <linearGradient id="osh-gold" x1="18%" y1="0%" x2="82%" y2="100%">
    <stop offset="0%" stop-color="#f4de9e" />
    <stop offset="50%" stop-color="#ddb654" />
    <stop offset="100%" stop-color="#b08024" />
  </linearGradient>
  <linearGradient id="osh-gold-bright" x1="15%" y1="0%" x2="85%" y2="100%">
    <stop offset="0%" stop-color="#fcecc0" />
    <stop offset="52%" stop-color="#eac464" />
    <stop offset="100%" stop-color="#c4942e" />
  </linearGradient>
  <linearGradient id="osh-pine" x1="0%" y1="0%" x2="100%" y2="100%">
    <stop offset="0%" stop-color="#5d9456" />
    <stop offset="100%" stop-color="#356131" />
  </linearGradient>
  <linearGradient id="osh-wood" x1="18%" y1="0%" x2="82%" y2="100%">
    <stop offset="0%" stop-color="#eac998" />
    <stop offset="56%" stop-color="#cfa266" />
    <stop offset="100%" stop-color="#a77940" />
  </linearGradient>
  <linearGradient id="osh-wood-deep" x1="0%" y1="0%" x2="0%" y2="100%">
    <stop offset="0%" stop-color="#bd8e52" />
    <stop offset="100%" stop-color="#8f622e" />
  </linearGradient>
  <linearGradient id="osh-mochi" x1="28%" y1="8%" x2="72%" y2="96%">
    <stop offset="0%" stop-color="#fffef9" />
    <stop offset="68%" stop-color="#f4ece0" />
    <stop offset="100%" stop-color="#e3d6c3" />
  </linearGradient>
  <linearGradient id="osh-daidai" x1="26%" y1="12%" x2="78%" y2="92%">
    <stop offset="0%" stop-color="#f7a23c" />
    <stop offset="58%" stop-color="#e07820" />
    <stop offset="100%" stop-color="#b85610" />
  </linearGradient>
  <radialGradient id="osh-pearl" cx="35%" cy="30%" r="68%">
    <stop offset="0%" stop-color="#ffffff" />
    <stop offset="68%" stop-color="#f7efe3" />
    <stop offset="100%" stop-color="#dfd1bd" />
  </radialGradient>
`

function umeFlower(
  x: number,
  y: number,
  sc: number,
  petalCol: string,
  centerCol = '#e6bd56',
  rot = 0,
): string {
  let petals = ''
  for (let i = 0; i < 5; i++) {
    const a = ((i * 72 - 90) * Math.PI) / 180
    petals += `<circle cx="${f2(Math.cos(a) * 2.55)}" cy="${f2(Math.sin(a) * 2.55)}" r="1.95" fill="${petalCol}"/>`
  }
  return `<g transform="translate(${f(x)} ${f(y)}) rotate(${f(rot)}) scale(${f2(sc)})">${petals}<circle cx="0" cy="0" r="1.35" fill="${centerCol}"/></g>`
}

function goldCrane(x: number, y: number, sc: number, rot = 0, flipX = false): string {
  const sx = flipX ? -sc : sc
  return `<g transform="translate(${f(x)} ${f(y)}) rotate(${f(rot)}) scale(${f2(sx)} ${f2(sc)})">
    <path d="M-1.0 -0.8 C-4.8 -8.2 -11.4 -11.8 -17.6 -10.0 C-13.8 -5.4 -9.6 -2.2 -3.6 0.6 Z" fill="#f7e2a4" stroke="#7d5110" stroke-width="0.72" ${RL}/>
    <path d="M-12.4 5.2 C-7.4 2.4 -2.8 1.0 2.8 0.4 C7.4 0.0 11.2 -2.6 15.0 -6.6 C16.6 -8.0 18.4 -7.8 20.0 -6.4 C18.0 -5.4 16.4 -4.2 14.8 -2.4 C11.2 1.6 7.4 4.2 1.4 4.8 C-3.6 5.4 -8.2 7.0 -13.8 7.8 C-13.4 6.6 -13.0 5.8 -12.4 5.2 Z" fill="url(#osh-gold-bright)" stroke="#73490e" stroke-width="0.75" ${RL}/>
    <path d="M-1.6 1.4 C-6.8 -3.8 -13.0 -4.8 -19.0 -1.2 C-14.2 1.2 -9.4 2.8 -3.2 3.4 Z" fill="url(#osh-gold-bright)" stroke="#73490e" stroke-width="0.75" ${RL}/>
    <path d="M-12.8 7.0 L-14.8 7.8 L-11.8 5.6 Z" fill="#5e3a0a"/>
    <circle cx="16.4" cy="-6.8" r="1.2" fill="#c9242e"/>
  </g>`
}

function tsumamiRosette(
  x: number,
  y: number,
  sc: number,
  rot: number,
  outerFill: string,
  innerFill: string,
  petalCount = 6,
): string {
  let outer = ''
  let inner = ''
  const step = 360 / petalCount
  for (let i = 0; i < petalCount; i++) {
    outer += `<g transform="rotate(${f(i * step)})">
      <path d="M0 -1.6 C-5.5 -3.6 -7.0 -11.0 0 -17.8 C7.0 -11.0 5.5 -3.6 0 -1.6 Z" fill="${outerFill}" stroke="${INK}" stroke-width="1.5" ${RL}/>
      <path d="M0 -3.4 L0 -12.8" fill="none" stroke="${INK}" stroke-width="0.55" opacity="0.24" stroke-linecap="round"/>
    </g>`
    inner += `<g transform="rotate(${f(i * step + step * 0.5)})">
      <path d="M0 -1.2 C-3.5 -2.5 -4.4 -7.2 0 -11.8 C4.4 -7.2 3.5 -2.5 0 -1.2 Z" fill="${innerFill}" stroke="${INK}" stroke-width="1.05" ${RL}/>
    </g>`
  }
  let beads = ''
  for (let i = 0; i < 6; i++) {
    const a = (i * 60 * Math.PI) / 180
    beads += `<circle cx="${f2(Math.cos(a) * 2.5)}" cy="${f2(Math.sin(a) * 2.5)}" r="1.2" fill="url(#osh-pearl)" stroke="${INK}" stroke-width="0.4"/>`
  }
  return `<g transform="translate(${f(x)} ${f(y)}) rotate(${f(rot)}) scale(${f2(sc)})">
    ${outer}
    ${inner}
    <circle cx="0" cy="0" r="3.6" fill="url(#osh-gold)" stroke="${INK}" stroke-width="1.0"/>
    ${beads}
    <circle cx="0" cy="0" r="1.4" fill="#c9242e" stroke="${INK}" stroke-width="0.4"/>
  </g>`
}

function shidareStrand(
  x0: number,
  y0: number,
  x1: number,
  y1: number,
  colors: readonly string[],
  sway: number,
): string {
  const cx = lerp(x0, x1, 0.55) + sway * 0.35
  const cy = lerp(y0, y1, 0.38)
  const cord = `<path d="M${f(x0)} ${f(y0)} Q${f(cx)} ${f(cy)} ${f(x1)} ${f(y1)}" fill="none" stroke="${INK}" stroke-width="1.8" stroke-linecap="round"/>
    <path d="M${f(x0)} ${f(y0)} Q${f(cx)} ${f(cy)} ${f(x1)} ${f(y1)}" fill="none" stroke="#e8c362" stroke-width="0.95" stroke-linecap="round"/>`
  let petals = ''
  const n = colors.length
  for (let i = 0; i < n; i++) {
    const u = (i + 0.92) / (n + 0.25)
    const pt = quadPt(x0, y0, cx, cy, x1, y1, u)
    const tilt = sway * (0.45 + u * 0.75) + (x1 - x0) * 0.32
    petals += `<g transform="translate(${f(pt.x)} ${f(pt.y)}) rotate(${f(tilt)})">
      <path d="M0 -1.4 C-3.3 0.4 -3.6 4.8 0 7.8 C3.6 4.8 3.3 0.4 0 -1.4 Z" fill="${colors[i]}" stroke="${INK}" stroke-width="0.95" ${RL}/>
      <circle cx="0" cy="0.8" r="0.8" fill="url(#osh-gold-bright)"/>
    </g>`
  }
  const bell = `<g transform="translate(${f(x1)} ${f(y1 + 2.4)})">
    <circle cx="0" cy="0" r="2.4" fill="url(#osh-gold-bright)" stroke="${INK}" stroke-width="0.9"/>
    <line x1="-1.3" y1="0.8" x2="1.3" y2="0.8" stroke="#7d5210" stroke-width="0.65"/>
  </g>`
  return `${cord}${petals}${bell}`
}

function renderKagamiMochi(cx: number, baseY: number): string {
  return `<g transform="translate(${f(cx)} ${f(baseY)}) scale(0.95)">
    <ellipse cx="0" cy="1.8" rx="19.5" ry="3.4" fill="#1F2430" opacity="0.14"/>
    <path d="M-12.6 -0.4 L-10.2 -12.6 H10.2 L12.6 -0.4 Q0 1.4 -12.6 -0.4 Z" fill="url(#osh-wood-deep)" stroke="${INK}" stroke-width="2.6" ${RL}/>
    <path d="M-4.6 -2.6 C-5.0 -6.4 -2.8 -8.8 0 -9.0 C2.8 -8.8 5.0 -6.4 4.6 -2.6 Q0 -1.4 -4.6 -2.6 Z" fill="#5e3d1a" stroke="${INK}" stroke-width="1.2" ${RL}/>
    <path d="M-18.8 -16.8 H18.8 L16.8 -11.4 Q0 -10.0 -16.8 -11.4 Z" fill="url(#osh-wood)" stroke="${INK}" stroke-width="2.6" ${RL}/>
    <line x1="-16.2" y1="-14.4" x2="16.2" y2="-14.4" stroke="#f4dec0" stroke-width="0.95" opacity="0.72"/>
    <path d="M-14.2 -16.8 L0 -4.8 L14.2 -16.8 Z" fill="#fffdf8" stroke="${INK}" stroke-width="1.95" ${RL}/>
    <path d="M-12.0 -16.4 L0 -6.6 L12.0 -16.4" fill="none" stroke="#cf2e36" stroke-width="1.5" ${RL}/>
    <path d="M-11.5 -16.8 C-16.8 -18.2 -19.8 -21.8 -18.6 -24.2 C-15.4 -24.0 -12.4 -21.4 -9.8 -17.6 Z" fill="url(#osh-pine)" stroke="${INK}" stroke-width="1.7" ${RL}/>
    <path d="M11.5 -16.8 C16.8 -18.2 19.8 -21.8 18.6 -24.2 C15.4 -24.0 12.4 -21.4 9.8 -17.6 Z" fill="url(#osh-pine)" stroke="${INK}" stroke-width="1.7" ${RL}/>
    <path d="M-15.0 -19.6 C-15.6 -25.8 -10.4 -29.0 0 -29.0 C10.4 -29.0 15.6 -25.8 15.0 -19.6 C14.6 -16.2 8.8 -15.0 0 -15.0 C-8.8 -15.0 -14.6 -16.2 -15.0 -19.6 Z" fill="url(#osh-mochi)" stroke="${INK}" stroke-width="2.6" ${RL}/>
    <path d="M-10.2 -26.2 Q0 -28.0 10.2 -26.2" fill="none" stroke="#ffffff" stroke-width="1.4" opacity="0.82" stroke-linecap="round"/>
    <ellipse cx="0" cy="-27.2" rx="9.8" ry="1.8" fill="#c7b59e" opacity="0.52"/>
    <path d="M-10.8 -29.6 C-11.2 -34.6 -7.4 -37.2 0 -37.2 C7.4 -37.2 11.2 -34.6 10.8 -29.6 C10.5 -27.2 6.2 -26.2 0 -26.2 C-6.2 -26.2 -10.5 -27.2 -10.8 -29.6 Z" fill="url(#osh-mochi)" stroke="${INK}" stroke-width="2.5" ${RL}/>
    <path d="M-6.8 -34.8 Q0 -36.2 6.8 -34.8" fill="none" stroke="#ffffff" stroke-width="1.2" opacity="0.85" stroke-linecap="round"/>
    <ellipse cx="0" cy="-41.2" rx="6.2" ry="5.2" fill="url(#osh-daidai)" stroke="${INK}" stroke-width="2.25"/>
    <path d="M-3.6 -43.0 Q-1.2 -44.8 2.0 -43.8" fill="none" stroke="#fbd094" stroke-width="1.25" stroke-linecap="round" opacity="0.8"/>
    <path d="M0 -45.6 C2.2 -49.2 6.4 -50.2 8.2 -48.0 C6.8 -45.6 3.2 -44.8 0 -45.6 Z" fill="url(#osh-pine)" stroke="${INK}" stroke-width="1.5" ${RL}/>
    <path d="M-0.2 -45.6 C-2.4 -48.2 -5.0 -48.6 -6.2 -46.8 C-4.8 -45.2 -2.2 -44.8 -0.2 -45.6 Z" fill="url(#osh-pine)" stroke="${INK}" stroke-width="1.35" ${RL}/>
    <circle cx="0" cy="-45.6" r="1.2" fill="#3a5e32" stroke="${INK}" stroke-width="0.7"/>
  </g>`
}

function renderFurisodeArm(
  side: -1 | 1,
  ctx: Costume25DContext,
): { isFar: boolean; ol: string; fill: string; seam: string } {
  const {
    yawRad,
    s,
    absS,
    shoulderHalf,
    breath,
    patActive,
    patElapsed,
    palette,
    at,
    propAng,
    still,
    reducedMotion,
  } = ctx
  const lift = side === -1 ? ctx.armLiftL : ctx.armLiftR
  const calm = still || reducedMotion
  const cosA = Math.cos(yawRad + ((side === -1 ? -88 : 88) * Math.PI) / 180)
  const ax = 120 + side * (shoulderHalf - 2.0) + s * 1.4
  const ay = 182 + breath * 0.8 - Math.max(0, lift) * 0.05
  const wave = patActive
    ? side === -1
      ? 38 + Math.sin(patElapsed * 17) * 12
      : -38 - Math.sin(patElapsed * 17 + 0.5) * 12
    : side * (-breath * 2.4) - s * 3.5 - side * clamp(lift, -20, 86)
  const rot = (side === -1 ? 44 : -44) + wave
  const isNear = cosA > 0.06
  const isFar = cosA < -0.06
  const edgeOp = isNear ? clamp((cosA - 0.14) * 1.35, 0, 0.26) : 0
  const armShade = isFar ? clamp((-cosA - 0.04) * 0.45, 0, 0.14) : isNear ? 0.04 + absS * 0.08 : 0

  const sway = calm
    ? 0
    : Math.sin(at * 1.9 + side) * 1.7 + propAng * 0.15 + (patActive ? side * -5.5 : 0)
  const sodeScaleX = side * clamp(1 - absS * 0.14, 0.82, 1.0)
  const sodeTf = `translate(${f(ax)} ${f(ay)}) rotate(${f(sway + wave * 0.3)}) scale(${f2(sodeScaleX)} 1)`
  const sodeD =
    'M-1.5 1.0 C8.2 -2.0 19.8 1.6 25.8 10.2 C30.6 17.2 31.6 27.6 26.8 34.0 C23.2 38.6 13.6 39.2 6.6 35.8 C1.6 33.4 -1.4 26.4 -2.2 15.8 Z'
  const sodeCrimsonD =
    'M-0.4 19.6 C7.6 17.4 15.8 21.6 23.6 18.6 C26.8 17.4 28.8 17.6 30.0 18.8 C30.6 24.4 29.6 30.4 26.8 34.0 C23.2 38.6 13.6 39.2 6.6 35.8 C2.8 34.0 0.4 28.2 -0.4 19.6 Z'
  const sodeWaveLine = 'M-0.2 19.6 C7.6 17.4 15.8 21.6 23.6 18.6 C26.6 17.5 28.6 17.6 29.8 18.6'
  const sodeGoldBand = 'M-0.8 16.0 C7.8 13.8 15.6 18.0 24.0 15.0 C26.8 14.0 28.8 14.2 29.8 15.2'

  const tf = `translate(${f(ax)} ${f(ay)}) rotate(${f(rot)})${side === -1 ? ' scale(-1 1)' : ''}`
  const tube =
    'M-10.4 -3.5 C-13.2 4.2 -13.6 9.8 -10.8 12.2 Q0 14.4 10.2 11.2 C11.4 8.8 11.2 4.2 10.2 -3.5 C9.2 -9.0 -9.4 -9.0 -10.4 -3.5 Z'

  const ol = `<g transform="${sodeTf}"><path d="${sodeD}" fill="none" stroke="${INK}" stroke-width="7.2" ${RL}/></g><g transform="${tf}"><path d="${PAW_SHAPE}" fill="none" stroke="${INK}" stroke-width="7.2" ${RL}/><path d="${tube}" fill="none" stroke="${INK}" stroke-width="7.2" ${RL}/></g>`

  const sodeFill = `<g transform="${sodeTf}">
    <path d="${sodeD}" fill="url(#osh-ivory)"/>
    <path d="${sodeCrimsonD}" fill="url(#osh-crimson)"/>
    <path d="${sodeGoldBand}" fill="none" stroke="#e4be60" stroke-width="2.0" stroke-linecap="round"/>
    <path d="${sodeWaveLine}" fill="none" stroke="#f7e2a4" stroke-width="1.4" stroke-linecap="round"/>
    <path d="M11.6 3.8 C14.0 13.0 14.4 23.6 12.2 34.4" fill="none" stroke="#cfb896" stroke-width="1.0" opacity="0.58" stroke-linecap="round"/>
    ${goldCrane(16.0, 28.4, 0.78, -16, false)}
    ${umeFlower(17.8, 10.6, 0.78, '#c9242e', '#f5de98', 14)}
    <circle cx="10.8" cy="12.2" r="1.1" fill="#d9ad44"/>
    <path d="M26.8 34.0 C31.0 28.0 31.2 19.2 27.4 11.4" fill="none" stroke="#9e1c24" stroke-width="2.0" stroke-linecap="round" opacity="0.82"/>
    <path d="${sodeD}" fill="none" stroke="${INK}" stroke-width="2.2" opacity="0.72" ${RL}/>
  </g>`

  const cuffHtml = `<path d="M-10.6 11.2 Q0 13.6 9.8 10.6 L9.0 13.0 Q0 15.2 -9.4 13.0 Z" fill="#b4222b" stroke="${INK}" stroke-width="1.2" ${RL}/>
    <path d="M-12.2 7.8 Q0 10.4 10.6 7.4 L10.2 11.2 Q0 14.2 -10.8 12.2 Z" fill="url(#osh-crimson)"/>
    <path d="M-12.2 7.8 Q0 10.4 10.6 7.4" fill="none" stroke="#eac464" stroke-width="1.95" ${RL}/>
    <path d="M-11.8 9.8 Q0 12.3 10.4 9.4" fill="none" stroke="#f7e3a6" stroke-width="0.9" stroke-dasharray="2.4 2.0" opacity="0.88" ${RL}/>
    <path d="M-10.8 12.2 Q0 14.4 10.2 11.2" fill="none" stroke="${INK}" stroke-width="1.35" ${RL}/>`

  const sleeveFill = `<g transform="${tf}">
    <path d="${PAW_SHAPE}" fill="none" stroke="${INK}" stroke-width="3.6" ${RL}/>
    ${renderPawFill(palette, side)}
    <circle cx="-1" cy="-2" r="10.0" fill="#f5e9d4"/>
    <path d="${tube}" fill="url(#osh-ivory)"/>
    ${cuffHtml}
    ${armShade ? `<path d="${tube}" fill="#6e2b2b" opacity="${f2(armShade)}"/>` : ''}
    ${edgeOp > 0.04 ? `<path d="M-10.4 3 C-11.6 7.6 -11.2 10.6 -9.8 12.4 C-9.2 14.4 -8.2 19.0 0 19.8" fill="none" stroke="${INK}" stroke-width="1.8" ${RL} opacity="${f2(edgeOp)}"/>` : ''}
  </g>`

  const sx1 = 120 + side * (shoulderHalf - 9.5) + s * 1.4
  const sx2 = 120 + side * (shoulderHalf + 2.5) + s * 1.4
  const seam = `<path d="M${f(sx1)} 174 Q${f((sx1 + sx2) * 0.5 - side * 1.5)} 183.5 ${f(sx2)} 188" fill="none" stroke="#c0a580" stroke-width="1.25" stroke-linecap="round" opacity="0.65" />`

  return {
    isFar,
    ol,
    fill: `${sodeFill}${sleeveFill}`,
    seam,
  }
}

function makeRoundedSil(shoulderHalf: number, absS: number, hemBase: number): string {
  const hemW = hemBase * (1 - 0.1 * absS)
  return `M${f(120 - shoulderHalf)} 172 C${f(120 - shoulderHalf - 2)} 190 ${f(120 - hemW)} 204 ${f(120 - hemW)} 214 C${f(120 - hemW)} 220 ${f(120 - 30)} 222 120 222 C${f(120 + 30)} 222 ${f(120 + hemW)} 220 ${f(120 + hemW)} 214 C${f(120 + hemW)} 204 ${f(120 + shoulderHalf + 2)} 190 ${f(120 + shoulderHalf)} 172 Z`
}

const oshogatsu: Costume25DEntry = {
  id: 'oshogatsu',
  ears: 'show',
  // Memakai DEFAULT_COSTUME_VIEWBOX agar ukuran kucing sama persis dengan set lain (Kimono, dll.).
  ringLight: '#b83238',
  ringDark: '#e8c468',
  patColors: ['#d4353e', '#e8c362', '#fff7e6'],
  defs: OSH_DEFS,
  render(ctx) {
    const {
      at,
      s,
      absS,
      hCx,
      headRx,
      hTop,
      hMid,
      headScaleX,
      pitchPx,
      frontShift,
      frontScaleX,
      shoulderHalf,
      hatLagY,
      hatLagRot,
      propAng,
      backLagX,
      patActive,
      patElapsed,
      surgeEnv,
      still,
      reducedMotion,
      night,
      ears,
      buildBody,
    } = ctx
    const calm = still || reducedMotion

    const aura = `${drawNightBackdropStars(at, s, night)}<ellipse class="glow-add" cx="${f(120 - s * 8)}" cy="126" rx="136" ry="126" fill="url(#osh-halo)" opacity="${night ? '0.72' : '0.88'}"/>`
    const auraFloor = floorRing(night, '#b83238', '#e8c468')
    const headRimLight = night
      ? {
          stroke: '#f8e2b8',
          strokeWidth: 3.1,
          transform: `translate(${f(s >= 0 ? -1.8 : 1.8)} -0.6)`,
          opacity: f2(0.3 + surgeEnv * 0.1),
        }
      : null

    const obX = 120 - s * 28 + backLagX * 0.52
    const obY = 197 - pitchPx * 0.2
    const bowL = clamp(0.84 + s * 0.4, 0.56, 1.12)
    const bowR = clamp(0.84 - s * 0.4, 0.56, 1.12)
    const back = `<g transform="translate(${f(obX)} ${f(obY)})">
      <g transform="translate(-32 -3) scale(${f2(bowL)} 1)">
        <path d="M0 -6 C-16 -18 -32 -16 -36 -5 C-39 4 -24 14 0 8 Z" fill="url(#osh-crimson)" stroke="${INK}" stroke-width="2.8" ${RL}/>
        <path d="M-2 -2 C-15 -10 -28 -9 -31 -1 C-32 4 -21 10 -2 6 Z" fill="url(#osh-gold)" opacity="0.88"/>
        <path d="M-4 0 C-14 -6 -24 -5 -26 0 C-26 4 -17 7 -4 4 Z" fill="url(#osh-crimson-deep)"/>
        <path d="M-32 -2 Q-18 -6 -5 -2 M-30 5 Q-16 8 -4 5" fill="none" stroke="#f5dfa0" stroke-width="1.2" stroke-linecap="round" opacity="0.85"/>
      </g>
      <g transform="translate(32 -3) scale(${f2(bowR)} 1)">
        <path d="M0 -6 C16 -18 32 -16 36 -5 C39 4 24 14 0 8 Z" fill="url(#osh-crimson)" stroke="${INK}" stroke-width="2.8" ${RL}/>
        <path d="M2 -2 C15 -10 28 -9 31 -1 C32 4 21 10 2 6 Z" fill="url(#osh-gold)" opacity="0.88"/>
        <path d="M4 0 C14 -6 24 -5 26 0 C26 4 17 7 4 4 Z" fill="url(#osh-crimson-deep)"/>
        <path d="M32 -2 Q18 -6 5 -2 M30 5 Q16 8 4 5" fill="none" stroke="#f5dfa0" stroke-width="1.2" stroke-linecap="round" opacity="0.85"/>
      </g>
    </g>`

    const sil = makeRoundedSil(shoulderHalf, absS, 54)
    const body = buildBody(
      sil,
      `<path d="${sil}" fill="url(#osh-ivory)"/>
      <g transform="translate(${f(frontShift)} 0) translate(120 196) scale(${f2(frontScaleX)} 1) translate(-120 -196)">
        <path d="M62 180 C74 176 86 178 94 182 C88 186 74 188 60 186 Z" fill="url(#osh-gold-bright)" opacity="0.52"/>
        <path d="M178 179 C166 176 154 178 146 183 C153 187 166 188 180 185 Z" fill="url(#osh-gold-bright)" opacity="0.52"/>
        <path d="M54 209 C72 203 88 212 108 207 C126 203 146 213 166 207 C176 204 182 206 186 208 L188 226 H52 Z" fill="url(#osh-crimson)"/>
        <path d="M54 205.8 C72 200 88 208.6 108 204 C126 200.2 146 209.8 166 204 C176 201.2 182 203 186 205" fill="none" stroke="#e4be60" stroke-width="2.1" stroke-linecap="round"/>
        <path d="M54 209 C72 203 88 212 108 207 C126 203 146 213 166 207 C176 204 182 206 186 208" fill="none" stroke="#f7e2a4" stroke-width="1.45" stroke-linecap="round"/>
        <path d="M124 206 L127 224" stroke="#6d1118" stroke-width="1.3" opacity="0.6"/>
        ${goldCrane(96, 216.0, 0.96, -8, false)}
        ${goldCrane(146, 216.0, 0.94, 8, true)}
        ${umeFlower(86, 184, 0.96, '#c9242e', '#f5de98', -14)}
        ${umeFlower(153, 183, 0.92, '#c9242e', '#f5de98', 18)}
        ${umeFlower(120, 217.2, 0.68, '#fffcf4', '#e8c260', 10)}
        <circle cx="96" cy="180" r="1.25" fill="#d9ad44"/>
        <circle cx="143" cy="187" r="1.2" fill="#d9ad44"/>
        <path d="M88 168 L120 194 L152 168 Z" fill="url(#osh-crimson)"/>
        <circle cx="111" cy="176" r="1.15" fill="#f7e2a4" opacity="0.92"/>
        <circle cx="129" cy="176" r="1.15" fill="#f7e2a4" opacity="0.92"/>
        <circle cx="120" cy="183" r="1.2" fill="#f7e2a4" opacity="0.96"/>
        <path d="M148 169 L114 196 L122 196 L156 169 Z" fill="#f3e6cf" stroke="${INK}" stroke-width="1.65" ${RL}/>
        <path d="M145 170 L116 193" fill="none" stroke="#e4be60" stroke-width="2.25" stroke-linecap="round"/>
        <path d="M92 169 L126 196 L118 196 L84 169 Z" fill="#fffdf7" stroke="${INK}" stroke-width="1.75" ${RL}/>
        <path d="M95 170 L124 193" fill="none" stroke="#e4be60" stroke-width="2.35" stroke-linecap="round"/>
        <path d="M88.5 170 L119.5 194.5" fill="none" stroke="#c42630" stroke-width="1.8" stroke-linecap="round"/>
        <path d="M94 190.5 Q120 197 146 190.5 L144 196.5 Q120 201.5 96 196.5 Z" fill="url(#osh-gold-bright)" stroke="${INK}" stroke-width="1.25"/>
        <path d="M55 192.5 Q120 202.5 185 192.5 L186 206.5 Q120 216.5 54 206.5 Z" fill="url(#osh-crimson)" stroke="${INK}" stroke-width="2.15" ${RL}/>
        <path d="M57 194.8 Q120 204.5 183 194.8 M57 204.2 Q120 213.8 183 204.2" fill="none" stroke="#eac66a" stroke-width="1.55" opacity="0.96"/>
        <path d="M58 196.6 Q120 206.2 182 196.6 M58 202.4 Q120 212.0 182 202.4" fill="none" stroke="#f7e4ac" stroke-width="0.7" stroke-dasharray="2.6 2.2" opacity="0.82"/>
        <path d="M74 199 L79 196.6 L84 199 L79 201.4 Z M92 201 L97 198.6 L102 201 L97 203.4 Z M138 201 L143 198.6 L148 201 L143 203.4 Z M156 199 L161 196.6 L166 199 L161 201.4 Z" fill="none" stroke="#f2d68a" stroke-width="0.95" opacity="0.74" ${RL}/>
        <path d="M56 199.5 Q120 209.5 184 199.5" fill="none" stroke="${INK}" stroke-width="4.4" stroke-linecap="round"/>
        <path d="M56 199.5 Q120 209.5 184 199.5" fill="none" stroke="#fffdf6" stroke-width="2.6" stroke-linecap="round"/>
        <path d="M62 200.1 Q120 209.6 178 200.1" fill="none" stroke="#ddb44e" stroke-width="1.05" stroke-dasharray="3 3" stroke-linecap="round"/>
        <g transform="translate(120 204.4)">
          <path d="M-2.2 2.2 Q-7.2 7.4 -9.2 10.8 M2.2 2.2 Q7.2 7.4 9.2 10.8" fill="none" stroke="${INK}" stroke-width="2.4" stroke-linecap="round"/>
          <path d="M-2.2 2.2 Q-7.2 7.4 -9.2 10.8" fill="none" stroke="#fffdf6" stroke-width="1.25" stroke-linecap="round"/>
          <path d="M2.2 2.2 Q7.2 7.4 9.2 10.8" fill="none" stroke="#e9c568" stroke-width="1.25" stroke-linecap="round"/>
          <circle cx="-9.2" cy="11.0" r="1.25" fill="url(#osh-gold)" stroke="${INK}" stroke-width="0.65"/>
          <circle cx="9.2" cy="11.0" r="1.25" fill="#c9242e" stroke="${INK}" stroke-width="0.65"/>
          <circle cx="0" cy="0" r="4.9" fill="url(#osh-gold)" stroke="${INK}" stroke-width="1.6"/>
          <circle cx="0" cy="0" r="2.9" fill="url(#osh-crimson)" stroke="#f7e2a4" stroke-width="0.7"/>
          <circle cx="0" cy="0" r="1.15" fill="url(#osh-pearl)"/>
        </g>
      </g>`,
      '#7a4b3e',
      OSH_BODY_OPTS,
    )

    const earL = ears.find((e) => e.side === -1)
    const kzX = hCx - 33 * headScaleX + s * 14
    const kzY = crownYAt(kzX, hCx, headRx, hTop, hMid) + 2.0 + hatLagY * 0.24
    const kzScX = clamp(1 + s * 0.14, 0.82, 1.08)
    const kzRot = -18 + s * 6 + hatLagRot * 0.26
    const sSway1 = calm
      ? 0
      : Math.sin(at * 2.1) * 2.2 +
        propAng * 0.24 +
        (patActive ? Math.sin(patElapsed * 13) * 4.8 : 0)
    const sSway2 = calm
      ? 0
      : Math.sin(at * 2.1 - 0.8) * 2.8 +
        propAng * 0.3 +
        (patActive ? Math.sin(patElapsed * 13 - 0.6) * 5.6 : 0)

    const headBack = `<g>
      <g transform="translate(${f(kzX + 13 * kzScX)} ${f(kzY - 13)}) rotate(${f(kzRot + 34)}) scale(${f2(kzScX)} 1)">
        <path d="M0 0 L-14 -17 C-6.5 -23.5 6.5 -23.5 14 -17 Z" fill="url(#osh-gold-bright)" stroke="${INK}" stroke-width="2.15" ${RL}/>
        <path d="M-10.2 -12.6 C-4.2 -17 4.2 -17 10.2 -12.6" fill="none" stroke="#c9242e" stroke-width="2.3" stroke-linecap="round"/>
        <path d="M0 0 L-7.5 -19 M0 0 L0 -21 M0 0 L7.5 -19" fill="none" stroke="#9e6f18" stroke-width="0.85" opacity="0.72"/>
      </g>
      <g transform="translate(${f(kzX - 18 * kzScX)} ${f(kzY - 8)}) rotate(${f(kzRot - 40)})">
        <path d="M0 0 C-4 -5 -4.2 -12 0 -16 C4.2 -12 4 -5 0 0 Z" fill="url(#osh-gold)" stroke="${INK}" stroke-width="1.6" ${RL}/>
        <line x1="0" y1="-2" x2="0" y2="-12" stroke="#fff2c2" stroke-width="0.8"/>
      </g>
    </g>`

    const hatCastShadow = {
      d: `M${f(kzX - 24)} ${f(kzY + 6)} Q${f(kzX - 2)} ${f(kzY + 21)} ${f(kzX + 21)} ${f(kzY + 5)} Q${f(kzX)} ${f(kzY + 10)} ${f(kzX - 24)} ${f(kzY + 6)} Z`,
      opacity: '0.16',
    }

    const shBaseX = kzX - 18 * kzScX
    const shBaseY = kzY + 10
    const shTip1X = clamp((earL ? earL.ptL.x : shBaseX) - 10, shBaseX - 20, shBaseX - 10)
    const shTip2X = shTip1X + 9
    const headFront = `<g>
      ${shidareStrand(shBaseX - 2, shBaseY, shTip1X + sSway2 * 0.4, shBaseY + 34, ['url(#osh-crimson)', '#fffdf6', 'url(#osh-gold-bright)'], sSway2)}
      ${shidareStrand(shBaseX + 3, shBaseY + 3, shTip2X + sSway1 * 0.3, shBaseY + 25, ['#fffdf6', 'url(#osh-crimson)', '#fffdf6'], sSway1)}
      <g transform="translate(${f(kzX + 15 * kzScX)} ${f(kzY + 9)}) rotate(${f(kzRot + 18 + sSway1 * 0.55)})">
        <path d="M-2.2 0 L-3.2 8.2 L-1.0 9.6 L-0.4 0 Z" fill="url(#osh-gold-bright)" stroke="${INK}" stroke-width="0.9" ${RL}/>
        <path d="M0.6 0 L1.0 9.4 L3.0 10.6 L2.4 0 Z" fill="url(#osh-gold)" stroke="${INK}" stroke-width="0.9" ${RL}/>
      </g>
      <g transform="translate(${f(kzX)} ${f(kzY)}) scale(${f2(kzScX)} 1)">
        ${tsumamiRosette(17.5, -3.5, 0.62, kzRot + 24, '#fffdf6', 'url(#osh-gold-bright)', 5)}
        ${tsumamiRosette(-15.5, 5.5, 0.58, kzRot - 26, 'url(#osh-gold-bright)', 'url(#osh-crimson)', 5)}
        ${tsumamiRosette(0, 0, 1.08, kzRot, 'url(#osh-crimson)', '#fffdf6', 6)}
        <circle cx="12.2" cy="10.2" r="2.7" fill="url(#osh-pearl)" stroke="${INK}" stroke-width="1.15"/>
        <circle cx="19.2" cy="6.0" r="2.2" fill="url(#osh-crimson)" stroke="${INK}" stroke-width="1.0"/>
        <circle cx="-11.5" cy="-13.5" r="2.1" fill="url(#osh-gold-bright)" stroke="${INK}" stroke-width="1.0"/>
      </g>
    </g>`

    const leftArm = renderFurisodeArm(-1, ctx)
    const rightArm = renderFurisodeArm(1, ctx)

    const orbitBack = OSH_GLINTS.map(([gx, gy, ph, r]) => {
      const tw = calm ? 0.86 : 0.62 + 0.38 * Math.sin(at * 2.0 + ph)
      const yy = calm ? gy : gy + Math.sin(at * 1.2 + ph) * 3.5
      const xx = gx - s * 8
      return `<g transform="translate(${f(xx)} ${f(yy)}) scale(${f2(tw)})" opacity="${f2((night ? 0.82 : 0.66) * (0.88 + surgeEnv * 0.12))}">
        ${fourStar(0, 0, r, '#fae8b2', '#c8962e', 0.8, 0.92)}
      </g>`
    }).join('')

    // Kagami mochi kecil (jeruk daidai) terpisah bersih dari ujung ekor kucing & di dalam viewBox bawaan.
    const orbitFront = renderKagamiMochi(232 - s * 6, 222)

    return {
      aura,
      auraFloor,
      back,
      ...body,
      armOl: leftArm.ol + rightArm.ol,
      armFar: (leftArm.isFar ? leftArm.fill : '') + (rightArm.isFar ? rightArm.fill : ''),
      armNear:
        (!leftArm.isFar ? leftArm.fill + leftArm.seam : '') +
        (!rightArm.isFar ? rightArm.fill + rightArm.seam : ''),
      headBack,
      headFront,
      orbitBack,
      orbitFront,
      hatCastShadow,
      headRimLight,
    }
  },
}

export const BATCH_EVENT: Costume25DBatch = {
  oshogatsu,
}
