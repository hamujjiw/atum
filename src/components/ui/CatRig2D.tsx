import { useEffect, useId, useMemo, useRef, useState } from 'react'
import type { CatLook } from '@/domain/catLook'
import type { CatExpression, CatFacing, CatMood, CatReaction, MascotId } from '@/domain/mascot'
import { reducedMotion } from '@/lib/motion'
import {
  buildFaceParts,
  defaultExpressionOf,
  EXPR_META,
  resolvePalette,
  withFaceHalo,
  type CatPalette,
} from './catExpressions'
import styles from './CatRig.module.css'

export interface CatRig2DProps {
  mascot: MascotId
  mood: CatMood
  expression?: CatExpression
  facing?: CatFacing
  reaction?: CatReaction
  alt: string
  still: boolean
  talking?: boolean
  look?: CatLook | null
  headband?: boolean
}

const clamp = (v: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, v))
const lerp = (a: number, b: number, t: number) => a + (b - a) * t
const smoothstep = (x: number, e0: number, e1: number) => {
  const t = clamp((x - e0) / (e1 - e0), 0, 1)
  return t * t * (3 - 2 * t)
}
const normRad = (r: number) =>
  ((((r + Math.PI) % (Math.PI * 2)) + Math.PI * 2) % (Math.PI * 2)) - Math.PI

function buildEarFlat2D(
  side: -1 | 1,
  s: number,
  c: number,
  cheekShift: number,
  pitchPx: number,
  headYOff: number,
  droop: number,
  twitch: number,
  palette: CatPalette,
) {
  const folded = palette.foldedEars
  const d = folded ? lerp(0.55, 1, clamp(droop, 0, 1)) : clamp(droop, 0, 1)
  const perk = Math.min(0, droop)
  const proj = (lx: number, ly: number, lz: number) => {
    const px = 120 + lx * c + lz * s + cheekShift * 0.45
    const pz = -lx * s + lz * c
    const py = ly + headYOff - pitchPx * 0.42 + pz * 0.032
    return { x: px, y: py, z: pz }
  }

  const bc = folded
    ? {
        x: side * lerp(44.5, 47.0, d),
        y: lerp(81.8, 83.8, d),
        z: lerp(-0.5, -1.0, d),
      }
    : {
        x: side * lerp(42.7, 45.5, d),
        y: lerp(78.65, 80.5, d),
        z: lerp(-0.5, -1.0, d),
      }
  const u = folded
    ? {
        x: side * 21.8,
        y: 15.8,
        z: -2.5,
      }
    : {
        x: side * lerp(23.7, 23.5, d),
        y: lerp(16.45, 17.2, d),
        z: -2.5,
      }
  const v = {
    x: side * 2.0,
    y: -1.5,
    z: lerp(27.0, 25.5, d),
  }
  const tip = folded
    ? proj(
        side * (lerp(66.0, 72.5, d) + perk * 3.5 + twitch * 2.5),
        lerp(65.5, 71.5, d) + perk * 4.0 + Math.abs(twitch) * 1.5,
        lerp(8.5, 7.5, d),
      )
    : proj(
        side * (lerp(59.0, 66.8, d) + perk * 7.0 + twitch * 4.0),
        lerp(41.7, 49.0, d) + perk * 11.0 + Math.abs(twitch) * 2.5,
        lerp(5.5, 4.5, d),
      )
  const bc2 = proj(bc.x, bc.y, bc.z)
  const refAng = Math.atan2(bc2.y - tip.y, bc2.x - tip.x)

  let minRel = Infinity
  let maxRel = -Infinity
  let ptL = bc2
  let ptR = bc2
  for (let i = 0; i < 36; i++) {
    const phi = (i / 36) * Math.PI * 2
    const p = proj(
      bc.x + u.x * Math.cos(phi) + v.x * Math.sin(phi),
      bc.y + u.y * Math.cos(phi) + v.y * Math.sin(phi),
      bc.z + u.z * Math.cos(phi) + v.z * Math.sin(phi),
    )
    const rel = normRad(Math.atan2(p.y - tip.y, p.x - tip.x) - refAng)
    if (rel < minRel) {
      minRel = rel
      ptL = p
    }
    if (rel > maxRel) {
      maxRel = rel
      ptR = p
    }
  }

  const tipRound = folded ? 0.7 : 0.84
  const tLx = lerp(ptL.x, tip.x, tipRound)
  const tLy = lerp(ptL.y, tip.y, tipRound)
  const tRx = lerp(ptR.x, tip.x, tipRound)
  const tRy = lerp(ptR.y, tip.y, tipRound)
  const midBx = lerp((ptL.x + ptR.x) * 0.5, bc2.x, 0.45)
  const midBy = lerp((ptL.y + ptR.y) * 0.5, bc2.y, 0.45) + 4
  const outerPath = `M${ptL.x.toFixed(1)} ${ptL.y.toFixed(1)} L${tLx.toFixed(1)} ${tLy.toFixed(1)} Q${tip.x.toFixed(1)} ${tip.y.toFixed(1)} ${tRx.toFixed(1)} ${tRy.toFixed(1)} L${ptR.x.toFixed(1)} ${ptR.y.toFixed(1)} Q${midBx.toFixed(1)} ${midBy.toFixed(1)} ${ptL.x.toFixed(1)} ${ptL.y.toFixed(1)} Z`

  const nx = side * 0.3
  const nz = 0.954
  const frontDot = -nx * s + nz * c
  const hasPink = side < 0 ? palette.earInL : palette.earInR
  const innerOp = hasPink ? smoothstep(frontDot, 0.02, 0.28) : 0

  let innerPath = ''
  if (innerOp > 0.01) {
    const iOuter = folded
      ? proj(side * lerp(59.0, 62.5, d), lerp(84.5, 88.0, d), 2.5)
      : proj(side * lerp(58.8, 61.2, d), lerp(78.7, 82.2, d), 0.5)
    const iTip = folded
      ? proj(
          side * (lerp(60.5, 66.5, d) + perk * 2.5 + twitch * 1.5),
          lerp(71.5, 76.5, d) + perk * 3.0 + Math.abs(twitch),
          lerp(8.5, 7.5, d),
        )
      : proj(
          side * (lerp(54.4, 60.5, d) + perk * 5.5),
          lerp(51.4, 57.5, d) + perk * 8.5,
          lerp(9.0, 8.5, d),
        )
    const iInner = folded
      ? proj(
          side * lerp(45.5, 49.0, d),
          lerp(71.2, 74.8, d) + Math.abs(s) * 2.5,
          lerp(13.0, 12.0, d),
        )
      : proj(
          side * lerp(34.1, 36.8, d),
          lerp(61.6, 64.5, d) + Math.abs(s) * 4.5,
          lerp(16.5, 16.0, d),
        )
    const iRound = folded ? 0.72 : 0.85
    const iTLx = lerp(iOuter.x, iTip.x, iRound)
    const iTLy = lerp(iOuter.y, iTip.y, iRound)
    const iTRx = lerp(iInner.x, iTip.x, iRound)
    const iTRy = lerp(iInner.y, iTip.y, iRound)
    innerPath = `M${iOuter.x.toFixed(1)} ${iOuter.y.toFixed(1)} L${iTLx.toFixed(1)} ${iTLy.toFixed(1)} Q${iTip.x.toFixed(1)} ${iTip.y.toFixed(1)} ${iTRx.toFixed(1)} ${iTRy.toFixed(1)} L${iInner.x.toFixed(1)} ${iInner.y.toFixed(1)} Z`
  }

  return {
    outerPath,
    innerPath,
    innerOp,
    earFill: side < 0 ? palette.earL : palette.earR,
    earZ: -bc.x * s + bc.z * c,
  }
}

