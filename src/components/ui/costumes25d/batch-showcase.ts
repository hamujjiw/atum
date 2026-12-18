import {
  INK,
  PAW_SHAPE,
  RL,
  clamp,
  drawNightBackdropStars,
  f,
  f2,
  floorRing,
  fourStar,
  lerp,
  renderPawFill,
} from './helpers'
import type {
  Costume25DBatch,
  Costume25DBodyOptions,
  Costume25DContext,
  Costume25DEntry,
  Costume25DSlots,
} from './types'

const SHOWCASE_BODY_OPTS: Costume25DBodyOptions = {
  neckOp: 0.26,
  rimBase: 0.07,
  rimAmp: 0.2,
  rimTop: 165,
  rimBot: 228,
}

const WIDE_SHOWCASE_VIEWBOX = '-40 -52 320 320'

const SAMURAI_TUBE =
  'M-10.2 -3.5 C-11.2 4.5 -10.8 9.2 -8.8 11.4 Q0 13.6 8.8 11.4 C10.8 9.2 11.2 4.5 10.2 -3.5 C9.4 -9.2 -9.4 -9.2 -10.2 -3.5 Z'
const SAMURAI_OPEN_EDGE = 'M-9.8 3 C-10.4 7.5 -9.8 10 -8.8 11.4 C-9.2 13.5 -8 18.8 0 19.8'
const SAMURAI_SODE_OUTER =
  'M-5.2 -6.8 Q4.2 -9.2 12.2 -3.4 L12.8 3.2 L12.2 8.2 Q4.2 5.4 -4.0 6.0 L-4.8 0.8 Z'

const SAMURAI_LACING_X = [-40, -24, -8, 8, 24, 40] as const
const SAMURAI_SUJI_K = [-0.46, -0.2, 0.2, 0.46] as const
const SAMURAI_MON_ANGLES = [0, 72, 144, 216, 288] as const

interface SakuraPetalSpec {
  readonly xBase: number
  readonly phase: number
  readonly speed: number
  readonly drift: number
  readonly sc: number
  readonly front: boolean
  readonly seed: number
}

const SAMURAI_PETALS: readonly SakuraPetalSpec[] = [
  { xBase: -102, phase: 0.05, speed: 0.11, drift: 18, sc: 1.0, front: true, seed: 0.8 },
  { xBase: 108, phase: 0.42, speed: 0.095, drift: 15, sc: 0.88, front: false, seed: 2.3 },
  { xBase: 26, phase: 0.76, speed: 0.12, drift: 14, sc: 0.82, front: false, seed: 4.1 },
]

const TSUYU_DROPS: readonly (readonly [number, number, number, number])[] = [
  [26, 48, 0.0, 0.92],
  [208, 62, 0.36, 0.86],
  [16, 134, 0.68, 0.82],
  [222, 146, 0.2, 0.88],
]

const TSUYU_BUTTON_Y = [188, 198.5, 208] as const

interface BubbleSpec {
  readonly xOff: number
  readonly phase: number
  readonly speed: number
  readonly r: number
  readonly seed: number
}

const DIVER_BUBBLES: readonly BubbleSpec[] = Array.from({ length: 8 }, (_, i) => ({
  xOff: (i % 2 === 0 ? -1 : 1) * (88 + ((i * 19) % 48)),
  phase: i / 8,
  speed: 0.22 + (i % 3) * 0.07,
  r: 3.5 + (i % 3) * 2.2,
  seed: i * 1.9,
}))

function renderSamuraiArm(side: -1 | 1, ctx: Costume25DContext, lift: number) {
  const { yawRad, s, absS, shoulderHalf, breath, patActive, patElapsed, palette } = ctx
  const cosA = Math.cos(yawRad + ((side === -1 ? -88 : 88) * Math.PI) / 180)
  const ax = 120 + side * (shoulderHalf - 2.0) + s * 1.4
  const ay = 182 + breath * 0.8 - Math.max(0, lift) * 0.05
  const wave = patActive
    ? side === -1
      ? 42 + Math.sin(patElapsed * 17) * 14
      : -42 - Math.sin(patElapsed * 17 + 0.5) * 14
    : side * (-breath * 2.4) - s * 3.5 - side * clamp(lift, -20, 86)
  const rot = (side === -1 ? 40 : -40) + wave
  const isNear = cosA > 0.06
  const isFar = cosA < -0.06
  const edgeOp = isNear ? clamp((cosA - 0.14) * 1.35, 0, 0.28) : 0
  const armShade = isFar ? clamp((-cosA - 0.04) * 0.45, 0, 0.14) : isNear ? 0.04 + absS * 0.1 : 0
  const tf = `translate(${f(ax)} ${f(ay)}) rotate(${f(rot)})${side === -1 ? ' scale(-1 1)' : ''}`

  const ol = `<g transform="${tf}"><path d="${PAW_SHAPE}" fill="none" stroke="${INK}" stroke-width="7.2" ${RL}/><path d="${SAMURAI_TUBE}" fill="none" stroke="${INK}" stroke-width="7.2" ${RL}/><path d="${SAMURAI_SODE_OUTER}" fill="none" stroke="${INK}" stroke-width="7.0" ${RL}/></g>`

  const cuffHtml = `<path d="M-9.3 8.4 Q0 10.4 9.3 8.4 L8.6 11.5 Q0 13.5 -8.6 11.5 Z" fill="#c42b31"/><path d="M-9.3 8.4 Q0 10.4 9.3 8.4" fill="none" stroke="#f7c852" stroke-width="1.5" ${RL}/><path d="M-8.6 11.5 Q0 13.5 8.6 11.5" fill="none" stroke="${INK}" stroke-width="1.2" ${RL}/>`

  const sodeHtml = `<path d="M-4.8 0.8 Q4.2 0.2 12.6 2.8 L12.2 8.0 Q4.2 5.2 -4.0 5.8 Z" fill="url(#sam-crimson)" stroke="${INK}" stroke-width="1.9" ${RL}/><path d="M-4.0 5.8 Q4.2 5.2 12.2 8.0" fill="none" stroke="#f7c852" stroke-width="1.4" ${RL}/><path d="M-5.2 -6.8 Q4.2 -9.2 12.2 -3.4 L12.6 2.4 Q4.2 -0.2 -4.8 0.6 Z" fill="url(#sam-navy)" stroke="${INK}" stroke-width="2.0" ${RL}/><path d="M-4.6 0.2 Q4.2 -0.5 12.3 2.0" fill="none" stroke="#f7c852" stroke-width="1.2" opacity="0.88" ${RL}/><path d="M0.8 -4.0 L1.2 4.2 M6.8 -2.8 L7.2 5.0" fill="none" stroke="#f7c852" stroke-width="1.15" opacity="0.8" stroke-linecap="round"/><path d="M-0.5 -5.8 Q5.0 -6.8 9.0 -3.4" fill="none" stroke="#ffffff" stroke-width="1.8" stroke-linecap="round" opacity="0.34"/>`

  const fill = `<g transform="${tf}">${renderPawFill(palette, side)}<circle cx="-1" cy="-2" r="10.2" fill="#23335a"/><path d="${SAMURAI_TUBE}" fill="#23335a"/>${cuffHtml}${armShade ? `<path d="${SAMURAI_TUBE}" fill="#0f172a" opacity="${f2(armShade)}"/>` : ''}${sodeHtml}${edgeOp > 0.04 ? `<path d="${SAMURAI_OPEN_EDGE}" fill="none" stroke="${INK}" stroke-width="1.8" ${RL} opacity="${f2(edgeOp)}"/>` : ''}</g>`

  const sx1 = 120 + side * (shoulderHalf - 9.5) + s * 1.4
  const sx2 = 120 + side * (shoulderHalf + 2.5) + s * 1.4
  const seam = `<path d="M${f(sx1)} 174 Q${f((sx1 + sx2) * 0.5 - side * 1.5)} 183.5 ${f(sx2)} 188" fill="none" stroke="#3b5284" stroke-width="1.2" stroke-linecap="round" opacity="0.28" />`
  return { isFar, ol, fill, seam }
}

function renderSamuraiArms(
  ctx: Costume25DContext,
): Pick<Costume25DSlots, 'armOl' | 'armFar' | 'armNear'> {
  const left = renderSamuraiArm(-1, ctx, ctx.armLiftL)
  const right = renderSamuraiArm(1, ctx, ctx.armLiftR)
  return {
    armOl: left.ol + right.ol,
    armFar: (left.isFar ? left.fill : '') + (right.isFar ? right.fill : ''),
    armNear:
      (!left.isFar ? left.fill + left.seam : '') + (!right.isFar ? right.fill + right.seam : ''),
  }
}

function sakuraBlossom(
  fx: number,
  fy: number,
  sc: number,
  rot: number,
  petalCol: string,
  innerCol: string,
  centerCol: string,
): string {
  let petals = ''
  for (let i = 0; i < 5; i += 1) {
    petals += `<g transform="rotate(${i * 72})"><path d="M0 -1 C-3.4 -3.2 -4.6 -7.8 -1.8 -9.6 Q0 -8.2 0 -7.6 Q0 -8.2 1.8 -9.6 C4.6 -7.8 3.4 -3.2 0 -1 Z" fill="${petalCol}" stroke="${INK}" stroke-width="1.45" ${RL}/><path d="M0 -2 C-1.4 -3.8 -1.8 -6.2 0 -7.0 C1.8 -6.2 1.4 -3.8 0 -2 Z" fill="${innerCol}" opacity="0.62"/></g>`
  }
  return `<g transform="translate(${f(fx)} ${f(fy)}) rotate(${f(rot)}) scale(${f2(sc)})">${petals}<circle cx="0" cy="0" r="2.9" fill="${centerCol}" stroke="${INK}" stroke-width="1.2"/><circle cx="-0.8" cy="-0.8" r="0.9" fill="#FFFFFF" opacity="0.85"/></g>`
}

function rainBootPath(bx: number, by: number): string {
  return `M${f(bx - 12)} ${f(by - 10)} H${f(bx + 12)} L${f(bx + 14)} ${f(by + 3)} C${f(bx + 14.5)} ${f(by + 8)} ${f(bx + 9)} ${f(by + 9.5)} ${f(bx)} ${f(by + 9.5)} C${f(bx - 9)} ${f(by + 9.5)} ${f(bx - 14.5)} ${f(by + 8)} ${f(bx - 14)} ${f(by + 3)} Z`
}

