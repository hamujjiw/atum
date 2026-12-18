import {
  INK,
  clamp,
  drawNightBackdropStars,
  f,
  f2,
  floorRing,
  fourStar,
  lerp,
  quadPt,
} from './helpers'
import type { Costume25DBatch, Costume25DEntry } from './types'

const UCHIWA_D =
  'M-26 -2 C-27 -19 -16 -30 0 -30 C16 -30 27 -19 26 -2 C25 14 15 23 0 24 C-15 23 -25 14 -26 -2 Z'
const SHACHI_CREST_D =
  'M-3 -3.5 C-17 -5 -30 -15.5 -32.5 -29.5 C-33.8 -36.5 -29.5 -42.5 -23 -43.5 C-24.2 -38.8 -22.2 -36.4 -18.2 -38.2 C-21.2 -32.8 -19.8 -25.4 -13.5 -19.2 C-8.4 -14.2 -4.2 -12.0 0 -11.6 C4.2 -12.0 8.4 -14.2 13.5 -19.2 C19.8 -25.4 21.2 -32.8 18.2 -38.2 C22.2 -36.4 24.2 -38.8 23 -43.5 C29.5 -42.5 33.8 -36.5 32.5 -29.5 C30 -15.5 17 -5 3 -3.5 Z'

const GOLD_MATTE_DEF = `
  <linearGradient id="gold-matte" x1="18%" y1="0%" x2="82%" y2="100%">
    <stop offset="0%" stop-color="#f4de9a" />
    <stop offset="50%" stop-color="#ddb654" />
    <stop offset="100%" stop-color="#b38326" />
  </linearGradient>
`

function umeBlossom(
  x: number,
  y: number,
  sc: number,
  petalCol: string,
  centerCol = '#deb654',
  rot = 0,
): string {
  let pts = ''
  for (let i = 0; i < 5; i++) {
    const a = ((i * 72 - 90) * Math.PI) / 180
    pts += `<circle cx="${f2(Math.cos(a) * 2.4)}" cy="${f2(Math.sin(a) * 2.4)}" r="1.7" fill="${petalCol}"/>`
  }
  return `<g transform="translate(${f(x)} ${f(y)}) rotate(${f(rot)}) scale(${f2(sc)})">${pts}<circle cx="0" cy="0" r="1.15" fill="${centerCol}"/></g>`
}

function seigaihaBand(
  x0: number,
  x1: number,
  y: number,
  step: number,
  r: number,
  fill: string,
  arc1: string,
  arc2: string,
): string {
  let out = ''
  for (let cx = x0; cx <= x1; cx += step) {
    out += `<path d="M${f(cx - r)} ${f(y)} A${f(r)} ${f(r)} 0 0 1 ${f(cx + r)} ${f(y)} Z" fill="${fill}" stroke="${INK}" stroke-width="0.9"/>`
    out += `<path d="M${f(cx - r * 0.68)} ${f(y)} A${f(r * 0.68)} ${f(r * 0.68)} 0 0 1 ${f(cx + r * 0.68)} ${f(y)}" fill="none" stroke="${arc1}" stroke-width="1.05"/>`
    out += `<path d="M${f(cx - r * 0.34)} ${f(y)} A${f(r * 0.34)} ${f(r * 0.34)} 0 0 1 ${f(cx + r * 0.34)} ${f(y)}" fill="none" stroke="${arc2}" stroke-width="0.95"/>`
  }
  return out
}

const PERSIK_PETALS: readonly (readonly [number, number, number, number, number, number])[] = [
  [-102, 0.08, 0.085, 13, 0.96, 0.6],
  [108, 0.44, 0.078, 12, 0.88, 2.5],
  [-24, 0.78, 0.092, 10, 0.8, 4.3],
]

const PELA_BUTTONS: readonly (readonly [number, number])[] = [
  [109.5, 210.8],
  [130.5, 210.8],
  [109.5, 217.8],
  [130.5, 217.8],
]

const PELA_SPARKS: readonly (readonly [number, number, number, number])[] = [
  [38, 92, 0.3, 3.6],
  [206, 78, 2.2, 3.2],
  [198, 152, 4.1, 2.8],
]

const TAKO_SPARKS: readonly (readonly [number, number, number, number])[] = [
  [48, 124, 0.08, 3.3],
  [202, 138, 0.44, 3.0],
  [184, 86, 0.78, 2.5],
]

const SHACHI_SPARKS: readonly (readonly [number, number, number, number])[] = [
  [44, 88, 0.4, 3.4],
  [198, 126, 2.6, 3.0],
  [176, 62, 4.7, 2.5],
]

