import type { Costume25DBatch, Costume25DEntry } from './types'

const astronot: Costume25DEntry = {
  id: 'astronot',
  ears: 'show',
  viewBox: '-40 -52 320 320',
  patColors: ['#F48CA0', '#F5C451', '#7DD3FC'],
  sleeve: {
    sleeve: '#F8FAFC',
    cuff: '#3B82F6',
    shade: '#1E293B',
    seam: '#CBD5E1',
    seamOpacity: 0.62,
    glove: '#F59E0B',
    midStripe: '#CBD5E1',
    shoulderBase: 47,
  },
  defs: `
    <clipPath id="helmet-dome-clip"><path id="helmet-dome-clip-path" d="" /></clipPath>
    <radialGradient id="astro-glass" cx="38%" cy="32%" r="68%">
      <stop offset="0%" stop-color="#FFFFFF" stop-opacity="0.08" />
      <stop offset="64%" stop-color="#7DD3FC" stop-opacity="0.07" />
      <stop offset="88%" stop-color="#38BDF8" stop-opacity="0.26" />
      <stop offset="100%" stop-color="#0284C7" stop-opacity="0.48" />
    </radialGradient>
    <radialGradient id="astro-halo" cx="50%" cy="50%" r="50%">
      <stop offset="0%" stop-color="#38BDF8" stop-opacity="0.28" />
      <stop offset="60%" stop-color="#818CF8" stop-opacity="0.12" />
      <stop offset="100%" stop-color="#818CF8" stop-opacity="0" />
    </radialGradient>
    <linearGradient id="astro-flame" x1="0%" y1="0%" x2="0%" y2="100%">
      <stop offset="0%" stop-color="#FFFFFF" />
      <stop offset="28%" stop-color="#67E8F9" />
      <stop offset="70%" stop-color="#38BDF8" stop-opacity="0.85" />
      <stop offset="100%" stop-color="#6366F1" stop-opacity="0" />
    </linearGradient>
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
      shadeSide,
      rimX1,
      neckD,
      hatLagRot,
      backLagX,
      surgeEnv,
      night,
      f,
      f2,
      INK,
      RL,
    } = ctx

    const rimX2 = shadeSide < 0 ? 84 + absS * 28 : 156 - absS * 28

    // Aura & orbit 3D (Saturnus mini + 4 bintang)
    const aura = `<ellipse class="glow-add" cx="${f(120 - s * 10)}" cy="126" rx="${f(142 * (1 + surgeEnv * 0.12))}" ry="132" fill="url(#astro-halo)" opacity="${night ? '1' : '0.8'}" />`
    const auraFloor = `<ellipse cx="${f(120 - s * 6)}" cy="226" rx="92" ry="12" fill="none" stroke="#38BDF8" stroke-width="1.8" stroke-dasharray="8 8" opacity="${night ? '0.55' : '0.36'}" />`

    let orbitBack = ''
    let orbitFront = ''
    const ang = at * 0.95 + 0.6
    const ox = 120 + Math.sin(ang) * 126
    const oz = Math.cos(ang)
    const oy = 112 - Math.sin(ang) * 28 + oz * 18
    const sc = 0.72 + (oz + 1) * 0.22
    const planet = `<g transform="translate(${f(ox)} ${f(oy)}) rotate(-18) scale(${f2(sc)})" opacity="${oz < 0 ? '0.78' : '1'}">
      <ellipse cx="0" cy="0" rx="18" ry="5.5" fill="none" stroke="#FBBF24" stroke-width="2.8" />
      <circle cx="0" cy="0" r="8.5" fill="#F472B6" stroke="${INK}" stroke-width="2.2" />
      <ellipse cx="-2.8" cy="-2.8" rx="2.6" ry="1.4" fill="#FDE8F3" opacity="0.8" />
      <path d="M-18 0 A18 5.5 0 0 0 18 0" fill="none" stroke="#FBBF24" stroke-width="2.8" />
    </g>`
    if (oz < 0) orbitBack += planet
    else orbitFront += planet

    for (let i = 0; i < 4; i++) {
      const a2 = at * 0.7 + i * 1.65
      const sx = 120 + Math.sin(a2) * (108 + i * 10)
      const sz = Math.cos(a2)
      const sy = 56 + i * 42 + Math.sin(at * 2.4 + i) * 5
      const tw = 0.65 + 0.35 * Math.sin(at * 4 + i * 2)
      const col = i % 2 === 0 ? '#FDE047' : '#67E8F9'
      const st = `<path d="M0 -8 Q2 -2 8 0 Q2 2 0 8 Q-2 2 -8 0 Q-2 -2 0 -8 Z" fill="${col}" stroke="${INK}" stroke-width="1.2" transform="translate(${f(sx)} ${f(sy)}) scale(${f2(tw * (0.65 + (sz + 1) * 0.2))})" opacity="${f2(sz < 0 ? 0.6 : 0.95)}" />`
      if (sz < 0) orbitBack += st
      else orbitFront += st
    }

    // Jetpack kembar di belakang
    const jx = -s * 24 + backLagX
    const jy = -pitchPx * 0.4
    const flameH = 26 + Math.sin(at * 26) * 6 + surgeEnv * 20
    const drawThruster = (side: -1 | 1) => {
      const tx = 120 + side * 66 + jx
      return `<g transform="translate(${f(tx)} ${f(166 + jy)})">
        <path d="M-10 42 Q0 ${f(42 + flameH)} 10 42 Z" fill="url(#astro-flame)" class="glow-add" />
        <rect x="-15" y="-28" width="30" height="68" rx="14" fill="#E2E8F0" stroke="${INK}" stroke-width="3.6" />
        <path d="M-14 -12 Q0 -7 14 -12 L14 -20 A14 14 0 0 0 -14 -20 Z" fill="#F97316" stroke="${INK}" stroke-width="2.4" />
        <rect x="-14" y="6" width="28" height="7" fill="#3B82F6" stroke="${INK}" stroke-width="2" />
        <path d="M${side * 14} 16 L${side * 24} 32 L${side * 12} 34 Z" fill="#3B82F6" stroke="${INK}" stroke-width="2.4" ${RL} />
        <path d="M-10 38 H10 L13 44 H-13 Z" fill="#64748B" stroke="${INK}" stroke-width="2.4" ${RL} />
      </g>`
    }
    const back = drawThruster(-1) + drawThruster(1)

    // Baju antariksa
    const bW = shoulderHalf
    const waistW = 54 * (1 - 0.1 * absS)
    const sil = `M${f(120 - bW)} 172 C${f(120 - waistW - 2)} 192 ${f(120 - waistW)} 214 ${f(120 - bW + 10)} 220 Q120 223 ${f(120 + bW - 10)} 220 C${f(120 + waistW)} 214 ${f(120 + waistW + 2)} 192 ${f(120 + bW)} 172 Z`
    const bodyOl = `<path d="${sil}" fill="none" stroke="${INK}" stroke-width="7.2" ${RL} />`
    const bodyFront = `
      <g clip-path="url(#new-garment-clip)">
        <path d="${sil}" fill="#F8FAFC" />
        <g transform="translate(${f(frontShift)} 0) translate(120 196) scale(${f2(frontScaleX)} 1) translate(-120 -196)">
          <path d="M90 170 Q94 192 96 212 M150 170 Q146 192 144 212" fill="none" stroke="#3B82F6" stroke-width="6.5" ${RL} />
          <path d="M90 170 Q94 192 96 212 M150 170 Q146 192 144 212" fill="none" stroke="#93C5FD" stroke-width="2" ${RL} />
          <rect x="99" y="182" width="42" height="20" rx="6" fill="#0F172A" stroke="${INK}" stroke-width="2.4" />
          <rect x="103" y="186" width="20" height="12" rx="3" fill="#0EA5E9" opacity="${f2(0.82 + Math.sin(at * 4) * 0.14)}" />
          <path d="M106 192 H111 L113 188 L116 195 L118 192 H120" fill="none" stroke="#E0F2FE" stroke-width="1.6" ${RL} />
          <circle cx="131" cy="189" r="2.6" fill="#F97316" />
          <circle cx="131" cy="195" r="2.6" fill="#4ADE80" />
          <path d="M56 206 Q120 215 184 206 L185 215 Q120 223 55 215 Z" fill="#F97316" stroke="${INK}" stroke-width="2.2" />
          <rect x="112" y="206" width="16" height="10" rx="3" fill="#FBBF24" stroke="${INK}" stroke-width="2" />
        </g>
        <path d="${neckD}" fill="#1E293B" opacity="0.24" />
        <path d="M${rimX1} 165 L${f(rimX2)} 165 Q${f(rimX2 + (shadeSide < 0 ? -10 : 10))} 196 ${f(rimX2)} 228 L${rimX1} 228 Z" fill="#1E293B" opacity="${f2(0.08 + absS * 0.22)}" />
      </g>
    `

    // Kubah helm kaca penuh membungkus kepala & kedua telinga
    const hx = hCx
    const hy = 104 + headYOff + pitchPx * 0.26
    const drx = 96 * (1 - 0.04 * absS)
    const dry = 102
    const domeD = `M${f(hx - drx)} ${f(hy + 12)} C${f(hx - drx)} ${f(hy - dry)} ${f(hx + drx)} ${f(hy - dry)} ${f(hx + drx)} ${f(hy + 12)} C${f(hx + drx)} ${f(hy + 62)} ${f(hx + 52)} ${f(hy + 74)} ${f(hx)} ${f(hy + 74)} C${f(hx - 52)} ${f(hy + 74)} ${f(hx - drx)} ${f(hy + 62)} ${f(hx - drx)} ${f(hy + 12)} Z`

    const headBack = `
      <g transform="translate(${f(hx - 42 - s * 10)} ${f(hy - 68)}) rotate(${f(-20 + hatLagRot * 0.7)})">
        <path d="M0 0 Q-10 -22 -6 -32" fill="none" stroke="${INK}" stroke-width="3.6" ${RL} />
        <circle cx="-6" cy="-34" r="6" fill="#FDE047" stroke="${INK}" stroke-width="2.2" />
        <circle cx="-8" cy="-36" r="1.8" fill="#FFFFFF" />
      </g>
      <g transform="translate(${f(hx + 42 - s * 10)} ${f(hy - 68)}) rotate(${f(20 + hatLagRot * 0.7)})">
        <path d="M0 0 Q10 -22 6 -32" fill="none" stroke="${INK}" stroke-width="3.6" ${RL} />
        <circle cx="6" cy="-34" r="6" fill="#38BDF8" stroke="${INK}" stroke-width="2.2" />
        <circle cx="4" cy="-36" r="1.8" fill="#FFFFFF" />
      </g>
      <path d="${domeD}" fill="#BAE6FD" opacity="0.16" />
    `

    const headFront = `
      <g clip-path="url(#helmet-dome-clip)">
        <path d="${domeD}" fill="url(#astro-glass)" />
        <path d="M${f(hx - 62 + s * 22)} ${f(hy - 46)} Q${f(hx - 34 + s * 18)} ${f(hy - 72)} ${f(hx + 6 + s * 14)} ${f(hy - 68)}" fill="none" stroke="#FFFFFF" stroke-width="9" stroke-linecap="round" opacity="0.62" />
        <path d="M${f(hx - 74 + s * 20)} ${f(hy - 16)} Q${f(hx - 76 + s * 20)} ${f(hy - 30)} ${f(hx - 68 + s * 21)} ${f(hy - 38)}" fill="none" stroke="#FFFFFF" stroke-width="6.5" stroke-linecap="round" opacity="0.48" />
        <ellipse cx="${f(hx + 56 + s * 16)}" cy="${f(hy - 36)}" rx="5.5" ry="12" fill="#FFFFFF" opacity="0.32" transform="rotate(-28 ${f(hx + 56 + s * 16)} ${f(hy - 36)})" />
      </g>
      <path d="${domeD}" fill="none" stroke="#38BDF8" stroke-width="5.5" opacity="0.42" />
      <path d="${domeD}" fill="none" stroke="${INK}" stroke-width="3.6" />
      <ellipse cx="${f(hx - drx + 2)}" cy="${f(hy + 12)}" rx="${f(9 - s * 3)}" ry="16" fill="#E2E8F0" stroke="${INK}" stroke-width="2.8" />
      <ellipse cx="${f(hx - drx + 2)}" cy="${f(hy + 12)}" rx="${f(4 - s * 1.5)}" ry="8" fill="#3B82F6" />
      <ellipse cx="${f(hx + drx - 2)}" cy="${f(hy + 12)}" rx="${f(9 + s * 3)}" ry="16" fill="#E2E8F0" stroke="${INK}" stroke-width="2.8" />
      <ellipse cx="${f(hx + drx - 2)}" cy="${f(hy + 12)}" rx="${f(4 + s * 1.5)}" ry="8" fill="#3B82F6" />
    `

    const collarFront = `
      <path d="M${f(120 - 52)} 171 Q120 ${f(184 + pitchPx * 0.25)} ${f(120 + 52)} 171 L${f(120 + 48)} 179 Q120 ${f(192 + pitchPx * 0.25)} ${f(120 - 48)} 179 Z" fill="#E2E8F0" stroke="${INK}" stroke-width="3" ${RL} />
      <rect x="${f(120 - 7 + frontShift * 0.85)}" y="${f(178 + pitchPx * 0.2)}" width="14" height="7" rx="2.5" fill="#FBBF24" stroke="${INK}" stroke-width="1.8" />
    `

    return {
      aura,
      auraFloor,
      orbitBack,
      orbitFront,
      back,
      bodyClip: sil,
      bodyOl,
      bodyFront,
      headBack,
      headFront,
      collarFront,
      clipPaths: { 'helmet-dome-clip-path': domeD },
    }
  },
}

const FEDORA_CROWN_D = 'M-36 0 C-36 -24 -22 -34 -8 -31 Q0 -28 8 -31 C22 -34 36 -24 36 0 Z'

const kerja: Costume25DEntry = {
  id: 'kerja',
  ears: 'show',
  patColors: ['#F48CA0', '#F5C451', '#7DD3FC'],
  sleeve: {
    sleeve: '#E8D2BC',
    cuff: '#FFFFFF',
    trim: '#B08E6B',
    trimW: 1.3,
    shade: '#4A3728',
    seam: '#C2A07E',
    seamOpacity: 0.62,
  },
  defs: `<clipPath id="fedora-crown-clip"><path id="fedora-crown-clip-path" d="" /></clipPath>`,
  render(ctx) {
    const {
      s,
      absS,
      hCx,
      headYOff,
      headScaleX,
      pitchPx,
      frontShift,
      frontScaleX,
      shoulderHalf,
      shadeSide,
      rimX1,
      neckD,
      hatLagX,
      hatLagY,
      hatLagRot,
      propAng,
      night,
      f,
      f2,
      INK,
      RL,
    } = ctx

    const rimX2 = shadeSide < 0 ? 84 + absS * 28 : 156 - absS * 28
    const auraFloor = `<ellipse cx="120" cy="224" rx="82" ry="10" fill="none" stroke="${night ? '#94A3B8' : INK}" stroke-width="1.2" stroke-dasharray="4 5" opacity="${night ? '0.28' : '0.14'}" />`

    const bW = shoulderHalf
    const sil = `M${f(120 - bW)} 172 C${f(120 - bW - 3)} 192 ${f(120 - bW - 2)} 210 ${f(120 - bW + 10)} 216 Q120 220 ${f(120 + bW - 10)} 216 C${f(120 + bW + 2)} 210 ${f(120 + bW + 3)} 192 ${f(120 + bW)} 172 Z`
    const bodyOl = `<path d="${sil}" fill="none" stroke="${INK}" stroke-width="7.2" ${RL} />`
    const bodyFront = `
      <g clip-path="url(#new-garment-clip)">
        <path d="${sil}" fill="#E8D2BC" />
        <g transform="translate(${f(frontShift)} 0) translate(120 194) scale(${f2(frontScaleX)} 1) translate(-120 -194)">
          <path d="M101 169 L120 202 L139 169 Z" fill="#FFFFFF" stroke="${INK}" stroke-width="2" ${RL} />
          <g transform="translate(120 180) rotate(${f(propAng * 0.25)})">
            <path d="M-3.5 4 L3.5 4 L6.5 18 L0 24 L-6.5 18 Z" fill="#F28482" stroke="${INK}" stroke-width="1.9" ${RL} />
            <circle cx="0" cy="2" r="3.6" fill="#E07A5F" stroke="${INK}" stroke-width="1.9" />
          </g>
          <path d="M98 169 Q104 191 118 201 L101 199 Q90 188 89 175 Z" fill="#D4B392" stroke="${INK}" stroke-width="2.2" ${RL} />
          <path d="M142 169 Q136 191 122 201 L139 199 Q150 188 151 175 Z" fill="#D4B392" stroke="${INK}" stroke-width="2.2" ${RL} />
          <path d="M120 202 V222" stroke="${INK}" stroke-width="1.8" opacity="0.55" />
          <circle cx="112" cy="209" r="3.2" fill="#FCE3A0" stroke="${INK}" stroke-width="1.8" />
          <circle cx="128" cy="209" r="3.2" fill="#FCE3A0" stroke="${INK}" stroke-width="1.8" />
          <path d="M137 192 H154 Q156 203 145.5 204 Q135 203 137 192 Z" fill="#D4B392" stroke="${INK}" stroke-width="2" ${RL} />
          <path d="M141 192 L145.5 186 L150 192 Z" fill="#FFFFFF" stroke="${INK}" stroke-width="1.5" ${RL} />
        </g>
        <path d="${neckD}" fill="#4A3728" opacity="0.28" />
        <path d="M${rimX1} 165 L${f(rimX2)} 165 Q${f(rimX2 + (shadeSide < 0 ? -10 : 10))} 196 ${f(rimX2)} 228 L${rimX1} 228 Z" fill="#4A3728" opacity="${f2(0.08 + absS * 0.24)}" />
      </g>
    `

    const fx = hCx + s * 8 + hatLagX
    const fy = 62 + headYOff + pitchPx * 0.34 + hatLagY
    const fRot = -4 + s * 5 + hatLagRot
    const hatCastShadow = {
      d: `M${f(hCx - 58 + s * 6)} ${f(66 + headYOff + pitchPx * 0.3)} Q${f(hCx + s * 8)} ${f(54 + headYOff + pitchPx * 0.3)} ${f(hCx + 58 + s * 6)} ${f(66 + headYOff + pitchPx * 0.3)} Q${f(hCx + s * 8)} ${f(80 + headYOff + pitchPx * 0.3)} ${f(hCx - 58 + s * 6)} ${f(66 + headYOff + pitchPx * 0.3)} Z`,
      opacity: '0.28',
    }

    const headFront = `
      <g transform="translate(${f(fx)} ${f(fy)}) rotate(${f(fRot)}) scale(${f2(headScaleX)} 1)">
        <ellipse cx="0" cy="-2" rx="52" ry="11" fill="#A68262" stroke="${INK}" stroke-width="3.2" />
        <g clip-path="url(#fedora-crown-clip)">
          <path d="${FEDORA_CROWN_D}" fill="#D9B896" />
          <path d="M${f(-10 + s * 10)} -30 Q${f(s * 12)} -20 ${f(10 + s * 10)} -30" fill="#B89370" opacity="0.55" />
          <path d="M${shadeSide < 0 ? -42 : 42} -38 L${f(shadeSide < 0 ? -12 + absS * 14 : 12 - absS * 14)} -38 L${f(shadeSide < 0 ? -10 + absS * 14 : 10 - absS * 14)} 6 L${shadeSide < 0 ? -42 : 42} 6 Z" fill="#6E523B" opacity="${f2(0.14 + absS * 0.25)}" />
          <path d="M-40 -9 Q0 -3 40 -9 L40 2 Q0 8 -40 2 Z" fill="#4A3F45" />
          <path d="M-40 -5 Q0 1 40 -5" fill="none" stroke="#F28482" stroke-width="2.2" />
          <rect x="${f(-18 + s * 14)}" y="-9" width="8" height="9" rx="2" fill="#F28482" stroke="${INK}" stroke-width="1.4" />
        </g>
        <path d="${FEDORA_CROWN_D}" fill="none" stroke="${INK}" stroke-width="3.2" ${RL} />
        <path d="M-52 -2 Q0 14 52 -2 Q48 8 0 13 Q-48 8 -52 -2 Z" fill="#E8CEB2" stroke="${INK}" stroke-width="3" ${RL} />
        <ellipse cx="${f(-14 + s * 6)}" cy="-18" rx="6" ry="3" fill="#FFF7EE" opacity="0.55" transform="rotate(-18 ${f(-14 + s * 6)} -18)" />
      </g>
    `

    return {
      auraFloor,
      bodyClip: sil,
      bodyOl,
      bodyFront,
      headFront,
      hatCastShadow,
      clipPaths: { 'fedora-crown-clip-path': FEDORA_CROWN_D },
    }
  },
}

export const BATCH_CORE: Costume25DBatch = {
  astronot,
  kerja,
}