const samurai: Costume25DEntry = {
  id: 'samurai',
  ears: 'kabuto',
  hideAhoge: true,
  ringLight: '#c42b31',
  ringDark: '#f7c852',
  patColors: ['#F8A5B8', '#F7C852', '#FFD6E4'],
  defs: `
    <clipPath id="kabuto-clip"><path id="kabuto-clip-path" d="" /></clipPath>
    <linearGradient id="sam-navy" x1="25%" y1="0%" x2="75%" y2="100%">
      <stop offset="0%" stop-color="#384f84" />
      <stop offset="48%" stop-color="#23335a" />
      <stop offset="100%" stop-color="#15203b" />
    </linearGradient>
    <linearGradient id="sam-navy-deep" x1="0%" y1="0%" x2="0%" y2="100%">
      <stop offset="0%" stop-color="#24355e" />
      <stop offset="100%" stop-color="#111a30" />
    </linearGradient>
    <linearGradient id="sam-crimson" x1="0%" y1="0%" x2="0%" y2="100%">
      <stop offset="0%" stop-color="#e34549" />
      <stop offset="55%" stop-color="#c42b31" />
      <stop offset="100%" stop-color="#8f1a20" />
    </linearGradient>
    <linearGradient id="sam-gold" x1="20%" y1="0%" x2="80%" y2="100%">
      <stop offset="0%" stop-color="#fff4be" />
      <stop offset="42%" stop-color="#f7c852" />
      <stop offset="100%" stop-color="#c2821c" />
    </linearGradient>
    <radialGradient id="sam-halo" cx="50%" cy="50%" r="50%">
      <stop offset="0%" stop-color="#ffd9e5" stop-opacity="0.34" />
      <stop offset="58%" stop-color="#f7c852" stop-opacity="0.12" />
      <stop offset="100%" stop-color="#f7c852" stop-opacity="0" />
    </radialGradient>
  `,
  render(ctx) {
    const {
      at,
      s,
      absS,
      hCx,
      headRx,
      hTop,
      headYOff,
      pitchPx,
      frontShift,
      frontScaleX,
      shoulderHalf,
      hatLagY,
      hatLagRot,
      propAng,
      backLagX,
      surgeEnv,
      night,
      palette,
      ears,
      makeHeadPath,
      buildBody,
    } = ctx

    const aura = `${drawNightBackdropStars(at, s, night)}<ellipse class="glow-add" cx="${f(120 - s * 10)}" cy="122" rx="146" ry="134" fill="url(#sam-halo)" opacity="${night ? '0.68' : '0.88'}"/>`
    const auraFloor = floorRing(night, '#c42b31', '#f7c852')

    const kx = -s * 22 + backLagX * 0.8
    const kRot = -28 + propAng * 0.18 + Math.sin(at * 1.4) * 0.7
    const back = `<g transform="translate(${f(120 + kx)} ${f(176 - pitchPx * 0.32)}) rotate(${f(kRot)})">
      <path d="M-80 -4.6 H102 V4.6 H-80 C-85.5 4.6 -88.5 2.2 -88.5 0 C-88.5 -2.2 -85.5 -4.6 -80 -4.6 Z" fill="url(#sam-navy-deep)" stroke="${INK}" stroke-width="3.2" ${RL}/>
      <path d="M-76 -1.8 H94" fill="none" stroke="#93b4f0" stroke-width="1.4" stroke-linecap="round" opacity="0.34"/>
      <path d="M-80 -4.6 H-72 V4.6 H-80 C-85 4.6 -88 2.2 -88 0 C-88 -2.2 -85 -4.6 -80 -4.6 Z" fill="url(#sam-gold)" stroke="${INK}" stroke-width="2.0" ${RL}/>
      <rect x="-64" y="-5.2" width="11" height="10.4" rx="2.2" fill="url(#sam-crimson)" stroke="${INK}" stroke-width="1.7"/>
      <path d="M-58 5 Q-55 9 ${f(-52 - propAng * 0.16)} 13 M-60 5 Q-64 9 ${f(-67 - propAng * 0.16)} 12" fill="none" stroke="#d63638" stroke-width="2.4" stroke-linecap="round"/>
      <rect x="95" y="-5.2" width="7" height="10.4" rx="1.6" fill="url(#sam-gold)" stroke="${INK}" stroke-width="1.8"/>
      <ellipse cx="105" cy="0" rx="5.2" ry="12.5" fill="url(#sam-gold)" stroke="${INK}" stroke-width="2.8"/>
      <ellipse cx="105" cy="0" rx="1.8" ry="6.2" fill="#8f5d10" opacity="0.45"/>
      <rect x="109" y="-4.8" width="27" height="9.6" rx="3.4" fill="url(#sam-crimson)" stroke="${INK}" stroke-width="2.8"/>
      <path d="M114 0 L117.5 -3 L121 0 L117.5 3 Z M122 0 L125.5 -3 L129 0 L125.5 3 Z" fill="#fff7e2" stroke="${INK}" stroke-width="0.9"/>
      <path d="M133 -5 H138 C141 -5 142.5 -2.5 142.5 0 C142.5 2.5 141 5 138 5 H133 Z" fill="url(#sam-gold)" stroke="${INK}" stroke-width="2.2"/>
      <g transform="translate(142 1) rotate(${f(28 + propAng * 0.55 + Math.sin(at * 2.2) * 3)})">
        <path d="M0 0 Q4 8 2 15" fill="none" stroke="#e34549" stroke-width="2.6" stroke-linecap="round"/>
        <circle cx="2" cy="16" r="2.2" fill="#f7c852" stroke="${INK}" stroke-width="1.2"/>
      </g>
    </g>`

    const bW = shoulderHalf
    const hemW = 55 * (1 - 0.1 * absS)
    const sil = `M${f(120 - bW)} 172 C${f(120 - bW - 2)} 190 ${f(120 - hemW)} 204 ${f(120 - hemW + 1)} 214 C${f(120 - hemW + 2)} 220 ${f(120 - 22)} 222 ${f(120 - 15)} 221 Q120 218 ${f(120 + 15)} 221 C${f(120 + 22)} 222 ${f(120 + hemW - 2)} 220 ${f(120 + hemW - 1)} 214 C${f(120 + hemW)} 204 ${f(120 + bW + 2)} 190 ${f(120 + bW)} 172 Z`
    const lacing = SAMURAI_LACING_X.map((dx) => {
      const cy = 191 + (1 - Math.abs(dx) / 56) * 4
      return `<line x1="${120 + dx}" y1="${f(cy - 3)}" x2="${120 + dx}" y2="${f(cy + 2)}" stroke="#e34549" stroke-width="2.4" stroke-linecap="round"/><line x1="${120 + dx}" y1="${f(cy + 6.5)}" x2="${120 + dx}" y2="${f(cy + 11)}" stroke="#f7c852" stroke-width="2.0" stroke-linecap="round" opacity="0.9"/>`
    }).join('')

    const body = buildBody(
      sil,
      `<path d="${sil}" fill="url(#sam-navy)"/>
      <g transform="translate(${f(frontShift)} 0) translate(120 196) scale(${f2(frontScaleX)} 1) translate(-120 -196)">
        <path d="M58 185 Q120 193 182 185 L182 195 Q120 203 58 195 Z" fill="url(#sam-navy)" stroke="${INK}" stroke-width="1.6"/>
        <path d="M62 187 Q120 194.5 178 187" fill="none" stroke="#6d8ac4" stroke-width="1.3" opacity="0.48"/>
        <path d="M56 194 Q120 202 184 194 L184 205 Q120 213 56 205 Z" fill="url(#sam-navy-deep)" stroke="${INK}" stroke-width="1.6"/>
        <path d="M62 196 Q120 203.5 178 196" fill="none" stroke="#6d8ac4" stroke-width="1.3" opacity="0.42"/>
        ${lacing}
        <path d="M90 169 L120 190 L150 169 L140 169 L120 183 L100 169 Z" fill="#fff8eb" stroke="${INK}" stroke-width="1.9" ${RL}/>
        <path d="M96 170 L120 186 L144 170" fill="none" stroke="#c42b31" stroke-width="3.2" ${RL}/>
        <path d="M58 208 Q120 216 182 208 L184 224 H56 Z" fill="url(#sam-navy-deep)" stroke="${INK}" stroke-width="1.6"/>
        <path d="M99 211 L96 224 M141 211 L144 224" stroke="${INK}" stroke-width="2.2" stroke-linecap="round"/>
        <path d="M64 218 Q82 221 98 221 M104 219 Q120 221 136 219 M142 221 Q158 221 176 218" fill="none" stroke="#e34549" stroke-width="2.4" stroke-linecap="round"/>
        <path d="M64 220.6 Q120 225 176 220.6" fill="none" stroke="#f7c852" stroke-width="1.4"/>
        <path d="M54 202 Q120 211 186 202 L187 211 Q120 219 53 211 Z" fill="url(#sam-crimson)" stroke="${INK}" stroke-width="2.1" ${RL}/>
        <path d="M56 203.8 Q120 212.5 184 203.8 M56 209.4 Q120 217.5 184 209.4" fill="none" stroke="#f7c852" stroke-width="1.35" opacity="0.92"/>
        <g transform="translate(120 186)">
          <g transform="rotate(${f(propAng * 0.25)})">
            <path d="M-2 3 Q-8 10 -10 15 M2 3 Q8 10 10 15" fill="none" stroke="#e34549" stroke-width="2.8" stroke-linecap="round"/>
            <circle cx="-10" cy="15.5" r="1.9" fill="#f7c852" stroke="${INK}" stroke-width="1"/>
            <circle cx="10" cy="15.5" r="1.9" fill="#f7c852" stroke="${INK}" stroke-width="1"/>
          </g>
          <path d="M0 0 C-7 -7 -16 -4 -13.5 2.2 C-11.2 7.2 -4.5 5 0 0 Z" fill="url(#sam-crimson)" stroke="${INK}" stroke-width="1.8" ${RL}/>
          <path d="M0 0 C7 -7 16 -4 13.5 2.2 C11.2 7.2 4.5 5 0 0 Z" fill="url(#sam-crimson)" stroke="${INK}" stroke-width="1.8" ${RL}/>
          <circle cx="0" cy="0" r="3.4" fill="url(#sam-gold)" stroke="${INK}" stroke-width="1.6"/>
        </g>
        <rect x="112.5" y="206.5" width="15" height="8.5" rx="3.4" fill="url(#sam-gold)" stroke="${INK}" stroke-width="1.7"/>
        <circle cx="120" cy="210.7" r="2.2" fill="#c42b31"/>
      </g>`,
      '#0d1528',
      SHOWCASE_BODY_OPTS,
    )

    const hx = hCx
    const hy = 122 + headYOff + pitchPx * 0.25
    const shX = hx - s * 5.5
    const sR1 = headRx + 10
    const sR2 = headRx + 15.5
    const sR3 = headRx + 19.5
    const shikoroOuter = `M${f(shX - headRx - 2)} ${f(hy - 20)} C${f(shX - sR2 - 2)} ${f(hy + 6)} ${f(shX - sR3 - 3)} ${f(hy + 32)} ${f(shX - sR3 + 4)} ${f(hy + 45)} C${f(shX - sR3 + 16)} ${f(hy + 55)} ${f(shX - 52)} ${f(hy + 52)} ${f(shX)} ${f(hy + 51)} C${f(shX + 52)} ${f(hy + 52)} ${f(shX + sR3 - 16)} ${f(hy + 55)} ${f(shX + sR3 - 4)} ${f(hy + 45)} C${f(shX + sR3 + 3)} ${f(hy + 32)} ${f(shX + sR2 + 2)} ${f(hy + 6)} ${f(shX + headRx + 2)} ${f(hy - 20)} Z`
    const shTier2 = `M${f(shX - headRx - 3)} ${f(hy - 20)} C${f(shX - sR1 - 3)} ${f(hy + 2)} ${f(shX - sR2 - 2)} ${f(hy + 20)} ${f(shX - sR2 + 3)} ${f(hy + 30)} Q${f(shX)} ${f(hy + 42)} ${f(shX + sR2 - 3)} ${f(hy + 30)} C${f(shX + sR2 + 2)} ${f(hy + 20)} ${f(shX + sR1 + 3)} ${f(hy + 2)} ${f(shX + headRx + 3)} ${f(hy - 20)} Z`
    const shTier1 = `M${f(shX - headRx - 2)} ${f(hy - 20)} C${f(shX - sR1 - 1)} ${f(hy - 4)} ${f(shX - sR1 - 2)} ${f(hy + 8)} ${f(shX - sR1 + 3)} ${f(hy + 15)} Q${f(shX)} ${f(hy + 28)} ${f(shX + sR1 - 3)} ${f(hy + 15)} C${f(shX + sR1 + 2)} ${f(hy + 8)} ${f(shX + sR1 + 1)} ${f(hy - 4)} ${f(shX + headRx + 2)} ${f(hy - 20)} Z`

    const hoodBackOl = `<path d="${shikoroOuter}" fill="none" stroke="${INK}" stroke-width="7.2" ${RL}/>`
    const headBack = `
      <path d="${shikoroOuter}" fill="url(#sam-navy-deep)"/>
      <path d="M${f(shX - sR3 + 5)} ${f(hy + 42)} C${f(shX - sR3 + 16)} ${f(hy + 51)} ${f(shX - 50)} ${f(hy + 49)} ${f(shX)} ${f(hy + 48)} C${f(shX + 50)} ${f(hy + 49)} ${f(shX + sR3 - 16)} ${f(hy + 51)} ${f(shX + sR3 - 5)} ${f(hy + 42)}" fill="none" stroke="#f7c852" stroke-width="2.0" ${RL}/>
      <path d="${shTier2}" fill="url(#sam-crimson)" stroke="${INK}" stroke-width="2.2" ${RL}/>
      <path d="${shTier1}" fill="url(#sam-navy)" stroke="${INK}" stroke-width="2.2" ${RL}/>
      <path d="M${f(shX - sR1 + 1)} ${f(hy + 8)} L${f(shX - sR2 + 2)} ${f(hy + 24)} M${f(shX - sR2 + 3)} ${f(hy + 32)} L${f(shX - sR3 + 5)} ${f(hy + 42)} M${f(shX + sR1 - 1)} ${f(hy + 8)} L${f(shX + sR2 - 2)} ${f(hy + 24)} M${f(shX + sR2 - 3)} ${f(hy + 32)} L${f(shX + sR3 - 5)} ${f(hy + 42)}" fill="none" stroke="#f7c852" stroke-width="1.5" stroke-linecap="round" opacity="0.72"/>
      <path d="${makeHeadPath(0)}" fill="none" stroke="${INK}" stroke-width="7.2" ${RL}/>`

    const dY = hatLagY * 0.35
    const dRx = headRx + 5.2
    const dTop = hTop - 12 + dY
    const dRimSide = 104 + headYOff + pitchPx * 0.28 + dY
    const dRimMid = 91 + headYOff + pitchPx * 0.3 + dY
    const domeD = `M${f(hx - dRx)} ${f(dRimSide)} C${f(hx - dRx - 2)} ${f(dTop + 26)} ${f(hx - dRx * 0.56)} ${f(dTop)} ${f(hx)} ${f(dTop)} C${f(hx + dRx * 0.56)} ${f(dTop)} ${f(hx + dRx + 2)} ${f(dTop + 26)} ${f(hx + dRx)} ${f(dRimSide)} Q${f(hx + s * 10)} ${f(dRimMid - 4)} ${f(hx - dRx)} ${f(dRimSide)} Z`

    const hatCastShadow = {
      d: `M${f(hx - headRx - 2)} ${f(dRimSide - 4)} Q${f(hx + s * 10)} ${f(dRimMid - 10)} ${f(hx + headRx + 2)} ${f(dRimSide - 4)} L${f(hx + headRx + 2)} ${f(dRimSide + 6)} Q${f(hx + s * 10)} ${f(dRimMid + 6)} ${f(hx - headRx - 2)} ${f(dRimSide + 6)} Z`,
      opacity: '0.24',
    }

    const suji = SAMURAI_SUJI_K.map((k) => {
      const sx = hx + k * dRx * 1.15 + s * 16
      return `<path d="M${f(hx + s * 8)} ${f(dTop + 1)} Q${f(sx)} ${f(dTop + 26)} ${f(sx + k * 14)} ${f(dRimSide + 2)}" fill="none" stroke="#10182e" stroke-width="1.6" opacity="0.46"/>`
    }).join('')

    const tipRound = palette.foldedEars ? 0.7 : 0.84
    const earNotches = ears
      .map((er) => {
        const midBx = (er.ptL.x + er.ptR.x) * 0.5
        const midBy = (er.ptL.y + er.ptR.y) * 0.5
        const tLx = lerp(er.ptL.x, er.tip.x, tipRound)
        const tLy = lerp(er.ptL.y, er.tip.y, tipRound)
        const tRx = lerp(er.ptR.x, er.tip.x, tipRound)
        const tRy = lerp(er.ptR.y, er.tip.y, tipRound)
        const rimArc = `M${f(er.ptL.x)} ${f(er.ptL.y)} L${f(tLx)} ${f(tLy)} Q${f(er.tip.x)} ${f(er.tip.y)} ${f(tRx)} ${f(tRy)} L${f(er.ptR.x)} ${f(er.ptR.y)}`
        const earFill = er.side < 0 ? palette.earL : palette.earR
        const inner = er.innerPath
          ? `<g clip-path="url(#ear-clip-${er.idx})"><path d="${er.innerPath}" fill="#F4B5C0"/></g>`
          : ''
        return `<g>
          <path d="M${f(er.ptL.x)} ${f(er.ptL.y)} Q${f(midBx)} ${f(midBy + 7)} ${f(er.ptR.x)} ${f(er.ptR.y)}" fill="none" stroke="#10182e" stroke-width="6.5" stroke-linecap="round"/>
          <path d="${er.outerPath}" fill="${earFill}"/>
          ${inner}
          <path d="${rimArc}" fill="none" stroke="${INK}" stroke-width="3.2" ${RL}/>
          <path d="M${f(er.ptL.x)} ${f(er.ptL.y + 0.5)} Q${f(midBx)} ${f(midBy + 6)} ${f(er.ptR.x)} ${f(er.ptR.y + 0.5)}" fill="none" stroke="${INK}" stroke-width="4.4" stroke-linecap="round"/>
          <path d="M${f(er.ptL.x)} ${f(er.ptL.y + 0.5)} Q${f(midBx)} ${f(midBy + 6)} ${f(er.ptR.x)} ${f(er.ptR.y + 0.5)}" fill="none" stroke="#f7c852" stroke-width="2.0" stroke-linecap="round"/>
        </g>`
      })
      .join('')

    const fukL = clamp(1 - s * 0.45, 0.56, 1.15)
    const fukR = clamp(1 + s * 0.45, 0.56, 1.15)
    const drawFuk = (side: -1 | 1, scX: number) =>
      `<g transform="translate(${f(hx + side * (dRx - 2))} ${f(dRimSide + 1)}) scale(${f2(side * scX)} 1)">
        <path d="M-2 -4 C10 -3 16 10 9 23 C5 27 -2 24 -4 16 Z" fill="url(#sam-navy)" stroke="${INK}" stroke-width="2.8" ${RL}/>
        <path d="M1 0 C8 1 11 10 6.5 18.5" fill="none" stroke="#f7c852" stroke-width="1.6" stroke-linecap="round"/>
        <circle cx="4" cy="10" r="2.8" fill="url(#sam-crimson)" stroke="${INK}" stroke-width="1.1"/>
      </g>`

    const cx = hx + s * 22
    const cy = 72 + headYOff + pitchPx * 0.28 + dY * 1.15
    const cRot = s * 5 + hatLagRot * 0.28
    const monDots = SAMURAI_MON_ANGLES.map(
      (a) =>
        `<circle cx="${f2(Math.sin((a * Math.PI) / 180) * 4.4)}" cy="${f2(-1 - Math.cos((a * Math.PI) / 180) * 4.4)}" r="1.35" fill="#f7c852"/>`,
    ).join('')

    const headFront = `
      <g clip-path="url(#kabuto-clip)">
        <path d="${domeD}" fill="url(#sam-navy)"/>
        ${suji}
        <path d="M${f(hx - 48 + s * 14)} ${f(dTop + 18)} Q${f(hx - 20 + s * 12)} ${f(dTop + 6)} ${f(hx + 10 + s * 10)} ${f(dTop + 11)}" fill="none" stroke="#ffffff" stroke-width="5.5" stroke-linecap="round" opacity="0.28"/>
        <path d="M${f(hx - 58 + s * 14)} ${f(dTop + 34)} Q${f(hx - 54 + s * 14)} ${f(dTop + 26)} ${f(hx - 48 + s * 14)} ${f(dTop + 23)}" fill="none" stroke="#ffffff" stroke-width="3.6" stroke-linecap="round" opacity="0.20"/>
      </g>
      <path d="${domeD}" fill="none" stroke="${INK}" stroke-width="3.4" ${RL}/>
      <ellipse cx="${f(hx + s * 8)}" cy="${f(dTop + 1.5)}" rx="7.5" ry="3.2" fill="url(#sam-gold)" stroke="${INK}" stroke-width="2.0"/>
      <path d="M${f(hx - dRx - 1)} ${f(dRimSide)} Q${f(hx + s * 10)} ${f(dRimMid - 5)} ${f(hx + dRx + 1)} ${f(dRimSide)} L${f(hx + dRx - 3)} ${f(dRimSide + 7.5)} Q${f(hx + s * 10)} ${f(dRimMid + 3)} ${f(hx - dRx + 3)} ${f(dRimSide + 7.5)} Z" fill="url(#sam-crimson)" stroke="${INK}" stroke-width="2.6" ${RL}/>
      <path d="M${f(hx - dRx + 4)} ${f(dRimSide + 6.5)} Q${f(hx + s * 10)} ${f(dRimMid + 2)} ${f(hx + dRx - 4)} ${f(dRimSide + 6.5)}" fill="none" stroke="#f7c852" stroke-width="1.6" stroke-linecap="round"/>
      ${earNotches}
      ${drawFuk(-1, fukL)}
      ${drawFuk(1, fukR)}
      <g transform="translate(${f(cx)} ${f(cy)}) rotate(${f(cRot)}) scale(${f2(frontScaleX)} 1)">
        <path d="M0 5 C-14 5 -29 -6 -39 -23 C-47 -37 -45 -54 -30 -63 C-34 -50 -31 -37 -22 -26 C-14 -16 -6 -12 0 -11 C6 -12 14 -16 22 -26 C31 -37 34 -50 30 -63 C45 -54 47 -37 39 -23 C29 -6 14 5 0 5 Z" fill="url(#sam-gold)" stroke="${INK}" stroke-width="2.9" ${RL}/>
        <path d="M-8 -3 C-20 -7 -30 -18 -36 -31 C-40 -40 -39 -49 -34 -56" fill="none" stroke="#fff9d6" stroke-width="1.9" stroke-linecap="round" opacity="0.82"/>
        <path d="M8 -3 C20 -7 30 -18 36 -31 C40 -40 39 -49 34 -56" fill="none" stroke="#fff9d6" stroke-width="1.9" stroke-linecap="round" opacity="0.62"/>
        <circle cx="0" cy="-1" r="10.2" fill="url(#sam-crimson)" stroke="${INK}" stroke-width="2.4"/>
        <circle cx="0" cy="-1" r="7.8" fill="none" stroke="#f7c852" stroke-width="1.4"/>
        <circle cx="0" cy="-1" r="2.2" fill="#fff4be"/>
        ${monDots}
      </g>`

    let orbitBack = ''
    let orbitFront = ''
    for (const p of SAMURAI_PETALS) {
      const u = (p.phase + at * p.speed * (1 + surgeEnv * 0.25)) % 1
      const px = 120 + p.xBase + Math.sin(at * 1.1 + p.seed) * p.drift - u * 26
      const py = -54 + u * 286
      const rot = at * 38 + p.seed * 60
      const op = Math.sin(u * Math.PI) * 0.72
      const html = `<g transform="translate(${f(px)} ${f(py)}) rotate(${f(rot)}) scale(${f2(p.sc)})" opacity="${f2(op)}"><path d="M0 -4.5 C3.4 -4.2 5.2 -0.6 3.6 2.6 C2.2 5.0 0 5.4 0 5.4 C0 5.4 -2.2 5.0 -3.6 2.6 C-5.2 -0.6 -3.4 -4.2 0 -4.5 Z" fill="#ffd6e4" stroke="#d97a98" stroke-width="0.9"/><path d="M0 -4.4 L0 -1.6" stroke="#d97a98" stroke-width="0.7" stroke-linecap="round"/></g>`
      if (p.front) orbitFront += html
      else orbitBack += html
    }

    return {
      aura,
      auraFloor,
      back,
      ...body,
      ...renderSamuraiArms(ctx),
      hoodBackOl,
      headBack,
      headFront,
      orbitBack,
      orbitFront,
      hatCastShadow,
      clipPaths: { 'kabuto-clip-path': domeD },
    }
  },
}