const persik: Costume25DEntry = {
  id: 'persik',
  ears: 'show',
  ringLight: '#c46f64',
  ringDark: '#f7c8bf',
  patColors: ['#f09b8e', '#f2da92', '#86bf7a'],
  sleeve: {
    sleeve: '#f8efe1',
    cuff: '#e58375',
    trim: '#deb654',
    trim2: '#293a5c',
    trimW: 1.4,
    shade: '#b89f86',
    seam: '#dfd0bc',
    flare: true,
  },
  defs: `
    ${GOLD_MATTE_DEF}
    <clipPath id="persik-hachi-clip"><path id="persik-hachi-clip-path" d="" /></clipPath>
    <radialGradient id="persik-halo" cx="50%" cy="48%" r="52%">
      <stop offset="0%" stop-color="#fff1ed" stop-opacity="0.48" />
      <stop offset="60%" stop-color="#f4b5a9" stop-opacity="0.14" />
      <stop offset="100%" stop-color="#f4b5a9" stop-opacity="0" />
    </radialGradient>
    <linearGradient id="persik-ivory" x1="20%" y1="0%" x2="80%" y2="100%">
      <stop offset="0%" stop-color="#fffdf8" />
      <stop offset="62%" stop-color="#f6ebda" />
      <stop offset="100%" stop-color="#e8d6be" />
    </linearGradient>
    <linearGradient id="persik-coral" x1="20%" y1="0%" x2="80%" y2="100%">
      <stop offset="0%" stop-color="#f6a89a" />
      <stop offset="52%" stop-color="#e48072" />
      <stop offset="100%" stop-color="#c46054" />
    </linearGradient>
    <linearGradient id="persik-coral-soft" x1="0%" y1="0%" x2="0%" y2="100%">
      <stop offset="0%" stop-color="#fbd2c8" />
      <stop offset="100%" stop-color="#eeaba0" />
    </linearGradient>
    <linearGradient id="persik-indigo" x1="20%" y1="0%" x2="80%" y2="100%">
      <stop offset="0%" stop-color="#35486e" />
      <stop offset="52%" stop-color="#243352" />
      <stop offset="100%" stop-color="#172238" />
    </linearGradient>
    <linearGradient id="persik-indigo-deep" x1="0%" y1="0%" x2="0%" y2="100%">
      <stop offset="0%" stop-color="#23314f" />
      <stop offset="100%" stop-color="#141d30" />
    </linearGradient>
    <radialGradient id="persik-fruit" cx="42%" cy="68%" r="68%">
      <stop offset="0%" stop-color="#fff4e4" />
      <stop offset="48%" stop-color="#f9bfb4" />
      <stop offset="100%" stop-color="#e67e7e" />
    </radialGradient>
    <linearGradient id="persik-leaf" x1="15%" y1="0%" x2="85%" y2="100%">
      <stop offset="0%" stop-color="#88c27c" />
      <stop offset="100%" stop-color="#56914e" />
    </linearGradient>
  `,
  render(ctx) {
    const {
      at,
      s,
      hCx,
      hTop,
      headYOff,
      headScaleX,
      pitchPx,
      frontShift,
      frontScaleX,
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
      makeBodySil,
      buildBody,
      RL,
    } = ctx
    const calm = still || reducedMotion

    const aura = `${drawNightBackdropStars(at, s, night)}<ellipse class="glow-add" cx="${f(120 - s * 10)}" cy="122" rx="146" ry="132" fill="url(#persik-halo)" opacity="${night ? '0.46' : '0.90'}"/>`
    const auraFloor = floorRing(night, '#c46f64', '#f7c8bf')
    const headRimLight = night
      ? {
          stroke: '#fbd2c8',
          transform: `translate(${f(s >= 0 ? -1.8 : 1.8)} -0.6)`,
          opacity: f2(0.18 + surgeEnv * 0.08),
        }
      : null

    const windFreq = patActive ? 13.0 : 2.5
    const windAmp = patActive ? 9.8 : 3.8
    const whip = calm ? 0 : propAng * 0.26
    const wind1 = (calm ? 0 : Math.sin(at * windFreq) * windAmp) + whip * 0.42
    const wind2 = (calm ? 0 : Math.sin(at * windFreq + 1.4) * (windAmp * 0.9)) + whip * 0.34
    const capeWave = calm
      ? 0
      : patActive
        ? Math.sin(patElapsed * 14) * 5.2
        : Math.sin(at * 2.0) * 1.6

    const bx = -s * 17 + backLagX * 0.62
    const cL = 42 + bx - capeWave * 0.55
    const cR = 198 + bx + capeWave * 0.55
    const back = `<g>
      <path d="M${f(71 + bx * 0.3)} 172 C${f(51 + bx * 0.85)} 190 ${f(cL - 4)} 207 ${f(cL + 2)} 216.5 Q${f(72 + bx * 0.72)} 223.8 ${f(98 + bx * 0.42)} 219.6 Q${f(120 + bx * 0.26)} 224.2 ${f(142 + bx * 0.42)} 219.6 Q${f(168 + bx * 0.72)} 223.8 ${f(cR - 2)} 216.5 C${f(cR + 4)} 207 ${f(189 + bx * 0.85)} 190 ${f(169 + bx * 0.3)} 172 Z" fill="url(#persik-coral-soft)" stroke="${INK}" stroke-width="3.2" ${RL}/>
      <path d="M${f(71 + bx * 0.3)} 172 C${f(56 + bx * 0.8)} 190 ${f(cL + 4)} 205 ${f(cL + 9)} 213.2 Q${f(76 + bx * 0.65)} 219.2 ${f(120 + bx * 0.26)} 219.2 Q${f(164 + bx * 0.65)} 219.2 ${f(cR - 9)} 213.2 C${f(cR - 4)} 205 ${f(184 + bx * 0.8)} 190 ${f(169 + bx * 0.3)} 172 Z" fill="url(#persik-indigo-deep)"/>
      <path d="M${f(cL + 16)} 188 Q${f(cL + 11)} 202 ${f(cL + 14)} 212 M${f(cR - 16)} 188 Q${f(cR - 11)} 202 ${f(cR - 14)} 212" fill="none" stroke="#101829" stroke-width="1.5" stroke-linecap="round" opacity="0.58"/>
      <path d="M${f(cL + 4)} 214.8 Q${f(72 + bx * 0.72)} 221.6 ${f(98 + bx * 0.42)} 217.8 Q${f(120 + bx * 0.26)} 222.0 ${f(142 + bx * 0.42)} 217.8 Q${f(168 + bx * 0.72)} 221.6 ${f(cR - 4)} 214.8" fill="none" stroke="#deb654" stroke-width="1.6" ${RL}/>
    </g>`

    const sil = makeBodySil(56.5)
    const cordSway = propAng * 0.28 + (patActive ? Math.sin(patElapsed * 15) * 4.5 : 0)
    const body = buildBody(
      sil,
      `<path d="${sil}" fill="url(#persik-ivory)"/>
      <g transform="translate(${f(frontShift)} 0) translate(120 196) scale(${f2(frontScaleX)} 1) translate(-120 -196)">
        <path d="M123 206 L126 224" fill="none" stroke="#d4bea4" stroke-width="1.35" opacity="0.72"/>
        <path d="M40 218.0 Q120 221.6 200 218.0" fill="none" stroke="#263657" stroke-width="1.45" opacity="0.72"/>
        <path d="M98 168 H142 L120 194 Z" fill="#fffdf9"/>
        <path d="M144 168 L115 196 L122 196 L149 168 Z" fill="#f7ebd9" stroke="${INK}" stroke-width="1.4" ${RL}/>
        <path d="M96 168 L125 196 L118 196 L91 168 Z" fill="#fffdf8" stroke="${INK}" stroke-width="1.45" ${RL}/>
        <path d="M100 169 L120 189 L140 169" fill="none" stroke="#28395c" stroke-width="1.9" ${RL}/>
        <path d="M40 168 H95 C101 182 106 196 108 224 H40 Z" fill="url(#persik-coral)" stroke="${INK}" stroke-width="1.75" ${RL}/>
        <path d="M200 168 H145 C139 182 134 196 132 224 H200 Z" fill="url(#persik-coral)" stroke="${INK}" stroke-width="1.75" ${RL}/>
        <path d="M40 214.0 Q75 216.6 107.6 216.8 L108.0 224 H40 Z" fill="url(#persik-indigo)"/>
        <path d="M200 214.0 Q165 216.6 132.4 216.8 L132.0 224 H200 Z" fill="url(#persik-indigo)"/>
        <path d="M40 214.0 Q75 216.6 107.6 216.8 M200 214.0 Q165 216.6 132.4 216.8" fill="none" stroke="#deb654" stroke-width="1.45" stroke-linecap="round"/>
        <path d="M93.5 168 C99.5 182 104.5 196 106.5 224" fill="none" stroke="#f0d27a" stroke-width="2.1"/>
        <path d="M146.5 168 C140.5 182 135.5 196 133.5 224" fill="none" stroke="#f0d27a" stroke-width="2.1"/>
        <path d="M90.8 168 C96.8 182 101.8 196 103.8 224 M149.2 168 C143.2 182 138.2 196 136.2 224" fill="none" stroke="#28395c" stroke-width="0.95" opacity="0.65"/>
        ${umeBlossom(84, 187, 0.86, '#fff3e2', '#c46054', -12)}
        ${umeBlossom(156, 187, 0.86, '#fff3e2', '#c46054', 14)}
        <path d="M40 195.0 Q120 203.2 200 195.0 L200 203.8 Q120 212.0 40 203.8 Z" fill="url(#persik-indigo)" stroke="${INK}" stroke-width="1.8" ${RL}/>
        <path d="M44 197.2 Q120 205.2 196 197.2 M44 201.8 Q120 209.8 196 201.8" fill="none" stroke="#deb654" stroke-width="1.05" opacity="0.82"/>
        <path d="M42 199.5 Q120 207.6 198 199.5" fill="none" stroke="${INK}" stroke-width="4.2" stroke-linecap="round"/>
        <path d="M42 199.5 Q120 207.6 198 199.5" fill="none" stroke="#c93f46" stroke-width="2.5" stroke-linecap="round"/>
        <path d="M46 199.6 Q120 207.6 194 199.6" fill="none" stroke="#f2d680" stroke-width="1.25" stroke-dasharray="3.2 3.2" stroke-linecap="round"/>
        <g transform="translate(120 204.2)">
          <g transform="rotate(${f(cordSway * 0.35)})">
            <path d="M-2.2 2.4 Q-7.2 8.2 -8.6 13.4 M2.2 2.4 Q7.2 8.2 8.6 13.4" fill="none" stroke="#c93f46" stroke-width="2.2" stroke-linecap="round"/>
            <circle cx="-8.6" cy="13.8" r="1.45" fill="url(#gold-matte)" stroke="${INK}" stroke-width="0.85"/>
            <circle cx="8.6" cy="13.8" r="1.45" fill="url(#gold-matte)" stroke="${INK}" stroke-width="0.85"/>
          </g>
          <circle cx="0" cy="0" r="5.0" fill="url(#gold-matte)" stroke="${INK}" stroke-width="1.6"/>
          <circle cx="0" cy="0" r="2.9" fill="#c93f46" stroke="#8f6414" stroke-width="0.7"/>
          <circle cx="0" cy="0" r="1.15" fill="#f7e3a4"/>
        </g>
        <g transform="translate(94 206.5) rotate(${f(6 + cordSway * 0.16)})">
          <path d="M-5.2 -2.8 L-6.2 -5.4 L-2.6 -4.0 L0 -5.6 L2.6 -4.0 L6.2 -5.4 L5.2 -2.8 Z" fill="#f6c5ba" stroke="${INK}" stroke-width="1.15" ${RL}/>
          <path d="M-5.2 -2.6 H5.2 C8.2 0.2 8.6 6.2 5.4 8.8 C2.4 10.6 -2.4 10.6 -5.4 8.8 C-8.6 6.2 -8.2 0.2 -5.2 -2.6 Z" fill="url(#persik-ivory)" stroke="${INK}" stroke-width="1.45" ${RL}/>
          <path d="M-2.2 -1.2 Q-2.8 3.6 -1.6 7.8 M2.2 -1.2 Q2.8 3.6 1.6 7.8" fill="none" stroke="#dcc8ae" stroke-width="0.85" stroke-linecap="round"/>
          <path d="M-5.6 -2.2 Q0 -0.6 5.6 -2.2" fill="none" stroke="#c93f46" stroke-width="1.8" stroke-linecap="round"/>
          <path d="M4.8 -2.0 Q8.2 -1.0 9.0 1.6" fill="none" stroke="#c93f46" stroke-width="1.15" stroke-linecap="round"/>
          <circle cx="9.2" cy="2.0" r="1.05" fill="#deb654"/>
          <circle cx="0" cy="4.2" r="2.0" fill="url(#persik-fruit)" stroke="#c46054" stroke-width="0.6"/>
        </g>
      </g>`,
      '#8d6c60',
      { neckOp: 0.2, rimBase: 0.06 },
    )

    const pcX = 120 + frontShift * 0.45
    const collarFront = `<g transform="translate(${f(pcX)} ${f(pitchPx * 0.14)}) scale(${f2(frontScaleX)} 1)">
      <path d="M-38 172 Q-26 177.5 -15 176.2 L-18 181.2 Q-30 182.0 -40 176.5 Z" fill="url(#persik-indigo)" stroke="${INK}" stroke-width="1.8" ${RL}/>
      <path d="M38 172 Q26 177.5 15 176.2 L18 181.2 Q30 182.0 40 176.5 Z" fill="url(#persik-indigo)" stroke="${INK}" stroke-width="1.8" ${RL}/>
      <circle cx="-20" cy="178.4" r="2.1" fill="url(#gold-matte)" stroke="${INK}" stroke-width="1.05"/>
      <circle cx="20" cy="178.4" r="2.1" fill="url(#gold-matte)" stroke="${INK}" stroke-width="1.05"/>
    </g>`

    const hx = hCx
    const hy = 122 + headYOff + pitchPx * 0.25
    const tailAx = hx - 52 * headScaleX - s * 5
    const tailAy = hTop + 26 + hatLagY * 0.16
    const t1X = tailAx - 64
    const t1Y = tailAy + 6 + wind1 * 1.1
    const t2X = tailAx - 52
    const t2Y = tailAy + 31 + wind2 * 1.05
    const headBack = `<g>
      <path d="M${f(tailAx + 2)} ${f(tailAy + 6)} C${f(tailAx - 18)} ${f(tailAy + 10 - wind2 * 0.34)} ${f(tailAx - 34)} ${f(tailAy + 29 + wind2 * 0.56)} ${f(t2X)} ${f(t2Y)} L${f(t2X + 9.5)} ${f(t2Y + 4.5)} L${f(t2X + 4.2)} ${f(t2Y + 11.8)} C${f(tailAx - 28)} ${f(tailAy + 39 + wind2 * 0.44)} ${f(tailAx - 14)} ${f(tailAy + 20 - wind2 * 0.2)} ${f(tailAx + 2)} ${f(tailAy + 15)} Z" fill="url(#persik-coral)" stroke="${INK}" stroke-width="2.4" ${RL}/>
      <path d="M${f(tailAx - 6)} ${f(tailAy + 12.5)} C${f(tailAx - 20)} ${f(tailAy + 16.5 - wind2 * 0.22)} ${f(tailAx - 34)} ${f(tailAy + 32.5 + wind2 * 0.42)} ${f(t2X + 9)} ${f(t2Y + 7.2)}" fill="none" stroke="#f0d27a" stroke-width="1.15" stroke-linecap="round" opacity="0.78"/>
      <path d="M${f(tailAx)} ${f(tailAy)} C${f(tailAx - 20)} ${f(tailAy - 8 - wind1 * 0.42)} ${f(tailAx - 42)} ${f(tailAy + 10 + wind1 * 0.56)} ${f(t1X)} ${f(t1Y)} L${f(t1X + 10.5)} ${f(t1Y + 5.8)} L${f(t1X + 3.6)} ${f(t1Y + 13.0)} C${f(tailAx - 36)} ${f(tailAy + 22 + wind1 * 0.44)} ${f(tailAx - 18)} ${f(tailAy + 4 - wind1 * 0.22)} ${f(tailAx)} ${f(tailAy + 10.2)} Z" fill="url(#persik-ivory)" stroke="${INK}" stroke-width="2.5" ${RL}/>
      <path d="M${f(tailAx - 5)} ${f(tailAy + 7.5)} C${f(tailAx - 22)} ${f(tailAy + 2 - wind1 * 0.24)} ${f(tailAx - 40)} ${f(tailAy + 18 + wind1 * 0.44)} ${f(t1X + 9.2)} ${f(t1Y + 9.0)}" fill="none" stroke="#e48072" stroke-width="2.0" stroke-linecap="round" opacity="0.88"/>
    </g>`

    const bandTopSpan = 61.5 * headScaleX
    const bandBotSpan = 67.5 * headScaleX
    const bSideY = hy - 36 + hatLagY * 0.18
    const bMidY = hy - 50 + hatLagY * 0.18
    const ctrlX = hx + s * 10
    const hachiD = `M${f(hx - bandTopSpan)} ${f(bSideY - 4.8)} Q${f(ctrlX)} ${f(bMidY - 5.2)} ${f(hx + bandTopSpan)} ${f(bSideY - 4.8)} C${f(hx + bandTopSpan + 3.6)} ${f(bSideY - 1.2)} ${f(hx + bandBotSpan + 2.6)} ${f(bSideY + 2.6)} ${f(hx + bandBotSpan)} ${f(bSideY + 5.2)} Q${f(ctrlX)} ${f(bMidY + 4.8)} ${f(hx - bandBotSpan)} ${f(bSideY + 5.2)} C${f(hx - bandBotSpan - 2.6)} ${f(bSideY + 2.6)} ${f(hx - bandTopSpan - 3.6)} ${f(bSideY - 1.2)} ${f(hx - bandTopSpan)} ${f(bSideY - 4.8)} Z`

    const hatCastShadow = {
      d: `M${f(hx - bandBotSpan)} ${f(bSideY + 3.8)} Q${f(ctrlX)} ${f(bMidY + 2.8)} ${f(hx + bandBotSpan)} ${f(bSideY + 3.8)} L${f(hx + bandBotSpan)} ${f(bSideY + 9.6)} Q${f(ctrlX)} ${f(bMidY + 9.0)} ${f(hx - bandBotSpan)} ${f(bSideY + 9.6)} Z`,
      opacity: '0.17',
    }

    const medPt = quadPt(
      hx - 64.5 * headScaleX,
      bSideY,
      ctrlX,
      bMidY,
      hx + 64.5 * headScaleX,
      bSideY,
      clamp(0.5 + s * 0.14, 0.36, 0.64),
    )
    const medX = hx + s * 17
    const medY = medPt.y - 1.2 + hatLagY * 0.14
    const medRot = s * 3.8 + hatLagRot * 0.22

    const headFront = `
      <g clip-path="url(#persik-hachi-clip)">
        <path d="${hachiD}" fill="url(#persik-ivory)"/>
        <path d="M${f(hx - bandBotSpan - 4)} ${f(bSideY + 0.6)} Q${f(ctrlX)} ${f(bMidY + 0.2)} ${f(hx + bandBotSpan + 4)} ${f(bSideY + 0.6)} L${f(hx + bandBotSpan + 4)} ${f(bSideY + 9)} L${f(hx - bandBotSpan - 4)} ${f(bSideY + 9)} Z" fill="url(#persik-coral-soft)"/>
        <path d="M${f(hx - bandTopSpan)} ${f(bSideY + 0.5)} Q${f(ctrlX)} ${f(bMidY + 0.1)} ${f(hx + bandTopSpan)} ${f(bSideY + 0.5)}" fill="none" stroke="#deb654" stroke-width="1.35"/>
        <path d="M${f(hx - bandTopSpan + 6)} ${f(bSideY - 1.6)} Q${f(ctrlX)} ${f(bMidY - 2.0)} ${f(hx + bandTopSpan - 6)} ${f(bSideY - 1.6)}" fill="none" stroke="#28395c" stroke-width="0.85" opacity="0.48"/>
      </g>
      <path d="${hachiD}" fill="none" stroke="${INK}" stroke-width="2.6" ${RL}/>
      <g transform="translate(${f(medX)} ${f(medY)}) rotate(${f(medRot)}) scale(${f2(frontScaleX)} 1)">
        <circle cx="-13.6" cy="0.8" r="2.1" fill="url(#gold-matte)" stroke="${INK}" stroke-width="1.15"/>
        <circle cx="13.6" cy="0.8" r="2.1" fill="url(#gold-matte)" stroke="${INK}" stroke-width="1.15"/>
        <circle cx="0" cy="-0.4" r="11.2" fill="url(#gold-matte)" stroke="${INK}" stroke-width="2.4"/>
        <circle cx="0" cy="-0.4" r="8.6" fill="#243352" stroke="#996d1b" stroke-width="0.7"/>
        <circle cx="0" cy="-0.4" r="7.0" fill="#fffaf2"/>
        <path d="M-2.2 4.8 C-7.4 5.4 -10.8 2.6 -10.4 -1.0 C-6.8 -0.8 -3.6 1.6 -2.2 4.8 Z" fill="url(#persik-leaf)" stroke="${INK}" stroke-width="1.2" ${RL}/>
        <path d="M-3.6 3.6 Q-6.8 2.4 -8.8 0.2" fill="none" stroke="#41733b" stroke-width="0.75" stroke-linecap="round"/>
        <path d="M2.2 4.8 C7.4 5.4 10.8 2.6 10.4 -1.0 C6.8 -0.8 3.6 1.6 2.2 4.8 Z" fill="url(#persik-leaf)" stroke="${INK}" stroke-width="1.2" ${RL}/>
        <path d="M3.6 3.6 Q6.8 2.4 8.8 0.2" fill="none" stroke="#41733b" stroke-width="0.75" stroke-linecap="round"/>
        <path d="M0 -8.2 C2.0 -5.6 6.8 -4.4 7.0 0.2 C7.2 4.4 3.8 6.4 0 5.6 C-3.8 6.4 -7.2 4.4 -7.0 0.2 C-6.8 -4.4 -2.0 -5.6 0 -8.2 Z" fill="url(#persik-fruit)" stroke="${INK}" stroke-width="1.45" ${RL}/>
        <path d="M0 -6.4 C-1.8 -3.0 -1.6 1.4 0 4.6" fill="none" stroke="#c96566" stroke-width="1.0" stroke-linecap="round" opacity="0.65"/>
        <path d="M-4.0 -1.8 C-4.4 0.6 -3.6 2.6 -2.2 3.6" fill="none" stroke="#fff7eb" stroke-width="1.2" stroke-linecap="round" opacity="0.45"/>
      </g>`

    const orbitBack = PERSIK_PETALS.map(([xBase, ph, spd, drift, sc, seed]) => {
      const u = (ph + at * spd * (1 + surgeEnv * 0.28)) % 1
      const px = 120 + xBase + Math.sin(at * 1.0 + seed) * drift - u * 20 - s * 9
      const py = -28 + u * 238
      const rot = (calm ? 0 : at * 28) + seed * 54
      const op = clamp(Math.sin(u * Math.PI) * (night ? 0.44 : 0.48), 0, 0.5)
      return `<g transform="translate(${f(px)} ${f(py)}) rotate(${f(rot)}) scale(${f2(sc)})" opacity="${f2(op)}">
        <path d="M0 -4.2 C3.0 -3.6 4.4 -0.4 3.0 2.6 C1.8 4.4 -1.8 4.4 -3.0 2.6 C-4.4 -0.4 -3.0 -3.6 0 -4.2 Z" fill="#f9c2b8" stroke="#d48074" stroke-width="0.75"/>
      </g>`
    }).join('')

    return {
      aura,
      auraFloor,
      back,
      ...body,
      collarFront,
      headBack,
      headFront,
      orbitBack,
      hatCastShadow,
      headRimLight,
      clipPaths: { 'persik-hachi-clip-path': hachiD },
    }
  },
}