function armMarkup(
  x: number,
  y: number,
  rotDeg: number,
  stripeShift: number,
  isOutline: boolean,
  openStrokeOp: number,
  palette: CatPalette,
  side: -1 | 1,
  armClipId: string,
) {
  const tf = `translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${rotDeg.toFixed(1)})`
  const shape =
    'M-8.5 -4C-10 7 -9.5 12 -9 11A9 9 0 0 0 9 11C9.5 12 10 7 8.5 -4A8.5 8.5 0 0 0 -8.5 -4Z'
  const openEdge = 'M-8.4 -1 C-9.9 7 -9.4 11.5 -9 11 A9 9 0 0 0 9 11 C9.4 11.5 9.9 7 8.4 -1'
  if (isOutline) {
    return `<g transform="${tf}"><path d="${shape}" fill="none" stroke="#4B4146" stroke-width="7.2" stroke-linecap="round" stroke-linejoin="round" /></g>`
  }
  let mark = ''
  if (palette.armStyle === 'tabby') {
    const sx1 = (-4.5 + stripeShift).toFixed(1)
    const sx2 = (4.5 + stripeShift).toFixed(1)
    const sxMid = stripeShift.toFixed(1)
    mark = `<path d="M${sx1} 7.6 Q${sxMid} 6.6 ${sx2} 8.4 M${sx1} 12.6 Q${sxMid} 11.6 ${sx2} 13.4" fill="none" stroke="${palette.stripe}" stroke-width="2.9" stroke-linecap="round" />`
  } else if (palette.armStyle === 'aceSpot' && side > 0) {
    mark = `<ellipse cx="${(stripeShift * 0.65).toFixed(1)}" cy="12.4" rx="3.4" ry="2.8" fill="${palette.stripe}" />`
  }
  return `<g transform="${tf}">
    <path d="${shape}" fill="${palette.armColor ?? palette.fur}" />
    ${mark ? `<g clip-path="url(#${armClipId})">${mark}</g>` : ''}
    ${openStrokeOp > 0.02 ? `<path d="${openEdge}" fill="none" stroke="#4B4146" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round" opacity="${openStrokeOp.toFixed(2)}" />` : ''}
  </g>`
}

function tailMarkup(d: string, palette: CatPalette) {
  const ol = `<path d="${d}" fill="none" stroke="#4B4146" stroke-width="11.5" stroke-linecap="round" stroke-linejoin="round" />`
  const baseFill = `<path d="${d}" fill="none" stroke="${palette.tailBase}" stroke-width="5.7" stroke-linecap="round" stroke-linejoin="round" />`
  const stripes = palette.tailStripe
    ? `<path d="${d}" fill="none" stroke="${palette.tailStripe}" stroke-width="5.7" stroke-dasharray="4 9" stroke-dashoffset="-10" />`
    : ''
  const tipCap = palette.tailTip
    ? `<path d="${d}" pathLength="100" fill="none" stroke="${palette.tailTip}" stroke-width="5.7" stroke-linecap="round" stroke-dasharray="0 84 16" />`
    : ''
  return ol + baseFill + stripes + tipCap
}

function renderMarkings(
  palette: CatPalette,
  s: number,
  c: number,
  hCx: number,
  headYOff: number,
  pitchPx: number,
): { headM: string; bodyM: string } {
  let headM = ''
  let bodyM = ''
  const projH = (lx: number, ly: number, lz: number) => ({
    x: hCx + lx * c + lz * s,
    y: ly + headYOff + pitchPx * 0.45,
    z: -lx * s + lz * c,
  })
  const projB = (lx: number, ly: number, lz: number) => ({
    x: 120 + lx * c + lz * s,
    y: ly,
    z: -lx * s + lz * c,
  })

  if (palette.pattern === 'asli' && palette.mascot === 'ace') {
    const mx = hCx + s * 56
    const mrx = Math.max(8, 25.2 * Math.max(0.4, c))
    headM += `<ellipse cx="${mx.toFixed(1)}" cy="${(137.3 + headYOff + pitchPx * 0.85).toFixed(1)}" rx="${mrx.toFixed(1)}" ry="15.9" fill="#FFF3E2" />`
    const hSpots = [
      { lx: -37, ly: 87.7, lz: 28, rx: 10.4, ry: 7.5, rot: -30 },
      { lx: 40, ly: 85.3, lz: 26, rx: 9.6, ry: 6.9, rot: 30 },
      { lx: -56, ly: 109.7, lz: 16, rx: 5.9, ry: 4.3, rot: -10 },
      { lx: 58, ly: 107.2, lz: 14, rx: 5.5, ry: 4.0, rot: 10 },
    ]
    for (const sp of hSpots) {
      const p = projH(sp.lx, sp.ly, sp.lz)
      if (p.z > -10) {
        const sx = clamp((p.z + 25) / 68, 0.4, 1)
        headM += `<ellipse cx="${p.x.toFixed(1)}" cy="${p.y.toFixed(1)}" rx="${(sp.rx * sx).toFixed(1)}" ry="${sp.ry}" fill="${palette.stripe}" transform="rotate(${sp.rot} ${p.x.toFixed(1)} ${p.y.toFixed(1)})" />`
      }
    }
    const bSpots = [
      { lx: -38, ly: 198, lz: 16, rx: 7.8, ry: 5.6, rot: -25 },
      { lx: 38, ly: 193, lz: 15, rx: 6.9, ry: 5.0, rot: 20 },
      { lx: 32, ly: 214, lz: 14, rx: 5.1, ry: 3.6, rot: 10 },
    ]
    for (const sp of bSpots) {
      const p = projB(sp.lx, sp.ly, sp.lz)
      if (p.z > -8) {
        bodyM += `<ellipse cx="${p.x.toFixed(1)}" cy="${p.y.toFixed(1)}" rx="${sp.rx}" ry="${sp.ry}" fill="${palette.stripe}" transform="rotate(${sp.rot} ${p.x.toFixed(1)} ${p.y.toFixed(1)})" />`
      }
    }
  } else if (palette.pattern === 'asli' && palette.mascot === 'mochi') {
    const hp = projH(50.3, 63.3, 4)
    headM = `<ellipse cx="${hp.x.toFixed(1)}" cy="${hp.y.toFixed(1)}" rx="37" ry="34.2" fill="${palette.stripe}" />`
    const bp = projB(-35.9, 196.9, 6)
    bodyM = `<ellipse cx="${bp.x.toFixed(1)}" cy="${bp.y.toFixed(1)}" rx="19.5" ry="17.2" fill="${palette.stripe}" />`
  } else if (palette.pattern === 'bicolor') {
    const hy = headYOff + pitchPx * 0.45
    const mid = hCx + s * 42
    const x0 = hCx - 86
    const x1 = hCx + 86
    const cut = 136 + hy
    const eyeY = 122 + hy
    const top = 36 + hy
    const gap = 11 * Math.max(0.45, c)
    headM = `<path d="M${x0.toFixed(1)} ${top.toFixed(1)} H${x1.toFixed(1)} V${cut.toFixed(1)} Q${(mid + 30).toFixed(1)} ${(cut + 3).toFixed(1)} ${(mid + gap * 1.5).toFixed(1)} ${(eyeY + 6).toFixed(1)} Q${(mid + gap * 0.7).toFixed(1)} ${(top + 60).toFixed(1)} ${mid.toFixed(1)} ${(top + 46).toFixed(1)} Q${(mid - gap * 0.7).toFixed(1)} ${(top + 60).toFixed(1)} ${(mid - gap * 1.5).toFixed(1)} ${(eyeY + 6).toFixed(1)} Q${(mid - 30).toFixed(1)} ${(cut + 3).toFixed(1)} ${x0.toFixed(1)} ${cut.toFixed(1)} Z" fill="${palette.stripe}" />`
    const bpL = projB(-42, 196, 6)
    const bpR = projB(44, 200, 6)
    bodyM =
      `<ellipse cx="${bpL.x.toFixed(1)}" cy="${bpL.y.toFixed(1)}" rx="24" ry="26" fill="${palette.stripe}" transform="rotate(8 ${bpL.x.toFixed(1)} ${bpL.y.toFixed(1)})" />` +
      `<ellipse cx="${bpR.x.toFixed(1)}" cy="${bpR.y.toFixed(1)}" rx="22" ry="24" fill="${palette.stripe}" transform="rotate(-8 ${bpR.x.toFixed(1)} ${bpR.y.toFixed(1)})" />`
  } else if (palette.pattern === 'tuxedo') {
    const mx = hCx + s * 56
    const my = 141 + headYOff + pitchPx * 0.85
    const mrx = Math.max(9, 26 * Math.max(0.45, c))
    headM =
      `<ellipse cx="${mx.toFixed(1)}" cy="${my.toFixed(1)}" rx="${mrx.toFixed(1)}" ry="15" fill="#FFFDF8" />` +
      `<ellipse cx="${mx.toFixed(1)}" cy="${(my + 22).toFixed(1)}" rx="${(mrx * 1.15).toFixed(1)}" ry="13" fill="#FFFDF8" />`
  } else if (palette.pattern === 'tabby') {
    const mx = hCx + s * 56
    const mrx = Math.max(8, 22 * Math.max(0.45, c))
    headM = `<ellipse cx="${mx.toFixed(1)}" cy="${(138 + headYOff + pitchPx * 0.85).toFixed(1)}" rx="${mrx.toFixed(1)}" ry="13" fill="${palette.belly}" />`
    for (const side of [-1, 1] as const) {
      const c1 = projH(side * 66, 126, 8)
      const c1e = projH(side * 48, 129, 24)
      const c2 = projH(side * 65, 138, 8)
      const c2e = projH(side * 50, 141, 24)
      const b1 = projH(side * 40, 74, 24)
      const b2 = projH(side * 28, 92, 34)
      if (c1.z > -20) {
        headM += `<path d="M${c1.x.toFixed(1)} ${c1.y.toFixed(1)} L${c1e.x.toFixed(1)} ${c1e.y.toFixed(1)} M${c2.x.toFixed(1)} ${c2.y.toFixed(1)} L${c2e.x.toFixed(1)} ${c2e.y.toFixed(1)}" fill="none" stroke="${palette.stripe}" stroke-width="3.4" stroke-linecap="round" />`
      }
      if (b1.z > -10) {
        headM += `<path d="M${b1.x.toFixed(1)} ${b1.y.toFixed(1)} L${b2.x.toFixed(1)} ${b2.y.toFixed(1)}" fill="none" stroke="${palette.stripe}" stroke-width="3.4" stroke-linecap="round" />`
      }
      for (const [by, len] of [
        [192, 18],
        [206, 20],
        [220, 16],
      ] as const) {
        const s1 = projB(side * 48, by, 6)
        const s2 = projB(side * (48 - len), by + 5, 22)
        if (s1.z > -18) {
          bodyM += `<path d="M${s1.x.toFixed(1)} ${s1.y.toFixed(1)} L${s2.x.toFixed(1)} ${s2.y.toFixed(1)}" fill="none" stroke="${palette.stripe}" stroke-width="4.2" stroke-linecap="round" />`
        }
      }
    }
  } else if (palette.pattern === 'calico') {
    const hpL = projH(-44, 70, 8)
    const hpR = projH(50, 66, 6)
    headM =
      `<ellipse cx="${hpL.x.toFixed(1)}" cy="${hpL.y.toFixed(1)}" rx="32" ry="28" fill="#EF9C4E" />` +
      `<ellipse cx="${hpR.x.toFixed(1)}" cy="${hpR.y.toFixed(1)}" rx="34" ry="30" fill="#3D3942" />`
    const bpL = projB(-34, 196, 8)
    const bpR = projB(34, 204, 8)
    bodyM =
      `<ellipse cx="${bpL.x.toFixed(1)}" cy="${bpL.y.toFixed(1)}" rx="17" ry="15" fill="#EF9C4E" />` +
      `<ellipse cx="${bpR.x.toFixed(1)}" cy="${bpR.y.toFixed(1)}" rx="15" ry="13" fill="#3D3942" />`
  } else if (palette.pattern === 'siam') {
    const mx = hCx + s * 56
    const mrx = Math.max(10, 32 * Math.max(0.45, c))
    headM = `<ellipse cx="${mx.toFixed(1)}" cy="${(133 + headYOff + pitchPx * 0.85).toFixed(1)}" rx="${mrx.toFixed(1)}" ry="21" fill="${palette.stripe}" opacity="0.72" />`
  }

  return { headM, bodyM }
}

/**
 * Rig SVG 2D anime murni (tanpa shading bola 3D atau putar turntable 360°):
 * siluet datar khas Atum, bayangan cel dagu bersih, 7 gerak luwes, dan 16 ekspresi wajah.
 */
export function CatRig2D({
  mascot,
  mood,
  expression,
  facing = 'front',
  reaction,
  alt,
  still,
  talking = false,
  look = null,
  headband = false,
}: CatRig2DProps) {
  const uid = useId().replace(/[^a-zA-Z0-9]/g, '')
  const svgRef = useRef<SVGSVGElement>(null)
  const visibleRef = useRef(true)
  const [motionReduced, setMotionReduced] = useState(reducedMotion)

  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return
    const query = window.matchMedia('(prefers-reduced-motion: reduce)')
    const onChange = () => setMotionReduced(query.matches)
    onChange()
    if (typeof query.addEventListener === 'function') {
      query.addEventListener('change', onChange)
      return () => query.removeEventListener('change', onChange)
    }
    query.addListener(onChange)
    return () => query.removeListener(onChange)
  }, [])

  const palette = useMemo(() => resolvePalette(mascot, look), [mascot, look])
  const activeExpr = expression ?? defaultExpressionOf(mood, reaction)

  const animRef = useRef({
    t: 0,
    smoothYaw: 0,
    smoothPitch: 0,
    smoothDroopL: EXPR_META[activeExpr].earBias,
    smoothDroopR: activeExpr === 'dizzy' ? -0.15 : EXPR_META[activeExpr].earBias,
  })

  // Reset fase reaksi saat mood/ekspresi berubah agar hentakan kaget/sorak terasa langsung.
  useEffect(() => {
    animRef.current.t = 0
  }, [mood, activeExpr, reaction])

  useEffect(() => {
    const svg = svgRef.current
    if (!svg) return

    const nodes = new Map<string, SVGElement>()
    for (const el of svg.querySelectorAll<SVGElement>('[data-s]')) {
      const key = el.getAttribute('data-s')
      if (key) nodes.set(key, el)
    }
    const q = (slot: string) => nodes.get(slot) ?? null
    const prevHtml = new Map<string, string>()
    const setHtml = (slot: string, html: string) => {
      if (prevHtml.get(slot) === html) return
      const el = q(slot)
      if (el) {
        el.innerHTML = html
        prevHtml.set(slot, html)
      }
    }
    const armClipId = `${uid}-arm-clip`
    const earClip0 = `${uid}-ear-clip-0`
    const earClip1 = `${uid}-ear-clip-1`

    const drawFrame = (dt: number) => {
      const anim = animRef.current
      anim.t += dt
      const t = anim.t
      const pal = palette
      const eMeta = EXPR_META[activeExpr]
      const breath = Math.sin(t * 1.85)

      let baseYaw = facing === 'right' ? 22 : facing === 'left' ? -22 : 0
      let basePitch = 0
      let animYaw = 0
      let animPitch = 0
      let jumpY = 0
      let wholeTilt = 0
      let wholeSx = 1
      let wholeSy = 1
      let headYOff = 0
      let headTilt = eMeta.tiltBias
      let targetDroopL = eMeta.earBias
      let targetDroopR = activeExpr === 'dizzy' ? -0.15 : eMeta.earBias
      let earTwitchL = 0
      let earTwitchR = 0
      let armLiftL = 0
      let armLiftR = 0
      let armRunPhaseL = 0
      let armRunPhaseR = 0
      let tailDroop = 0
      let tailWagSpeed = 2.0
      let tailWagAmp = 5.5
      let footLY = 220
      let footRY = 220
      let footLXOff = 0
      let footRXOff = 0
      let extraShadowDepth = 0
      let forceChinLine = 0

      if (mood === 'idle') {
        animYaw = facing === 'front' ? Math.sin(t * 0.72) * 8 : Math.sin(t * 0.72) * 3
        animPitch = Math.sin(t * 0.52 + 0.8) * 0.08
        wholeSx = 1 + breath * 0.015
        wholeSy = 1 - breath * 0.017
        headYOff = breath * 1.1
        const tw = t % 4.8
        if (tw > 3.6 && tw < 3.92) earTwitchR = Math.sin(((tw - 3.6) / 0.32) * Math.PI)
        const tw2 = (t + 2.2) % 6.2
        if (tw2 > 4.9 && tw2 < 5.22) earTwitchL = Math.sin(((tw2 - 4.9) / 0.32) * Math.PI)
      } else if (mood === 'happy') {
        const hSin = Math.abs(Math.sin(t * 2.4))
        jumpY = -hSin * 8.0
        wholeTilt = Math.sin(t * 2.4) * 3.0
        wholeSx = 1 + (1 - hSin) * 0.03
        wholeSy = 1 - (1 - hSin) * 0.03
        animYaw = facing === 'front' ? Math.sin(t * 2.4) * 10 : Math.sin(t * 2.4) * 4
        armLiftL = 10 + Math.sin(t * 4.8) * 6
        armLiftR = 10 - Math.sin(t * 4.8) * 6
        tailWagSpeed = 7.2
        tailWagAmp = 8.5
        tailDroop = -6
      } else if (mood === 'cheer') {
        if (reaction === 'combo') {
          basePitch = -0.14
          armLiftL = 74
          armLiftR = 74
          tailDroop = -8
        } else {
          const hopPhase = (t * 1.35) % 1
          const hopSin = Math.sin(hopPhase * Math.PI)
          jumpY = -Math.pow(hopSin, 1.35) * 15
          const squash = hopPhase < 0.14 ? Math.sin((hopPhase / 0.14) * Math.PI) : 0
          wholeSx = 1 + squash * 0.05 - hopSin * 0.03
          wholeSy = 1 - squash * 0.055 + hopSin * 0.04
          animYaw = facing === 'front' ? Math.sin(t * 2.1) * 10 : Math.sin(t * 2.1) * 4
          basePitch = -0.14
          animPitch = -hopSin * 0.08
          const wave = Math.sin(t * 7.0) * 12
          armLiftL = 70 + wave
          armLiftR = 70 - wave
          tailWagSpeed = 8.4
          tailWagAmp = 9.0
          tailDroop = -8
        }
      } else if (mood === 'sad') {
        const sniff = Math.sin(t * 2.5)
        baseYaw = facing === 'front' ? -6 : baseYaw
        basePitch = 0.36
        wholeSx = 1 + sniff * 0.014
        wholeSy = 1 - sniff * 0.016
        headYOff = 2.2 + sniff * 0.9
        animYaw = Math.sin(t * 0.9) * 3.5
        animPitch = 0.06 + sniff * 0.05
        targetDroopL = Math.max(targetDroopL, 0.92 + sniff * 0.05)
        targetDroopR = Math.max(targetDroopR, 0.92 + sniff * 0.05)
        armLiftL = -12
        armLiftR = -12
        tailDroop = 26
        tailWagSpeed = 0.9
        tailWagAmp = 2.0
        extraShadowDepth = 0.1
      } else if (mood === 'sleep') {
        const deepB = Math.sin(t * 1.45)
        baseYaw = facing === 'front' ? 14 : baseYaw
        basePitch = 0.44
        wholeSx = 1 + deepB * 0.025
        wholeSy = 1 - deepB * 0.027
        headYOff = 2.6 + deepB * 1.7
        headTilt = 4.0 + deepB * 0.8
        animPitch = 0.05 + deepB * 0.06
        targetDroopL = 0.45 + deepB * 0.05
        targetDroopR = 0.45 + deepB * 0.05
        armLiftL = -14
        armLiftR = -14
        tailDroop = 30
        tailWagSpeed = 0.4
        tailWagAmp = 0.8
        extraShadowDepth = 0.22
        forceChinLine = 0.72
      } else if (mood === 'walk') {
        baseYaw = facing === 'left' ? -30 : 30
        basePitch = -0.04
        const p = t * 8.4
        const stride = Math.sin(p)
        const air = Math.abs(stride)
        jumpY = -Math.pow(air, 0.85) * 13.5
        const land = 1 - air
        wholeSx = 1 + land * 0.05 - air * 0.034
        wholeSy = 1 - land * 0.052 + air * 0.042
        const dirSign = baseYaw >= 0 ? 1 : -1
        wholeTilt = dirSign * 3.6 + Math.cos(p) * 4.8
        headTilt = -Math.cos(p) * 2.2
        headYOff = -air * 1.6
        animYaw = Math.cos(p) * 5.5
        const earLag = Math.sin(p - 0.7) * 0.16
        targetDroopL = Math.max(-0.2, targetDroopL + 0.14 + earLag)
        targetDroopR = Math.max(-0.2, targetDroopR + 0.14 + earLag)
        const liftL = Math.max(0, stride) * 7.6
        const liftR = Math.max(0, -stride) * 7.6
        footLY = 220 - liftL
        footRY = 220 - liftR
        footLXOff = Math.cos(p) * 3.4
        footRXOff = -Math.cos(p) * 3.4
        armRunPhaseL = stride
        armRunPhaseR = -stride
        tailDroop = 4
        tailWagSpeed = 8.4
        tailWagAmp = 8.0
      } else if (mood === 'wave') {
        baseYaw = facing === 'front' ? -12 : baseYaw
        basePitch = -0.06
        wholeSx = 1 + breath * 0.015
        wholeSy = 1 - breath * 0.017
        headYOff = breath * 1.0
        armLiftL = -8
        armLiftR = 82 + Math.sin(t * 6.2) * 14
        tailWagSpeed = 5.2
        tailWagAmp = 7.2
        tailDroop = -4
      }

      // Reaksi jawaban satu kali (benar/salah): tetap tenang dan suportif agar koreksi nyaman dibaca.
      if (reaction === 'correct' || reaction === 'wrong') {
        jumpY = 0
        wholeSx = 1 + breath * 0.012
        wholeSy = 1 - breath * 0.014
        wholeTilt = 0
        headTilt = 0
        headYOff = breath * 0.9
        baseYaw = facing === 'front' ? (reaction === 'correct' ? -8 : 6) : baseYaw
        animYaw = 0
        basePitch = reaction === 'correct' ? -0.06 : 0.14
        animPitch = 0
        armLiftL = -6
        armLiftR = reaction === 'correct' ? 56 : 42
        tailWagSpeed = reaction === 'correct' ? 4.2 : 1.4
        tailWagAmp = reaction === 'correct' ? 6.0 : 2.5
        tailDroop = reaction === 'correct' ? -4 : 10
        if (reaction === 'wrong') {
          targetDroopL = Math.min(targetDroopL, 0.45)
          targetDroopR = Math.min(targetDroopR, 0.45)
        }
      } else if (activeExpr === 'shock') {
        // Reaksi kaget sekali jalan (burst lembut, bukan panik berlebih)
        const burst = Math.exp(-t * 3.8)
        jumpY -= Math.sin(Math.min(1, t * 4.5) * Math.PI) * burst * 12
        wholeSx *= 1 - burst * 0.045
        wholeSy *= 1 + burst * 0.065
        wholeTilt -= 2.8 * (0.4 + 0.6 * burst)
        if (mood !== 'walk') {
          armLiftL = Math.max(armLiftL, 38 + burst * 18)
          armLiftR = Math.max(armLiftR, 38 + burst * 18)
        }
      }

      if (talking) {
        const nod = Math.sin(t * 7.2)
        headYOff += Math.max(0, nod) * 2.0
        animPitch += Math.max(0, nod) * 0.12
      }

      if (activeExpr === 'pout') {
        tailWagSpeed = 5.5
        tailWagAmp = 7.2
      } else if (activeExpr === 'laugh') {
        headYOff += Math.abs(Math.sin(t * 8.2)) * 2.0
      } else if (activeExpr === 'sleepy') {
        const yc = (t * 0.34) % 1
        const yp = yc > 0.42 && yc < 0.84 ? Math.sin(((yc - 0.42) / 0.42) * Math.PI) : 0
        const nod = Math.sin(t * 1.35)
        headYOff += 2.0 + Math.max(0, nod) * 2.2 - yp * 2.6
        animPitch += 0.2 + Math.max(0, nod) * 0.14 - yp * 0.34
        wholeSx *= 1 + yp * 0.024
        wholeSy *= 1 - yp * 0.02 + nod * 0.014
        extraShadowDepth = Math.max(extraShadowDepth, 0.14)
      } else if (activeExpr === 'smug') {
        const strut = Math.sin(t * 2.4)
        animPitch -= 0.22
        wholeSy *= 1.03 + strut * 0.01
        wholeSx *= 0.99 - strut * 0.008
        headYOff -= 1.4
        if (mood === 'idle') {
          armLiftL = 16 + strut * 4
          armLiftR = 16 + strut * 4
        }
        tailWagSpeed = 3.8
        tailWagAmp = 7.2
        tailDroop = -8
      }

      // Batasi sudut yaw murni di rentang ilustrasi 2D anime alami (±34°), tidak pernah terasa seperti 3D!
      const targetYaw = clamp(baseYaw + animYaw, -34, 34)
      const targetPitch = clamp(basePitch + animPitch, -0.55, 0.58)
      const rate = dt === 0 ? 1 : 0.16
      anim.smoothYaw = lerp(anim.smoothYaw, targetYaw, rate)
      anim.smoothPitch = lerp(anim.smoothPitch, targetPitch, rate)
      anim.smoothDroopL = lerp(anim.smoothDroopL, targetDroopL, rate)
      anim.smoothDroopR = lerp(anim.smoothDroopR, targetDroopR, rate)

      const rad = (anim.smoothYaw * Math.PI) / 180
      const s = Math.sin(rad)
      const c = Math.cos(rad)
      const absS = Math.abs(s)
      const pitchPx = anim.smoothPitch * 10

      // 1. Kepala & Badan 2D datar
      const headRx = 76.2 * (1 - 0.11 * absS)
      const cheekShift = s * 3.8
      const hL = 120 - headRx + cheekShift
      const hR = 120 + headRx + cheekShift
      const hCx = 120 + cheekShift
      const hTop = 56 + headYOff + pitchPx * 0.25
      const hBot = 178 + headYOff + pitchPx * 0.25
      const hMid = 124.3 + headYOff + pitchPx * 0.25

      const makeHeadPath = (yOff = 0) => {
        const tY = hTop + yOff
        const bY = hBot + yOff
        const mY = hMid + yOff
        return `M${hL.toFixed(1)} ${mY.toFixed(1)}C${hL.toFixed(1)} ${(tY + 31.7).toFixed(1)} ${(hCx - headRx * 0.54).toFixed(1)} ${tY.toFixed(1)} ${hCx.toFixed(1)} ${tY.toFixed(1)}C${(hCx + headRx * 0.54).toFixed(1)} ${tY.toFixed(1)} ${hR.toFixed(1)} ${(tY + 31.7).toFixed(1)} ${hR.toFixed(1)} ${mY.toFixed(1)}C${hR.toFixed(1)} ${(bY - 8.5).toFixed(1)} ${(hCx + headRx * 0.64).toFixed(1)} ${bY.toFixed(1)} ${hCx.toFixed(1)} ${bY.toFixed(1)}C${(hCx - headRx * 0.64).toFixed(1)} ${bY.toFixed(1)} ${hL.toFixed(1)} ${(bY - 8.5).toFixed(1)} ${hL.toFixed(1)} ${mY.toFixed(1)}Z`
      }
      const headD = makeHeadPath(0)
      q('ol-head')?.setAttribute('d', headD)
      const fillHead = q('fill-head')
      if (fillHead) {
        fillHead.setAttribute('d', headD)
        fillHead.setAttribute('fill', pal.fur)
      }
      q('head-clip-path')?.setAttribute('d', headD)

      const bodyHalf = 46 * (1 - 0.13 * absS)
      const bL = 120 - bodyHalf
      const bR = 120 + bodyHalf
      const footArchX = 120 + s * 4
      const footArchY = 208 + (mood === 'walk' ? -1.0 : 9.2 * Math.pow(absS, 1.5))
      const fL1 = bL + 13.8 + footLXOff
      const fL2 = footArchX - 7.4 + footLXOff * 0.35
      const fR1 = footArchX + 7.4 + footRXOff * 0.35
      const fR2 = bR - 13.8 + footRXOff
      const bodyD = `M${bL.toFixed(1)} 160C${(bL - 4).toFixed(1)} 193 ${(bL - 1.6 + footLXOff * 0.5).toFixed(1)} ${(footLY - 2).toFixed(1)} ${fL1.toFixed(1)} ${footLY.toFixed(1)}Q${((fL1 + fL2) * 0.5).toFixed(1)} ${(footLY + (220 - footLY) * 0.18).toFixed(1)} ${fL2.toFixed(1)} ${(footLY - (220 - footLY) * 0.1).toFixed(1)}Q${footArchX.toFixed(1)} ${footArchY.toFixed(1)} ${fR1.toFixed(1)} ${(footRY - (220 - footRY) * 0.1).toFixed(1)}Q${((fR1 + fR2) * 0.5).toFixed(1)} ${(footRY + (220 - footRY) * 0.18).toFixed(1)} ${fR2.toFixed(1)} ${footRY.toFixed(1)}C${(bR + 1.6 + footRXOff * 0.5).toFixed(1)} ${(footRY - 2).toFixed(1)} ${(bR + 4).toFixed(1)} 193 ${bR.toFixed(1)} 160Z`

      q('ol-body')?.setAttribute('d', bodyD)
      const fillBody = q('fill-body')
      if (fillBody) {
        fillBody.setAttribute('d', bodyD)
        fillBody.setAttribute('fill', pal.fur)
      }
      q('body-clip-path')?.setAttribute('d', bodyD)

      // Bayangan cel datar pemisah kepala dan badan (tanpa gradasi 3D!)
      const neckShadow = q('neck-shadow')
      if (neckShadow) {
        neckShadow.setAttribute('d', makeHeadPath(6.4 + pitchPx * 0.16 + extraShadowDepth * 14))
        neckShadow.setAttribute('fill', pal.shade)
        neckShadow.setAttribute(
          'opacity',
          (0.24 + absS * 0.08 + Math.max(0, anim.smoothPitch) * 0.08 + extraShadowDepth).toFixed(2),
        )
      }

      const chinSep = q('chin-sep')
      if (chinSep) {
        const sideChinOp = smoothstep(absS, 0.3, 0.65) * 0.45
        const chinOp = Math.max(sideChinOp, forceChinLine)
        if (chinOp > 0.02) {
          if (forceChinLine >= sideChinOp) {
            chinSep.setAttribute(
              'd',
              `M${(hCx - headRx * 0.42).toFixed(1)} ${(hBot - 1.5).toFixed(1)} Q${hCx.toFixed(1)} ${(hBot + 1.5).toFixed(1)} ${(hCx + headRx * 0.42).toFixed(1)} ${(hBot - 1.5).toFixed(1)}`,
            )
          } else {
            const x1 = s > 0 ? hCx + 2 : hCx - 2
            const x2 = s > 0 ? hCx + headRx * 0.6 : hCx - headRx * 0.6
            chinSep.setAttribute(
              'd',
              `M${x1.toFixed(1)} ${hBot.toFixed(1)} Q${((x1 + x2) * 0.5).toFixed(1)} ${hBot.toFixed(1)} ${x2.toFixed(1)} ${(hBot - 4.6).toFixed(1)}`,
            )
          }
          chinSep.setAttribute('opacity', chinOp.toFixed(2))
        } else {
          chinSep.setAttribute('opacity', '0')
        }
      }

      const belly = q('belly')
      if (belly) {
        if (pal.hasBelly) {
          belly.setAttribute('fill', pal.belly)
          belly.setAttribute('cx', (120 + s * 34).toFixed(1))
          belly.setAttribute('rx', Math.max(10, 23 * Math.max(0.45, c)).toFixed(1))
          belly.setAttribute('opacity', '1')
        } else {
          belly.setAttribute('opacity', '0')
        }
      }

      const { headM, bodyM } = renderMarkings(pal, s, c, hCx, headYOff, pitchPx)
      setHtml('head-markings', headM)
      setHtml('body-markings', bodyM)

      // 2. Telinga segitiga datar khas Atum (miring lembut maks ~14° saat nangis!)
      const ears = [
        {
          idx: 0,
          clipId: earClip0,
          ...buildEarFlat2D(
            -1,
            s,
            c,
            cheekShift,
            pitchPx,
            headYOff,
            anim.smoothDroopL,
            earTwitchL,
            pal,
          ),
        },
        {
          idx: 1,
          clipId: earClip1,
          ...buildEarFlat2D(
            1,
            s,
            c,
            cheekShift,
            pitchPx,
            headYOff,
            anim.smoothDroopR,
            earTwitchR,
            pal,
          ),
        },
      ]
      let olEars = ''
      let backEars = ''
      let frontEars = ''
      ears
        .sort((a, b) => a.earZ - b.earZ)
        .forEach((er) => {
          q(`ear-clip-path-${er.idx}`)?.setAttribute('d', er.outerPath)
          olEars += `<path d="${er.outerPath}" fill="none" stroke="#4B4146" stroke-width="7.2" stroke-linecap="round" stroke-linejoin="round" />`
          const fillG = `<g>
            <path d="${er.outerPath}" fill="${er.earFill}" />
            ${er.innerOp > 0.01 ? `<g clip-path="url(#${er.clipId})"><path d="${er.innerPath}" fill="#F4B5C0" opacity="${er.innerOp.toFixed(2)}" /></g>` : ''}
          </g>`
          if (er.earZ < 4) backEars += fillG
          else frontEars += fillG
        })
      setHtml('ol-ears-slot', olEars)
      setHtml('fill-ears-back-slot', backEars)
      setHtml('fill-ears-front-slot', frontEars)

      // Jambul ahoge Miko + hachimaki headband bila dipakai
      let topExtras = ''
      if (pal.ahoge) {
        const ax = hCx + 2 * c + 4 * s
        const ay = hTop + 1
        const sway = Math.sin(t * 2.8) * 3 + wholeTilt * 0.7
        topExtras += `<path d="M0 0 C-2 -14 13 -16 9 -6" transform="translate(${ax.toFixed(1)} ${ay.toFixed(1)}) rotate(${sway.toFixed(1)})" fill="none" stroke="#4B4146" stroke-width="3.7" stroke-linecap="round" stroke-linejoin="round" />`
      }
      if (headband) {
        const hy = hTop + 26 + pitchPx * 0.2
        const tieX = hR - 6
        const flutter = Math.sin(t * 6) * 4
        topExtras += `<g>
          <path d="M${(hL + 7).toFixed(1)} ${(hy + 4).toFixed(1)} Q${hCx.toFixed(1)} ${(hy - 7).toFixed(1)} ${(hR - 7).toFixed(1)} ${(hy + 4).toFixed(1)} L${(hR - 5).toFixed(1)} ${(hy + 14).toFixed(1)} Q${hCx.toFixed(1)} ${(hy + 3).toFixed(1)} ${(hL + 5).toFixed(1)} ${(hy + 14).toFixed(1)} Z" fill="#FFFFFF" stroke="#4B4146" stroke-width="2.6" stroke-linejoin="round" />
          <circle cx="${(hCx + s * 42).toFixed(1)}" cy="${(hy + 2).toFixed(1)}" r="4.5" fill="#E34B42" />
          <path d="M${tieX.toFixed(1)} ${(hy + 8).toFixed(1)} Q${(tieX + 14).toFixed(1)} ${(hy + 2 + flutter).toFixed(1)} ${(tieX + 20).toFixed(1)} ${(hy + 10 + flutter).toFixed(1)}" fill="none" stroke="#FFFFFF" stroke-width="5.2" stroke-linecap="round" />
          <path d="M${tieX.toFixed(1)} ${(hy + 8).toFixed(1)} Q${(tieX + 14).toFixed(1)} ${(hy + 2 + flutter).toFixed(1)} ${(tieX + 20).toFixed(1)} ${(hy + 10 + flutter).toFixed(1)}" fill="none" stroke="#4B4146" stroke-width="2.4" stroke-linecap="round" />
        </g>`
      }
      setHtml('ahoge-slot', topExtras)

      // Garis dahi karakter
      const stripeEl = q('crown-stripes')
      if (stripeEl) {
        stripeEl.setAttribute('stroke', pal.stripe)
        const stripeHtml: string[] = []
        if (pal.crownStyle === 'tabby3' || pal.crownStyle === 'ace3') {
          ;[-11.5, 0, 11.5].forEach((off, idx) => {
            const aF = rad + (off * Math.PI) / 180
            const cf = Math.cos(aF)
            if (cf > 0.35) {
              const sx = hCx + Math.sin(aF) * 48
              const topY = (idx === 1 ? 61 : 63) + headYOff + (1 - cf) * 20 + pitchPx * 0.45
              const len = idx === 1 ? 12 : 10
              stripeHtml.push(
                `<path d="M${sx.toFixed(1)} ${topY.toFixed(1)} v${len}" transform="rotate(${(Math.sin(aF) * 14).toFixed(1)} ${sx.toFixed(1)} ${topY.toFixed(1)})" opacity="${smoothstep(cf, 0.35, 0.65).toFixed(2)}" />`,
              )
            }
          })
        } else if (pal.crownStyle === 'miko2') {
          ;[-11, 11].forEach((off) => {
            const aF = rad + (off * Math.PI) / 180
            const cf = Math.cos(aF)
            if (cf > 0.35) {
              const sx = hCx + Math.sin(aF) * 48
              const topY = 64 + headYOff + (1 - cf) * 18 + pitchPx * 0.45
              const curve = off < 0 ? 3 : -3
              stripeHtml.push(`<path d="M${sx.toFixed(1)} ${topY.toFixed(1)} q${curve} 7 0 13" />`)
            }
          })
        }
        setHtml('crown-stripes', stripeHtml.join(''))
      }

      // 3. Wajah 16 ekspresi 2D datar
      const useCssTalk = talking && !reaction
      const face = buildFaceParts({
        palette: pal,
        expr: activeExpr,
        talking: false,
        t,
        s,
        pitch: anim.smoothPitch,
        absS,
      })
      setHtml('eye-l', face.eyeL)
      setHtml('eye-r', face.eyeR)
      setHtml('brow-l', face.browL)
      setHtml('brow-r', face.browR)
      setHtml('mouth', face.mouth)
      const mouthOpen = useCssTalk
        ? `<ellipse cx="0" cy="2.2" rx="4.8" ry="4.0" fill="#9B4453" stroke="#4B4146" stroke-width="2.2" /><path d="M-2.2 4.2 q2.2 1.8 4.4 0" fill="none" stroke="#F08FA0" stroke-width="1.8" stroke-linecap="round" />`
        : ''
      setHtml('mouth-open', pal.darkFaceHalo && mouthOpen ? withFaceHalo(mouthOpen) : mouthOpen)

      q('blush-l-fill')?.setAttribute('opacity', face.blushOp.toFixed(2))
      q('blush-r-fill')?.setAttribute('opacity', face.blushOp.toFixed(2))
      const hashOp = Math.min(1, face.blushOp).toFixed(2)
      q('blush-l-hash')?.setAttribute('opacity', hashOp)
      q('blush-r-hash')?.setAttribute('opacity', hashOp)

      const placeFace = (slot: string, azDeg: number, yBase: number, R: number, extraScale = 1) => {
        const node = q(slot)
        if (!node) return null
        const a = rad + (azDeg * Math.PI) / 180
        const nz = Math.cos(a)
        const fx = hCx + Math.sin(a) * R
        const fy = yBase + headYOff + pitchPx * 0.85
        const sx = Math.max(0.45, Math.pow(Math.max(0.15, nz), 0.7)) * extraScale
        node.setAttribute(
          'transform',
          `translate(${fx.toFixed(1)} ${fy.toFixed(1)}) scale(${sx.toFixed(3)} ${extraScale.toFixed(2)})`,
        )
        return { fx, fy, sx }
      }

      const eyeLP = placeFace('eye-l', -24.5, 124.3, 59)
      const eyeRP = placeFace('eye-r', 24.5, 124.3, 59)
      placeFace('brow-l', -24.5, 107.3, 59)
      placeFace('brow-r', 24.5, 107.3, 59)
      placeFace('blush-l', -50, 134.3, 61, face.blushScale)
      placeFace('blush-r', 50, 134.3, 61, face.blushScale)
      placeFace('mouth', 0, 134.3, 58)
      placeFace('mouth-open', 0, 134.3, 58)

      if (activeExpr === 'cry') {
        let tearHtml = ''
        ;[
          { eye: eyeLP, phase: 0, dx: -5 },
          { eye: eyeRP, phase: 0.48, dx: 5 },
        ].forEach(({ eye, phase, dx }) => {
          if (!eye) return
          const p = (t * 0.58 + phase) % 1
          tearHtml += `<path d="M0 0 q-3.6 6.2 0 8.2 q3.6 -2.0 0 -8.2 Z" transform="translate(${(eye.fx + dx * eye.sx).toFixed(1)} ${(eye.fy + 11 + p * 28).toFixed(1)}) scale(${(0.75 + Math.sin(p * Math.PI) * 0.35).toFixed(2)})" fill="#9FD3F5" opacity="${(Math.sin(p * Math.PI) * 0.92).toFixed(2)}" />`
        })
        setHtml('tears-slot', tearHtml)
      } else {
        setHtml('tears-slot', '')
      }

      const headTf = Math.abs(headTilt) > 0.05 ? `rotate(${headTilt.toFixed(2)} 120 174)` : ''
      q('layer-head')?.setAttribute('transform', headTf)
      q('ol-head')?.setAttribute('transform', headTf)
      q('ol-ears-slot')?.setAttribute('transform', headTf)

      // 4. Lengan (termasuk pompa lari depan-belakang & angkat sorak/sapa jelas di depan tepi pipi!)
      const armSpecs: Array<{ side: -1 | 1; az: number; lift: number; runPh: number }> = [
        { side: -1, az: -88, lift: armLiftL, runPh: armRunPhaseL },
        { side: 1, az: 88, lift: armLiftR, runPh: armRunPhaseR },
      ]
      let olFarArm = ''
      let fillFarArm = ''
      let olNearArm = ''
      let frontArm = ''
      for (const sp of armSpecs) {
        let ax: number
        let ay: number
        let az: number
        let rot: number
        let stripeShift: number
        let raised: boolean

        if (mood === 'walk') {
          const lx = sp.side * 43
          const lz = sp.runPh * 24
          ax = 120 + lx * c + lz * s
          az = (-lx * s + lz * c) / 45
          ay = 180 - Math.abs(sp.runPh) * 5.2 + (sp.runPh > 0 ? -2.2 * sp.runPh : 0)
          const sidePump = -sp.runPh * 90 * Math.sign(s || 1) * smoothstep(absS, 0.12, 0.55)
          const frontPump =
            -sp.side *
            (Math.max(0, sp.runPh) * 66 - Math.max(0, -sp.runPh) * 16) *
            (1 - smoothstep(absS, 0.15, 0.65))
          const aBase = rad + (sp.az * Math.PI) / 180
          rot = -Math.sin(aBase) * 24 * (1 - absS * 0.6) + sidePump + frontPump
          stripeShift = Math.sin(aBase) * 4.5
          raised = true
        } else {
          const a = rad + (sp.az * Math.PI) / 180
          const sinA = Math.sin(a)
          az = Math.cos(a)
          const sideSign = sinA < -0.05 ? -1 : sinA > 0.05 ? 1 : sp.az < 0 ? -1 : 1
          raised = sp.lift > 30
          ax = 120 + sinA * 43 + (raised ? sideSign * (5.5 * Math.abs(sinA) + 2.5) : 0)
          ay = 181 + breath * 1.1 - Math.max(0, sp.lift) * 0.05
          rot = -sinA * 38 + sinA * breath * 2.4 - sideSign * sp.lift
          stripeShift = sinA * 4.5
        }

        const frontBlend = smoothstep(az, 0.16, 0.5)
        if (mood === 'walk') {
          if (az >= -0.08) {
            olNearArm += armMarkup(ax, ay, rot, stripeShift, true, 0, pal, sp.side, armClipId)
            frontArm += armMarkup(ax, ay, rot, stripeShift, false, 0.95, pal, sp.side, armClipId)
          } else {
            olFarArm += armMarkup(ax, ay, rot, stripeShift, true, 0, pal, sp.side, armClipId)
            fillFarArm += armMarkup(ax, ay, rot, stripeShift, false, 0, pal, sp.side, armClipId)
          }
        } else if (raised && az > -0.25) {
          olNearArm += armMarkup(ax, ay, rot, stripeShift, true, 0, pal, sp.side, armClipId)
          frontArm += armMarkup(
            ax,
            ay,
            rot,
            stripeShift,
            false,
            Math.max(0.95, frontBlend),
            pal,
            sp.side,
            armClipId,
          )
        } else if (frontBlend > 0.02) {
          if (az < 0.45)
            olNearArm += armMarkup(ax, ay, rot, stripeShift, true, 0, pal, sp.side, armClipId)
          frontArm += armMarkup(
            ax,
            ay,
            rot,
            stripeShift,
            false,
            frontBlend,
            pal,
            sp.side,
            armClipId,
          )
        } else if (az < -0.22) {
          olFarArm += armMarkup(ax, ay, rot, stripeShift, true, 0, pal, sp.side, armClipId)
          fillFarArm += armMarkup(ax, ay, rot, stripeShift, false, 0, pal, sp.side, armClipId)
        } else {
          olNearArm += armMarkup(ax, ay, rot, stripeShift, true, 0, pal, sp.side, armClipId)
          fillFarArm += armMarkup(ax, ay, rot, stripeShift, false, 0, pal, sp.side, armClipId)
        }
      }
      setHtml('ol-arm-far-slot', olFarArm)
      setHtml('ol-arm-near-slot', olNearArm)
      setHtml('fill-arm-far-slot', fillFarArm)
      setHtml('layer-front-arm', frontArm)

      // 5. Ekor (panjang atau pendek bobtail sesuai CatLook!)
      const tailWag = Math.sin(t * tailWagSpeed) * tailWagAmp
      const tailWagY = Math.cos(t * tailWagSpeed) * (tailWagAmp * 0.35)
      const projT = (lx: number, lz: number) => 120 + lx * c + lz * s
      const fc = Math.pow(Math.max(0, c), 3)
      if (pal.shortTail) {
        const rx = projT(34, -22)
        const tx = projT(54, -28) + tailWag * 0.35
        const tailD = `M${rx.toFixed(1)} 208 Q${((rx + tx) * 0.5).toFixed(1)} 202 ${tx.toFixed(1)} ${(196 + tailWagY * 0.5).toFixed(1)}`
        setHtml('layer-back-tail', tailMarkup(tailD, pal))
      } else {
        const rX = projT(0, -30)
        const c1X = projT(48 + 18 * fc, -33) + tailWag * 0.3
        const c2X = projT(62 + 24 * fc, -50) + tailWag * 0.7
        const tipX = projT(60 + 26 * fc, -58) + tailWag
        const tailD = `M${rX.toFixed(1)} 210 C${c1X.toFixed(1)} ${(212 + tailDroop * 0.25).toFixed(1)} ${c2X.toFixed(1)} ${(191 + tailDroop * 0.6).toFixed(1)} ${tipX.toFixed(1)} ${(167 + tailDroop + tailWagY).toFixed(1)}`
        setHtml('layer-back-tail', tailMarkup(tailD, pal))
      }

      // 6. Transformasi tubuh & bayangan lantai
      q('whole')?.setAttribute(
        'transform',
        `translate(120 ${(220 + jumpY).toFixed(1)}) rotate(${wholeTilt.toFixed(2)}) scale(${wholeSx.toFixed(3)} ${wholeSy.toFixed(3)}) translate(-120 -220)`,
      )
      const shadow = q('shadow')
      if (shadow) {
        const shScale = Math.max(0.66, 1 + jumpY * 0.015)
        shadow.setAttribute('rx', (55 * (1 - 0.12 * absS) * shScale).toFixed(1))
        shadow.setAttribute('opacity', (0.12 * shScale).toFixed(2))
      }

      // 7. Aksen ekspresi anime 2D datar
      let fxAir = ''
      let fxGround = ''
      if (mood === 'walk') {
        const backDir = s >= 0 ? -1 : 1
        ;[0, 0.33, 0.66].forEach((ph, idx) => {
          const p = (t * 2.1 + ph) % 1
          const gx = 120 - backDir * 85 + backDir * (p * 175)
          const gy = 228 + (idx % 2) * 5
          fxGround += `<line x1="${gx.toFixed(1)}" y1="${gy}" x2="${(gx + backDir * 20).toFixed(1)}" y2="${gy}" stroke="#B8AEA0" stroke-width="2.5" stroke-linecap="round" opacity="${(Math.sin(p * Math.PI) * 0.65).toFixed(2)}" />`
        })
        ;[0, 0.5].forEach((ph) => {
          const p = (t * 2.6 + ph) % 1
          fxGround += `<circle cx="${(120 + backDir * (38 + p * 46)).toFixed(1)}" cy="${(221 - p * 16).toFixed(1)}" r="${(4.0 + p * 5.2).toFixed(1)}" fill="#DDD5CC" opacity="${((1 - p) * 0.55).toFixed(2)}" />`
        })
        const wx = 120 + backDir * (82 + ((t * 68) % 22))
        fxAir += `<g stroke="#CEC6BD" stroke-width="2.3" stroke-linecap="round" opacity="0.55"><path d="M${wx.toFixed(1)} 98 h${(backDir * 18).toFixed(1)}" /><path d="M${(wx - backDir * 10).toFixed(1)} 118 h${(backDir * 13).toFixed(1)}" /></g>`
      }

      if (mood === 'cheer' || activeExpr === 'starry') {
        ;[
          { x: 24, y: 52, col: '#F5B72E', sc: 1.0, ph: 0 },
          { x: 216, y: 40, col: '#4A6CD4', sc: 0.85, ph: 1.4 },
          { x: 18, y: 144, col: '#F0643F', sc: 0.7, ph: 2.6 },
          { x: 222, y: 158, col: '#F5B72E', sc: 0.72, ph: 3.9 },
        ].forEach((sp) => {
          const tw = 0.55 + 0.45 * Math.sin(t * 4.2 + sp.ph)
          fxAir += `<path d="M0 -10 Q2.4 -2.4 10 0 Q2.4 2.4 0 10 Q-2.4 2.4 -10 0 Q-2.4 -2.4 0 -10 Z" transform="translate(${sp.x} ${sp.y}) scale(${(sp.sc * (0.72 + tw * 0.38)).toFixed(2)})" fill="${sp.col}" opacity="${(0.35 + tw * 0.65).toFixed(2)}" />`
        })
      } else if (activeExpr === 'sleep') {
        ;[0, 0.5].forEach((ph, i) => {
          const p = (t * 0.34 + ph) % 1
          fxAir += `<path d="M-6 -6 H6 L-6 6 H6" transform="translate(${(178 + i * 16 + p * 14).toFixed(1)} ${(64 - i * 12 - p * 36).toFixed(1)}) scale(${(0.72 + p * 0.38).toFixed(2)})" fill="none" stroke="#7A8090" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" opacity="${(Math.sin(p * Math.PI) * 0.85).toFixed(2)}" />`
        })
      } else if (activeExpr === 'shock') {
        fxAir += `<g transform="translate(204 42) scale(${(0.85 + 0.15 * Math.sin(t * 10)).toFixed(2)})" stroke="#E85A4F" stroke-width="3.4" stroke-linecap="round"><path d="M0 0 L6 -16" /><path d="M12 6 L22 -4" /><path d="M-12 2 L-10 -12" /></g>`
      } else if (activeExpr === 'pout') {
        fxAir += `<g transform="translate(196 58) scale(${(0.92 + 0.12 * Math.sin(t * 7)).toFixed(2)})" fill="none" stroke="#E85A4F" stroke-width="2.6" stroke-linecap="round"><path d="M-7 -2 Q-2 -2 -2 -7" /><path d="M7 -2 Q2 -2 2 -7" /><path d="M-7 2 Q-2 2 -2 7" /><path d="M7 2 Q2 2 2 7" /></g>`
      } else if (activeExpr === 'love') {
        ;[0, 0.5].forEach((ph, i) => {
          const p = (t * 0.65 + ph) % 1
          fxAir += `<path d="M0 3 C0 -3 -7 -5 -7 0 C-7 5 0 9 0 11 C0 9 7 5 7 0 C7 -5 0 -3 0 3 Z" transform="translate(${(192 + i * 18 + Math.sin(p * Math.PI * 2) * 4).toFixed(1)} ${(62 - p * 32).toFixed(1)}) scale(${(0.85 - i * 0.18).toFixed(2)})" fill="#F38AA0" opacity="${(Math.sin(p * Math.PI) * 0.9).toFixed(2)}" />`
        })
      } else if (activeExpr === 'shy' || activeExpr === 'blank') {
        const drop = (t * 0.5) % 1
        fxAir += `<path d="M0 -8 Q5 2 0 7 Q-5 2 0 -8 Z" transform="translate(194 ${(74 + drop * 12).toFixed(1)})" fill="#9FD3F5" stroke="#5A96C8" stroke-width="1.4" opacity="${(Math.sin(drop * Math.PI) * 0.85).toFixed(2)}" />`
      } else if (activeExpr === 'dizzy') {
        fxAir += `<g transform="translate(198 ${(46 + Math.sin(t * 2.5) * 3).toFixed(1)})" fill="none" stroke="#6E7484" stroke-width="3.0" stroke-linecap="round"><path d="M0 -6 C0 -14 12 -14 12 -7 C12 -2 6 -1 6 3" /><circle cx="6" cy="10" r="1.8" fill="#6E7484" stroke="none" /></g>`
      } else if (activeExpr === 'sleepy') {
        const p = (t * 0.42) % 1
        const bx = 186 + p * 12
        const by = 82 - p * 28
        const bOp = Math.sin(p * Math.PI) * 0.8
        fxAir += `<circle cx="${bx.toFixed(1)}" cy="${by.toFixed(1)}" r="${(3.5 + p * 3.0).toFixed(1)}" fill="#fff" stroke="#8C93A4" stroke-width="2" opacity="${bOp.toFixed(2)}" /><path d="M-4.5 -4.5 H4.5 L-4.5 4.5 H4.5" transform="translate(${(bx + 14).toFixed(1)} ${(by - 14).toFixed(1)}) scale(0.75)" fill="none" stroke="#8C93A4" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" opacity="${(bOp * 0.85).toFixed(2)}" />`
      } else if (activeExpr === 'smug') {
        const tw1 = 0.55 + 0.45 * Math.sin(t * 4.8)
        const tw2 = 0.55 + 0.45 * Math.sin(t * 4.8 + 2.1)
        fxAir += `<path d="M0 -10 Q2.3 -2.3 10 0 Q2.3 2.3 0 10 Q-2.3 2.3 -10 0 Q-2.3 -2.3 0 -10 Z" transform="translate(204 48) scale(${(0.75 + tw1 * 0.35).toFixed(2)})" fill="#F5B72E" opacity="${tw1.toFixed(2)}" /><path d="M0 -7 Q1.6 -1.6 7 0 Q1.6 1.6 0 7 Q-1.6 1.6 -7 0 Q-1.6 -1.6 0 -7 Z" transform="translate(36 62) scale(${(0.7 + tw2 * 0.3).toFixed(2)})" fill="#F5B72E" opacity="${tw2.toFixed(2)}" />`
      }

      setHtml('fx-air', fxAir)
      setHtml('fx-ground', fxGround)
    }

    // Gambar frame awal segera supaya tidak pernah berkedip kosong!
    drawFrame(0)

    if (
      still ||
      motionReduced ||
      reaction === 'correct' ||
      reaction === 'wrong' ||
      reaction === 'combo'
    )
      return

    let observer: IntersectionObserver | null = null
    if (typeof IntersectionObserver !== 'undefined') {
      observer = new IntersectionObserver(
        (entries) => {
          visibleRef.current = entries[0]?.isIntersecting ?? true
        },
        { threshold: 0.01 },
      )
      observer.observe(svg)
    }

    let raf = 0
    let last = performance.now()
    const FRAME_MS = 33
    const tick = (now: number) => {
      const elapsed = now - last
      if (elapsed >= FRAME_MS) {
        last = now
        if (!document.hidden && visibleRef.current) {
          drawFrame(Math.min(0.05, elapsed / 1000))
        }
      }
      raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)

    return () => {
      cancelAnimationFrame(raf)
      observer?.disconnect()
    }
  }, [
    uid,
    still,
    motionReduced,
    mascot,
    mood,
    activeExpr,
    facing,
    reaction,
    talking,
    headband,
    palette,
  ])

  const headClipId = `${uid}-head-clip`
  const bodyClipId = `${uid}-body-clip`
  const armClipId = `${uid}-arm-clip`
  const earClip0 = `${uid}-ear-clip-0`
  const earClip1 = `${uid}-ear-clip-1`

  return (
    <span
      className={styles.rig2d}
      data-cat={mascot}
      data-mood={mood}
      data-expression={activeExpr}
      data-reaction={reaction}
      data-still={still || undefined}
      data-talking={talking || undefined}
      data-engine="2d"
      role={alt ? 'img' : undefined}
      aria-label={alt || undefined}
      aria-hidden={alt ? undefined : true}
    >
      <svg
        ref={svgRef}
        xmlns="http://www.w3.org/2000/svg"
        viewBox="-22.9 -43.4 285.7 285.7"
        className="rig-svg"
      >
        <defs>
          <clipPath id={headClipId}>
            <path
              data-s="head-clip-path"
              d="M43.8 124.3C43.8 87.7 78.6 56 120 56C161.4 56 196.2 87.7 196.2 124.3C196.2 169.5 168.8 178 120 178C71.2 178 43.8 169.5 43.8 124.3Z"
            />
          </clipPath>
          <clipPath id={bodyClipId}>
            <path
              data-s="body-clip-path"
              d="M74 160C70 193 72.4 218 87.8 220L112.6 220Q120 208 127.4 220L152.2 220C167.6 218 170 193 166 160Z"
            />
          </clipPath>
          <clipPath id={armClipId}>
            <path d="M-8.5 -4C-10 7 -9.5 12 -9 11A9 9 0 0 0 9 11C9.5 12 10 7 8.5 -4A8.5 8.5 0 0 0 -8.5 -4Z" />
          </clipPath>
          <clipPath id={earClip0}>
            <path data-s="ear-clip-path-0" d="" />
          </clipPath>
          <clipPath id={earClip1}>
            <path data-s="ear-clip-path-1" d="" />
          </clipPath>
        </defs>

        <ellipse data-s="shadow" cx="120" cy="223" rx="55.2" ry="5" fill="#1F2430" opacity="0.12" />
        <g data-s="fx-ground" />

        <g className="whole">
          <g data-s="whole">
            <g data-s="layer-back-tail" />

            <g>
              <g data-s="ol-arm-far-slot" />
              <path
                data-s="ol-body"
                fill="none"
                stroke="#4B4146"
                strokeWidth="7.2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <g data-s="ol-arm-near-slot" />
              <g className="head">
                <g data-s="ol-ears-slot" />
                <path
                  data-s="ol-head"
                  fill="none"
                  stroke="#4B4146"
                  strokeWidth="7.2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </g>
            </g>

            <g>
              <g data-s="fill-arm-far-slot" />
              <path data-s="fill-body" fill={palette.fur} />
              <ellipse
                data-s="belly"
                cx="120"
                cy="199"
                rx="23"
                ry="14.3"
                fill={palette.belly}
                clipPath={`url(#${bodyClipId})`}
              />
              <g data-s="body-markings" clipPath={`url(#${bodyClipId})`} />
              <path
                data-s="neck-shadow"
                fill={palette.shade}
                opacity="0.24"
                clipPath={`url(#${bodyClipId})`}
              />
            </g>

            <g className="head">
              <g data-s="layer-head">
                <g data-s="fill-ears-back-slot" />
                <path data-s="fill-head" fill={palette.fur} />
                <g clipPath={`url(#${headClipId})`}>
                  <g data-s="head-markings" />
                  <g
                    data-s="crown-stripes"
                    fill="none"
                    stroke={palette.stripe}
                    strokeWidth="3.8"
                    strokeLinecap="round"
                  />
                  <g>
                    <g data-s="blush-l">
                      <ellipse
                        data-s="blush-l-fill"
                        cx="0"
                        cy="0"
                        rx="12"
                        ry="7"
                        fill="#F8BDC6"
                        opacity="0.65"
                      />
                      <path
                        data-s="blush-l-hash"
                        d="M-5.5 -4l-2.5 8M0.5 -4l-2.5 8M6.5 -4l-2.5 8"
                        fill="none"
                        stroke="#E48A99"
                        strokeWidth="2"
                        strokeLinecap="round"
                        opacity="0.7"
                      />
                    </g>
                    <g data-s="blush-r">
                      <ellipse
                        data-s="blush-r-fill"
                        cx="0"
                        cy="0"
                        rx="12"
                        ry="7"
                        fill="#F8BDC6"
                        opacity="0.65"
                      />
                      <path
                        data-s="blush-r-hash"
                        d="M-5.5 -4l-2.5 8M0.5 -4l-2.5 8M6.5 -4l-2.5 8"
                        fill="none"
                        stroke="#E48A99"
                        strokeWidth="2"
                        strokeLinecap="round"
                        opacity="0.7"
                      />
                    </g>
                    <g data-s="brow-l" />
                    <g data-s="brow-r" />
                    <g data-s="eye-l" />
                    <g data-s="eye-r" />
                    <g data-s="tears-slot" />
                    <g data-s="mouth" className="face-idle mouth" />
                    <g data-s="mouth-open" className="face-happy mouth" />
                  </g>
                </g>
                <path
                  data-s="chin-sep"
                  fill="none"
                  stroke="#4B4146"
                  strokeWidth="2.5"
                  strokeLinecap="round"
                  opacity="0"
                />
                <g data-s="fill-ears-front-slot" />
                <g data-s="ahoge-slot" />
              </g>
            </g>

            <g data-s="layer-front-arm" />
          </g>
        </g>

        <g data-s="fx-air" />
      </svg>
    </span>
  )
}