const tsuyu: Costume25DEntry = {
  id: 'tsuyu',
  ears: 'hide',
  ringLight: '#38a3d8',
  ringDark: '#7dd3fc',
  patColors: ['#7DD3FC', '#FFE074', '#8CE3B8'],
  sleeve: {
    sleeve: '#ffd24c',
    weld: '#ffd24c',
    cuff: '#96e4bc',
    trim: '#63c494',
    trimW: 1.5,
    shade: '#9e680c',
    seam: '#d49415',
    seamOpacity: 0.6,
    sleeveExtra:
      '<path d="M4.6 -3.8 Q6.2 0.8 5.2 5.2" fill="none" stroke="#FFFFFF" stroke-width="2.6" stroke-linecap="round" opacity="0.52"/>',
  },
  defs: `
    <linearGradient id="tsuyu-coat" x1="20%" y1="0%" x2="80%" y2="100%">
      <stop offset="0%" stop-color="#ffe582" />
      <stop offset="48%" stop-color="#ffd24c" />
      <stop offset="100%" stop-color="#f0b122" />
    </linearGradient>
    <linearGradient id="tsuyu-hood" x1="22%" y1="0%" x2="78%" y2="100%">
      <stop offset="0%" stop-color="#ffe88c" />
      <stop offset="50%" stop-color="#ffd24c" />
      <stop offset="100%" stop-color="#eda91b" />
    </linearGradient>
    <linearGradient id="tsuyu-mint" x1="0%" y1="0%" x2="0%" y2="100%">
      <stop offset="0%" stop-color="#baf4d6" />
      <stop offset="100%" stop-color="#76d8a8" />
    </linearGradient>
  `,
  render(ctx) {
    const {
      at,
      s,
      absS,
      hCx,
      headRx,
      hBot,
      headYOff,
      headScaleX,
      pitchPx,
      frontShift,
      frontScaleX,
      shoulderHalf,
      hatLagY,
      propAng,
      backLagX,
      patActive,
      patElapsed,
      night,
      makeHeadPath,
      buildBody,
    } = ctx

    const aura = drawNightBackdropStars(at, s, night)
    const r1 = (at * 0.35) % 1
    const r2 = (at * 0.35 + 0.5) % 1
    const auraFloor = `
      <ellipse cx="120" cy="224" rx="74" ry="8.5" fill="${night ? '#38bdf8' : '#7dd3fc'}" opacity="${night ? '0.14' : '0.18'}"/>
      <ellipse cx="120" cy="224" rx="${f(58 + r1 * 40)}" ry="${f(7 + r1 * 5)}" fill="none" stroke="${night ? '#7dd3fc' : '#38a3d8'}" stroke-width="1.3" opacity="${f2((1 - r1) * 0.34)}"/>
      <ellipse cx="120" cy="224" rx="${f(58 + r2 * 40)}" ry="${f(7 + r2 * 5)}" fill="none" stroke="${night ? '#7dd3fc' : '#38a3d8'}" stroke-width="1.3" opacity="${f2((1 - r2) * 0.28)}"/>`

    const ux = -s * 10 + backLagX * 0.45
    const back = TSUYU_DROPS.map(([dx, dy, ph, sc]) => {
      const u = (ph + at * 0.28) % 1
      const op = Math.sin(u * Math.PI) * 0.78
      const yy = dy + u * 26
      return `<g transform="translate(${f(dx + ux)} ${f(yy)}) scale(${f2(sc)})" opacity="${f2(op)}"><path d="M0 -6.2 C3.4 -1.4 4.4 2.4 0 5.0 C-4.4 2.4 -3.4 -1.4 0 -6.2 Z" fill="${night ? '#bae6fd' : '#e0f4ff'}" stroke="${night ? '#7dd3fc' : '#5aa9df'}" stroke-width="1.35"/><circle cx="-1.1" cy="0.5" r="1.2" fill="#ffffff"/></g>`
    }).join('')

    const bootLX = 120 - 22 * frontScaleX + frontShift * 0.52
    const bootRX = 120 + 22 * frontScaleX + frontShift * 0.52
    const bootLift = patActive ? Math.sin(patElapsed * 15) * 1.5 : 0
    const bLD = rainBootPath(bootLX, 215 + bootLift)
    const bRD = rainBootPath(bootRX, 215 - bootLift)
    const bootOl = `<path d="${bLD}" fill="none" stroke="${INK}" stroke-width="7.2" ${RL}/><path d="${bRD}" fill="none" stroke="${INK}" stroke-width="7.2" ${RL}/>`
    const drawBoot = (bx: number, by: number, d: string) =>
      `<g><path d="${d}" fill="url(#tsuyu-coat)"/><path d="M${f(bx - 13.4)} ${f(by + 4.5)} Q${f(bx)} ${f(by + 6.5)} ${f(bx + 13.4)} ${f(by + 4.5)} L${f(bx + 12.6)} ${f(by + 8.0)} Q${f(bx)} ${f(by + 10.2)} ${f(bx - 12.6)} ${f(by + 8.0)} Z" fill="#fffdf7" stroke="${INK}" stroke-width="1.3"/><ellipse cx="${f(bx - 4.5)}" cy="${f(by + 0.5)}" rx="3.2" ry="1.8" fill="#ffffff" opacity="0.65" transform="rotate(-18 ${f(bx - 4.5)} ${f(by + 0.5)})"/></g>`
    const bodyUnder = drawBoot(bootLX, 215 + bootLift, bLD) + drawBoot(bootRX, 215 - bootLift, bRD)

    const bW = shoulderHalf
    const hemW = 60 * (1 - 0.1 * absS)
    const sil = `M${f(120 - bW)} 172 C${f(120 - bW - 2)} 190 ${f(120 - hemW - 1)} 203 ${f(120 - hemW)} 211 Q120 218.5 ${f(120 + hemW)} 211 C${f(120 + hemW + 1)} 203 ${f(120 + bW + 2)} 190 ${f(120 + bW)} 172 Z`
    const teruBob = patActive ? Math.sin(patElapsed * 16) * 2.2 : Math.sin(at * 2.4) * 0.8
    const buttons = TSUYU_BUTTON_Y.map(
      (by) =>
        `<circle cx="120" cy="${by}" r="3.4" fill="#fffdf7" stroke="${INK}" stroke-width="1.7"/><circle cx="119" cy="${by - 1}" r="1.0" fill="#ffe89e"/>`,
    ).join('')

    const body = buildBody(
      sil,
      `<path d="${sil}" fill="url(#tsuyu-coat)"/>
      <path d="M${f(120 - 34 + s * 10)} 178 Q${f(120 - 40 + s * 10)} 195 ${f(120 - 44 + s * 10)} 208" fill="none" stroke="#ffffff" stroke-width="5.2" stroke-linecap="round" opacity="0.42"/>
      <g transform="translate(${f(frontShift)} 0) translate(120 196) scale(${f2(frontScaleX)} 1) translate(-120 -196)">
        <path d="M54 209 Q120 217 186 209 L186 218 Q120 225 54 218 Z" fill="url(#tsuyu-mint)" opacity="0.92"/>
        <path d="M56 210.2 Q120 217.8 184 210.2" fill="none" stroke="#53b888" stroke-width="1.4"/>
        <rect x="114.5" y="170" width="11" height="47" fill="#f5be2c" opacity="0.55"/>
        <path d="M114.5 170 V216 M125.5 170 V216" stroke="#c98812" stroke-width="1.2" opacity="0.65"/>
        ${buttons}
        <path d="M84 196 H103 C104 205 100 209 93.5 209 C87 209 83 205 84 196 Z" fill="#ffe070" stroke="${INK}" stroke-width="1.9" ${RL}/>
        <path d="M82.5 196 Q93.5 198.5 104.5 196" fill="none" stroke="#76d8a8" stroke-width="2.6" stroke-linecap="round"/>
        <g transform="translate(148 ${f(192 + teruBob)}) rotate(${f(6 + propAng * 0.18)})">
          <path d="M-5.5 2 L-7 10 H7 L5.5 2 Z" fill="#ffffff" stroke="${INK}" stroke-width="1.5"/>
          <circle cx="0" cy="-2.2" r="6.2" fill="#ffffff" stroke="${INK}" stroke-width="1.7"/>
          <path d="M-4.6 3.0 Q0 4.6 4.6 3.0" fill="none" stroke="#f06b7e" stroke-width="2.0" stroke-linecap="round"/>
          <circle cx="-2.0" cy="-2.5" r="0.95" fill="${INK}"/>
          <circle cx="2.0" cy="-2.5" r="0.95" fill="${INK}"/>
          <path d="M-1.2 -0.5 Q0 0.7 1.2 -0.5" fill="none" stroke="${INK}" stroke-width="0.95" stroke-linecap="round"/>
          <circle cx="-3.6" cy="-1.2" r="1.1" fill="#ff9eb5" opacity="0.72"/>
          <circle cx="3.6" cy="-1.2" r="1.1" fill="#ff9eb5" opacity="0.72"/>
        </g>
        <path d="M137 196 H156 C157 205 153 209 146.5 209 C140 209 136 205 137 196 Z" fill="#ffe070" stroke="${INK}" stroke-width="1.9" ${RL}/>
        <path d="M135.5 196 Q146.5 198.5 157.5 196" fill="none" stroke="#76d8a8" stroke-width="2.6" stroke-linecap="round"/>
      </g>`,
      '#8c5a0a',
      { ...SHOWCASE_BODY_OPTS, extraOl: bootOl },
    )

    const hx = hCx
    const hy = 122 + headYOff + pitchPx * 0.25
    const hoodRx = headRx + 14.5
    const hoodD = `M${f(hx - hoodRx)} ${f(hy + 1)} C${f(hx - hoodRx)} ${f(hy - 51)} ${f(hx - hoodRx * 0.56)} ${f(hy - 80)} ${f(hx)} ${f(hy - 80)} C${f(hx + hoodRx * 0.56)} ${f(hy - 80)} ${f(hx + hoodRx)} ${f(hy - 51)} ${f(hx + hoodRx)} ${f(hy + 1)} C${f(hx + hoodRx)} ${f(hy + 46)} ${f(hx + hoodRx * 0.62)} ${f(hy + 59)} ${f(hx)} ${f(hy + 59)} C${f(hx - hoodRx * 0.62)} ${f(hy + 59)} ${f(hx - hoodRx)} ${f(hy + 46)} ${f(hx - hoodRx)} ${f(hy + 1)} Z`
    const inCx = hx + s * 6
    const inRx = headRx + 6.5
    const hoodInner = `M${f(inCx - inRx)} ${f(hy + 3)} C${f(inCx - inRx)} ${f(hy - 42)} ${f(inCx - inRx * 0.56)} ${f(hy - 68)} ${f(inCx)} ${f(hy - 68)} C${f(inCx + inRx * 0.56)} ${f(hy - 68)} ${f(inCx + inRx)} ${f(hy - 42)} ${f(inCx + inRx)} ${f(hy + 3)} C${f(inCx + inRx)} ${f(hy + 44)} ${f(inCx + inRx * 0.64)} ${f(hBot + 2)} ${f(inCx)} ${f(hBot + 2)} C${f(inCx - inRx * 0.64)} ${f(hBot + 2)} ${f(inCx - inRx)} ${f(hy + 44)} ${f(inCx - inRx)} ${f(hy + 3)} Z`
    const eyeLX = hx - 44 * headScaleX + s * 10
    const eyeRX = hx + 44 * headScaleX + s * 10
    const eyeY = hy - 70 + hatLagY * 0.3

    const hoodBackOl = `
      <circle cx="${f(eyeLX)}" cy="${f(eyeY)}" r="17.5" fill="none" stroke="${INK}" stroke-width="7.2"/>
      <circle cx="${f(eyeRX)}" cy="${f(eyeY)}" r="17.5" fill="none" stroke="${INK}" stroke-width="7.2"/>
      <path d="${hoodD}" fill="none" stroke="${INK}" stroke-width="7.2" ${RL}/>`

    const headBack = `
      <circle cx="${f(eyeLX)}" cy="${f(eyeY)}" r="17.5" fill="url(#tsuyu-hood)"/>
      <circle cx="${f(eyeRX)}" cy="${f(eyeY)}" r="17.5" fill="url(#tsuyu-hood)"/>
      <path d="${hoodD}" fill="url(#tsuyu-hood)"/>
      <path d="${hoodInner}" fill="url(#tsuyu-mint)" stroke="${INK}" stroke-width="2.4" ${RL}/>
      <path d="${makeHeadPath(0)}" fill="none" stroke="${INK}" stroke-width="6.8" ${RL}/>`

    const hatCastShadow = {
      d: `M${f(hx - 78)} ${f(hy - 30)} Q${f(hx)} ${f(hy - 50)} ${f(hx + 78)} ${f(hy - 30)} L${f(hx + 78)} ${f(hy - 72)} L${f(hx - 78)} ${f(hy - 72)} Z`,
      opacity: '0.16',
    }

    const drawFrogEye = (ex: number, ey: number, side: -1 | 1) =>
      `<g transform="translate(${f(ex)} ${f(ey)})">
        <circle cx="0" cy="0" r="14.5" fill="url(#tsuyu-hood)"/>
        <circle cx="${f(s * 2.2)}" cy="-0.4" r="8.4" fill="#FFFFFF" stroke="${INK}" stroke-width="2.2"/>
        ${
          patActive
            ? `<path d="M${f(-3.8 + s * 2.2)} 1.0 Q${f(s * 2.2)} -4.2 ${f(3.8 + s * 2.2)} 1.0" fill="none" stroke="${INK}" stroke-width="2.3" stroke-linecap="round"/>`
            : `<circle cx="${f(s * 3.6)}" cy="0.2" r="4.1" fill="#2B2427"/><circle cx="${f(s * 3.6 - 1.5)}" cy="-1.5" r="1.45" fill="#FFFFFF"/><circle cx="${f(s * 3.6 + 1.4)}" cy="1.6" r="0.7" fill="#FFFFFF"/>`
        }
        <ellipse cx="${f(side * 4.5)}" cy="9.2" rx="3.8" ry="2.0" fill="#ff9eb5" opacity="0.68"/>
        <ellipse cx="-6.8" cy="-8.2" rx="3.4" ry="1.8" fill="#ffffff" opacity="0.58" transform="rotate(-32 -6.8 -8.2)"/>
      </g>`

    const headFront = `
      <path d="M${f(hx - hoodRx + 6)} ${f(hy - 22)} C${f(hx - hoodRx + 6)} ${f(hy - 64)} ${f(hx - 40)} ${f(hy - 81)} ${f(hx)} ${f(hy - 81)} C${f(hx + 40)} ${f(hy - 81)} ${f(hx + hoodRx - 6)} ${f(hy - 64)} ${f(hx + hoodRx - 6)} ${f(hy - 22)} Q${f(hx + s * 8)} ${f(hy - 50)} ${f(hx - hoodRx + 6)} ${f(hy - 22)} Z" fill="url(#tsuyu-hood)" stroke="${INK}" stroke-width="3.0" ${RL}/>
      <path d="M${f(hx - hoodRx + 9)} ${f(hy - 24)} Q${f(hx + s * 8)} ${f(hy - 51)} ${f(hx + hoodRx - 9)} ${f(hy - 24)}" fill="none" stroke="#9beac2" stroke-width="3.0" stroke-linecap="round"/>
      <path d="M${f(hx - hoodRx + 9)} ${f(hy - 24)} Q${f(hx + s * 8)} ${f(hy - 51)} ${f(hx + hoodRx - 9)} ${f(hy - 24)}" fill="none" stroke="${INK}" stroke-width="1.5" stroke-linecap="round"/>
      <path d="M${f(hx - 54 + s * 14)} ${f(hy - 52)} Q${f(hx - 24 + s * 12)} ${f(hy - 69)} ${f(hx + 8 + s * 10)} ${f(hy - 67)}" fill="none" stroke="#FFFFFF" stroke-width="5.8" stroke-linecap="round" opacity="0.58"/>
      <circle cx="${f(hx - 62 + s * 14)}" cy="${f(hy - 44)}" r="2.8" fill="#FFFFFF" opacity="0.52"/>
      <path d="M${f(hx - 5 + s * 12)} ${f(hy - 54)} Q${f(hx - 2.5 + s * 12)} ${f(hy - 51.2)} ${f(hx + s * 12)} ${f(hy - 54)} Q${f(hx + 2.5 + s * 12)} ${f(hy - 51.2)} ${f(hx + 5 + s * 12)} ${f(hy - 54)}" fill="none" stroke="#b07410" stroke-width="1.6" stroke-linecap="round"/>
      ${drawFrogEye(eyeLX, eyeY, -1)}
      ${drawFrogEye(eyeRX, eyeY, 1)}`

    const colX = 120 + frontShift * 0.62
    const collarFront = `
      <path d="M${f(120 - 30)} 173 Q${f(120 - 14)} 182 ${f(colX - 2)} 177 Q${f(120 + 14)} 182 ${f(120 + 30)} 173 L${f(120 + 27)} 180 Q${f(120 + 13)} 186 ${f(colX)} 181 Q${f(120 - 13)} 186 ${f(120 - 27)} 180 Z" fill="#ffe070" stroke="${INK}" stroke-width="2.4" ${RL}/>
      <g transform="translate(${f(colX)} 179)">
        <circle cx="-8.5" cy="0" r="1.8" fill="#c98812" stroke="${INK}" stroke-width="1"/>
        <circle cx="8.5" cy="0" r="1.8" fill="#c98812" stroke="${INK}" stroke-width="1"/>
        <path d="M-8.5 1 Q-12 10 ${f(-13.5 + propAng * 0.24)} 18.5 M8.5 1 Q12 10 ${f(13.5 + propAng * 0.24)} 18.5" fill="none" stroke="${INK}" stroke-width="4.8" stroke-linecap="round"/>
        <path d="M-8.5 1 Q-12 10 ${f(-13.5 + propAng * 0.24)} 18.5 M8.5 1 Q12 10 ${f(13.5 + propAng * 0.24)} 18.5" fill="none" stroke="#fffdf7" stroke-width="2.6" stroke-linecap="round"/>
        <circle cx="${f(-13.5 + propAng * 0.24)}" cy="19.5" r="3.4" fill="#82deb0" stroke="${INK}" stroke-width="1.6"/>
        <circle cx="${f(-14.6 + propAng * 0.24)}" cy="18.3" r="1.0" fill="#ffffff" opacity="0.8"/>
        <circle cx="${f(13.5 + propAng * 0.24)}" cy="19.5" r="3.4" fill="#82deb0" stroke="${INK}" stroke-width="1.6"/>
        <circle cx="${f(12.4 + propAng * 0.24)}" cy="18.3" r="1.0" fill="#ffffff" opacity="0.8"/>
      </g>`

    return {
      aura,
      auraFloor,
      back,
      bodyUnder,
      ...body,
      hoodBackOl,
      headBack,
      headFront,
      collarFront,
      hatCastShadow,
    }
  },
}