const BAG_BODY_D =
  'M-12.5 -8.2 H11.5 C15 -8.2 16.8 -3.6 16.4 4.4 C16.0 11.6 12.8 14.8 6.8 14.8 H-8.2 C-13.4 14.8 -15.8 11.2 -15.4 3.6 C-15.0 -3.6 -14.2 -8.2 -12.5 -8.2 Z'
const BAG_FLAP_D =
  'M-13.4 -9.0 H12.4 C15.8 -9.0 16.8 -5.4 15.8 -1.0 C14.4 3.8 9.4 5.8 0 5.8 C-9.2 5.8 -14.0 3.8 -15.0 -1.0 C-15.8 -5.4 -15.0 -9.0 -13.4 -9.0 Z'
const PELA_CROWN_D =
  'M-22.2 -2.2 L-20.6 -22.2 C-20.6 -26.2 20.6 -26.2 20.6 -22.2 L22.2 -2.2 Q0 3.4 -22.2 -2.2 Z'
const PELA_RIBBON_D = 'M-21.6 -9.0 Q0 -3.4 21.6 -9.0 L22.2 -2.2 Q0 3.2 -22.2 -2.2 Z'

const pelabuhan: Costume25DEntry = {
  id: 'pelabuhan',
  ears: 'show',
  ringLight: '#4d678c',
  ringDark: '#e8c4ce',
  patColors: ['#c9607a', '#ebd496', '#e8a8b8'],
  sleeve: {
    sleeve: '#253859',
    cuff: '#182640',
    trim: '#e0bc72',
    trimW: 1.35,
    cuffDot: '#e4c278',
    shade: '#0e1726',
    seam: '#496591',
  },
  defs: `
    ${GOLD_MATTE_DEF}
    <clipPath id="pela-crown-clip"><path id="pela-crown-clip-path" d="" /></clipPath>
    <radialGradient id="pela-halo" cx="50%" cy="48%" r="52%">
      <stop offset="0%" stop-color="#ffffff" stop-opacity="0.48" />
      <stop offset="60%" stop-color="#c6d9ea" stop-opacity="0.14" />
      <stop offset="100%" stop-color="#c6d9ea" stop-opacity="0" />
    </radialGradient>
    <linearGradient id="pela-ivory" x1="20%" y1="0%" x2="80%" y2="100%">
      <stop offset="0%" stop-color="#fffdf7" />
      <stop offset="60%" stop-color="#f3e6cf" />
      <stop offset="100%" stop-color="#e0cead" />
    </linearGradient>
    <linearGradient id="pela-navy" x1="20%" y1="0%" x2="80%" y2="100%">
      <stop offset="0%" stop-color="#2e4469" />
      <stop offset="52%" stop-color="#1f304f" />
      <stop offset="100%" stop-color="#142038" />
    </linearGradient>
    <linearGradient id="pela-cape-top" x1="20%" y1="0%" x2="80%" y2="100%">
      <stop offset="0%" stop-color="#3c5782" />
      <stop offset="55%" stop-color="#2a3f63" />
      <stop offset="100%" stop-color="#1d2d4a" />
    </linearGradient>
    <linearGradient id="pela-cape-back" x1="0%" y1="0%" x2="0%" y2="100%">
      <stop offset="0%" stop-color="#1f304f" />
      <stop offset="100%" stop-color="#111b2e" />
    </linearGradient>
    <linearGradient id="pela-wine" x1="20%" y1="0%" x2="80%" y2="100%">
      <stop offset="0%" stop-color="#c9607a" />
      <stop offset="52%" stop-color="#9e3f58" />
      <stop offset="100%" stop-color="#762a3f" />
    </linearGradient>
    <linearGradient id="pela-wine-deep" x1="0%" y1="0%" x2="0%" y2="100%">
      <stop offset="0%" stop-color="#963952" />
      <stop offset="100%" stop-color="#682336" />
    </linearGradient>
    <linearGradient id="pela-emerald" x1="15%" y1="0%" x2="85%" y2="100%">
      <stop offset="0%" stop-color="#64a17b" />
      <stop offset="100%" stop-color="#3c7051" />
    </linearGradient>
    <linearGradient id="pela-leather" x1="18%" y1="0%" x2="82%" y2="100%">
      <stop offset="0%" stop-color="#c9854a" />
      <stop offset="54%" stop-color="#9e602b" />
      <stop offset="100%" stop-color="#73421a" />
    </linearGradient>
    <linearGradient id="pela-leather-hi" x1="18%" y1="0%" x2="82%" y2="100%">
      <stop offset="0%" stop-color="#d8975d" />
      <stop offset="56%" stop-color="#b06e35" />
      <stop offset="100%" stop-color="#874f20" />
    </linearGradient>
    <radialGradient id="pela-pearl" cx="38%" cy="34%" r="64%">
      <stop offset="0%" stop-color="#fffdf9" />
      <stop offset="68%" stop-color="#f5ece3" />
      <stop offset="100%" stop-color="#d9cbc0" />
    </radialGradient>
  `,
  render(ctx) {
    const {
      at,
      s,
      c,
      hCx,
      hTop,
      headScaleX,
      pitchPx,
      breath,
      frontShift,
      frontScaleX,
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
      makeBodySil,
      buildBody,
      RL,
    } = ctx
    const calm = still || reducedMotion

    const aura = `${drawNightBackdropStars(at, s, night)}<ellipse class="glow-add" cx="${f(120 - s * 10)}" cy="122" rx="146" ry="132" fill="url(#pela-halo)" opacity="${night ? '0.46' : '0.90'}"/>`
    const auraFloor = floorRing(night, '#4d678c', '#e8c4ce')
    const headRimLight = night
      ? {
          stroke: '#e0c6cf',
          transform: `translate(${f(s >= 0 ? -1.8 : 1.8)} -0.6)`,
          opacity: f2(0.18 + surgeEnv * 0.08),
        }
      : null

    const ribFreq = patActive ? 12.5 : 2.3
    const ribAmp = patActive ? 7.8 : 3.0
    const whip = calm ? 0 : propAng * 0.22
    const rw1 = (calm ? 0 : Math.sin(at * ribFreq) * ribAmp) - whip * 0.36
    const rw2 = (calm ? 0 : Math.sin(at * ribFreq + 1.35) * (ribAmp * 0.88)) - whip * 0.28
    const bx = -s * 14 + backLagX * 0.52
    const drapeSway = calm
      ? 0
      : patActive
        ? Math.sin(patElapsed * 13) * 3.2
        : Math.sin(at * 1.9) * 1.1

    const bagBehind = s < -0.18
    const bagX = 120 - 54 * c + 12 * s + backLagX * 0.25
    const bagY = 207.0 + breath * 0.4
    const bagRot = 7 + propAng * 0.2 - s * 5
    const satchelHtml = `<g transform="translate(${f(bagX)} ${f(bagY)}) rotate(${f(bagRot)}) scale(0.86)">
      <g transform="translate(-11.5 -5.5) rotate(-26)">
        <rect x="-3.4" y="-7.2" width="6.8" height="9.4" rx="1.2" fill="none" stroke="${INK}" stroke-width="4.4"/>
      </g>
      <path d="${BAG_BODY_D}" fill="none" stroke="${INK}" stroke-width="6.0" ${RL}/>
      <path d="${BAG_FLAP_D}" fill="none" stroke="${INK}" stroke-width="6.0" ${RL}/>
      <path d="${BAG_BODY_D}" fill="url(#pela-leather)"/>
      <path d="M-15.0 8.5 C-14.5 12.8 -11.5 14.8 -7.2 14.8 L-10.2 8.2 Z" fill="#633715"/>
      <path d="M15.8 8.5 C15.2 12.8 12.2 14.8 7.6 14.8 L10.8 8.2 Z" fill="#633715"/>
      <path d="M-11.0 11.4 Q0 13.6 11.0 11.4" fill="none" stroke="#e8be8c" stroke-width="0.95" stroke-dasharray="2.4 2.0" opacity="0.72"/>
      <g transform="translate(-11.5 -5.5) rotate(-26)">
        <rect x="-3.4" y="-7.2" width="6.8" height="9.4" rx="1.2" fill="#fffaf0" stroke="${INK}" stroke-width="1.25"/>
        <circle cx="0" cy="-4.6" r="1.15" fill="#b34c66"/>
        <path d="M-1.8 -1.4 H1.8 M-1.4 0.6 H1.4" stroke="#b59d82" stroke-width="0.85" stroke-linecap="round"/>
      </g>
      <path d="${BAG_FLAP_D}" fill="url(#pela-leather-hi)" stroke="${INK}" stroke-width="1.6" ${RL}/>
      <path d="M-11.4 -0.8 Q0 4.0 11.4 -0.8" fill="none" stroke="#f0c896" stroke-width="0.9" stroke-dasharray="2.4 2.0" opacity="0.74"/>
      <rect x="-8.6" y="-0.4" width="3.8" height="10.8" rx="1.1" fill="#78451b" stroke="${INK}" stroke-width="1.05"/>
      <rect x="-9.4" y="2.8" width="5.4" height="4.4" rx="1.0" fill="url(#gold-matte)" stroke="${INK}" stroke-width="1.05"/>
      <rect x="4.8" y="-0.4" width="3.8" height="10.8" rx="1.1" fill="#78451b" stroke="${INK}" stroke-width="1.05"/>
      <rect x="4.0" y="2.8" width="5.4" height="4.4" rx="1.0" fill="url(#gold-matte)" stroke="${INK}" stroke-width="1.05"/>
    </g>`

    const cL = 47 + bx - drapeSway * 0.45
    const cR = 193 + bx + drapeSway * 0.45
    const back = `<g>
      <path d="M${f(74 + bx * 0.3)} 178 C${f(60 + bx * 0.8)} 195 ${f(52 + bx * 0.9)} 209 ${f(56 + bx * 0.9)} 218.5 Q${f(120 + bx * 0.3)} 223.8 ${f(184 + bx * 0.9)} 218.5 C${f(188 + bx * 0.9)} 209 ${f(180 + bx * 0.8)} 195 ${f(166 + bx * 0.3)} 178 Z" fill="url(#pela-cape-back)" stroke="${INK}" stroke-width="3.0" ${RL}/>
      <path d="M${f(71 + bx * 0.3)} 170 C${f(54 + bx * 0.8)} 184 ${f(cL - 3)} 196 ${f(cL + 3)} 204.0 Q${f(68 + bx * 0.72)} 210.2 ${f(88 + bx * 0.48)} 205.5 Q${f(120 + bx * 0.25)} 211.0 ${f(152 + bx * 0.48)} 205.5 Q${f(172 + bx * 0.72)} 210.2 ${f(cR - 3)} 204.0 C${f(cR + 3)} 196 ${f(186 + bx * 0.8)} 184 ${f(169 + bx * 0.3)} 170 Z" fill="url(#pela-navy)" stroke="${INK}" stroke-width="3.0" ${RL}/>
      <path d="M${f(cL + 4)} 202.2 Q${f(68 + bx * 0.72)} 208.2 ${f(88 + bx * 0.48)} 203.8 Q${f(120 + bx * 0.25)} 209.0 ${f(152 + bx * 0.48)} 203.8 Q${f(172 + bx * 0.72)} 208.2 ${f(cR - 4)} 202.2" fill="none" stroke="#e0bc72" stroke-width="1.45" ${RL}/>
    </g>${bagBehind ? satchelHtml : ''}`

    const sil = makeBodySil(57.2)
    const body = buildBody(
      sil,
      `<path d="${sil}" fill="url(#pela-navy)"/>
      <g transform="translate(${f(frontShift)} 0) translate(120 196) scale(${f2(frontScaleX)} 1) translate(-120 -196)">
        <path d="M120 205 V224" stroke="#0f1829" stroke-width="1.5" opacity="0.78"/>
        <path d="M40 218.2 Q120 222.0 200 218.2" fill="none" stroke="#c99e57" stroke-width="1.2" opacity="0.78"/>
        <path d="M40 220.4 Q120 224.0 200 220.4" fill="none" stroke="#e4c278" stroke-width="0.95" opacity="0.68"/>
        ${PELA_BUTTONS.map(
          ([kx, ky]) => `
          <circle cx="${kx}" cy="${ky}" r="2.7" fill="url(#gold-matte)" stroke="${INK}" stroke-width="1.15"/>
          <circle cx="${kx}" cy="${ky}" r="1.45" fill="none" stroke="#966c1f" stroke-width="0.55" opacity="0.72"/>
        `,
        ).join('')}
        <path d="M40 199.0 Q120 205.6 200 199.0 L200 205.2 Q120 211.8 40 205.2 Z" fill="#182640" stroke="${INK}" stroke-width="1.55"/>
        <path d="M44 200.8 Q120 207.2 196 200.8 M44 203.6 Q120 210.0 196 203.6" fill="none" stroke="#c99e57" stroke-width="0.85" opacity="0.78"/>
        <rect x="114.6" y="202.0" width="10.8" height="6.8" rx="1.6" fill="url(#gold-matte)" stroke="${INK}" stroke-width="1.35"/>
        <rect x="117.0" y="203.7" width="6.0" height="3.4" rx="0.7" fill="#182640"/>
        <path d="M40 192.5 C58 198.5 76 199.5 92 194.8 C104 199.8 114 200.2 120 196.6 C126 200.2 136 199.8 148 194.8 C164 199.5 182 198.5 200 192.5 L200 196.2 Q120 203.0 40 196.2 Z" fill="#0d1524" opacity="0.34"/>
        <path d="M40 168 H200 L198 191.5 C182 197.4 164 198.4 148 193.6 C136 198.4 126 198.8 120 195.2 C114 198.8 104 198.4 92 193.6 C76 198.4 58 197.4 42 191.5 Z" fill="url(#pela-navy)" stroke="${INK}" stroke-width="1.75" ${RL}/>
        <path d="M44 190.0 C59 195.6 76 196.4 92 192.0 C104 196.6 114 197.0 120 193.6 C126 197.0 136 196.6 148 192.0 C164 196.4 181 195.6 196 190.0" fill="none" stroke="#e4c278" stroke-width="1.45" ${RL}/>
        <path d="M45 187.8 C59 193.2 76 194.0 92 189.8 C104 194.2 114 194.6 120 191.4 C126 194.6 136 194.2 148 189.8 C164 194.0 181 193.2 195 187.8" fill="none" stroke="#c99e57" stroke-width="0.9" opacity="0.82"/>
        <path d="M44 168 H196 L193 184.2 C178 189.2 160 190.0 144 185.8 C134 189.8 125 190.0 120 187.0 C115 190.0 106 189.8 96 185.8 C80 190.0 62 189.2 47 184.2 Z" fill="url(#pela-cape-top)" stroke="${INK}" stroke-width="1.65" ${RL}/>
        <path d="M49 182.8 C63 187.4 80 188.2 96 184.2 C106 188.0 115 188.2 120 185.4 C125 188.2 134 188.0 144 184.2 C160 188.2 177 187.4 191 182.8" fill="none" stroke="#e4c278" stroke-width="1.35" ${RL}/>
        <path d="M120 176 V195.0" stroke="#10192b" stroke-width="1.35" opacity="0.72"/>
        <circle cx="112.5" cy="193.4" r="2.25" fill="url(#gold-matte)" stroke="${INK}" stroke-width="1.05"/>
        <circle cx="127.5" cy="193.4" r="2.25" fill="url(#gold-matte)" stroke="${INK}" stroke-width="1.05"/>
        <path d="M149 167 L157 167 L67 211 L61 206 Z" fill="url(#pela-leather)" stroke="${INK}" stroke-width="1.5" ${RL}/>
        <path d="M153 168 L64 208.5" fill="none" stroke="#f0c896" stroke-width="0.9" stroke-dasharray="2.6 2.2" opacity="0.78"/>
        <g transform="translate(139 175.0) rotate(-25)">
          <rect x="-4.0" y="-2.8" width="8.0" height="5.6" rx="1.2" fill="url(#gold-matte)" stroke="${INK}" stroke-width="1.05"/>
          <rect x="-2.1" y="-1.3" width="4.2" height="2.6" rx="0.5" fill="#78451b"/>
        </g>
      </g>`,
      '#0e1726',
      { neckOp: 0.24, rimBase: 0.07, afterClip: bagBehind ? '' : satchelHtml },
    )

    const colX = 120 + frontShift * 0.72
    const colY = 176.0 + pitchPx * 0.16
    const bowSway = propAng * 0.2 + (patActive ? Math.sin(patElapsed * 15) * 4.2 : 0)
    const collarFront = `<g transform="translate(${f(colX)} ${f(colY)}) scale(${f2(frontScaleX)} 1)">
      <path d="M-1.2 -0.6 C-8.2 -3.0 -18.8 -3.4 -21.8 0.4 C-24.0 3.6 -18.4 9.8 -10.2 10.0 C-5.4 10.1 -2.0 7.4 -0.4 3.8 Z" fill="url(#pela-ivory)" stroke="${INK}" stroke-width="1.85" ${RL}/>
      <path d="M-19.2 1.6 C-20.6 4.2 -16.6 7.8 -10.2 8.0" fill="none" stroke="#c99e57" stroke-width="1.05" stroke-linecap="round" opacity="0.82"/>
      <path d="M1.2 -0.6 C8.2 -3.0 18.8 -3.4 21.8 0.4 C24.0 3.6 18.4 9.8 10.2 10.0 C5.4 10.1 2.0 7.4 0.4 3.8 Z" fill="url(#pela-ivory)" stroke="${INK}" stroke-width="1.85" ${RL}/>
      <path d="M19.2 1.6 C20.6 4.2 16.6 7.8 10.2 8.0" fill="none" stroke="#c99e57" stroke-width="1.05" stroke-linecap="round" opacity="0.82"/>
      <g transform="translate(0 5.4) rotate(${f(bowSway * 0.34)})">
        <path d="M-1.6 1.4 L-6.8 9.2 L-3.2 7.8 L-1.4 9.8 L0.2 2.2 Z M1.6 1.4 L6.8 9.2 L3.2 7.8 L1.4 9.8 L-0.2 2.2 Z" fill="url(#pela-wine-deep)" stroke="${INK}" stroke-width="1.35" ${RL}/>
        <path d="M-0.8 0 C-5.0 -5.6 -12.2 -4.2 -11.0 1.2 C-10.2 5.4 -4.6 4.6 -0.8 1.2 Z" fill="url(#pela-wine)" stroke="${INK}" stroke-width="1.55" ${RL}/>
        <path d="M0.8 0 C5.0 -5.6 12.2 -4.2 11.0 1.2 C10.2 5.4 4.6 4.6 0.8 1.2 Z" fill="url(#pela-wine)" stroke="${INK}" stroke-width="1.55" ${RL}/>
        <path d="M-3.4 -0.4 C-6.2 -1.8 -8.2 -0.8 -7.8 0.8 M3.4 -0.4 C6.2 -1.8 8.2 -0.8 7.8 0.8" fill="none" stroke="#e49eb0" stroke-width="1.0" stroke-linecap="round" opacity="0.65"/>
        <circle cx="0" cy="0.6" r="3.4" fill="url(#gold-matte)" stroke="${INK}" stroke-width="1.35"/>
        <circle cx="0" cy="0.6" r="2.2" fill="url(#pela-pearl)"/>
      </g>
    </g>`

    const hx = hCx + s * 14 + 1.5
    const hy = hTop + 9.2 + hatLagY * 0.34
    const rAx = hx + 18 * frontScaleX
    const rAy = hy - 1.5
    const rt1X = hCx + 94 * headScaleX - s * 6
    const rt1Y = hTop + 26 + rw1 * 1.05
    const rt2X = hCx + 84 * headScaleX - s * 5
    const rt2Y = hTop + 42 + rw2 * 1.0
    const headBack = `<g>
      <path d="M${f(rAx)} ${f(rAy + 4)} C${f(rAx + 18)} ${f(rAy + 10 - rw2 * 0.25)} ${f(rt2X - 14)} ${f(rt2Y - 12 + rw2 * 0.45)} ${f(rt2X)} ${f(rt2Y)} C${f(rt2X - 2.5)} ${f(rt2Y + 4.5)} ${f(rt2X - 6.8)} ${f(rt2Y + 8.0)} ${f(rt2X - 10.2)} ${f(rt2Y + 8.4)} C${f(rt2X - 18)} ${f(rt2Y - 2 + rw2 * 0.35)} ${f(rAx + 12)} ${f(rAy + 16 - rw2 * 0.15)} ${f(rAx - 2)} ${f(rAy + 11)} Z" fill="url(#pela-wine-deep)" stroke="${INK}" stroke-width="2.2" ${RL}/>
      <path d="M${f(rAx)} ${f(rAy)} C${f(rAx + 20)} ${f(rAy - 2 - rw1 * 0.3)} ${f(rt1X - 18)} ${f(rt1Y - 10 + rw1 * 0.45)} ${f(rt1X)} ${f(rt1Y)} C${f(rt1X - 2.2)} ${f(rt1Y + 4.8)} ${f(rt1X - 6.5)} ${f(rt1Y + 8.6)} ${f(rt1X - 10.6)} ${f(rt1Y + 9.2)} C${f(rt1X - 22)} ${f(rt1Y - 1 + rw1 * 0.35)} ${f(rAx + 16)} ${f(rAy + 7 - rw1 * 0.18)} ${f(rAx - 1)} ${f(rAy + 8.4)} Z" fill="url(#pela-wine)" stroke="${INK}" stroke-width="2.3" ${RL}/>
      <path d="M${f(rAx + 8)} ${f(rAy + 4.6)} C${f(rAx + 24)} ${f(rAy + 4 - rw1 * 0.2)} ${f(rt1X - 20)} ${f(rt1Y - 2 + rw1 * 0.35)} ${f(rt1X - 8.5)} ${f(rt1Y + 5.2)}" fill="none" stroke="#e4c278" stroke-width="1.0" stroke-linecap="round" opacity="0.72"/>
    </g>`

    const hRot = 4.5 + s * 3.8 + hatLagRot * 0.32
    const hatCastShadow = {
      d: `M${f(hx - 32)} ${f(hy + 1.5)} Q${f(hx)} ${f(hy + 11.5)} ${f(hx + 32)} ${f(hy + 2.5)} Q${f(hx)} ${f(hy + 6.5)} ${f(hx - 32)} ${f(hy + 1.5)} Z`,
      opacity: '0.20',
    }

    const headFront = `<g transform="translate(${f(hx)} ${f(hy)}) rotate(${f(hRot)}) scale(${f2(frontScaleX)} 1)">
      <ellipse cx="0" cy="-0.4" rx="35.5" ry="8.0" fill="none" stroke="${INK}" stroke-width="5.8"/>
      <path d="${PELA_CROWN_D}" fill="none" stroke="${INK}" stroke-width="5.8" ${RL}/>
      <ellipse cx="0" cy="0.6" rx="35.4" ry="7.6" fill="#d3be9c"/>
      <ellipse cx="0" cy="-1.2" rx="35.4" ry="7.4" fill="url(#pela-ivory)" stroke="${INK}" stroke-width="1.5"/>
      <ellipse cx="0" cy="-1.2" rx="30.6" ry="5.4" fill="none" stroke="#d4bf9e" stroke-width="0.95" opacity="0.72"/>
      <ellipse cx="0" cy="-1.2" rx="26.2" ry="4.2" fill="none" stroke="#dfd0b6" stroke-width="0.75" stroke-dasharray="3 2.5" opacity="0.68"/>
      <g clip-path="url(#pela-crown-clip)">
        <path d="${PELA_CROWN_D}" fill="url(#pela-ivory)"/>
        <path d="M-21.0 -18.2 Q0 -14.2 21.0 -18.2 M-21.4 -14.8 Q0 -10.8 21.4 -14.8 M-21.8 -11.4 Q0 -7.4 21.8 -11.4" fill="none" stroke="#d4be9b" stroke-width="0.95" opacity="0.64"/>
        <path d="M-12 -24 V-9 M-4 -25 V-8 M4 -25 V-8 M12 -24 V-9" stroke="#dfd0b4" stroke-width="0.65" opacity="0.38"/>
        <path d="M8 -26 L24 -26 L25 4 L10 4 Z" fill="#c9b18d" opacity="0.22"/>
        <path d="M-20.4 -22.2 Q0 -18.4 20.4 -22.2" fill="none" stroke="#ccb48f" stroke-width="1.2" opacity="0.80"/>
      </g>
      <path d="${PELA_CROWN_D}" fill="none" stroke="${INK}" stroke-width="1.6" ${RL}/>
      <path d="${PELA_RIBBON_D}" fill="url(#pela-wine)" stroke="${INK}" stroke-width="1.5" ${RL}/>
      <path d="M-21.2 -7.8 Q0 -2.4 21.2 -7.8" fill="none" stroke="#e4c278" stroke-width="0.95" opacity="0.82"/>
      <path d="M16.5 -6.0 C23.5 -4.8 29.2 -2.2 33.4 2.2 L29.4 5.2 C25.6 1.2 20.6 -0.8 14.8 -1.8 Z" fill="url(#pela-wine)" stroke="${INK}" stroke-width="1.35" ${RL}/>
      <path d="M17.2 -3.6 C22.8 -2.6 27.6 -0.6 31.0 2.6" fill="none" stroke="#e4c278" stroke-width="0.85" stroke-linecap="round" opacity="0.75"/>
      <g transform="translate(13.8 -6.6)">
        <path d="M-3.0 1.4 C-8.2 1.2 -10.8 -1.8 -8.6 -4.6 C-5.2 -4.6 -2.6 -2.0 -3.0 1.4 Z" fill="url(#pela-emerald)" stroke="${INK}" stroke-width="1.15" ${RL}/>
        <path d="M3.2 1.6 C8.0 2.6 10.6 0.2 9.4 -3.0 C6.2 -3.2 3.8 -1.0 3.2 1.6 Z" fill="url(#pela-emerald)" stroke="${INK}" stroke-width="1.15" ${RL}/>
        <circle cx="-2.8" cy="-1.2" r="3.4" fill="#943750" stroke="${INK}" stroke-width="1.1"/>
        <circle cx="2.8" cy="-1.2" r="3.4" fill="#943750" stroke="${INK}" stroke-width="1.1"/>
        <circle cx="0" cy="-3.4" r="3.3" fill="#a3405a" stroke="${INK}" stroke-width="1.1"/>
        <circle cx="0" cy="1.8" r="3.2" fill="#8d324a" stroke="${INK}" stroke-width="1.1"/>
        <circle cx="-1.6" cy="-1.4" r="2.6" fill="#c9607a"/>
        <circle cx="1.6" cy="-1.2" r="2.6" fill="#c9607a"/>
        <circle cx="0" cy="0.4" r="2.6" fill="#bf546f"/>
        <circle cx="0" cy="-0.8" r="2.2" fill="#e6a2b3"/>
        <path d="M-1.2 -1.0 C-0.6 -2.2 1.2 -2.0 1.5 -0.6 C1.7 0.5 0.4 1.2 -0.5 0.6 C-1.1 0.2 -0.9 -0.6 0 -0.8" fill="none" stroke="#7d2b40" stroke-width="0.95" stroke-linecap="round"/>
      </g>
    </g>`

    const orbitBack = PELA_SPARKS.map(([gx, gy, ph, r]) => {
      const tw = 0.5 + 0.5 * Math.sin(at * 1.8 + ph)
      const op = clamp(0.18 + tw * 0.26 + surgeEnv * 0.08, 0.14, 0.48)
      const xx = gx - s * 8 + Math.sin(at * 0.9 + ph) * 3.0
      const yy = gy + Math.cos(at * 1.1 + ph) * 3.2
      return fourStar(xx, yy, r * (0.84 + tw * 0.22), '#f7eac2', '#cfb068', 0.55, op)
    }).join('')

    return {
      aura,
      auraFloor,
      back,
      ...body,
      collarFront,
      headBack,
      headFront,
      orbitBack,
      hatCastShadow,
      headRimLight,
      clipPaths: { 'pela-crown-clip-path': PELA_CROWN_D },
    }
  },
}