const penyihir: Costume25DEntry = {
  id: 'penyihir',
  ears: 'hide',
  hover: 1.6,
  viewBox: WIDE_SHOWCASE_VIEWBOX,
  ringLight: '#6b56b3',
  ringDark: '#d8c7ff',
  patColors: ['#F5C75D', '#C9B8F0', '#FFF2BF'],
  sleeve: {
    sleeve: '#3c2f73',
    weld: '#3c2f73',
    cuff: '#c9b8f0',
    trim: '#f5c75d',
    trimW: 1.5,
    shade: '#140f2e',
    seam: '#5d4aa6',
    seamOpacity: 0.6,
    flare: true,
  },
  defs: `
    <clipPath id="witch-crown-clip"><path id="witch-crown-clip-path" d="" /></clipPath>
    <linearGradient id="witch-velvet" x1="22%" y1="0%" x2="78%" y2="100%">
      <stop offset="0%" stop-color="#58469e" />
      <stop offset="48%" stop-color="#3a2e70" />
      <stop offset="100%" stop-color="#221948" />
    </linearGradient>
    <linearGradient id="witch-brim" x1="20%" y1="0%" x2="80%" y2="100%">
      <stop offset="0%" stop-color="#4e3d90" />
      <stop offset="100%" stop-color="#251c4d" />
    </linearGradient>
    <linearGradient id="witch-lining" x1="0%" y1="0%" x2="0%" y2="100%">
      <stop offset="0%" stop-color="#19143b" />
      <stop offset="100%" stop-color="#0f0b26" />
    </linearGradient>
    <linearGradient id="witch-gold" x1="0%" y1="0%" x2="0%" y2="100%">
      <stop offset="0%" stop-color="#fff2bf" />
      <stop offset="52%" stop-color="#f5c75d" />
      <stop offset="100%" stop-color="#c48d24" />
    </linearGradient>
    <radialGradient id="witch-halo" cx="50%" cy="50%" r="50%">
      <stop offset="0%" stop-color="#d8c7ff" stop-opacity="0.32" />
      <stop offset="58%" stop-color="#f5c75d" stop-opacity="0.10" />
      <stop offset="100%" stop-color="#f5c75d" stop-opacity="0" />
    </radialGradient>
    <radialGradient id="lantern-glow" cx="50%" cy="50%" r="50%">
      <stop offset="0%" stop-color="#fff6bd" stop-opacity="0.88" />
      <stop offset="48%" stop-color="#f5c75d" stop-opacity="0.28" />
      <stop offset="100%" stop-color="#f5c75d" stop-opacity="0" />
    </radialGradient>
  `,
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
      hatLagY,
      hatLagRot,
      propAng,
      backLagX,
      surgeEnv,
      night,
      makeHeadPath,
      buildBody,
    } = ctx

    const aura = `${drawNightBackdropStars(at, s, night)}<ellipse class="glow-add" cx="${f(120 - s * 10)}" cy="118" rx="148" ry="136" fill="url(#witch-halo)" opacity="${night ? '0.92' : '0.68'}"/>`
    const auraFloor = floorRing(night, '#6b56b3', '#d8c7ff')
    const headRimLight = night
      ? {
          d: makeHeadPath(0),
          stroke: '#d8c7ff',
          strokeWidth: 3.2,
          transform: `translate(${f(s >= 0 ? -2.0 : 2.0)} -0.6)`,
          opacity: f2(0.24 + surgeEnv * 0.1),
        }
      : null

    const bx = -s * 18 + backLagX * 0.65
    const back = `<g>
      <path d="M${f(74 + bx * 0.3)} 174 C${f(52 + bx)} 194 ${f(42 + bx)} 211 ${f(48 + bx)} 219 Q${f(72 + bx * 0.8)} 226 ${f(92 + bx * 0.5)} 220 Q${f(120 + bx * 0.3)} 228 ${f(148 + bx * 0.5)} 220 Q${f(168 + bx * 0.8)} 226 ${f(192 + bx)} 219 C${f(198 + bx)} 211 ${f(188 + bx)} 194 ${f(166 + bx * 0.3)} 174 Z" fill="url(#witch-lining)" stroke="${INK}" stroke-width="3.4" ${RL}/>
      <circle cx="${f(62 + bx * 0.9)}" cy="212" r="1.5" fill="#fff2bf" opacity="0.88"/>
      <circle cx="${f(78 + bx * 0.7)}" cy="217" r="1.1" fill="#c9b8f0" opacity="0.85"/>
      <circle cx="${f(162 + bx * 0.7)}" cy="216" r="1.2" fill="#c9b8f0" opacity="0.85"/>
      <circle cx="${f(178 + bx * 0.9)}" cy="211" r="1.6" fill="#fff2bf" opacity="0.9"/>
      ${fourStar(55 + bx * 0.9, 204, 3.2, '#f5c75d', 'none', 0, 0.82)}
      ${fourStar(185 + bx * 0.9, 204, 3.0, '#f5c75d', 'none', 0, 0.82)}
      <path d="M${f(49 + bx)} 217.5 Q${f(72 + bx * 0.8)} 224.2 ${f(92 + bx * 0.5)} 218.5 Q${f(120 + bx * 0.3)} 226.2 ${f(148 + bx * 0.5)} 218.5 Q${f(168 + bx * 0.8)} 224.2 ${f(191 + bx)} 217.5" fill="none" stroke="#c9b8f0" stroke-width="1.6" ${RL} opacity="0.85"/>
    </g>`

    const wBootLX = 120 - 20 * frontScaleX + frontShift * 0.5
    const wBootRX = 120 + 20 * frontScaleX + frontShift * 0.5
    const wbL = `M${f(wBootLX - 10)} 212 H${f(wBootLX + 10)} L${f(wBootLX + 11)} 220 C${f(wBootLX + 11)} 224 ${f(wBootLX - 13)} 224 ${f(wBootLX - 12)} 219 Z`
    const wbR = `M${f(wBootRX - 10)} 212 H${f(wBootRX + 10)} L${f(wBootRX + 12)} 219 C${f(wBootRX + 13)} 224 ${f(wBootRX - 11)} 224 ${f(wBootRX - 11)} 220 Z`
    const wBootOl = `<path d="${wbL}" fill="none" stroke="${INK}" stroke-width="7.0" ${RL}/><path d="${wbR}" fill="none" stroke="${INK}" stroke-width="7.0" ${RL}/>`
    const bodyUnder = `
      <path d="${wbL}" fill="#221948"/><rect x="${f(wBootLX - 4)}" y="216.5" width="5.5" height="3.8" rx="1.2" fill="#f5c75d" stroke="${INK}" stroke-width="1"/>
      <path d="${wbR}" fill="#221948"/><rect x="${f(wBootRX - 1.5)}" y="216.5" width="5.5" height="3.8" rx="1.2" fill="#f5c75d" stroke="${INK}" stroke-width="1"/>`

    const bW = shoulderHalf
    const hemW = 58 * (1 - 0.1 * absS)
    const sil = `M${f(120 - bW)} 172 C${f(120 - bW - 2)} 190 ${f(120 - hemW)} 204 ${f(120 - hemW)} 213 Q120 221 ${f(120 + hemW)} 213 C${f(120 + hemW)} 204 ${f(120 + bW + 2)} 190 ${f(120 + bW)} 172 Z`
    const body = buildBody(
      sil,
      `<path d="${sil}" fill="url(#witch-velvet)"/>
      <g transform="translate(${f(frontShift)} 0) translate(120 196) scale(${f2(frontScaleX)} 1) translate(-120 -196)">
        <path d="M111 174 H129 L131 206 H109 Z" fill="#f8f1ff"/>
        <path d="M60 202 Q120 211 180 202 L181 209 Q120 218 59 209 Z" fill="#221948" stroke="${INK}" stroke-width="1.8"/>
        <path d="M62 205.5 Q120 214 178 205.5" fill="none" stroke="#c9b8f0" stroke-width="1.4" opacity="0.8"/>
        ${fourStar(88, 214, 2.8, '#f5c75d', 'none', 0, 0.9)}
        ${fourStar(152, 214, 2.8, '#f5c75d', 'none', 0, 0.9)}
        <circle cx="104" cy="216" r="1.4" fill="#fff2bf" opacity="0.8"/>
        <circle cx="136" cy="216" r="1.4" fill="#fff2bf" opacity="0.8"/>
        <path d="M66 170 H116 L115 198 Q103 204 92 197 Q80 203 68 195 Z" fill="url(#witch-brim)" stroke="${INK}" stroke-width="2.1" ${RL}/>
        <path d="M174 170 H124 L125 198 Q137 204 148 197 Q160 203 172 195 Z" fill="url(#witch-brim)" stroke="${INK}" stroke-width="2.1" ${RL}/>
        <path d="M69 193.5 Q80 201 92 195.5 Q103 202 114.5 196.5 M125.5 196.5 Q137 202 148 195.5 Q160 201 171 193.5" fill="none" stroke="#c9b8f0" stroke-width="2.0" ${RL}/>
        <circle cx="98" cy="189" r="1.4" fill="#f5c75d" opacity="0.85"/>
        <circle cx="142" cy="189" r="1.4" fill="#f5c75d" opacity="0.85"/>
        <rect x="115" y="203" width="10" height="7" rx="2.2" fill="url(#witch-gold)" stroke="${INK}" stroke-width="1.5"/>
      </g>`,
      '#140e2e',
      { ...SHOWCASE_BODY_OPTS, extraOl: wBootOl },
    )

    const colX = 120 + frontShift * 0.72
    const collarFront = `
      <g transform="translate(${f(colX - 18)} 178) rotate(${f(14 + propAng * 0.25)})">
        <path d="M-4 0 H7 L9 17 Q1.5 21 -6 17 Z" fill="#c9b8f0" stroke="${INK}" stroke-width="2.1" ${RL}/>
        <path d="M-4.6 6 H7.6 M-5.2 12 H8.2" stroke="#5d499c" stroke-width="2.6"/>
      </g>
      <path d="M74 171 Q120 ${f(184 + pitchPx * 0.2)} 166 171 L162 182 Q120 ${f(195 + pitchPx * 0.2)} 78 182 Z" fill="#5d499c" stroke="${INK}" stroke-width="2.8" ${RL}/>
      <path d="M90 175 L88 185 M104 177.5 L103 188 M136 177.5 L137 188 M150 175 L152 185" stroke="#c9b8f0" stroke-width="4.4" stroke-linecap="butt"/>
      <path d="M96.5 176.5 L95.5 186.5 M143.5 176.5 L144.5 186.5" stroke="#f5c75d" stroke-width="1.6" stroke-linecap="butt" opacity="0.88"/>
      <path d="M74 171 Q120 ${f(184 + pitchPx * 0.2)} 166 171 L162 182 Q120 ${f(195 + pitchPx * 0.2)} 78 182 Z" fill="none" stroke="${INK}" stroke-width="2.8" ${RL}/>
      <g transform="translate(${f(colX)} ${f(182.5 + pitchPx * 0.18)})">
        <circle cx="0" cy="0" r="10.5" fill="url(#lantern-glow)" opacity="${f2(0.45 + surgeEnv * 0.35)}"/>
        <circle cx="0" cy="0" r="6.2" fill="#221948" stroke="${INK}" stroke-width="1.9"/>
        <path d="M2.2 -3.6 A4.0 4.0 0 1 0 2.2 3.6 A3.1 3.1 0 1 1 2.2 -3.6 Z" fill="url(#witch-gold)"/>
        <circle cx="2.2" cy="0" r="1.0" fill="#fff9db"/>
      </g>`

    const hx = hCx + s * 6
    const hy = 78 + headYOff + pitchPx * 0.3 + hatLagY
    const hRot = -4.5 + s * 5.2 + hatLagRot * 0.42
    const tipBend = Math.sin(at * 1.9) * 2.8 + propAng * 0.52 + s * 10
    const brimW = 100 * headScaleX

    const shY = 82 + headYOff + pitchPx * 0.3
    const hatCastShadow = {
      d: `M${f(hCx - 76)} ${f(shY)} Q${f(hCx + s * 6)} ${f(shY - 14)} ${f(hCx + 76)} ${f(shY)} Q${f(hCx + s * 6)} ${f(shY + 16)} ${f(hCx - 76)} ${f(shY)} Z`,
      opacity: '0.26',
    }

    const ribLag = -s * 12 + backLagX * 0.45
    const headBack = `
      <g transform="translate(${f(hx - 48 + ribLag * 0.4)} ${f(hy + 10)}) rotate(${f(10 + propAng * 0.45)})">
        <path d="M0 0 C-14 14 -24 28 -26 42 L-16 36 L-12 46 C-8 32 0 18 8 4 Z" fill="url(#witch-gold)" stroke="${INK}" stroke-width="2.4" ${RL}/>
      </g>
      <g transform="translate(${f(hx + 46 + ribLag * 0.4)} ${f(hy + 12)}) rotate(${f(-12 + propAng * 0.4)})">
        <path d="M0 0 C12 12 20 26 20 38 L11 33 L7 42 C4 28 -2 16 -8 4 Z" fill="url(#witch-gold)" stroke="${INK}" stroke-width="2.4" ${RL}/>
      </g>
      <g transform="translate(${f(hx)} ${f(hy)}) rotate(${f(hRot)})">
        <ellipse cx="0" cy="7" rx="${f(brimW)}" ry="24" fill="url(#witch-lining)" stroke="${INK}" stroke-width="3.4"/>
        <circle cx="${f(-brimW * 0.68)}" cy="12" r="1.4" fill="#fff2bf" opacity="0.9"/>
        <circle cx="${f(-brimW * 0.46)}" cy="19" r="1.1" fill="#c9b8f0" opacity="0.85"/>
        <circle cx="${f(brimW * 0.66)}" cy="12" r="1.5" fill="#fff2bf" opacity="0.9"/>
        <circle cx="${f(brimW * 0.48)}" cy="19" r="1.1" fill="#c9b8f0" opacity="0.85"/>
        ${fourStar(-brimW * 0.78, 7, 2.8, '#f5c75d', 'none', 0, 0.85)}
        ${fourStar(brimW * 0.78, 6, 2.6, '#f5c75d', 'none', 0, 0.85)}
      </g>`

    const crownD = `M-47 -1 C-48 -28 -36 -58 -12 -78 C8 -96 ${f(30 + tipBend * 0.55)} -102 ${f(50 + tipBend * 0.82)} -86 C${f(64 + tipBend * 0.95)} -75 ${f(70 + tipBend)} -58 ${f(66 + tipBend)} -48 C${f(58 + tipBend * 0.88)} -60 ${f(46 + tipBend * 0.68)} -69 ${f(31 + tipBend * 0.35)} -64 C18 -59 24 -42 36 -28 C44 -19 47 -10 47 -1 Z`

    const earPocket = (side: -1 | 1) =>
      `<g transform="translate(${f(side * 49 * headScaleX + s * 6)} -4) rotate(${side * 28})">
        <path d="M-13 5 C-15 -10 -7 -27 0 -29 C7 -27 15 -10 13 5 Z" fill="url(#witch-velvet)" stroke="${INK}" stroke-width="3.0" ${RL}/>
        <path d="M${side * -4} -2 C${side * -5} -12 ${side * -2} -20 0 -24" fill="none" stroke="#8573cc" stroke-width="2.2" stroke-linecap="round" opacity="0.38"/>
        <path d="M${side * 2} -4 Q${side * 4} -12 ${side * 1} -18" fill="none" stroke="#181236" stroke-width="1.8" stroke-linecap="round" opacity="0.45"/>
        <path d="M-13.5 3.5 Q0 8 13.5 3.5" fill="none" stroke="#c9b8f0" stroke-width="2.4" stroke-linecap="round"/>
      </g>`

    const headFront = `<g transform="translate(${f(hx)} ${f(hy)}) rotate(${f(hRot)})">
      <path d="M${f(-brimW)} 6 C${f(-brimW * 0.72)} -16 ${f(-brimW * 0.32)} -18 0 -16 C${f(brimW * 0.32)} -18 ${f(brimW * 0.72)} -16 ${f(brimW)} 2 C${f(brimW * 0.86)} 20 ${f(brimW * 0.42)} 24 0 16 C${f(-brimW * 0.42)} 24 ${f(-brimW * 0.86)} 22 ${f(-brimW)} 6 Z" fill="url(#witch-brim)" stroke="${INK}" stroke-width="3.4" ${RL}/>
      <path d="M${f(-brimW + 4)} 6.5 C${f(-brimW * 0.8)} 20.5 ${f(-brimW * 0.4)} 22.5 0 14.8 C${f(brimW * 0.4)} 22.5 ${f(brimW * 0.8)} 18.8 ${f(brimW - 4)} 3.0" fill="none" stroke="#c9b8f0" stroke-width="2.2" stroke-linecap="round" opacity="0.88"/>
      ${earPocket(-1)}
      ${earPocket(1)}
      <g clip-path="url(#witch-crown-clip)">
        <path d="${crownD}" fill="url(#witch-velvet)"/>
        <path d="M-38 -22 Q-10 -14 14 -24 M-26 -46 Q-2 -38 22 -50 M-6 -68 Q12 -64 ${f(28 + tipBend * 0.3)} -72" fill="none" stroke="#1a133b" stroke-width="2.4" stroke-linecap="round" opacity="0.52"/>
        <path d="M-36 -18 C-34 -42 -20 -66 2 -82 C16 -92 ${f(30 + tipBend * 0.45)} -94 ${f(44 + tipBend * 0.65)} -85" fill="none" stroke="#a695eb" stroke-width="5.2" stroke-linecap="round" opacity="0.28"/>
        ${fourStar(-18 + s * 10, -34, 3.0, '#fff2bf', 'none', 0, 0.85)}
        <circle cx="${f(10 + s * 10)}" cy="-40" r="1.4" fill="#f5c75d" opacity="0.85"/>
        <circle cx="${f(2 + s * 8)}" cy="-62" r="1.5" fill="#fff2bf" opacity="0.82"/>
        <circle cx="${f(34 + tipBend * 0.45)}" cy="-78" r="1.3" fill="#c9b8f0" opacity="0.8"/>
      </g>
      <path d="${crownD}" fill="none" stroke="${INK}" stroke-width="3.4" ${RL}/>
      <g transform="translate(${f(66 + tipBend)} -48) rotate(${f(propAng * 0.65 + Math.sin(at * 2.8) * 4)})">
        <line x1="0" y1="0" x2="0" y2="11" stroke="#f5c75d" stroke-width="1.5" stroke-linecap="round"/>
        <circle cx="0" cy="4.5" r="1.4" fill="#fff8d6" stroke="${INK}" stroke-width="0.8"/>
        ${fourStar(0, 14, 5.8, 'url(#witch-gold)', INK, 1.5, 1)}
      </g>
      <path d="M-47 -10 Q0 4 47 -10 L48 1 Q0 15 -48 1 Z" fill="url(#witch-gold)" stroke="${INK}" stroke-width="2.4" ${RL}/>
      <path d="M-44 -6.5 Q0 6.5 44 -6.5" fill="none" stroke="#fff9d6" stroke-width="1.8" stroke-linecap="round" opacity="0.72"/>
      <g transform="translate(${f(s * 18)} 2)">
        <circle cx="0" cy="0" r="9.8" fill="#2c2159" stroke="${INK}" stroke-width="2.2"/>
        <circle cx="0" cy="0" r="7.4" fill="none" stroke="#c9b8f0" stroke-width="1.2" opacity="0.7"/>
        <path d="M3.2 -5.2 A5.8 5.8 0 1 0 3.2 5.2 A4.5 4.5 0 1 1 3.2 -5.2 Z" fill="url(#witch-gold)" stroke="${INK}" stroke-width="1.2" ${RL}/>
        <circle cx="3.2" cy="-0.4" r="1.35" fill="#fff9d6"/>
      </g>
    </g>`

    let orbitBack = ''
    let orbitFront = ''
    const ang = at * 0.72 - 0.75
    const lx = 120 + Math.sin(ang) * 130
    const lz = Math.cos(ang)
    const ly = 128 + Math.sin(ang * 1.1) * 24 + lz * 26 - surgeEnv * 6
    const lSc = 0.76 + (lz + 1) * 0.17
    const lantern = `<g transform="translate(${f(lx)} ${f(ly)}) scale(${f2(lSc)})" opacity="${lz < 0 ? '0.80' : '1'}">
      <circle class="glow-add" cx="0" cy="3" r="${f(22 + surgeEnv * 5)}" fill="url(#lantern-glow)" opacity="${f2(night ? 0.92 : 0.72)}"/>
      <path d="M0 -18 C3.5 -18 4.2 -13 0 -12 C-4.2 -13 -3.5 -18 0 -18 Z" fill="none" stroke="#f5c75d" stroke-width="1.8"/>
      <path d="M-8.5 -6 Q0 -15.5 8.5 -6 Z" fill="#2f255c" stroke="${INK}" stroke-width="2.1" ${RL}/>
      <path d="M-9.5 -6 H9.5" stroke="#f5c75d" stroke-width="2.2" stroke-linecap="round"/>
      <path d="M-7 -5.5 H7 C9.2 1 8.6 7.5 6 11.5 H-6 C-8.6 7.5 -9.2 1 -7 -5.5 Z" fill="#fff6be" stroke="${INK}" stroke-width="2.1" ${RL}/>
      <path d="M-2.8 -5.5 Q-4.2 3 -2.2 11.5 M2.8 -5.5 Q4.2 3 2.2 11.5" fill="none" stroke="#d9a438" stroke-width="1.2" opacity="0.82"/>
      ${fourStar(0, 3, 4.2 + Math.sin(at * 4) * 0.4, '#ffffff', 'none', 0, 0.95)}
      <path d="M-6.5 11.5 H6.5 L2.5 15.5 H-2.5 Z" fill="#2f255c" stroke="${INK}" stroke-width="1.8" ${RL}/>
      <circle cx="0" cy="18.2" r="2.0" fill="#f5c75d" stroke="${INK}" stroke-width="1.1"/>
    </g>`
    if (lz < 0) orbitBack += lantern
    else orbitFront += lantern

    for (let i = 0; i < 2; i += 1) {
      const sa = at * 0.52 + 2.2 + i * 2.9
      const sx = 120 + Math.sin(sa) * (126 + i * 10)
      const sz = Math.cos(sa)
      const sy = 76 + i * 74 + Math.sin(at * 1.9 + i) * 5
      const col = i === 0 ? '#f5c75d' : '#c9b8f0'
      const tw = 0.65 + 0.35 * Math.sin(at * 3.0 + i * 1.8)
      const sp = `<g transform="translate(${f(sx)} ${f(sy)}) scale(${f2(tw * (0.72 + (sz + 1) * 0.16))})" opacity="${f2(sz < 0 ? 0.55 : 0.88)}">${fourStar(0, 0, 6.2, 'none', col, 1.8, 1)}<circle cx="0" cy="0" r="1.4" fill="#fffdf0"/></g>`
      if (sz < 0) orbitBack += sp
      else orbitFront += sp
    }

    return {
      aura,
      auraFloor,
      back,
      bodyUnder,
      ...body,
      headBack,
      headFront,
      collarFront,
      orbitBack,
      orbitFront,
      hatCastShadow,
      headRimLight,
      clipPaths: { 'witch-crown-clip-path': crownD },
    }
  },
}

function periLeaf(lx: number, ly: number, rot: number, sc = 1): string {
  return `<g transform="translate(${f(lx)} ${f(ly)}) rotate(${f(rot)}) scale(${f2(sc)})"><path d="M0 0 C-4.2 -3.6 -4.4 -10.5 0 -13.5 C4.4 -10.5 4.2 -3.6 0 0 Z" fill="url(#peri-leaf)" stroke="${INK}" stroke-width="1.5" ${RL}/><path d="M0 -1.5 V-10.5" stroke="#effbf1" stroke-width="1.0" stroke-linecap="round" opacity="0.72"/></g>`
}

const peri: Costume25DEntry = {
  id: 'peri',
  ears: 'show',
  hover: 4.2,
  viewBox: WIDE_SHOWCASE_VIEWBOX,
  ringLight: '#d98eb0',
  ringDark: '#f7d47c',
  patColors: ['#FFB8D2', '#FFF0B8', '#A8EBD9'],
  sleeve: {
    sleeve: '#ffeff5',
    weld: '#ffeff5',
    cuff: '#c8f5ec',
    trim: '#e8be66',
    trimW: 1.5,
    shade: '#96476a',
    seam: '#f0b1cb',
    seamOpacity: 0.6,
  },
  defs: `
    <linearGradient id="peri-wing-top" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#fffdf8" stop-opacity="0.92" />
      <stop offset="36%" stop-color="#ffd4e5" stop-opacity="0.88" />
      <stop offset="74%" stop-color="#c8f5ec" stop-opacity="0.86" />
      <stop offset="100%" stop-color="#fff3c9" stop-opacity="0.90" />
    </linearGradient>
    <linearGradient id="peri-wing-bot" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#c8f5ec" stop-opacity="0.88" />
      <stop offset="55%" stop-color="#ffdbe9" stop-opacity="0.84" />
      <stop offset="100%" stop-color="#e5e0ff" stop-opacity="0.86" />
    </linearGradient>
    <linearGradient id="peri-dress" x1="0%" y1="0%" x2="0%" y2="100%">
      <stop offset="0%" stop-color="#fff4f8" />
      <stop offset="55%" stop-color="#ffd9e8" />
      <stop offset="100%" stop-color="#f7b6d0" />
    </linearGradient>
    <linearGradient id="peri-mint" x1="0%" y1="0%" x2="0%" y2="100%">
      <stop offset="0%" stop-color="#dffaf4" />
      <stop offset="100%" stop-color="#a8ebd9" />
    </linearGradient>
    <linearGradient id="peri-leaf" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#bce4c5" />
      <stop offset="100%" stop-color="#7bb88d" />
    </linearGradient>
    <radialGradient id="fairy-halo" cx="50%" cy="50%" r="50%">
      <stop offset="0%" stop-color="#fff5d6" stop-opacity="0.42" />
      <stop offset="52%" stop-color="#ffd4e5" stop-opacity="0.18" />
      <stop offset="100%" stop-color="#c8f5ec" stop-opacity="0" />
    </radialGradient>
    <radialGradient id="mote-glow" cx="50%" cy="50%" r="50%">
      <stop offset="0%" stop-color="#fffdf0" stop-opacity="0.95" />
      <stop offset="45%" stop-color="#f7d47c" stop-opacity="0.34" />
      <stop offset="100%" stop-color="#f7d47c" stop-opacity="0" />
    </radialGradient>
  `,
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
      hatLagY,
      propAng,
      backLagX,
      patActive,
      surgeEnv,
      night,
      still,
      reducedMotion,
      makeHeadPath,
      buildBody,
    } = ctx

    const aura = `${drawNightBackdropStars(at, s, night)}<ellipse class="glow-add" cx="${f(120 - s * 10)}" cy="126" rx="146" ry="134" fill="url(#fairy-halo)" opacity="${night ? '0.68' : '0.92'}"/>`
    const auraFloor = floorRing(night, '#d98eb0', '#f7d47c')
    const headRimLight = night
      ? {
          d: makeHeadPath(0),
          stroke: '#ffd4e5',
          strokeWidth: 3.2,
          transform: `translate(${f(s >= 0 ? -1.8 : 1.8)} -0.6)`,
          opacity: f2(0.18 + surgeEnv * 0.1),
        }
      : null

    const flap =
      still || reducedMotion ? 0 : Math.sin(at * (patActive ? 13 : 3.1)) * (patActive ? 11.5 : 5.2)
    const bx = -s * 20 + backLagX * 0.6
    const drawWingPair = (side: -1 | 1) => {
      const wSx = clamp(1 - side * s * 0.36, 0.72, 1.12) * (1 - flap * 0.011)
      return `<g transform="translate(${f(120 + side * 20 + bx)} ${f(158 - pitchPx * 0.35)}) scale(${f2(side * wSx)} 1) rotate(${f(-flap)})">
        <path d="M0 10 C30 14 70 28 74 50 C76 62 66 70 58 68 C58 77 48 82 38 76 C30 82 18 76 14 62 C6 50 2 34 0 22 Z" fill="url(#peri-wing-bot)" stroke="#5b4a54" stroke-width="2.3" ${RL}/>
        <path d="M4 16 C28 22 56 34 56 50 C54 60 36 62 18 46 Z" fill="#fffdf8" opacity="0.34"/>
        <path d="M3 16 Q32 28 60 48 M3 20 Q26 42 46 66 M4 24 Q18 48 26 68" fill="none" stroke="#e8be66" stroke-width="1.2" opacity="0.72" stroke-linecap="round"/>
        <circle cx="52" cy="54" r="3.2" fill="#fffdf8" opacity="0.82"/>
        <circle cx="38" cy="64" r="2.2" fill="#c8f5ec" opacity="0.88"/>
        <path d="M0 2 C22 -48 84 -74 106 -44 C116 -30 112 -14 102 -8 C108 4 98 18 82 18 C70 24 44 22 0 12 Z" fill="url(#peri-wing-top)" stroke="#5b4a54" stroke-width="2.5" ${RL}/>
        <path d="M8 0 C28 -36 74 -52 88 -30 C94 -18 80 -2 54 6 C34 12 16 10 8 0 Z" fill="#fffdf9" opacity="0.38"/>
        <path d="M18 -4 C38 -24 68 -30 74 -16 C76 -6 56 4 24 4 Z" fill="#c8f5ec" opacity="0.32"/>
        <path d="M4 2 C34 -26 70 -44 96 -36 M6 4 C40 -14 74 -18 96 -6 M6 6 C38 2 64 6 82 14" fill="none" stroke="#e8be66" stroke-width="1.35" opacity="0.78" stroke-linecap="round"/>
        <path d="M36 -20 Q50 -28 64 -26 M48 -8 Q62 -10 74 -4" fill="none" stroke="#ffffff" stroke-width="1.15" opacity="0.78" stroke-linecap="round"/>
        <circle cx="92" cy="-30" r="3.8" fill="#fffdf8" stroke="#e8be66" stroke-width="1.0" opacity="0.92"/>
        <circle cx="90" cy="-14" r="2.6" fill="#c8f5ec" opacity="0.92"/>
        <circle cx="78" cy="4" r="2.4" fill="#fffdf8" opacity="0.88"/>
        <circle cx="64" cy="-36" r="1.9" fill="#ffffff" opacity="0.9"/>
      </g>`
    }
    const back = drawWingPair(-1) + drawWingPair(1)

    const bW = shoulderHalf
    const hemW = 63 * (1 - 0.1 * absS)
    const sil = `M${f(120 - bW)} 172 C${f(120 - bW - 2)} 190 ${f(120 - hemW)} 204 ${f(120 - hemW)} 212 Q${f(120 - hemW * 0.72)} 221 ${f(120 - hemW * 0.44)} 215 Q${f(120 - hemW * 0.22)} 223 120 216 Q${f(120 + hemW * 0.22)} 223 ${f(120 + hemW * 0.44)} 215 Q${f(120 + hemW * 0.72)} 221 ${f(120 + hemW)} 212 C${f(120 + hemW)} 204 ${f(120 + bW + 2)} 190 ${f(120 + bW)} 172 Z`
    const body = buildBody(
      sil,
      `<path d="${sil}" fill="url(#peri-dress)"/>
      <g transform="translate(${f(frontShift)} 0) translate(120 196) scale(${f2(frontScaleX)} 1) translate(-120 -196)">
        <path d="M54 202 Q120 210 186 202 L188 224 H52 Z" fill="url(#peri-mint)"/>
        <path d="M62 200 C66 212 78 219 90 215 C96 222 108 222 114 214 C120 222 126 222 132 214 C138 222 148 221 154 215 C166 219 174 212 178 200 Z" fill="url(#peri-dress)" stroke="${INK}" stroke-width="1.6" ${RL}/>
        <path d="M88 203 L84 214 M104 204 L103 215 M120 205 V215 M136 204 L137 215 M152 203 L156 214" stroke="#e39bb8" stroke-width="1.3" stroke-linecap="round" opacity="0.72"/>
        <path d="M82 171 C84 182 94 188 104 183 C106 190 116 192 120 184 C124 192 134 190 136 183 C146 188 156 182 158 171 Z" fill="url(#peri-leaf)" stroke="${INK}" stroke-width="1.9" ${RL}/>
        <path d="M95 174 L94 182 M111 175 L112 184 M129 175 L128 184 M145 174 L146 182" stroke="#eefaf0" stroke-width="1.2" stroke-linecap="round" opacity="0.7"/>
        <path d="M60 198 Q120 207 180 198 L180 203 Q120 212 60 203 Z" fill="#f7d47c" stroke="${INK}" stroke-width="1.6"/>
        <circle cx="120" cy="203.5" r="5.0" fill="#f7d47c" stroke="${INK}" stroke-width="1.7"/>
        <circle cx="120" cy="203.5" r="3.4" fill="#fffdf9"/>
        <circle cx="118.8" cy="202.3" r="1.1" fill="#c8f5ec"/>
      </g>`,
      '#874363',
      SHOWCASE_BODY_OPTS,
    )

    const by = 62 + headYOff + pitchPx * 0.34
    const cY = hatLagY * 0.28
    const hatCastShadow = {
      d: `M${f(hCx - 54)} ${f(by + 7)} Q${f(hCx + s * 10)} ${f(by - 4)} ${f(hCx + 54)} ${f(by + 7)} L${f(hCx + 52)} ${f(by + 13)} Q${f(hCx + s * 10)} ${f(by + 3)} ${f(hCx - 52)} ${f(by + 13)} Z`,
      opacity: '0.16',
    }

    const headBand = `
      <path d="M${f(hCx - 56)} ${f(by + 12)} Q${f(hCx + s * 10)} ${f(by - 6)} ${f(hCx + 56)} ${f(by + 12)}" fill="none" stroke="#6aa67c" stroke-width="4.2" stroke-linecap="round"/>
      <path d="M${f(hCx - 52)} ${f(by + 10)} Q${f(hCx + s * 10)} ${f(by - 7)} ${f(hCx + 52)} ${f(by + 10)}" fill="none" stroke="#f7d47c" stroke-width="1.6" stroke-dasharray="5 6" stroke-linecap="round"/>`

    const fSpan = headScaleX
    const fxC = hCx + s * 19
    const fxL = hCx - 21 * fSpan + s * 16
    const fxR = hCx + 21 * fSpan + s * 16
    const fxBL = hCx - 34 * fSpan + s * 13
    const fxBR = hCx + 34 * fSpan + s * 13

    const headFront = `<g transform="translate(0 ${f(cY)})">
      ${periLeaf(fxBL - 4, by + 10, -68, 0.92)}
      ${periLeaf(fxL - 6, by + 3, -44, 0.95)}
      ${periLeaf(fxC - 11, by - 2, -22, 0.9)}
      ${periLeaf(fxC + 11, by - 2, 22, 0.9)}
      ${periLeaf(fxR + 6, by + 3, 44, 0.95)}
      ${periLeaf(fxBR + 4, by + 10, 68, 0.92)}
      <circle cx="${f(fxBL)}" cy="${f(by + 7.5)}" r="4.0" fill="#ffb8d2" stroke="${INK}" stroke-width="1.5"/>
      <circle cx="${f(fxBL - 1.0)}" cy="${f(by + 6.4)}" r="1.2" fill="#ffffff" opacity="0.7"/>
      <circle cx="${f(fxBR)}" cy="${f(by + 7.5)}" r="4.0" fill="#ffb8d2" stroke="${INK}" stroke-width="1.5"/>
      <circle cx="${f(fxBR - 1.0)}" cy="${f(by + 6.4)}" r="1.2" fill="#ffffff" opacity="0.7"/>
      ${sakuraBlossom(fxL, by + 2.5, 0.92 * clamp(1 - s * 0.2, 0.82, 1.06), -14, '#ffd4e5', '#f29bc0', '#f7d47c')}
      ${sakuraBlossom(fxR, by + 2.5, 0.9 * clamp(1 + s * 0.2, 0.82, 1.06), 16, '#dffaf4', '#9ce8d9', '#f7d47c')}
      ${sakuraBlossom(fxC, by - 4.0, 1.14, 0, '#fffdf9', '#ffd4e5', '#f5c75d')}
      <circle cx="${f(fxL + 10)}" cy="${f(by - 5.5)}" r="2.2" fill="#f7d47c" stroke="${INK}" stroke-width="1.0"/>
      <circle cx="${f(fxR - 10)}" cy="${f(by - 5.5)}" r="2.2" fill="#f7d47c" stroke="${INK}" stroke-width="1.0"/>
      <circle cx="${f(fxL - 10)}" cy="${f(by + 7.5)}" r="1.9" fill="#fffdf8" stroke="#d9a441" stroke-width="0.9"/>
      <g transform="translate(${f(fxBR + 4)} ${f(by + 12)}) rotate(${f(propAng * 0.35 + Math.sin(at * 2.4) * 3)})">
        <line x1="0" y1="0" x2="0" y2="6.5" stroke="#e8be66" stroke-width="1.1"/>
        <path d="M0 5.5 C2.2 8.2 2.6 10.6 0 12.2 C-2.6 10.6 -2.2 8.2 0 5.5 Z" fill="#fffdf9" stroke="${INK}" stroke-width="1.1"/>
      </g>
    </g>`

    let orbitBack = ''
    let orbitFront = ''
    for (let i = 0; i < 4; i += 1) {
      const a = at * 0.56 + i * (Math.PI * 0.5) + 0.4
      const ox = 120 + Math.sin(a) * (124 + (i % 2) * 18)
      const oz = Math.cos(a)
      const oy = 114 + Math.sin(a * 1.4 + i) * 32 + oz * 20
      const tw = 0.68 + 0.32 * Math.sin(at * 2.8 + i * 1.7)
      const sc = (0.72 + (oz + 1) * 0.16) * tw
      const mote = `<g transform="translate(${f(ox)} ${f(oy)}) scale(${f2(sc)})" opacity="${f2((oz < 0 ? 0.58 : 0.9) * (0.82 + surgeEnv * 0.18))}"><circle class="glow-add" cx="0" cy="0" r="10.5" fill="url(#mote-glow)"/>${i === 0 ? fourStar(0, 0, 4.6, '#fffdf0', 'none', 0, 0.95) : '<circle cx="0" cy="0" r="2.4" fill="#fffdf0"/>'}</g>`
      if (oz < 0) orbitBack += mote
      else orbitFront += mote
    }

    return {
      aura,
      auraFloor,
      back,
      ...body,
      headBand,
      headFront,
      orbitBack,
      orbitFront,
      hatCastShadow,
      headRimLight,
    }
  },
}