const takoyaki: Costume25DEntry = {
  id: 'takoyaki',
  ears: 'show',
  ringLight: '#b84835',
  ringDark: '#f2ce85',
  patColors: ['#e04e38', '#f0cf7a', '#f2a18a'],
  sleeve: {
    sleeve: '#cf412c',
    cuff: '#1d2d4c',
    trim: '#e0b852',
    trim2: '#f6ead3',
    trimW: 1.45,
    shade: '#6e1e12',
    seam: '#e6725c',
    flare: true,
  },
  defs: `
    ${GOLD_MATTE_DEF}
    <clipPath id="tako-hachi-clip"><path id="tako-hachi-clip-path" d="" /></clipPath>
    <clipPath id="tako-uchiwa-clip"><path d="${UCHIWA_D}" /></clipPath>
    <radialGradient id="tako-halo" cx="50%" cy="48%" r="52%">
      <stop offset="0%" stop-color="#fff3e0" stop-opacity="0.46" />
      <stop offset="60%" stop-color="#f0be92" stop-opacity="0.14" />
      <stop offset="100%" stop-color="#f0be92" stop-opacity="0" />
    </radialGradient>
    <linearGradient id="tako-vermilion" x1="20%" y1="0%" x2="80%" y2="100%">
      <stop offset="0%" stop-color="#e5553e" />
      <stop offset="52%" stop-color="#c93c28" />
      <stop offset="100%" stop-color="#9e2919" />
    </linearGradient>
    <linearGradient id="tako-indigo" x1="20%" y1="0%" x2="80%" y2="100%">
      <stop offset="0%" stop-color="#2e446e" />
      <stop offset="55%" stop-color="#1c2c4a" />
      <stop offset="100%" stop-color="#121d33" />
    </linearGradient>
    <linearGradient id="tako-cream" x1="0%" y1="0%" x2="0%" y2="100%">
      <stop offset="0%" stop-color="#fffdf7" />
      <stop offset="64%" stop-color="#f6ead3" />
      <stop offset="100%" stop-color="#e6d2ae" />
    </linearGradient>
    <linearGradient id="tako-fan" x1="0%" y1="0%" x2="0%" y2="100%">
      <stop offset="0%" stop-color="#fffaf0" />
      <stop offset="62%" stop-color="#fcede0" />
      <stop offset="100%" stop-color="#f2b5a2" />
    </linearGradient>
    <linearGradient id="tako-bamboo" x1="0%" y1="0%" x2="100%" y2="0%">
      <stop offset="0%" stop-color="#e5c385" />
      <stop offset="100%" stop-color="#b88740" />
    </linearGradient>
  `,
  render(ctx) {
    const {
      at,
      s,
      hCx,
      hTop,
      headYOff,
      headScaleX,
      pitchPx,
      frontShift,
      frontScaleX,
      hatLagY,
      propAng,
      backLagX,
      patActive,
      patElapsed,
      surgeEnv,
      night,
      still,
      reducedMotion,
      makeBodySil,
      buildBody,
      RL,
    } = ctx
    const calm = still || reducedMotion

    const aura = `${drawNightBackdropStars(at, s, night)}<ellipse class="glow-add" cx="${f(120 - s * 10)}" cy="122" rx="146" ry="132" fill="url(#tako-halo)" opacity="${night ? '0.46' : '0.90'}"/>`
    const auraFloor = floorRing(night, '#b84835', '#f2ce85')
    const headRimLight = night
      ? {
          stroke: '#f5cfa6',
          transform: `translate(${f(s >= 0 ? -1.8 : 1.8)} -0.6)`,
          opacity: f2(0.18 + surgeEnv * 0.08),
        }
      : null

    const windFreq = patActive ? 13.5 : 2.7
    const windAmp = patActive ? 10.6 : 4.2
    const whip = calm ? 0 : propAng * 0.26
    const wind1 = (calm ? 0 : Math.sin(at * windFreq) * windAmp) + whip * 0.44
    const wind2 = (calm ? 0 : Math.sin(at * windFreq + 1.45) * (windAmp * 0.9)) + whip * 0.34
    const fanBob = calm
      ? 0
      : patActive
        ? Math.sin(patElapsed * 13) * 6.4
        : Math.sin(at * 1.55) * 1.6

    const ux = 28 - s * 10 + backLagX * 0.48
    const uy = 146 - pitchPx * 0.26 + (patActive ? -Math.abs(Math.sin(patElapsed * 12)) * 2.5 : 0)
    const uRot = -42 + propAng * 0.2 + fanBob
    const obX = 120 - s * 28 + backLagX * 0.52
    const obY = 200 - pitchPx * 0.2
    const bowL = clamp(0.84 + s * 0.4, 0.58, 1.12)
    const bowR = clamp(0.84 - s * 0.4, 0.58, 1.12)

    const back = `
      <g transform="translate(${f(ux)} ${f(uy)}) rotate(${f(uRot)}) scale(0.92)">
        <rect x="-3.2" y="20" width="6.4" height="66" rx="3.0" fill="url(#tako-bamboo)" stroke="${INK}" stroke-width="2.4"/>
        <line x1="-2.5" y1="34" x2="2.5" y2="34" stroke="#8a5e22" stroke-width="1.2"/>
        <line x1="-2.5" y1="48" x2="2.5" y2="48" stroke="#8a5e22" stroke-width="1.15"/>
        <path d="${UCHIWA_D}" fill="url(#tako-fan)"/>
        <g clip-path="url(#tako-uchiwa-clip)">
          ${[-20, -10, 0, 10, 20].map((dx) => `<line x1="0" y1="24" x2="${dx}" y2="-29" stroke="#d49e58" stroke-width="0.85" opacity="0.32"/>`).join('')}
          <circle cx="0" cy="-7.5" r="9.6" fill="#d9442e" opacity="0.88"/>
          <circle cx="0" cy="-7.5" r="7.0" fill="none" stroke="#f4d88c" stroke-width="1.1" stroke-dasharray="2.4 2.2"/>
          <circle cx="-3.0" cy="-9.2" r="1.45" fill="#fff4d2"/>
          <circle cx="3.0" cy="-9.2" r="1.45" fill="#fff4d2"/>
          <circle cx="0" cy="-4.6" r="1.45" fill="#fff4d2"/>
          <path d="M-26 11 Q-18 4 -10 11 Q-2 4 6 11 Q14 4 22 11 Q28 6 32 11" fill="none" stroke="#d49e38" stroke-width="1.65"/>
          <path d="M-24 17 Q-14 11 -4 17 Q6 11 16 17 Q24 12 30 17" fill="none" stroke="#c93c28" stroke-width="1.5" opacity="0.82"/>
        </g>
        <path d="${UCHIWA_D}" fill="none" stroke="${INK}" stroke-width="2.7" ${RL}/>
        <path d="M-6.0 21.5 Q0 25.4 6.0 21.5" fill="none" stroke="#c93c28" stroke-width="2.2" stroke-linecap="round"/>
      </g>
      <g transform="translate(${f(obX)} ${f(obY)})">
        <g transform="translate(-34 0) scale(${f2(bowL)} 1)">
          <path d="M0 -8.5 C-15 -15.5 -29 -11.5 -31 -0.5 C-33 9.5 -19 15.0 0 8.5 Z" fill="url(#tako-cream)" stroke="${INK}" stroke-width="2.7" ${RL}/>
          <path d="M-25 -2.2 Q-13 0 -4 -2.2 M-24 4.2 Q-13 5.2 -4 3.2" fill="none" stroke="#c99a38" stroke-width="1.3" stroke-linecap="round" opacity="0.72"/>
          <path d="M-28.5 2.4 C-24.5 10.6 -12 13.6 0 8.5" fill="none" stroke="#c93c28" stroke-width="1.9" stroke-linecap="round" opacity="0.82"/>
        </g>
        <g transform="translate(34 0) scale(${f2(bowR)} 1)">
          <path d="M0 -8.5 C15 -15.5 29 -11.5 31 -0.5 C33 9.5 19 15.0 0 8.5 Z" fill="url(#tako-cream)" stroke="${INK}" stroke-width="2.7" ${RL}/>
          <path d="M25 -2.2 Q13 0 4 -2.2 M24 4.2 Q13 5.2 4 3.2" fill="none" stroke="#c99a38" stroke-width="1.3" stroke-linecap="round" opacity="0.72"/>
          <path d="M28.5 2.4 C24.5 10.6 12 13.6 0 8.5" fill="none" stroke="#c93c28" stroke-width="1.9" stroke-linecap="round" opacity="0.82"/>
        </g>
      </g>`

    const sil = makeBodySil(57.0)
    const sashWig = propAng * 0.22 + (patActive ? Math.sin(patElapsed * 15) * 4.5 : 0)
    const body = buildBody(
      sil,
      `<path d="${sil}" fill="url(#tako-vermilion)"/>
      <g transform="translate(${f(frontShift)} 0) translate(120 196) scale(${f2(frontScaleX)} 1) translate(-120 -196)">
        <rect x="40" y="209.5" width="160" height="16" fill="url(#tako-indigo)"/>
        <g>
          ${seigaihaBand(42, 198, 217.2, 14, 7.2, '#f7ebd4', '#d4a63f', '#c93c28')}
          ${seigaihaBand(49, 205, 223.0, 14, 7.2, '#f7ebd4', '#d4a63f', '#1c2c4a')}
        </g>
        <path d="M40 209.8 Q120 214.0 200 209.8" fill="none" stroke="#e4bc5a" stroke-width="1.5"/>
        <path d="M100 168 H140 L120 193 Z" fill="url(#tako-cream)"/>
        <path d="M150 168 L113 200 L123 200 L159 168 Z" fill="url(#tako-indigo)" stroke="${INK}" stroke-width="1.75" ${RL}/>
        <path d="M146.5 169 L116.5 196" fill="none" stroke="#e4bc5a" stroke-width="1.6" stroke-linecap="round"/>
        <path d="M90 168 L127 200 L117 200 L81 168 Z" fill="url(#tako-indigo)" stroke="${INK}" stroke-width="1.75" ${RL}/>
        <path d="M93.5 169 L123.5 196" fill="none" stroke="#e4bc5a" stroke-width="1.6" stroke-linecap="round"/>
        <path d="M87.5 169 L118 196" fill="none" stroke="#f6ead3" stroke-width="0.95" stroke-dasharray="2.5 2.5" stroke-linecap="round" opacity="0.72"/>
        <path d="M40 194.2 Q120 203.0 200 194.2 L200 204.2 Q120 213.0 40 204.2 Z" fill="url(#tako-cream)" stroke="${INK}" stroke-width="1.85" ${RL}/>
        <path d="M44 196.4 Q120 205.0 196 196.4 M44 202.0 Q120 210.6 196 202.0" fill="none" stroke="#d9aa42" stroke-width="1.35"/>
        <path d="M42 199.2 Q120 207.8 198 199.2" fill="none" stroke="#c93c28" stroke-width="2.1" stroke-linecap="round"/>
        <g transform="translate(120 203.6) rotate(${f(sashWig * 0.28)})">
          <path d="M-2.2 1.4 L-11.2 9.4 L-7.2 10.6 L0.4 3.0 Z" fill="#efe0c2" stroke="${INK}" stroke-width="1.4" ${RL}/>
          <path d="M2.2 1.4 L11.2 9.4 L7.2 10.6 L-0.4 3.0 Z" fill="#e6d2ae" stroke="${INK}" stroke-width="1.4" ${RL}/>
          <rect x="-5.4" y="-3.4" width="10.8" height="6.8" rx="2.6" fill="url(#gold-matte)" stroke="${INK}" stroke-width="1.5"/>
          <circle cx="0" cy="0" r="1.8" fill="#c93c28"/>
        </g>
      </g>`,
      '#6e1e12',
      { neckOp: 0.22, rimBase: 0.06 },
    )

    const hx = hCx
    const hy = 122 + headYOff + pitchPx * 0.25
    const tailAx = hx - 52 * headScaleX - s * 5
    const tailAy = hTop + 21 + hatLagY * 0.16
    const t1X = tailAx - 62
    const t1Y = tailAy - 4 + wind1 * 1.05
    const t2X = tailAx - 50
    const t2Y = tailAy + 18 + wind2 * 1.0
    const headBack = `<g>
      <path d="M${f(tailAx + 2)} ${f(tailAy + 5)} C${f(tailAx - 18)} ${f(tailAy + 7 - wind2 * 0.34)} ${f(tailAx - 34)} ${f(tailAy + 17 + wind2 * 0.54)} ${f(t2X)} ${f(t2Y)} L${f(t2X + 9.2)} ${f(t2Y + 4.2)} L${f(t2X + 4.0)} ${f(t2Y + 11.2)} C${f(tailAx - 28)} ${f(tailAy + 27 + wind2 * 0.42)} ${f(tailAx - 14)} ${f(tailAy + 17 - wind2 * 0.18)} ${f(tailAx + 2)} ${f(tailAy + 14)} Z" fill="url(#tako-cream)" stroke="${INK}" stroke-width="2.4" ${RL}/>
      <path d="M${f(tailAx - 5)} ${f(tailAy + 11)} C${f(tailAx - 20)} ${f(tailAy + 12.5 - wind2 * 0.22)} ${f(tailAx - 33)} ${f(tailAy + 21.5 + wind2 * 0.4)} ${f(t2X + 8.5)} ${f(t2Y + 7.2)}" fill="none" stroke="#c93c28" stroke-width="1.9" stroke-linecap="round"/>
      <path d="M${f(tailAx)} ${f(tailAy)} C${f(tailAx - 20)} ${f(tailAy - 11 - wind1 * 0.42)} ${f(tailAx - 40)} ${f(tailAy + 1 + wind1 * 0.56)} ${f(t1X)} ${f(t1Y)} L${f(t1X + 10.2)} ${f(t1Y + 5.6)} L${f(t1X + 3.4)} ${f(t1Y + 12.6)} C${f(tailAx - 36)} ${f(tailAy + 13 + wind1 * 0.42)} ${f(tailAx - 18)} ${f(tailAy + 1 - wind1 * 0.22)} ${f(tailAx)} ${f(tailAy + 10.0)} Z" fill="url(#tako-vermilion)" stroke="${INK}" stroke-width="2.5" ${RL}/>
      <path d="M${f(tailAx - 6)} ${f(tailAy + 7.0)} C${f(tailAx - 22)} ${f(tailAy - 2 - wind1 * 0.24)} ${f(tailAx - 38)} ${f(tailAy + 9 + wind1 * 0.42)} ${f(t1X + 9.0)} ${f(t1Y + 8.8)}" fill="none" stroke="#f7ebd4" stroke-width="1.65" stroke-linecap="round" opacity="0.90"/>
    </g>`

    const bandTopSpan = 62.0 * headScaleX
    const bandBotSpan = 68.5 * headScaleX
    const bandMidSpan = 65.2 * headScaleX
    const bSideY = hy - 35.5 + hatLagY * 0.18
    const bMidY = hy - 49.5 + hatLagY * 0.18
    const ctrlX = hx + s * 10
    const hachiD = `M${f(hx - bandTopSpan)} ${f(bSideY - 5.2)} Q${f(ctrlX)} ${f(bMidY - 5.6)} ${f(hx + bandTopSpan)} ${f(bSideY - 5.2)} C${f(hx + bandTopSpan + 4.0)} ${f(bSideY - 1.2)} ${f(hx + bandBotSpan + 3.0)} ${f(bSideY + 2.8)} ${f(hx + bandBotSpan)} ${f(bSideY + 5.8)} Q${f(ctrlX)} ${f(bMidY + 5.2)} ${f(hx - bandBotSpan)} ${f(bSideY + 5.8)} C${f(hx - bandBotSpan - 3.0)} ${f(bSideY + 2.8)} ${f(hx - bandTopSpan - 4.0)} ${f(bSideY - 1.2)} ${f(hx - bandTopSpan)} ${f(bSideY - 5.2)} Z`

    const hatCastShadow = {
      d: `M${f(hx - bandBotSpan)} ${f(bSideY + 4.2)} Q${f(ctrlX)} ${f(bMidY + 3.2)} ${f(hx + bandBotSpan)} ${f(bSideY + 4.2)} L${f(hx + bandBotSpan)} ${f(bSideY + 10.6)} Q${f(ctrlX)} ${f(bMidY + 10.2)} ${f(hx - bandBotSpan)} ${f(bSideY + 10.6)} Z`,
      opacity: '0.18',
    }

    let twists = ''
    for (let i = -4; i <= 4; i++) {
      const tx = hx + i * 21 + s * 16
      twists += `<path d="M${f(tx - 6)} ${f(bMidY - 12)} C${f(tx - 1)} ${f(bMidY + 2)} ${f(tx + 4)} ${f(bMidY + 12)} ${f(tx + 9)} ${f(bSideY + 14)} L${f(tx + 19)} ${f(bSideY + 14)} C${f(tx + 14)} ${f(bMidY + 12)} ${f(tx + 9)} ${f(bMidY + 2)} ${f(tx + 4)} ${f(bMidY - 12)} Z" fill="url(#tako-vermilion)"/>`
      twists += `<path d="M${f(tx - 6)} ${f(bMidY - 12)} C${f(tx - 1)} ${f(bMidY + 2)} ${f(tx + 4)} ${f(bMidY + 12)} ${f(tx + 9)} ${f(bSideY + 14)}" fill="none" stroke="#e4bc5a" stroke-width="1.35" opacity="0.88"/>`
      twists += `<path d="M${f(tx + 4)} ${f(bMidY - 12)} C${f(tx + 9)} ${f(bMidY + 2)} ${f(tx + 14)} ${f(bMidY + 12)} ${f(tx + 19)} ${f(bSideY + 14)}" fill="none" stroke="${INK}" stroke-width="1.0" opacity="0.36"/>`
    }

    const uKnot = clamp(0.68 + s * 0.14, 0.54, 0.8)
    const knotPt = quadPt(hx - bandMidSpan, bSideY, ctrlX, bMidY, hx + bandMidSpan, bSideY, uKnot)
    const knotScX = clamp(1 - Math.abs(uKnot - 0.5) * 0.42, 0.82, 1.0)
    const knotWig = propAng * 0.22 + Math.sin(at * 2.2) * 1.6

    const headFront = `
      <g clip-path="url(#tako-hachi-clip)">
        <path d="${hachiD}" fill="url(#tako-cream)"/>
        ${twists}
        <path d="M${f(hx - bandBotSpan)} ${f(bSideY + 3.2)} Q${f(ctrlX)} ${f(bMidY + 2.8)} ${f(hx + bandBotSpan)} ${f(bSideY + 3.2)} L${f(hx + bandBotSpan)} ${f(bSideY + 8)} L${f(hx - bandBotSpan)} ${f(bSideY + 8)} Z" fill="#5e1b12" opacity="0.18"/>
      </g>
      <path d="${hachiD}" fill="none" stroke="${INK}" stroke-width="2.7" ${RL}/>
      <g transform="translate(${f(knotPt.x)} ${f(knotPt.y - 0.4)}) rotate(${f(14 + knotWig)}) scale(${f2(knotScX)} 1)">
        <path d="M-2.2 -1.8 C-8.4 -11.4 -12.6 -15.2 -7.8 -18.8 C-3.0 -21.8 2.4 -13.8 2.4 -2.8 Z" fill="url(#tako-cream)" stroke="${INK}" stroke-width="2.2" ${RL}/>
        <path d="M-8.0 -14.2 Q-3.5 -12.8 -0.8 -9.2" fill="none" stroke="#c93c28" stroke-width="3.0" stroke-linecap="round"/>
        <path d="M2.2 -1.8 C9.8 -10.4 15.2 -12.0 16.8 -6.4 C18.2 -0.8 11.2 3.8 2.8 1.2 Z" fill="url(#tako-vermilion)" stroke="${INK}" stroke-width="2.2" ${RL}/>
        <path d="M7.6 -7.4 Q11.4 -5.4 13.2 -1.8" fill="none" stroke="#f7ebd4" stroke-width="2.8" stroke-linecap="round"/>
        <ellipse cx="0" cy="-0.6" rx="6.4" ry="5.5" fill="url(#tako-cream)" stroke="${INK}" stroke-width="2.2"/>
        <path d="M-4.2 -4.0 Q0 0 4.2 3.0" fill="none" stroke="#c93c28" stroke-width="2.8" stroke-linecap="round"/>
        <path d="M-5.2 0.2 Q0 2.6 5.2 -0.8" fill="none" stroke="#e4bc5a" stroke-width="1.5" stroke-linecap="round"/>
        <g transform="translate(-7.2 4.6) rotate(${f(-12 + knotWig * 0.6)})">
          <rect x="-2.1" y="-5.4" width="4.2" height="1.7" rx="0.6" fill="#1c2c4a" stroke="${INK}" stroke-width="0.9"/>
          <circle cx="0" cy="-0.4" r="4.4" fill="url(#gold-matte)" stroke="${INK}" stroke-width="1.5"/>
          <path d="M-3.6 -1.6 Q0 -0.2 3.6 -1.6 M-3.6 1.0 Q0 2.2 3.6 1.0" fill="none" stroke="#a6721a" stroke-width="0.8" opacity="0.72"/>
          <rect x="-1.8" y="3.4" width="3.6" height="1.4" rx="0.5" fill="#1c2c4a"/>
          <line x1="0" y1="4.8" x2="0" y2="8.2" stroke="#c93c28" stroke-width="1.6" stroke-linecap="round"/>
        </g>
      </g>`

    const orbitBack = TAKO_SPARKS.map(([sx, sy, ph, r]) => {
      const u = (ph + at * 0.16 * (1 + surgeEnv * 0.35)) % 1
      const op = clamp(Math.sin(u * Math.PI) * (night ? 0.46 : 0.44), 0, 0.48)
      const xx = sx - s * 8 + Math.sin(u * Math.PI * 2 + ph * 6) * 3.5
      const yy = sy - u * 30
      return fourStar(xx, yy, r, '#fae2a0', '#d19830', 0.55, op)
    }).join('')

    return {
      aura,
      auraFloor,
      back,
      ...body,
      headBack,
      headFront,
      orbitBack,
      hatCastShadow,
      headRimLight,
      clipPaths: { 'tako-hachi-clip-path': hachiD },
    }
  },
}