const penyelam: Costume25DEntry = {
  id: 'penyelam',
  ears: 'show',
  hover: 4,
  viewBox: WIDE_SHOWCASE_VIEWBOX,
  ringLight: INK,
  ringDark: '#7dd3fc',
  patColors: ['#F48CA0', '#F5C451', '#7DD3FC'],
  sleeve: {
    sleeve: '#0EA5E9',
    cuff: '#FACC15',
    trim: '#0284C7',
    trimW: 1.5,
    shade: '#0C4A6E',
    seam: '#0284C7',
    seamOpacity: 0.6,
    glove: '#1E293B',
    shoulderBase: 47,
  },
  defs: `
    <clipPath id="dome-clip"><path id="dome-clip-path" d="" /></clipPath>
    <radialGradient id="diver-glass" cx="38%" cy="32%" r="68%">
      <stop offset="0%" stop-color="#FFFFFF" stop-opacity="0.06" />
      <stop offset="62%" stop-color="#5EEAD4" stop-opacity="0.08" />
      <stop offset="88%" stop-color="#0EA5E9" stop-opacity="0.24" />
      <stop offset="100%" stop-color="#0369A1" stop-opacity="0.44" />
    </radialGradient>
    <radialGradient id="diver-halo" cx="50%" cy="50%" r="50%">
      <stop offset="0%" stop-color="#38BDF8" stop-opacity="0.18" />
      <stop offset="100%" stop-color="#38BDF8" stop-opacity="0" />
    </radialGradient>
  `,
  render(ctx) {
    const {
      at,
      s,
      absS,
      hCx,
      headYOff,
      pitchPx,
      frontShift,
      frontScaleX,
      shoulderHalf,
      hatLagRot,
      backLagX,
      night,
      buildBody,
    } = ctx

    const aura = `<ellipse class="glow-add" cx="${f(120 - s * 10)}" cy="120" rx="146" ry="136" fill="url(#diver-halo)"/>`
    const auraFloor = floorRing(night, INK, '#7dd3fc')

    const tx = -s * 24 + backLagX
    const back = `<g transform="translate(${f(120 + tx)} ${f(166 - pitchPx * 0.4)})">
      <rect x="-66" y="-22" width="28" height="62" rx="13" fill="#FACC15" stroke="${INK}" stroke-width="3.4"/>
      <rect x="-65" y="4" width="26" height="8" fill="#0F172A"/>
      <rect x="-56" y="-31" width="8" height="10" rx="3" fill="#94A3B8" stroke="${INK}" stroke-width="2.2"/>
      <rect x="38" y="-22" width="28" height="62" rx="13" fill="#FACC15" stroke="${INK}" stroke-width="3.4"/>
      <rect x="39" y="4" width="26" height="8" fill="#0F172A"/>
      <rect x="48" y="-31" width="8" height="10" rx="3" fill="#94A3B8" stroke="${INK}" stroke-width="2.2"/>
    </g>`

    const bW = shoulderHalf
    const sil = `M${f(120 - bW)} 172 C${f(120 - bW - 5)} 192 ${f(120 - bW - 3)} 214 ${f(120 - bW + 10)} 220 Q120 223 ${f(120 + bW - 10)} 220 C${f(120 + bW + 3)} 214 ${f(120 + bW + 5)} 192 ${f(120 + bW)} 172 Z`
    const needleAng = Math.sin(at * 2.2) * 35
    const needleRad = (needleAng * Math.PI) / 180
    const body = buildBody(
      sil,
      `<path d="${sil}" fill="#0EA5E9"/>
      <g transform="translate(${f(frontShift)} 0) translate(120 196) scale(${f2(frontScaleX)} 1) translate(-120 -196)">
        <path d="M92 170 L97 216 M148 170 L143 216" stroke="#1E293B" stroke-width="7" ${RL}/>
        <circle cx="120" cy="193" r="10.5" fill="#F8FAFC" stroke="${INK}" stroke-width="2.4"/>
        <circle cx="120" cy="193" r="7.5" fill="#E0F2FE"/>
        <line x1="120" y1="193" x2="${f(120 + Math.sin(needleRad) * 5.8)}" y2="${f(193 - Math.cos(needleRad) * 5.8)}" stroke="#EF4444" stroke-width="1.8" stroke-linecap="round"/>
        <circle cx="120" cy="193" r="1.6" fill="${INK}"/>
        <path d="M56 208 Q120 216 184 208 L185 216 Q120 223 55 216 Z" fill="#1E293B"/>
        <rect x="112" y="207" width="16" height="9" rx="2.5" fill="#FACC15" stroke="${INK}" stroke-width="1.8"/>
      </g>`,
      '#0C4A6E',
      SHOWCASE_BODY_OPTS,
    )

    const hx = hCx
    const hy = 102 + headYOff + pitchPx * 0.26
    const drx = 98 * (1 - 0.04 * absS)
    const dry = 110
    const domeD = `M${f(hx - drx)} ${f(hy + 12)} C${f(hx - drx)} ${f(hy - dry)} ${f(hx + drx)} ${f(hy - dry)} ${f(hx + drx)} ${f(hy + 12)} C${f(hx + drx)} ${f(hy + 62)} ${f(hx + 52)} ${f(hy + 74)} ${f(hx)} ${f(hy + 74)} C${f(hx - 52)} ${f(hy + 74)} ${f(hx - drx)} ${f(hy + 62)} ${f(hx - drx)} ${f(hy + 12)} Z`

    const headBack = `
      <g transform="translate(${f(hx + drx - 8)} ${f(hy - 12)}) rotate(${f(hatLagRot * 0.4)})">
        <path d="M0 10 C18 6 20 -36 16 -68 Q15 -78 4 -78" fill="none" stroke="${INK}" stroke-width="11" ${RL}/>
        <path d="M0 10 C18 6 20 -36 16 -68 Q15 -78 4 -78" fill="none" stroke="#FACC15" stroke-width="6.5" ${RL}/>
        <circle cx="4" cy="-78" r="5" fill="#FB7185" stroke="${INK}" stroke-width="2"/>
      </g>
      <path d="${domeD}" fill="#BAE6FD" opacity="0.16"/>`

    const headFront = `
      <g clip-path="url(#dome-clip)">
        <path d="${domeD}" fill="url(#diver-glass)"/>
        <path d="M${f(hx - 62 + s * 22)} ${f(hy - 44)} Q${f(hx - 34 + s * 18)} ${f(hy - 70)} ${f(hx + 6 + s * 14)} ${f(hy - 66)}" fill="none" stroke="#FFFFFF" stroke-width="8.5" stroke-linecap="round" opacity="0.62"/>
        <path d="M${f(hx - 74 + s * 20)} ${f(hy - 14)} Q${f(hx - 76 + s * 20)} ${f(hy - 28)} ${f(hx - 68 + s * 21)} ${f(hy - 36)}" fill="none" stroke="#FFFFFF" stroke-width="6" stroke-linecap="round" opacity="0.48"/>
      </g>
      <path d="${domeD}" fill="none" stroke="#0EA5E9" stroke-width="4.5" opacity="0.32"/>
      <path d="${domeD}" fill="none" stroke="${INK}" stroke-width="3.6"/>
      <g transform="translate(${f(hx + s * 16)} ${f(hy - 76)})">
        <rect x="-12" y="-7" width="24" height="14" rx="6" fill="#FACC15" stroke="${INK}" stroke-width="2.6"/>
        <circle cx="0" cy="0" r="4.5" fill="#FEF9C3" stroke="${INK}" stroke-width="1.6"/>
      </g>
      <ellipse cx="${f(hx - drx + 2)}" cy="${f(hy + 12)}" rx="${f(9 - s * 3)}" ry="15" fill="#FACC15" stroke="${INK}" stroke-width="2.8"/>
      <ellipse cx="${f(hx - drx + 2)}" cy="${f(hy + 12)}" rx="${f(3.8 - s * 1.4)}" ry="6.5" fill="#0EA5E9"/>
      <ellipse cx="${f(hx + drx - 2)}" cy="${f(hy + 12)}" rx="${f(9 + s * 3)}" ry="15" fill="#FACC15" stroke="${INK}" stroke-width="2.8"/>
      <ellipse cx="${f(hx + drx - 2)}" cy="${f(hy + 12)}" rx="${f(3.8 + s * 1.4)}" ry="6.5" fill="#0EA5E9"/>`

    const collarFront = `
      <path d="M68 171 Q120 ${f(184 + pitchPx * 0.25)} 172 171 L168 179 Q120 ${f(192 + pitchPx * 0.25)} 72 179 Z" fill="#FACC15" stroke="${INK}" stroke-width="3" ${RL}/>
      <circle cx="${f(120 + frontShift * 0.8)}" cy="${f(181 + pitchPx * 0.2)}" r="3.4" fill="#94A3B8" stroke="${INK}" stroke-width="1.6"/>`

    let orbitBack = ''
    let orbitFront = ''
    const ang = at * 1.0 + 0.5
    const fx = 120 + Math.sin(ang) * 124
    const fz = Math.cos(ang)
    const fy = 136 + Math.sin(ang * 1.5) * 18 + fz * 26
    const dir = Math.cos(ang) >= 0 ? 1 : -1
    const fSc = 0.78 + (fz + 1) * 0.16
    const fish = `<g transform="translate(${f(fx)} ${f(fy)}) scale(${f2(dir * fSc)} ${f2(fSc)})" opacity="${fz < 0 ? '0.78' : '1'}">
      <path d="M-10 0 L-17 -6 L-15 0 L-17 6 Z" fill="#FB923C" stroke="${INK}" stroke-width="1.8" ${RL}/>
      <ellipse cx="0" cy="0" rx="11" ry="7.2" fill="#FB923C" stroke="${INK}" stroke-width="2"/>
      <path d="M-2 -6.5 Q1 0 -2 6.5" fill="none" stroke="#FFFFFF" stroke-width="2.6" stroke-linecap="round"/>
      <circle cx="5.5" cy="-1.2" r="1.6" fill="${INK}"/>
      <circle cx="6" cy="-1.6" r="0.6" fill="#FFFFFF"/>
    </g>`
    if (fz < 0) orbitBack += fish
    else orbitFront += fish

    for (const bb of DIVER_BUBBLES) {
      const u = (bb.phase + at * bb.speed) % 1
      const bx = 120 + bb.xOff + Math.sin(at * 2.2 + bb.seed) * 7
      const by = 216 - u * 230
      const op = (u < 0.15 ? u / 0.15 : 1 - (u - 0.15) / 0.85) * 0.82
      const bHtml = `<g opacity="${f2(op)}"><circle cx="${f(bx)}" cy="${f(by)}" r="${f2(bb.r)}" fill="#E0F7FF" stroke="#38BDF8" stroke-width="1.4"/><circle cx="${f(bx - bb.r * 0.32)}" cy="${f(by - bb.r * 0.32)}" r="${f2(bb.r * 0.28)}" fill="#FFFFFF"/></g>`
      if (Math.abs(bb.xOff) > 105) orbitFront += bHtml
      else orbitBack += bHtml
    }

    return {
      aura,
      auraFloor,
      back,
      ...body,
      headBack,
      headFront,
      collarFront,
      orbitBack,
      orbitFront,
      clipPaths: { 'dome-clip-path': domeD },
    }
  },
}

export const BATCH_SHOWCASE: Costume25DBatch = {
  samurai,
  tsuyu,
  penyihir,
  peri,
  penyelam,
}