const SHACHI_DOME_D =
  'M-19.5 -3.0 C-20.0 -14.8 -11.0 -20.5 0 -20.5 C11.0 -20.5 20.0 -14.8 19.5 -3.0 Q0 2.0 -19.5 -3.0 Z'
const SHACHI_BAND_D = 'M-24.2 -5.2 Q0 2.2 24.2 -5.2 L25.0 1.4 Q0 9.0 -25.0 1.4 Z'

const shachihoko: Costume25DEntry = {
  id: 'shachihoko',
  ears: 'show',
  ringLight: '#36756b',
  ringDark: '#ebd38e',
  patColors: ['#e3ba56', '#5fa69a', '#f6e4a8'],
  sleeve: {
    sleeve: '#34766c',
    cuff: '#19253a',
    trim: '#e3ba56',
    trim2: '#c93e46',
    trimW: 1.5,
    shade: '#13302c',
    seam: '#5aa397',
    furisode: true,
  },
  defs: `
    <clipPath id="shachi-crest-clip"><path id="shachi-crest-clip-path" d="" /></clipPath>
    <clipPath id="shachi-dome-clip"><path id="shachi-dome-clip-path" d="" /></clipPath>
    <radialGradient id="shachi-halo" cx="50%" cy="48%" r="52%">
      <stop offset="0%" stop-color="#f4fbf8" stop-opacity="0.48" />
      <stop offset="60%" stop-color="#9ecbc2" stop-opacity="0.14" />
      <stop offset="100%" stop-color="#9ecbc2" stop-opacity="0" />
    </radialGradient>
    <linearGradient id="shachi-jade" x1="20%" y1="0%" x2="80%" y2="100%">
      <stop offset="0%" stop-color="#4b968a" />
      <stop offset="52%" stop-color="#33756b" />
      <stop offset="100%" stop-color="#21524c" />
    </linearGradient>
    <linearGradient id="shachi-navy" x1="20%" y1="0%" x2="80%" y2="100%">
      <stop offset="0%" stop-color="#293a56" />
      <stop offset="52%" stop-color="#1a263b" />
      <stop offset="100%" stop-color="#101826" />
    </linearGradient>
    <linearGradient id="shachi-ivory" x1="0%" y1="0%" x2="0%" y2="100%">
      <stop offset="0%" stop-color="#fffdf8" />
      <stop offset="100%" stop-color="#f2e6d0" />
    </linearGradient>
    <linearGradient id="shachi-gold" x1="18%" y1="0%" x2="82%" y2="100%">
      <stop offset="0%" stop-color="#f7e4a3" />
      <stop offset="46%" stop-color="#e3ba56" />
      <stop offset="100%" stop-color="#b58320" />
    </linearGradient>
    <radialGradient id="shachi-crimson" cx="40%" cy="36%" r="64%">
      <stop offset="0%" stop-color="#d9565e" />
      <stop offset="56%" stop-color="#b02f38" />
      <stop offset="100%" stop-color="#7a1b22" />
    </radialGradient>
    <linearGradient id="shachi-shimmer" x1="0%" y1="0%" x2="100%" y2="35%">
      <stop offset="0%" stop-color="#fff5cc" stop-opacity="0" />
      <stop offset="46%" stop-color="#fff5cc" stop-opacity="0.62" />
      <stop offset="54%" stop-color="#fff5cc" stop-opacity="0.62" />
      <stop offset="100%" stop-color="#fff5cc" stop-opacity="0" />
    </linearGradient>
  `,
  render(ctx) {
    const {
      at,
      s,
      hCx,
      hTop,
      frontShift,
      frontScaleX,
      hatLagY,
      hatLagRot,
      propAng,
      backLagX,
      patActive,
      patElapsed,
      surgeEnv,
      surgeAge,
      night,
      still,
      reducedMotion,
      makeBodySil,
      buildBody,
      RL,
    } = ctx
    const calm = still || reducedMotion

    const aura = `${drawNightBackdropStars(at, s, night)}<ellipse class="glow-add" cx="${f(120 - s * 10)}" cy="122" rx="146" ry="132" fill="url(#shachi-halo)" opacity="${night ? '0.46' : '0.90'}"/>`
    const auraFloor = floorRing(night, '#36756b', '#ebd38e')
    const headRimLight = night
      ? {
          stroke: '#f2da92',
          transform: `translate(${f(s >= 0 ? -1.8 : 1.8)} -0.6)`,
          opacity: f2(0.2 + surgeEnv * 0.1),
        }
      : null

    const bx = -s * 16 + backLagX * 0.58
    const cloakSway = calm
      ? 0
      : patActive
        ? Math.sin(patElapsed * 13) * 4.2
        : Math.sin(at * 1.8) * 1.4
    const clL = 42 + bx - cloakSway * 0.5
    const clR = 198 + bx + cloakSway * 0.5
    const back = `<g>
      <path d="M${f(70 + bx * 0.3)} 171 C${f(52 + bx * 0.85)} 190 ${f(clL - 3)} 207 ${f(clL + 2)} 217.0 Q${f(78 + bx * 0.65)} 223.8 ${f(120 + bx * 0.25)} 222.8 Q${f(162 + bx * 0.65)} 223.8 ${f(clR - 2)} 217.0 C${f(clR + 3)} 207 ${f(188 + bx * 0.85)} 190 ${f(170 + bx * 0.3)} 171 Z" fill="url(#shachi-navy)" stroke="${INK}" stroke-width="3.2" ${RL}/>
      <path d="M${f(clL + 3.5)} 215.2 Q${f(78 + bx * 0.65)} 221.8 ${f(120 + bx * 0.25)} 220.8 Q${f(162 + bx * 0.65)} 221.8 ${f(clR - 3.5)} 215.2" fill="none" stroke="#3c8277" stroke-width="2.8" ${RL}/>
      <path d="M${f(clL + 4.5)} 212.4 Q${f(78 + bx * 0.65)} 218.8 ${f(120 + bx * 0.25)} 217.8 Q${f(162 + bx * 0.65)} 218.8 ${f(clR - 4.5)} 212.4" fill="none" stroke="#e3ba56" stroke-width="1.45" ${RL}/>
      <path d="M${f(clL + 16)} 188 Q${f(clL + 12)} 201 ${f(clL + 14)} 212 M${f(clR - 16)} 188 Q${f(clR - 12)} 201 ${f(clR - 14)} 212" fill="none" stroke="#0c121f" stroke-width="1.5" stroke-linecap="round" opacity="0.62"/>
    </g>`

    const sil = makeBodySil(58.0)
    const tasSway =
      propAng * 0.34 + (patActive ? Math.sin(patElapsed * 15) * 5.2 : Math.sin(at * 2.1) * 1.4)
    const hishiCrest = (cx: number, cy: number) => `<g transform="translate(${cx} ${cy})">
      <path d="M0 -4.8 L4.4 0 L0 4.8 L-4.4 0 Z" fill="none" stroke="#e8c362" stroke-width="1.25" ${RL}/>
      <path d="M0 -2.0 L1.8 0 L0 2.0 L-1.8 0 Z" fill="#e8c362"/>
      <circle cx="-6.8" cy="0" r="0.95" fill="#f5e19e"/>
      <circle cx="6.8" cy="0" r="0.95" fill="#f5e19e"/>
    </g>`

    const body = buildBody(
      sil,
      `<path d="${sil}" fill="url(#shachi-ivory)"/>
      <g transform="translate(${f(frontShift)} 0) translate(120 196) scale(${f2(frontScaleX)} 1) translate(-120 -196)">
        <path d="M138 168 L115 190 L122 190 L143 168 Z" fill="#f2e6d0" stroke="${INK}" stroke-width="1.3" ${RL}/>
        <path d="M102 168 L125 190 L118 190 L97 168 Z" fill="#fffdf8" stroke="${INK}" stroke-width="1.35" ${RL}/>
        <path d="M105.5 169 L120 184 L134.5 169" fill="none" stroke="#b8323b" stroke-width="2.2" ${RL}/>
        <path d="M108.0 169 L120 181.2 L132.0 169" fill="none" stroke="#e3ba56" stroke-width="0.85" ${RL}/>
        <path d="M100 198.5 Q120 202.0 140 198.5 L140 208.5 Q120 212.0 100 208.5 Z" fill="url(#shachi-navy)" stroke="${INK}" stroke-width="1.3"/>
        <path d="M102 201.5 Q120 204.8 138 201.5" fill="none" stroke="#e3ba56" stroke-width="1.15" stroke-dasharray="3.2 2.4"/>
        <path d="M114 210 L113 224 M126 210 L127 224" stroke="#d8cab2" stroke-width="1.2" opacity="0.72"/>
        <path d="M40 168 H104 L108.5 224 H40 Z" fill="url(#shachi-jade)"/>
        <path d="M136 168 H200 V224 H131.5 Z" fill="url(#shachi-jade)"/>
        <path d="M40 213.0 Q76 215.6 108.0 216.2 L108.5 224 H40 Z" fill="url(#shachi-navy)"/>
        <path d="M200 213.0 Q164 215.6 132.0 216.2 L131.5 224 H200 Z" fill="url(#shachi-navy)"/>
        <path d="M40 213.0 Q76 215.6 108.0 216.2 M200 213.0 Q164 215.6 132.0 216.2" fill="none" stroke="#e3ba56" stroke-width="1.85"/>
        <path d="M44 216.8 Q76 219.2 106 219.6 M196 216.8 Q164 219.2 134 219.6" fill="none" stroke="#e8c668" stroke-width="1.05" stroke-dasharray="4.2 3.0" opacity="0.86"/>
        ${hishiCrest(87, 203.5)}
        ${hishiCrest(153, 203.5)}
        <path d="M101.0 168 H106.2 L110.5 224 H105.2 Z" fill="url(#shachi-gold)" stroke="${INK}" stroke-width="1.35" ${RL}/>
        <path d="M139.0 168 H133.8 L129.5 224 H134.8 Z" fill="url(#shachi-gold)" stroke="${INK}" stroke-width="1.35" ${RL}/>
        <path d="M103.6 172 L107.6 220 M136.4 172 L132.4 220" fill="none" stroke="#8f6414" stroke-width="0.95" stroke-dasharray="2.4 2.8" opacity="0.72"/>
        <path d="M98.5 168 L102.6 224 M141.5 168 L137.4 224" fill="none" stroke="#1a263b" stroke-width="1.05" opacity="0.65"/>
        <g transform="translate(120 192.5)">
          <circle cx="-13.6" cy="-0.4" r="2.0" fill="url(#shachi-gold)" stroke="${INK}" stroke-width="1.05"/>
          <circle cx="13.6" cy="-0.4" r="2.0" fill="url(#shachi-gold)" stroke="${INK}" stroke-width="1.05"/>
          <path d="M-13.6 -0.4 Q-6.8 2.2 0 1.2 Q6.8 2.2 13.6 -0.4" fill="none" stroke="${INK}" stroke-width="3.6" stroke-linecap="round"/>
          <path d="M-13.6 -0.4 Q-6.8 2.2 0 1.2 Q6.8 2.2 13.6 -0.4" fill="none" stroke="url(#shachi-gold)" stroke-width="1.95" stroke-linecap="round"/>
          <path d="M-11.5 0.2 Q0 2.6 11.5 0.2" fill="none" stroke="#8f6414" stroke-width="0.85" stroke-dasharray="2.0 2.2" stroke-linecap="round"/>
          <g transform="translate(-4.6 1.8) rotate(${f(tasSway * 0.48 + 4)})">
            <path d="M0 0 L-2.6 8.2 Q0 9.6 2.6 8.2 Z" fill="url(#shachi-gold)" stroke="${INK}" stroke-width="1.15" ${RL}/>
            <circle cx="0" cy="1.2" r="1.5" fill="#b8323b" stroke="${INK}" stroke-width="0.8"/>
          </g>
          <g transform="translate(4.6 1.8) rotate(${f(tasSway * 0.48 - 4)})">
            <path d="M0 0 L-2.6 8.2 Q0 9.6 2.6 8.2 Z" fill="url(#shachi-gold)" stroke="${INK}" stroke-width="1.15" ${RL}/>
            <circle cx="0" cy="1.2" r="1.5" fill="#b8323b" stroke="${INK}" stroke-width="0.8"/>
          </g>
          <ellipse cx="0" cy="1.0" rx="3.8" ry="2.6" fill="url(#shachi-gold)" stroke="${INK}" stroke-width="1.35"/>
          <circle cx="0" cy="1.0" r="1.1" fill="#b8323b"/>
        </g>
      </g>`,
      '#112825',
      { neckOp: 0.22, rimBase: 0.06 },
    )

    const crX = hCx + s * 17
    const crY = hTop + 7.2 + hatLagY * 0.34
    const crRot = s * 4.2 + hatLagRot * 0.28
    const hatCastShadow = {
      d: `M${f(crX - 28)} ${f(crY + 2.5)} Q${f(crX)} ${f(crY + 11.5)} ${f(crX + 28)} ${f(crY + 2.5)} Q${f(crX)} ${f(crY + 7.0)} ${f(crX - 28)} ${f(crY + 2.5)} Z`,
      opacity: '0.21',
    }

    let shimmerHtml = ''
    if (surgeEnv > 0.02) {
      const uSweep = clamp(surgeAge / 1.1, 0, 1)
      const sx = lerp(-44, 44, uSweep)
      const sOp = clamp(Math.sin(uSweep * Math.PI) * 0.78, 0, 0.78)
      shimmerHtml = `<g clip-path="url(#shachi-crest-clip)" opacity="${f2(sOp)}">
        <rect x="${f(sx - 12)}" y="-48" width="24" height="50" fill="url(#shachi-shimmer)"/>
      </g>`
    }
    const tipGlint =
      surgeEnv > 0.04
        ? fourStar(24.5, -40.5, 4.2, '#fff6d1', '#cfa13a', 0.65, clamp(surgeEnv * 0.74, 0, 0.74))
        : ''

    const headFront = `<g transform="translate(${f(crX)} ${f(crY)}) rotate(${f(crRot)}) scale(${f2(frontScaleX)} 1)">
      <path d="${SHACHI_DOME_D}" fill="none" stroke="${INK}" stroke-width="5.6" ${RL}/>
      <path d="${SHACHI_CREST_D}" fill="none" stroke="${INK}" stroke-width="5.8" ${RL}/>
      <path d="${SHACHI_BAND_D}" fill="none" stroke="${INK}" stroke-width="5.8" ${RL}/>
      <g clip-path="url(#shachi-dome-clip)">
        <path d="${SHACHI_DOME_D}" fill="url(#shachi-jade)"/>
        <path d="M-9 -20 Q-10 -11 -11 -2 M0 -20.5 V-1 M9 -20 Q10 -11 11 -2" fill="none" stroke="#1b453f" stroke-width="1.15" opacity="0.52"/>
        <path d="M-14 -14 Q-4 -18 6 -16" fill="none" stroke="#73b5a9" stroke-width="2.2" stroke-linecap="round" opacity="0.34"/>
      </g>
      <path d="${SHACHI_DOME_D}" fill="none" stroke="${INK}" stroke-width="1.5" ${RL}/>
      <path d="${SHACHI_CREST_D}" fill="url(#shachi-gold)"/>
      <path d="M-9 -10.5 C-19 -13.5 -27.5 -21.5 -28.8 -31.5 C-29.4 -35.8 -27.6 -39.2 -24.5 -41.0" fill="none" stroke="#faecc0" stroke-width="1.55" stroke-linecap="round" opacity="0.68"/>
      <path d="M9 -10.5 C19 -13.5 27.5 -21.5 28.8 -31.5 C29.4 -35.8 27.6 -39.2 24.5 -41.0" fill="none" stroke="#faecc0" stroke-width="1.55" stroke-linecap="round" opacity="0.58"/>
      <path d="M-14 -11.5 Q-16 -14.2 -13.8 -16.2 M-20 -16.5 Q-22.4 -19.2 -20.2 -21.6 M14 -11.5 Q16 -14.2 13.8 -16.2 M20 -16.5 Q22.4 -19.2 20.2 -21.6" fill="none" stroke="#8f6414" stroke-width="0.95" stroke-linecap="round" opacity="0.62"/>
      ${shimmerHtml}
      <path d="${SHACHI_CREST_D}" fill="none" stroke="${INK}" stroke-width="1.65" ${RL}/>
      <path d="${SHACHI_BAND_D}" fill="url(#shachi-navy)" stroke="${INK}" stroke-width="1.6" ${RL}/>
      <path d="M-23.4 -4.0 Q0 3.2 23.4 -4.0" fill="none" stroke="#e8c362" stroke-width="1.45" stroke-linecap="round"/>
      <path d="M-24.0 0.4 Q0 7.8 24.0 0.4" fill="none" stroke="#e3ba56" stroke-width="1.35" stroke-linecap="round"/>
      <circle cx="-14.5" cy="0.2" r="1.45" fill="#e8c362"/>
      <circle cx="14.5" cy="0.2" r="1.45" fill="#e8c362"/>
      <g transform="translate(0 -1.6)">
        <path d="M0 -6.8 L6.2 0 L0 6.8 L-6.2 0 Z" fill="url(#shachi-gold)" stroke="${INK}" stroke-width="1.6" ${RL}/>
        <circle cx="0" cy="0" r="3.6" fill="#2c6960" stroke="#8f6414" stroke-width="0.6"/>
        <circle cx="0" cy="0" r="2.4" fill="url(#shachi-crimson)"/>
        <circle cx="-0.8" cy="-0.8" r="0.7" fill="#f5b8bd" opacity="0.72"/>
      </g>
      ${tipGlint}
    </g>`

    const orbitBack = SHACHI_SPARKS.map(([gx, gy, ph, r]) => {
      const tw = 0.5 + 0.5 * Math.sin(at * 1.6 + ph)
      const op = clamp(0.18 + tw * 0.28 + surgeEnv * 0.08, 0.14, 0.52)
      const xx = gx - s * 8 + Math.sin(at * 0.85 + ph) * 2.8
      const yy = gy + Math.cos(at * 1.05 + ph) * 3.2
      return fourStar(xx, yy, r * (0.85 + tw * 0.22), '#f7e6ad', '#cfa13a', 0.55, op)
    }).join('')

    return {
      aura,
      auraFloor,
      back,
      ...body,
      headFront,
      orbitBack,
      hatCastShadow,
      headRimLight,
      clipPaths: {
        'shachi-crest-clip-path': SHACHI_CREST_D,
        'shachi-dome-clip-path': SHACHI_DOME_D,
      },
    }
  },
}

export const BATCH_SPESIAL3: Costume25DBatch = {
  persik,
  pelabuhan,
  takoyaki,
  shachihoko,
}
