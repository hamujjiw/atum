import type { CostumeId } from '@/domain/costume'
import type { MascotId } from '@/domain/mascot'
import type { WearableOutfit } from '@/domain/outfit'
import { PAW_PAD, PAW_TOES } from './pawShape'

/*
 * Kostum penuh digambar di atas rig kucing: tudung di dalam kepala (ikut bergerak), baju di dalam badan
 * sebelum lengan, lengan diwarnai seperti baju, dan telinga kucing disembunyikan di balik tudung.
 * Semua bentuk ditulis di koordinat rig remaja (kepala 43,8 sampai 196,2 x 56 sampai 178, badan
 * 70 sampai 170 x 178 sampai 220) lalu diskalakan ke kepala dan badan tiap rig.
 */

const SVG_NS = 'http://www.w3.org/2000/svg'
const REF_HEAD_W = 152.4
const REF_HEAD_H = 122
const REF_BODY_W = 100
const OPEN = { cx: 120, cy: 130, rx: 62, ry: 42 }
const ROUND =
  'M32 130 C32 80 72 42 120 42 C168 42 208 80 208 130 C208 172 178 186 120 186 C62 186 32 172 32 130 Z'
const EGG =
  'M28 134 C28 78 70 30 120 30 C170 30 212 78 212 134 C212 176 182 192 120 192 C58 192 28 176 28 134 Z'
const FILL = 'x="20" y="140" width="200" height="100"'

type Draw = (ink: string, w: number) => string

interface Art {
  hood?: Draw
  /** Hiasan kepala yang tidak menutup telinga, misalnya ikat kepala. */
  crown?: Draw
  /** Sembunyikan telinga walau tanpa tudung, untuk topi yang menutup kepala. */
  hideEars?: boolean
  body: Draw
  sleeve: string
  tail?: string
  plate?: boolean
}

const n = (value: number) => Math.round(value * 100) / 100

/** Puncak topi (crown) di koordinat rig remaja, untuk kotak wajah. */
const CROWN_TOP: Partial<Record<CostumeId, number>> = {
  penyihir: -22,
  dango: -4,
  usagi: -6,
  koki: -4,
  raja: 10,
  wisuda: 22,
  dokter: 44,
  happi: 73,
  momotaro: 44,
  oni: 20,
  denim: 40,
  pelangi: 10,
  pemadam: 32,
  polisi: 28,
  pilot: 30,
  yukata: 40,
  pelukis: 22,
  'bajak-laut': 34,
  kapten: 28,
}

function line(ink: string, w: number) {
  return `stroke="${ink}" stroke-width="${n(w)}" stroke-linecap="round" stroke-linejoin="round"`
}

function shine(d: string, w: number) {
  return `<path d="${d}" fill="none" stroke="#FFFFFF" stroke-opacity=".55" stroke-width="${n(w * 1.1)}" stroke-linecap="round"/>`
}

function star(cx: number, cy: number, r: number, fill: string) {
  const points = Array.from({ length: 10 }, (_, i) => {
    const angle = -Math.PI / 2 + (i * Math.PI) / 5
    const radius = i % 2 === 0 ? r : r * 0.48
    return `${n(cx + radius * Math.cos(angle))} ${n(cy + radius * Math.sin(angle))}`
  })
  return `<path d="M${points.join(' L')} Z" fill="${fill}"/>`
}

interface HoodParts {
  outer?: string
  back?: string
  inside?: string
  front?: string
  /** Isi tudung yang tidak berupa satu bentuk (wol domba). */
  custom?: string
  rim?: string
}

function hood(ink: string, w: number, fill: string, parts: HoodParts = {}) {
  const outer = parts.outer ?? ROUND
  const o = OPEN
  const body =
    parts.custom ??
    `<path d="${outer}" fill="${fill}"/><clipPath id="hood-clip"><path d="${outer}"/></clipPath>` +
      `<g clip-path="url(#hood-clip)">${parts.inside ?? ''}</g>` +
      `<path d="${outer}" fill="none" ${line(ink, w)}/>`
  const rim = parts.rim
    ? `<ellipse cx="${o.cx}" cy="${o.cy}" rx="${o.rx + 4.5}" ry="${o.ry + 4.5}" fill="none" stroke="${parts.rim}" stroke-width="${n(w * 1.3)}"/>`
    : ''
  return (
    `<defs><mask id="hood-hole" maskUnits="userSpaceOnUse" x="-200" y="-200" width="640" height="640">` +
    `<rect x="-200" y="-200" width="640" height="640" fill="#FFFFFF"/>` +
    `<ellipse cx="${o.cx}" cy="${o.cy}" rx="${o.rx}" ry="${o.ry}" fill="#000000"/></mask></defs>` +
    `${parts.back ?? ''}<g mask="url(#hood-hole)">${body}${rim}</g>` +
    `<ellipse cx="${o.cx}" cy="${o.cy}" rx="${o.rx}" ry="${o.ry}" fill="none" ${line(ink, w * 0.85)}/>` +
    (parts.front ?? '')
  )
}

/** Lambang paw atum selebar `size`, berpusat di (cx, cy). */
function pawMon(cx: number, cy: number, size: number, fill: string) {
  const s = size / 44
  const toes = PAW_TOES.map(
    (toe) =>
      `<ellipse cx="${toe.cx}" cy="${toe.cy}" rx="${toe.rx}" ry="${toe.ry}" transform="rotate(${toe.rotate} ${toe.cx} ${toe.cy})"/>`,
  ).join('')
  return `<g transform="translate(${n(cx - 32 * s)} ${n(cy - 34 * s)}) scale(${n(s)})" fill="${fill}"><path d="${PAW_PAD}"/>${toes}</g>`
}

/** Baris titik di sepanjang garis lengkung, seperti tali pengikat. */
const stitches = (d: string, color: string, w: number) =>
  `<path d="${d}" fill="none" stroke="${color}" stroke-width="${n(w * 0.75)}" stroke-linecap="round" stroke-dasharray="0 ${n(w * 1.9)}"/>`

const dots = (spots: [number, number, number][], fill: string) =>
  spots.map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}"/>`).join('')

const band = (y: number, fill: string, ink: string, w: number) =>
  `<rect x="20" y="${y}" width="200" height="30" fill="${fill}"/><path d="M20 ${y} H220" stroke="${ink}" stroke-width="${n(w * 0.5)}"/>`

function onigiri(): Art {
  const rice = '#FFFDF7'
  const outer =
    'M120 18 C136 18 146 30 156 44 C178 72 210 102 210 140 C210 170 190 186 162 186 L78 186 ' +
    'C50 186 30 170 30 140 C30 102 62 72 84 44 C94 30 104 18 120 18 Z'
  const grains: [number, number, number][] = [
    [108, 50, -20],
    [132, 46, 15],
    [120, 68, 0],
    [88, 74, -35],
    [152, 76, 30],
    [46, 154, 40],
    [194, 154, -40],
    [98, 180, 10],
    [142, 180, -10],
    [50, 112, -60],
    [190, 112, 60],
  ]
  return {
    sleeve: rice,
    hood: (ink, w) =>
      hood(ink, w, rice, {
        outer,
        inside:
          grains
            .map(
              ([x, y, r]) =>
                `<ellipse cx="${x}" cy="${y}" rx="4.2" ry="2.4" transform="rotate(${r} ${x} ${y})" fill="none" stroke="#E4DACA" stroke-width="${n(w * 0.42)}"/>`,
            )
            .join('') + shine('M98 40 Q90 52 80 66', w),
        front:
          `<circle cx="120" cy="37" r="8.5" fill="#E86A7E" ${line(ink, w * 0.75)}/>` +
          `<ellipse cx="117.2" cy="34" rx="2.6" ry="1.7" fill="#FFFFFF" opacity=".85"/>`,
      }),
    body: (ink, w) =>
      `<rect ${FILL} fill="${rice}"/><rect x="95" y="178" width="50" height="60" fill="#22352B"/>` +
      `<path d="M104 186 V232 M115 186 V232 M126 186 V232 M137 186 V232" stroke="#2E4638" stroke-width="${n(w * 0.35)}"/>` +
      `<path d="M95 178 V238 M145 178 V238" stroke="${ink}" stroke-width="${n(w * 0.55)}"/>`,
  }
}

function maneki(): Art {
  const white = '#FFFFFF'
  const orange = '#F5A04A'
  const pink = '#F8BDC6'
  return {
    sleeve: white,
    hood: (ink, w) =>
      hood(ink, w, white, {
        back:
          `<path d="M42 92 L48 32 Q51 21 61 26 L100 52 Z" fill="${white}" ${line(ink, w)}/>` +
          `<path d="M53 74 L56 40 L85 56 Z" fill="${pink}"/>` +
          `<path d="M198 92 L192 32 Q189 21 179 26 L140 52 Z" fill="${white}" ${line(ink, w)}/>` +
          `<path d="M187 74 L184 40 L155 56 Z" fill="${pink}"/>`,
        inside:
          `<ellipse cx="66" cy="70" rx="40" ry="30" fill="${orange}"/>` +
          `<ellipse cx="176" cy="54" rx="24" ry="17" fill="#3A3438"/>` +
          `<ellipse cx="204" cy="150" rx="16" ry="20" fill="${orange}"/>`,
      }),
    body: (ink, w) =>
      `<rect ${FILL} fill="${white}"/><ellipse cx="78" cy="214" rx="18" ry="14" fill="${orange}"/>` +
      `<rect x="20" y="186" width="200" height="7.5" fill="#E5484D"/>` +
      `<path d="M20 193.5 H220" stroke="${ink}" stroke-width="${n(w * 0.4)}"/>` +
      `<circle cx="120" cy="199.5" r="6" fill="#F5B72E" ${line(ink, w * 0.6)}/>` +
      `<path d="M116.5 201.5 H123.5" stroke="${ink}" stroke-width="${n(w * 0.45)}" stroke-linecap="round"/>` +
      `<circle cx="118" cy="197.5" r="1.4" fill="#FFFFFF" opacity=".8"/>`,
  }
}

function jamWeker(): Art {
  const mint = '#7CCFDE'
  const gold = '#F5B72E'
  return {
    sleeve: mint,
    hood: (ink, w) => {
      const ticks = Array.from({ length: 12 }, (_, i) => {
        const angle = (i * Math.PI) / 6
        const long = i % 3 === 0
        const r1 = 6
        const r2 = long ? 13 : 10.5
        const x1 = OPEN.cx + (OPEN.rx + r1) * Math.sin(angle)
        const y1 = OPEN.cy - (OPEN.ry + r1) * Math.cos(angle)
        const x2 = OPEN.cx + (OPEN.rx + r2) * Math.sin(angle)
        const y2 = OPEN.cy - (OPEN.ry + r2) * Math.cos(angle)
        return `<path d="M${n(x1)} ${n(y1)} L${n(x2)} ${n(y2)}" stroke="${ink}" stroke-width="${n(w * (long ? 0.8 : 0.55))}" stroke-linecap="round"/>`
      }).join('')
      const bell = (x: number, rot: number) =>
        `<g transform="rotate(${rot} ${x} 46)"><path d="M${x - 17} 52 C${x - 17} 30 ${x + 17} 30 ${x + 17} 52 Z" fill="${gold}" ${line(ink, w * 0.85)}/>` +
        `<path d="M${x - 9} 40 Q${x - 4} 34 ${x + 2} 34" fill="none" stroke="#FFE28A" stroke-width="${n(w * 0.6)}" stroke-linecap="round"/></g>`
      return hood(ink, w, mint, {
        back:
          bell(78, -22) +
          bell(162, 22) +
          `<path d="M120 44 V32" stroke="${ink}" stroke-width="${n(w * 0.8)}" stroke-linecap="round"/>` +
          `<circle cx="120" cy="29" r="4.5" fill="${gold}" ${line(ink, w * 0.6)}/>`,
        inside: ticks + shine('M58 92 Q66 72 84 62', w),
      })
    },
    body: (ink, w) =>
      `<rect ${FILL} fill="${mint}"/>` +
      `<circle cx="120" cy="200" r="11" fill="#FFFFFF" ${line(ink, w * 0.6)}/>` +
      `<path d="M120 200 L114 194 M120 200 L127 195" stroke="${ink}" stroke-width="${n(w * 0.5)}" stroke-linecap="round"/>` +
      `<circle cx="120" cy="200" r="1.6" fill="#E5484D"/>` +
      band(213, gold, ink, w),
  }
}

function katak(): Art {
  const green = '#8DCB6B'
  const dark = '#72B553'
  return {
    sleeve: green,
    hood: (ink, w) =>
      hood(ink, w, green, {
        back:
          `<circle cx="84" cy="44" r="20" fill="${green}" ${line(ink, w)}/>` +
          `<circle cx="156" cy="44" r="20" fill="${green}" ${line(ink, w)}/>`,
        inside:
          dots(
            [
              [46, 118, 5],
              [192, 114, 6],
              [54, 150, 4],
              [186, 152, 4.5],
              [150, 66, 3.5],
            ],
            dark,
          ) + shine('M58 92 Q66 74 80 66', w),
        front: [84, 156]
          .map(
            (x) =>
              `<circle cx="${x}" cy="41" r="12.5" fill="#FFFFFF" ${line(ink, w * 0.7)}/>` +
              `<circle cx="${x + 1.5}" cy="42.5" r="6.8" fill="#2B2427"/>` +
              `<circle cx="${x - 0.5}" cy="39.8" r="2.4" fill="#FFFFFF"/>`,
          )
          .join(''),
      }),
    body: (ink, w) =>
      `<rect ${FILL} fill="${green}"/><ellipse cx="120" cy="204" rx="23" ry="19" fill="#E9F5C9"/>` +
      band(213, dark, ink, w),
  }
}

function bebek(): Art {
  const yellow = '#FFE066'
  const orange = '#F59A3C'
  return {
    sleeve: yellow,
    hood: (ink, w) =>
      hood(ink, w, yellow, {
        back:
          `<path d="M120 46 C112 34 118 22 128 27 C124 31 123 38 120 46 Z" fill="${yellow}" ${line(ink, w * 0.8)}/>` +
          `<path d="M118 46 C106 40 104 30 112 28 C113 34 115 40 118 46 Z" fill="${yellow}" ${line(ink, w * 0.8)}/>`,
        inside: shine('M58 92 Q66 72 84 62', w),
        front:
          `<path d="M100 74 C104 63 136 63 140 74 C136 85 104 85 100 74 Z" fill="${orange}" ${line(ink, w * 0.75)}/>` +
          `<path d="M103 74 Q120 79 137 74" fill="none" stroke="#D9782A" stroke-width="${n(w * 0.5)}" stroke-linecap="round"/>` +
          `<ellipse cx="113" cy="69.5" rx="2" ry="1.3" fill="#FFFFFF" opacity=".7"/>`,
      }),
    body: (ink, w) =>
      `<rect ${FILL} fill="${yellow}"/><ellipse cx="120" cy="204" rx="22" ry="18" fill="#FFF2B0"/>` +
      band(213, orange, ink, w),
  }
}

function daruma(): Art {
  const red = '#E04646'
  const gold = '#F5B72E'
  return {
    sleeve: red,
    hood: (ink, w) =>
      hood(ink, w, red, {
        outer: EGG,
        rim: gold,
        inside:
          [
            'M40 104 Q34 120 44 132 Q52 140 46 150',
            'M200 104 Q206 120 196 132 Q188 140 194 150',
            'M52 168 Q66 178 82 176',
            'M188 168 Q174 178 158 176',
          ]
            .map(
              (d) =>
                `<path d="${d}" fill="none" stroke="${gold}" stroke-width="${n(w * 0.8)}" stroke-linecap="round"/>`,
            )
            .join('') +
          `<circle cx="120" cy="58" r="13" fill="${gold}" ${line(ink, w * 0.6)}/>` +
          `<circle cx="120" cy="58" r="7" fill="none" stroke="${red}" stroke-width="${n(w * 0.6)}"/>` +
          `<circle cx="120" cy="58" r="2.5" fill="${red}"/>` +
          shine('M56 86 Q66 62 90 48', w),
      }),
    body: (_ink, w) =>
      `<rect ${FILL} fill="${red}"/>` +
      `<path d="M98 214 Q120 222 142 214" fill="none" stroke="${gold}" stroke-width="${n(w * 0.7)}" stroke-linecap="round"/>` +
      `<circle cx="120" cy="198" r="9" fill="none" stroke="${gold}" stroke-width="${n(w * 0.7)}"/>` +
      `<path d="M115 198 Q120 192 125 198 Q120 204 115 198 Z" fill="${gold}"/>` +
      `<path d="M20 214 H220" stroke="#B82F33" stroke-width="${n(w * 0.4)}"/>`,
  }
}

function samurai(): Art {
  const lacquer = '#2A2D45'
  const crimson = '#D0343C'
  const deep = '#8E1F2A'
  const gold = '#F2C14E'
  const outer =
    'M32 112 C32 62 70 32 120 32 C170 32 208 62 208 112 C210 132 212 148 210 162 ' +
    'C206 180 168 188 120 188 C72 188 34 180 30 162 C28 148 30 132 32 112 Z'
  const bowl =
    'M14 118 C14 70 60 26 120 26 C180 26 226 70 226 118 C190 100 160 90 120 90 C80 90 50 100 14 118 Z'
  const lame = (y: number) => `M10 ${y + 12} Q120 ${y - 22} 230 ${y + 12}`
  const ribs = [40, 62, 88, 152, 178, 200]
  // Fukigaeshi: sayap di kiri dan kanan helm yang melipat ke luar.
  const flap = (ink: string, w: number, mirror: boolean) => {
    const d =
      'M63 100 C57 88 43 84 32 88 C25 92 25 104 28 113 C32 123 42 128 52 125 C58 121 62 114 63 108 Z'
    const g = mirror ? ' transform="matrix(-1 0 0 1 240 0)"' : ''
    return (
      `<g${g}><path d="${d}" fill="${crimson}" ${line(ink, w * 0.85)}/>` +
      `<path d="${d}" fill="none" stroke="${gold}" stroke-width="${n(w * 0.7)}" transform="translate(45 106) scale(.74) translate(-45 -106)"/>` +
      `${pawMon(44.5, 106.5, 12, gold)}</g>`
    )
  }
  return {
    sleeve: crimson,
    hood: (ink, w) =>
      hood(ink, w, crimson, {
        outer,
        inside:
          [118, 136, 154, 172]
            .map(
              (y) =>
                `<path d="${lame(y)}" fill="none" stroke="${deep}" stroke-width="${n(w * 0.55)}"/>` +
                stitches(lame(y + 9), gold, w),
            )
            .join('') +
          `<path d="${bowl}" fill="${lacquer}" ${line(ink, w * 0.7)}/>` +
          ribs
            .map(
              (x) =>
                `<path d="M120 34 Q${x} 40 ${x} ${x < 120 ? 108 - (x - 40) * 0.2 : 108 - (200 - x) * 0.2}" fill="none" stroke="#5A5F86" stroke-width="${n(w * 0.45)}"/>`,
            )
            .join('') +
          shine('M58 78 Q68 56 92 44', w) +
          `<path d="M33 164 C42 177 78 183 120 183 C162 183 198 177 207 164" fill="none" stroke="${gold}" stroke-width="${n(w * 0.7)}"/>` +
          `<circle cx="120" cy="36" r="4.5" fill="${gold}" ${line(ink, w * 0.5)}/>`,
        front:
          flap(ink, w, false) +
          flap(ink, w, true) +
          `<path d="M48 104 C70 80 170 80 192 104 C170 92 70 92 48 104 Z" fill="${lacquer}" ${line(ink, w * 0.8)}/>` +
          `<path d="M56 100 C78 90 162 90 184 100" fill="none" stroke="${gold}" stroke-width="${n(w * 0.5)}" stroke-linecap="round"/>` +
          // Maedate: bulan sabit emas dengan lambang paw di tengahnya.
          `<path d="M44 24 C68 94 172 94 196 24 C166 68 74 68 44 24 Z" fill="${gold}" ${line(ink, w * 0.8)}/>` +
          `<path d="M58 40 C78 68 100 74 112 75" fill="none" stroke="#FFF3C4" stroke-width="${n(w * 0.6)}" stroke-linecap="round"/>` +
          `<circle cx="120" cy="72" r="12" fill="${lacquer}" ${line(ink, w * 0.7)}/>` +
          `<circle cx="120" cy="72" r="9.2" fill="none" stroke="${gold}" stroke-width="${n(w * 0.45)}"/>` +
          pawMon(120, 72.5, 12, gold),
      }),
    body: (_ink, w) =>
      `<rect ${FILL} fill="${lacquer}"/>` +
      `<path d="M20 204 Q120 212 220 204 V240 H20 Z" fill="${crimson}"/>` +
      `<path d="M97 209 V240 M120 211 V240 M143 209 V240" stroke="${deep}" stroke-width="${n(w * 0.45)}"/>` +
      stitches('M20 215 Q120 223 220 215', gold, w) +
      `<path d="M20 204 Q120 212 220 204" fill="none" stroke="${gold}" stroke-width="${n(w * 0.8)}"/>` +
      `<path d="M78 188 Q120 196 162 188" fill="none" stroke="#5A5F86" stroke-width="${n(w * 0.45)}"/>` +
      pawMon(120, 197, 12, gold),
  }
}

function shinkansen(): Art {
  const white = '#F7F9FC'
  const blue = '#2F5BB7'
  const glass = '#28324A'
  const window = (mirror: boolean) =>
    `<path d="M56 92 Q70 62 113 54 L114 76 Q84 78 64 100 Z" fill="${glass}"${mirror ? ' transform="matrix(-1 0 0 1 240 0)"' : ''}/>`
  return {
    sleeve: white,
    tail: blue,
    hood: (ink, w) =>
      hood(ink, w, white, {
        outer: EGG,
        inside:
          window(false) +
          window(true) +
          `<path d="M56 92 Q70 62 113 54 L114 76 Q84 78 64 100 Z M184 92 Q170 62 127 54 L126 76 Q156 78 176 100 Z" fill="none" ${line(ink, w * 0.55)}/>` +
          `<path d="M72 80 Q84 66 102 61" fill="none" stroke="#7E90B8" stroke-width="${n(w * 0.8)}" stroke-linecap="round"/>` +
          `<path d="M24 140 Q36 182 120 190 Q204 182 216 140" fill="none" stroke="${blue}" stroke-width="${n(w * 3.2)}"/>` +
          `<path d="M28 128 Q40 168 120 176 Q200 168 212 128" fill="none" stroke="${blue}" stroke-width="${n(w * 0.7)}"/>` +
          shine('M46 120 Q44 104 50 92', w),
        front:
          `<circle cx="120" cy="38" r="7.5" fill="#FFFFFF" ${line(ink, w * 0.6)}/>` +
          `<circle cx="120" cy="38" r="3.4" fill="#FFE28A"/>` +
          `<ellipse cx="44" cy="154" rx="7" ry="5" fill="#FFE28A" ${line(ink, w * 0.5)} transform="rotate(-35 44 154)"/>` +
          `<ellipse cx="196" cy="154" rx="7" ry="5" fill="#FFE28A" ${line(ink, w * 0.5)} transform="rotate(35 196 154)"/>`,
      }),
    body: (ink, w) =>
      `<rect ${FILL} fill="${white}"/>` +
      `<rect x="20" y="196" width="200" height="9" fill="${blue}"/>` +
      `<path d="M20 196 H220 M20 205 H220" stroke="${ink}" stroke-width="${n(w * 0.35)}"/>` +
      `<rect x="20" y="209" width="200" height="3.5" fill="${blue}"/>` +
      `<rect x="104" y="181" width="13" height="10" rx="2.5" fill="${glass}"/><rect x="123" y="181" width="13" height="10" rx="2.5" fill="${glass}"/>`,
  }
}

function shiba(): Art {
  const tan = '#E8A458'
  const cream = '#FFF1DC'
  const inner = '#F6C99A'
  return {
    sleeve: tan,
    tail: tan,
    hood: (ink, w) =>
      hood(ink, w, tan, {
        back:
          `<path d="M44 96 L52 34 Q55 24 64 29 L104 56 Z" fill="${tan}" ${line(ink, w)}/>` +
          `<path d="M55 78 L59 42 L88 58 Z" fill="${inner}"/>` +
          `<path d="M196 96 L188 34 Q185 24 176 29 L136 56 Z" fill="${tan}" ${line(ink, w)}/>` +
          `<path d="M185 78 L181 42 L152 58 Z" fill="${inner}"/>`,
        inside:
          `<ellipse cx="120" cy="186" rx="80" ry="30" fill="${cream}"/>` +
          `<ellipse cx="94" cy="76" rx="9" ry="5" fill="${cream}" transform="rotate(-12 94 76)"/>` +
          `<ellipse cx="146" cy="76" rx="9" ry="5" fill="${cream}" transform="rotate(12 146 76)"/>` +
          shine('M58 96 Q66 74 86 62', w),
      }),
    body: (ink, w) =>
      `<rect ${FILL} fill="${tan}"/>` +
      `<ellipse cx="120" cy="204" rx="26" ry="24" fill="${cream}"/>` +
      `<rect x="20" y="182" width="200" height="6" fill="#E5484D"/>` +
      `<path d="M20 182 H220 M20 188 H220" stroke="${ink}" stroke-width="${n(w * 0.35)}"/>` +
      `<circle cx="120" cy="193" r="4.2" fill="#F5B72E" ${line(ink, w * 0.45)}/>`,
  }
}

function happi(): Art {
  const navy = '#2B3F8C'
  const red = '#D0343C'
  const white = '#FFFFFF'
  const waves = [180, 196]
    .map(
      (y) =>
        `<path d="M20 ${y} Q30 ${y - 6} 40 ${y} Q50 ${y + 6} 60 ${y} Q70 ${y - 6} 80 ${y} Q90 ${y + 6} 100 ${y} Q110 ${y - 6} 120 ${y} Q130 ${y + 6} 140 ${y} Q150 ${y - 6} 160 ${y} Q170 ${y + 6} 180 ${y} Q190 ${y - 6} 200 ${y} Q210 ${y + 6} 220 ${y}" fill="none" stroke="#3E57B0" stroke-width="2"/>`,
    )
    .join('')
  const band = 'M47 94 Q120 52 193 94'
  return {
    sleeve: navy,
    crown: (ink, w) =>
      `<path d="${band}" fill="none" stroke="${ink}" stroke-width="${n(w * 4.6)}" stroke-linecap="round"/>` +
      `<path d="${band}" fill="none" stroke="${white}" stroke-width="${n(w * 3)}" stroke-linecap="round"/>` +
      `<path d="${band}" fill="none" stroke="${red}" stroke-width="${n(w * 1.2)}" stroke-dasharray="5 6" stroke-linecap="round"/>` +
      `<path d="M182 84 C196 76 208 82 210 92 C200 90 194 94 190 100 Z" fill="${white}" ${line(ink, w * 0.6)}/>` +
      `<path d="M184 90 C194 98 196 110 190 118 C186 110 180 104 176 100 Z" fill="${white}" ${line(ink, w * 0.6)}/>` +
      `<circle cx="184" cy="88" r="6.5" fill="${red}" ${line(ink, w * 0.6)}/>`,
    body: (ink, w) =>
      `<rect ${FILL} fill="${navy}"/>${waves}` +
      `<path d="M98 176 L120 202 L142 176" fill="none" stroke="${white}" stroke-width="${n(w * 2.6)}" stroke-linejoin="round"/>` +
      `<path d="M98 176 L120 202 L142 176" fill="none" stroke="${red}" stroke-width="${n(w * 1.1)}" stroke-linejoin="round"/>` +
      `<circle cx="140" cy="200" r="7.5" fill="${white}" ${line(ink, w * 0.4)}/>` +
      pawMon(140, 200.5, 9, red) +
      `<rect x="20" y="208" width="200" height="7" fill="${red}"/>` +
      `<path d="M20 208 H220 M20 215 H220" stroke="${ink}" stroke-width="${n(w * 0.35)}"/>` +
      `<path d="M20 211.5 H220" stroke="${white}" stroke-width="${n(w * 0.45)}" stroke-dasharray="3 4"/>`,
  }
}

/** Gambar yang sama di sisi kanan, dicerminkan terhadap garis tengah x = 120. */
const mirror = (markup: string) => `${markup}<g transform="matrix(-1 0 0 1 240 0)">${markup}</g>`

/** Telinga bulat (beruang, tanuki, koala, hamster). */
function roundEars(r: number, fill: string, inner: string, ink: string, w: number, y = 58) {
  return mirror(
    `<circle cx="64" cy="${y}" r="${r}" fill="${fill}" ${line(ink, w)}/>` +
      `<circle cx="${n(64 + r * 0.12)}" cy="${n(y + r * 0.12)}" r="${n(r * 0.55)}" fill="${inner}"/>`,
  )
}

/** Telinga runcing (rubah, harimau, rusa). */
function pointEars(fill: string, inner: string, ink: string, w: number, tall = 0) {
  return mirror(
    `<path d="M46 94 L54 ${32 - tall} Q57 ${22 - tall} 66 ${27 - tall} L104 56 Z" fill="${fill}" ${line(ink, w)}/>` +
      `<path d="M57 78 L61 ${42 - tall} L88 58 Z" fill="${inner}"/>`,
  )
}

function bunga(cx: number, cy: number, r: number, petal: string, center: string) {
  const petals = Array.from({ length: 5 }, (_, i) => {
    const a = -90 + i * 72
    const x = n(cx + r * 0.52 * Math.cos((a * Math.PI) / 180))
    const y = n(cy + r * 0.52 * Math.sin((a * Math.PI) / 180))
    return `<ellipse cx="${x}" cy="${y}" rx="${n(r * 0.42)}" ry="${n(r * 0.55)}" transform="rotate(${a + 90} ${x} ${y})" fill="${petal}"/>`
  }).join('')
  return `${petals}<circle cx="${cx}" cy="${cy}" r="${n(r * 0.24)}" fill="${center}"/>`
}

function sakura(): Art {
  const pink = '#F7C3D1'
  const light = '#FCE2EA'
  const deep = '#E77F9C'
  const center = '#FFD36E'
  const big = Array.from({ length: 7 }, (_, i) => {
    const a = 195 - i * 35
    const x = n(120 + 92 * Math.cos((a * Math.PI) / 180))
    const y = n(120 - 86 * Math.sin((a * Math.PI) / 180))
    return [x, y, 90 - a] as const
  })
  return {
    sleeve: pink,
    hood: (ink, w) =>
      hood(ink, w, pink, {
        back: big
          .map(
            ([x, y, r]) =>
              `<path d="M${x} ${n(y + 30)} C${n(x - 26)} ${n(y + 10)} ${n(x - 20)} ${n(y - 24)} ${x} ${n(y - 20)} C${n(x + 20)} ${n(y - 24)} ${n(x + 26)} ${n(y + 10)} ${x} ${n(y + 30)} Z" fill="${light}" ${line(ink, w * 0.8)} transform="rotate(${r} ${x} ${y})"/>`,
          )
          .join(''),
        inside:
          bunga(80, 66, 16, light, center) +
          bunga(160, 66, 16, light, center) +
          bunga(120, 50, 12, '#FFFFFF', center) +
          bunga(46, 130, 12, light, center) +
          bunga(194, 130, 12, light, center) +
          dots(
            [
              [100, 60, 2],
              [140, 60, 2],
              [62, 98, 2.2],
              [178, 98, 2.2],
            ],
            deep,
          ) +
          shine('M58 96 Q66 74 86 62', w),
      }),
    body: (_ink, w) =>
      `<rect ${FILL} fill="${pink}"/>` +
      bunga(98, 194, 12, light, center) +
      bunga(142, 202, 12, light, center) +
      bunga(120, 214, 9, '#FFFFFF', center) +
      `<path d="M20 182 Q120 192 220 182" fill="none" stroke="${deep}" stroke-width="${n(w * 0.8)}"/>`,
  }
}

function tanuki(): Art {
  const brown = '#9B7653'
  const dark = '#4E3B2C'
  const cream = '#F0DFC5'
  const leaf = '#5DA34A'
  return {
    sleeve: brown,
    tail: dark,
    hood: (ink, w) =>
      hood(ink, w, brown, {
        back: roundEars(19, brown, dark, ink, w),
        inside:
          `<ellipse cx="62" cy="126" rx="24" ry="32" fill="${dark}"/>` +
          `<ellipse cx="178" cy="126" rx="24" ry="32" fill="${dark}"/>` +
          `<ellipse cx="120" cy="190" rx="82" ry="26" fill="${cream}"/>` +
          shine('M70 70 Q84 56 104 50', w),
        front:
          `<path d="M120 50 C104 44 100 24 120 14 C140 24 136 44 120 50 Z" fill="${leaf}" ${line(ink, w * 0.7)}/>` +
          `<path d="M120 48 V20" stroke="#3E7A31" stroke-width="${n(w * 0.5)}" stroke-linecap="round"/>`,
      }),
    body: (ink, w) =>
      `<rect ${FILL} fill="${brown}"/>` +
      `<ellipse cx="120" cy="206" rx="32" ry="26" fill="${cream}" ${line(ink, w * 0.35)}/>` +
      `<path d="M112 200 Q120 206 128 200" fill="none" stroke="#D8C2A2" stroke-width="${n(w * 0.6)}" stroke-linecap="round"/>`,
  }
}

function teruTeru(): Art {
  const white = '#FFFFFF'
  const shade = '#E6ECF4'
  const red = '#E5484D'
  const drop = '#7EB6E8'
  const drops = (list: [number, number][]) =>
    list
      .map(
        ([x, y]) =>
          `<path d="M${x} ${y - 5} Q${x + 4} ${y + 1} ${x} ${y + 4} Q${x - 4} ${y + 1} ${x} ${y - 5} Z" fill="${drop}"/>`,
      )
      .join('')
  return {
    sleeve: white,
    hood: (ink, w) =>
      hood(ink, w, white, {
        back: `<path d="M112 46 Q120 4 128 46" fill="none" stroke="${red}" stroke-width="${n(w * 1.2)}" stroke-linecap="round"/>`,
        inside:
          `<path d="M40 150 Q60 176 80 184 M200 150 Q180 176 160 184" fill="none" stroke="${shade}" stroke-width="${n(w * 1.4)}" stroke-linecap="round"/>` +
          shine('M58 96 Q66 74 86 62', w),
      }),
    body: (ink, w) =>
      `<rect ${FILL} fill="${white}"/>` +
      `<path d="M96 188 V236 M120 190 V236 M144 188 V236" stroke="${shade}" stroke-width="${n(w * 0.8)}"/>` +
      drops([
        [92, 202],
        [148, 206],
        [108, 216],
      ]) +
      `<path d="M20 182 Q120 188 220 182" fill="none" stroke="${ink}" stroke-width="${n(w * 2.6)}"/>` +
      `<path d="M20 182 Q120 188 220 182" fill="none" stroke="${red}" stroke-width="${n(w * 1.6)}"/>` +
      `<path d="M120 186 C104 172 92 188 108 194 Z M120 186 C136 172 148 188 132 194 Z" fill="${red}" ${line(ink, w * 0.55)}/>` +
      `<path d="M116 190 L108 206 M124 190 L132 206" stroke="${red}" stroke-width="${n(w * 1.3)}" stroke-linecap="round"/>` +
      `<circle cx="120" cy="187" r="4.4" fill="${red}" ${line(ink, w * 0.55)}/>`,
  }
}

/** Daun momiji: lima cuping bergerigi (tengah paling panjang) dan tangkai, berpusat di (cx, cy). */
function momijiLeaf(cx: number, cy: number, r: number, fill: string, rotate = 0) {
  const at = (deg: number, length: number) => {
    const a = (deg * Math.PI) / 180
    return `${n(cx + length * Math.cos(a))} ${n(cy + length * Math.sin(a))}`
  }
  const lobes = [
    [-90, 1],
    [-38, 0.92],
    [-142, 0.92],
    [14, 0.62],
    [166, 0.62],
  ] as const
  const shapes = lobes
    .map(
      ([deg, length]) =>
        `<path d="M${cx} ${cy} L${at(deg - 24, r * length * 0.5)} L${at(deg - 10, r * length * 0.76)} L${at(deg - 6, r * length * 0.7)} L${at(deg, r * length)} L${at(deg + 6, r * length * 0.7)} L${at(deg + 10, r * length * 0.76)} L${at(deg + 24, r * length * 0.5)} Z" fill="${fill}"/>`,
    )
    .join('')
  return (
    `<g transform="rotate(${rotate} ${cx} ${cy})">${shapes}` +
    `<circle cx="${cx}" cy="${cy}" r="${n(r * 0.28)}" fill="${fill}"/>` +
    `<path d="M${cx} ${cy} L${cx} ${n(cy + r * 0.85)}" stroke="${fill}" stroke-width="${n(r * 0.11)}" stroke-linecap="round"/>` +
    `</g>`
  )
}

function okonomiyaki(): Art {
  const cake = '#D69A55'
  const crust = '#B57635'
  const sauce = '#6B3A1F'
  const mayo = '#FFF8E7'
  const nori = '#3E7A31'
  const ginger = '#F28BA8'
  const flakes = '#EED7B0'
  const zigzag = (y: number, from: number, to: number) => {
    const steps = Math.round((to - from) / 14)
    const path = Array.from(
      { length: steps + 1 },
      (_, i) => `${i === 0 ? 'M' : 'L'}${from + i * 14} ${y + (i % 2 === 0 ? -5 : 5)}`,
    ).join(' ')
    return `<path d="${path}" fill="none" stroke="${mayo}" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round"/>`
  }
  return {
    sleeve: cake,
    hood: (ink, w) =>
      hood(ink, w, cake, {
        inside:
          `<path d="M24 120 C30 70 72 34 120 32 C168 34 210 70 216 120 C196 104 170 96 120 96 C70 96 44 104 24 120 Z" fill="${sauce}"/>` +
          zigzag(58, 66, 176) +
          zigzag(80, 44, 196) +
          dots(
            [
              [86, 46, 2.6],
              [150, 50, 2.6],
              [64, 70, 2.4],
              [184, 76, 2.4],
              [116, 68, 2.4],
            ],
            nori,
          ) +
          `<path d="M98 40 l10 -6 l3 8 Z M136 70 l10 -5 l2 8 Z" fill="${ginger}"/>` +
          `<path d="M108 48 q6 -8 13 -1 q-6 1 -13 1 Z M128 44 q7 -7 12 2 q-6 0 -12 -2 Z M82 62 q6 -6 11 1 q-5 1 -11 -1 Z" fill="${flakes}"/>` +
          `<path d="M50 150 Q60 166 78 176 M190 150 Q180 166 162 176" fill="none" stroke="${crust}" stroke-width="${n(w * 1.4)}" stroke-linecap="round"/>`,
      }),
    body: (ink, w) =>
      `<rect ${FILL} fill="${cake}"/>` +
      `<path d="M20 176 Q120 196 220 176 V194 Q120 210 20 194 Z" fill="${sauce}"/>` +
      zigzag(188, 34, 206) +
      dots(
        [
          [72, 214, 2.4],
          [168, 218, 2.4],
          [120, 226, 2.4],
        ],
        nori,
      ) +
      `<path d="M136 206 l22 -16 l6 6 l-20 18 Z" fill="#C9D2DC" ${line(ink, w * 0.5)}/>` +
      `<path d="M134 210 l-12 10" stroke="#3B3B3B" stroke-width="${n(w * 1.3)}" stroke-linecap="round"/>`,
  }
}

function rusa(): Art {
  const fawn = '#C8915A'
  const dark = '#8E5F33'
  const cream = '#F4E2C6'
  const antler = '#7A5434'
  const spots: [number, number, number][] = [
    [62, 104, 4.2],
    [80, 84, 3.4],
    [178, 104, 4.2],
    [160, 84, 3.4],
    [100, 60, 3],
    [140, 60, 3],
    [120, 46, 3.4],
  ]
  return {
    sleeve: fawn,
    tail: dark,
    hood: (ink, w) =>
      hood(ink, w, fawn, {
        back:
          mirror(
            `<path d="M86 52 C80 34 74 22 64 12 M78 34 C70 32 62 26 58 18 M82 42 C74 44 66 42 60 38" fill="none" stroke="${antler}" stroke-width="${n(w * 2.2)}" stroke-linecap="round"/>`,
          ) + pointEars(fawn, '#F2B9A6', ink, w),
        inside:
          dots(spots, '#FFF7EC') +
          `<ellipse cx="120" cy="190" rx="78" ry="26" fill="${cream}"/>` +
          shine('M66 76 Q80 60 102 54', w),
      }),
    body: (ink, w) =>
      `<rect ${FILL} fill="${fawn}"/>` +
      `<ellipse cx="120" cy="210" rx="32" ry="26" fill="${cream}" ${line(ink, w * 0.35)}/>` +
      dots(
        [
          [62, 194, 4],
          [80, 214, 3.4],
          [178, 196, 4],
          [160, 216, 3.4],
        ],
        '#FFF7EC',
      ),
  }
}

function momiji(): Art {
  const red = '#E0563A'
  const orange = '#F28A3C'
  const gold = '#F6C453'
  const deep = '#A8321F'
  const ring = Array.from({ length: 6 }, (_, i) => {
    const a = 200 - i * 44
    return [
      n(120 + 84 * Math.cos((a * Math.PI) / 180)),
      n(118 - 78 * Math.sin((a * Math.PI) / 180)),
      a,
    ] as const
  })
  return {
    sleeve: red,
    hood: (ink, w) =>
      hood(ink, w, red, {
        back: ring
          .map(([x, y, a], i) => momijiLeaf(x, y, 21, i % 2 === 0 ? orange : gold, 90 - a))
          .join(''),
        inside:
          momijiLeaf(78, 66, 14, orange, -18) +
          momijiLeaf(162, 66, 14, gold, 18) +
          momijiLeaf(120, 46, 11, '#FFD8A8') +
          `<path d="M40 150 Q62 176 84 184 M200 150 Q178 176 156 184" fill="none" stroke="${deep}" stroke-width="${n(w * 1.2)}" stroke-linecap="round"/>` +
          shine('M58 96 Q66 74 86 62', w),
      }),
    body: (_ink, w) =>
      `<rect ${FILL} fill="${red}"/>` +
      momijiLeaf(96, 204, 13, gold, -14) +
      momijiLeaf(146, 210, 13, orange, 16) +
      momijiLeaf(122, 224, 9, '#FFD8A8') +
      `<path d="M20 182 Q120 192 220 182" fill="none" stroke="${deep}" stroke-width="${n(w * 0.8)}"/>`,
  }
}

function pinguin(): Art {
  const black = '#2E3140'
  const white = '#FFFFFF'
  const beak = '#F5A623'
  return {
    sleeve: black,
    tail: black,
    hood: (ink, w) =>
      hood(ink, w, black, {
        inside:
          `<path d="M42 160 C38 110 70 84 98 92 Q120 76 142 92 C170 84 202 110 198 160 C200 186 160 192 120 192 C80 192 40 186 42 160 Z" fill="${white}"/>` +
          `<path d="M58 66 Q74 52 98 48" fill="none" stroke="#5B6072" stroke-width="${n(w * 1.1)}" stroke-linecap="round"/>`,
        front: `<path d="M110 76 Q120 70 130 76 L121 88 Q120 90 119 88 Z" fill="${beak}" ${line(ink, w * 0.7)}/>`,
      }),
    body: (ink, w) =>
      `<rect ${FILL} fill="${black}"/>` +
      `<ellipse cx="120" cy="208" rx="34" ry="32" fill="${white}" ${line(ink, w * 0.35)}/>` +
      `<path d="M106 180 Q120 186 134 180" fill="none" stroke="${beak}" stroke-width="${n(w * 1.4)}" stroke-linecap="round"/>`,
  }
}

function ramen(): Art {
  const noodle = '#F6DE94'
  const noodleLine = '#E2BE62'
  const bowl = '#D8433B'
  const waves = [68, 90, 112, 150, 172]
    .map(
      (y, i) =>
        `<path d="M30 ${y} Q45 ${y - 7} 60 ${y} T90 ${y} T120 ${y} T150 ${y} T180 ${y} T210 ${y}" fill="none" stroke="${noodleLine}" stroke-width="${n(1.6 + (i % 2) * 0.4)}"/>`,
    )
    .join('')
  const raimon = (y: number, color: string, w: number) =>
    Array.from({ length: 8 }, (_, i) => {
      const x = 28 + i * 26
      return `<path d="M${x} ${y + 6} V${y} H${x + 12} V${y + 6} H${x + 6} V${y + 3}" fill="none" stroke="${color}" stroke-width="${n(w * 0.5)}"/>`
    }).join('')
  return {
    sleeve: bowl,
    hood: (ink, w) =>
      hood(ink, w, noodle, {
        back:
          `<rect x="40" y="22" width="34" height="46" rx="3" fill="#2F4A35" ${line(ink, w * 0.8)} transform="rotate(-12 57 45)"/>` +
          `<path d="M150 50 L212 2 M162 54 L222 12" stroke="${ink}" stroke-width="${n(w * 2.4)}" stroke-linecap="round"/>` +
          `<path d="M150 50 L212 2 M162 54 L222 12" stroke="#C9935A" stroke-width="${n(w * 1.2)}" stroke-linecap="round"/>`,
        inside: waves + shine('M58 96 Q66 74 86 62', w),
        front:
          `<circle cx="158" cy="56" r="15" fill="#FFFFFF" ${line(ink, w * 0.7)}/>` +
          `<path d="M158 56 m-1 0 a2 2 0 1 1 3 2 a5 5 0 1 1 -8 -5 a8 8 0 1 1 13 9" fill="none" stroke="#EE7A9A" stroke-width="${n(w * 0.7)}" stroke-linecap="round"/>` +
          `<ellipse cx="86" cy="58" rx="17" ry="13" fill="#FFFFFF" ${line(ink, w * 0.7)}/>` +
          `<circle cx="88" cy="58" r="8" fill="#F5A623"/>`,
      }),
    body: (ink, w) =>
      `<rect ${FILL} fill="${bowl}"/>` +
      `<rect x="20" y="176" width="200" height="8" fill="#FFFFFF"/>` +
      `<path d="M20 184 H220" stroke="${ink}" stroke-width="${n(w * 0.35)}"/>` +
      raimon(196, '#FFFFFF', w) +
      `<path d="M20 214 H220" stroke="#A9302A" stroke-width="${n(w * 0.6)}"/>`,
  }
}

function ninja(): Art {
  const navy = '#2A2E45'
  const dark = '#1B1E2E'
  const steel = '#AEB6C4'
  const red = '#C8373E'
  return {
    sleeve: navy,
    tail: dark,
    hood: (ink, w) =>
      hood(ink, w, navy, {
        back:
          `<path d="M196 84 C214 88 228 100 236 116 C224 112 214 108 204 104 Z" fill="${red}" ${line(ink, w * 0.7)}/>` +
          `<path d="M196 90 C210 104 216 122 214 138 C206 126 200 116 192 106 Z" fill="${red}" ${line(ink, w * 0.7)}/>`,
        inside:
          `<path d="M30 92 Q120 62 210 92 L210 108 Q120 80 30 108 Z" fill="${red}"/>` +
          `<path d="M30 92 Q120 62 210 92 M30 108 Q120 80 210 108" fill="none" stroke="${ink}" stroke-width="${n(w * 0.45)}"/>` +
          `<path d="M58 66 Q74 52 98 48" fill="none" stroke="#3E4463" stroke-width="${n(w * 1.1)}" stroke-linecap="round"/>`,
        front:
          `<rect x="98" y="62" width="44" height="22" rx="4" fill="${steel}" ${line(ink, w * 0.7)}/>` +
          pawMon(120, 73.5, 13, '#6B7486') +
          `<circle cx="103" cy="67" r="1.6" fill="#6B7486"/><circle cx="137" cy="67" r="1.6" fill="#6B7486"/>`,
      }),
    body: (ink, w) =>
      `<rect ${FILL} fill="${navy}"/>` +
      `<path d="M96 178 L120 204 L144 178" fill="none" stroke="${dark}" stroke-width="${n(w * 2.2)}" stroke-linejoin="round"/>` +
      `<rect x="20" y="208" width="200" height="9" fill="${red}"/>` +
      `<path d="M20 208 H220 M20 217 H220" stroke="${ink}" stroke-width="${n(w * 0.35)}"/>` +
      `<path d="M140 194 l3 6 l6 -3 l-3 6 l6 3 l-6 3 l3 6 l-6 -3 l-3 6 l-3 -6 l-6 3 l3 -6 l-6 -3 l6 -3 l-3 -6 l6 3 Z" fill="${steel}" ${line(ink, w * 0.4)}/>`,
  }
}

function penyihir(): Art {
  const purple = '#6B4FA0'
  const dark = '#4A3478'
  const gold = '#F5C542'
  const hat = (ink: string, w: number) =>
    `<path d="M70 62 Q92 34 108 4 Q118 -16 150 -22 Q130 -6 128 12 Q138 40 170 62 Z" fill="${purple}" ${line(ink, w)}/>` +
    `<path d="M76 52 Q120 44 164 52 L168 62 Q120 54 72 62 Z" fill="${dark}"/>` +
    `<rect x="112" y="47" width="16" height="12" rx="2" fill="none" stroke="${gold}" stroke-width="${n(w * 0.8)}"/>` +
    `<ellipse cx="120" cy="66" rx="86" ry="15" fill="${purple}" ${line(ink, w)}/>` +
    star(104, 28, 5, gold) +
    star(136, 4, 4, gold) +
    `<path d="M124 30 a7 7 0 1 0 6 -10 a5.5 5.5 0 1 1 -6 10 Z" fill="${gold}"/>`
  return {
    sleeve: purple,
    hideEars: true,
    crown: hat,
    body: (ink, w) =>
      `<rect ${FILL} fill="${purple}"/>` +
      `<path d="M100 178 L120 200 L140 178" fill="none" stroke="${gold}" stroke-width="${n(w * 0.9)}"/>` +
      star(102, 210, 4.5, gold) +
      star(138, 204, 3.5, gold) +
      `<rect x="20" y="222" width="200" height="4" fill="${gold}"/>` +
      `<path d="M150 186 L166 230" stroke="${ink}" stroke-width="${n(w * 1.8)}" stroke-linecap="round"/>` +
      `<path d="M150 186 L166 230" stroke="#9C6B3E" stroke-width="${n(w * 0.9)}" stroke-linecap="round"/>` +
      star(149, 183, 5, gold),
  }
}

function dokter(): Art {
  const white = '#FFFFFF'
  const steel = '#B7C0CC'
  return {
    sleeve: white,
    crown: (ink, w) =>
      `<path d="M50 84 Q120 50 190 84" fill="none" stroke="${ink}" stroke-width="${n(w * 2.6)}" stroke-linecap="round"/>` +
      `<path d="M50 84 Q120 50 190 84" fill="none" stroke="#5E6878" stroke-width="${n(w * 1.4)}" stroke-linecap="round"/>` +
      `<circle cx="120" cy="58" r="14" fill="${steel}" ${line(ink, w * 0.8)}/>` +
      `<circle cx="120" cy="58" r="4" fill="#5E6878"/>` +
      `<path d="M110 51 Q114 47 119 47" fill="none" stroke="#FFFFFF" stroke-width="${n(w * 0.8)}" stroke-linecap="round"/>`,
    body: (ink, w) =>
      `<rect ${FILL} fill="${white}"/>` +
      `<path d="M98 178 L120 206 L142 178" fill="#BFE3F2" ${line(ink, w * 0.45)}/>` +
      `<path d="M120 206 V240" stroke="#D9DEE5" stroke-width="${n(w * 0.6)}"/>` +
      `<path d="M102 182 Q90 210 110 216" fill="none" stroke="#5E6878" stroke-width="${n(w * 0.9)}" stroke-linecap="round"/>` +
      `<circle cx="112" cy="216" r="4.5" fill="${steel}" ${line(ink, w * 0.45)}/>` +
      `<rect x="130" y="206" width="14" height="12" fill="none" stroke="#D9DEE5" stroke-width="${n(w * 0.5)}"/>` +
      `<path d="M134 210 V200" stroke="#3E73C8" stroke-width="${n(w * 0.9)}" stroke-linecap="round"/>`,
  }
}

function koki(): Art {
  const white = '#FFFFFF'
  const red = '#E5484D'
  return {
    sleeve: white,
    crown: (ink, w) =>
      `<path d="M80 56 C58 46 62 8 92 12 C98 -10 142 -10 148 12 C178 8 182 46 160 56 Z" fill="${white}" ${line(ink, w)}/>` +
      `<path d="M98 22 Q102 34 100 46 M140 22 Q136 34 138 46" fill="none" stroke="#E5E8EE" stroke-width="${n(w * 0.9)}" stroke-linecap="round"/>` +
      `<rect x="78" y="48" width="84" height="16" rx="4" fill="${white}" ${line(ink, w * 0.8)}/>`,
    body: (ink, w) =>
      `<rect ${FILL} fill="${white}"/>` +
      `<path d="M104 178 L120 196 L136 178 Z" fill="${red}" ${line(ink, w * 0.45)}/>` +
      `<path d="M120 196 L114 210 L120 206 L126 210 Z" fill="${red}" ${line(ink, w * 0.4)}/>` +
      dots(
        [
          [104, 204, 2.6],
          [136, 204, 2.6],
          [104, 216, 2.6],
          [136, 216, 2.6],
        ],
        '#9AA3B0',
      ) +
      `<path d="M20 226 H220" stroke="#E5E8EE" stroke-width="${n(w * 0.6)}"/>`,
  }
}

function naga(): Art {
  const teal = '#3BA57D'
  const dark = '#2C7A5C'
  const gold = '#E9B949'
  const belly = '#F3DFA2'
  const mane = '#E0533F'
  const antler =
    `<path d="M88 52 Q76 30 80 6 M80 22 Q68 16 62 4 M82 34 Q94 26 98 14" fill="none" stroke="#4B4146" stroke-width="7" stroke-linecap="round"/>` +
    `<path d="M88 52 Q76 30 80 6 M80 22 Q68 16 62 4 M82 34 Q94 26 98 14" fill="none" stroke="${gold}" stroke-width="4" stroke-linecap="round"/>`
  const scales = (y: number, from: number, to: number, w: number) =>
    Array.from({ length: Math.floor((to - from) / 14) + 1 }, (_, i) => {
      const x = from + i * 14
      return `<path d="M${x - 7} ${y} Q${x} ${y + 8} ${x + 7} ${y}" fill="none" stroke="${dark}" stroke-width="${n(w * 0.6)}" stroke-linecap="round"/>`
    }).join('')
  return {
    sleeve: teal,
    tail: dark,
    hood: (ink, w) =>
      hood(ink, w, teal, {
        back: mirror(
          antler +
            `<path d="M34 100 L14 90 L30 112 L10 112 L32 128 L16 136 L40 142 Z" fill="${mane}" ${line(ink, w * 0.7)}/>`,
        ),
        inside:
          scales(58, 92, 148, w) +
          scales(70, 78, 162, w) +
          `<ellipse cx="120" cy="190" rx="84" ry="24" fill="${belly}"/>` +
          shine('M48 120 Q46 140 52 158', w),
        front: mirror(
          `<path d="M64 144 Q38 142 26 126 Q20 114 30 110" fill="none" stroke="${ink}" stroke-width="${n(w * 1.9)}" stroke-linecap="round"/>` +
            `<path d="M64 144 Q38 142 26 126 Q20 114 30 110" fill="none" stroke="${gold}" stroke-width="${n(w * 0.9)}" stroke-linecap="round"/>`,
        ),
      }),
    body: (ink, w) =>
      `<rect ${FILL} fill="${teal}"/>` +
      `<ellipse cx="120" cy="210" rx="30" ry="32" fill="${belly}" ${line(ink, w * 0.35)}/>` +
      `<path d="M96 196 H144 M92 208 H148 M94 220 H146" stroke="#D9BF6E" stroke-width="${n(w * 0.6)}"/>`,
  }
}

function kado(): Art {
  const teal = '#45B7B0'
  const pink = '#F2719A'
  const box = 'M32 186 L32 70 Q32 54 48 54 L192 54 Q208 54 208 70 L208 186 Z'
  const spots: [number, number, number][] = [
    [56, 76, 4],
    [184, 76, 4],
    [46, 120, 3.5],
    [194, 120, 3.5],
    [60, 168, 4],
    [180, 168, 4],
  ]
  return {
    sleeve: teal,
    hood: (ink, w) =>
      hood(ink, w, teal, {
        outer: box,
        back:
          `<path d="M120 54 C96 20 70 30 82 50 C88 58 104 58 120 54 Z" fill="${pink}" ${line(ink, w * 0.8)}/>` +
          `<path d="M120 54 C144 20 170 30 158 50 C152 58 136 58 120 54 Z" fill="${pink}" ${line(ink, w * 0.8)}/>`,
        inside:
          `<rect x="108" y="40" width="24" height="160" fill="${pink}"/>` +
          `<path d="M108 40 V200 M132 40 V200" stroke="${ink}" stroke-width="${n(w * 0.4)}"/>` +
          dots(spots, '#FFFFFF'),
        front: `<circle cx="120" cy="52" r="8" fill="${pink}" ${line(ink, w * 0.8)}/>`,
      }),
    body: (ink, w) =>
      `<rect ${FILL} fill="${teal}"/>` +
      `<rect x="108" y="176" width="24" height="64" fill="${pink}"/>` +
      `<path d="M108 176 V240 M132 176 V240" stroke="${ink}" stroke-width="${n(w * 0.4)}"/>` +
      dots(
        [
          [88, 192, 3.5],
          [152, 192, 3.5],
          [92, 214, 3],
          [148, 214, 3],
        ],
        '#FFFFFF',
      ),
  }
}

function kitsune(): Art {
  const white = '#FFFFFF'
  const red = '#E5484D'
  const gold = '#E9B949'
  return {
    sleeve: white,
    tail: white,
    hood: (ink, w) =>
      hood(ink, w, white, {
        back: pointEars(white, red, ink, w, 6),
        inside:
          `<path d="M84 72 Q94 62 104 70 M136 70 Q146 62 156 72" fill="none" stroke="${red}" stroke-width="${n(w * 1.4)}" stroke-linecap="round"/>` +
          dots(
            [
              [120, 58, 4],
              [56, 120, 3],
              [184, 120, 3],
            ],
            red,
          ) +
          `<path d="M44 150 Q52 170 70 178 M196 150 Q188 170 170 178" fill="none" stroke="${red}" stroke-width="${n(w * 1.1)}" stroke-linecap="round"/>`,
        front: `<circle cx="120" cy="42" r="6" fill="${gold}" ${line(ink, w * 0.6)}/>`,
      }),
    body: (ink, w) =>
      `<rect ${FILL} fill="${white}"/>` +
      `<path d="M96 178 L120 204 L144 178" fill="none" stroke="${red}" stroke-width="${n(w * 1.4)}"/>` +
      `<path d="M20 204 Q120 210 220 204 V240 H20 Z" fill="${red}"/>` +
      `<path d="M20 204 Q120 210 220 204" fill="none" stroke="${ink}" stroke-width="${n(w * 0.45)}"/>` +
      `<path d="M108 210 V240 M132 210 V240" stroke="#B9363B" stroke-width="${n(w * 0.5)}"/>` +
      `<circle cx="120" cy="196" r="4" fill="${gold}" ${line(ink, w * 0.4)}/>`,
  }
}

function unicorn(): Art {
  const white = '#FFFFFF'
  const gold = '#F2C14E'
  const locks = ['#F6A7C8', '#C6A8F0', '#9FE0CF', '#FFD38A']
  return {
    sleeve: white,
    tail: '#F6A7C8',
    hood: (ink, w) =>
      hood(ink, w, white, {
        back:
          pointEars(white, '#F6C1D6', ink, w) +
          locks
            .map(
              (c, i) =>
                `<path d="M${150 + i * 10} ${46 + i * 22} C${190 + i * 6} ${40 + i * 24} ${214} ${70 + i * 26} ${206 - i * 4} ${96 + i * 24} C${196 - i * 4} ${84 + i * 24} ${176} ${74 + i * 22} ${160 + i * 8} ${66 + i * 22} Z" fill="${c}" ${line(ink, w * 0.7)}/>`,
            )
            .join(''),
        inside: shine('M58 96 Q66 74 86 62', w),
        front:
          `<path d="M110 54 L120 6 L130 54 Z" fill="${gold}" ${line(ink, w * 0.8)}/>` +
          `<path d="M112 44 L128 40 M114 32 L126 28 M117 20 L124 18" stroke="#D99A2B" stroke-width="${n(w * 0.6)}" stroke-linecap="round"/>`,
      }),
    body: (ink, w) =>
      `<rect ${FILL} fill="${white}"/>` +
      star(102, 200, 5, '#C6A8F0') +
      star(140, 212, 4.5, '#F6A7C8') +
      star(124, 190, 3.5, '#9FE0CF') +
      `<path d="M20 228 H220" stroke="${ink}" stroke-width="${n(w * 0.3)}" opacity=".25"/>`,
  }
}

function wisuda(): Art {
  const black = '#26232B'
  const gold = '#E9B949'
  return {
    sleeve: black,
    crown: (ink, w) =>
      `<path d="M84 56 Q84 74 120 76 Q156 74 156 56 Z" fill="${black}" ${line(ink, w * 0.8)}/>` +
      `<path d="M52 46 L120 22 L188 46 L120 70 Z" fill="${black}" ${line(ink, w)}/>` +
      `<path d="M70 44 L120 27" stroke="#4A4552" stroke-width="${n(w * 0.9)}" stroke-linecap="round"/>` +
      `<circle cx="120" cy="46" r="3.5" fill="${gold}"/>` +
      `<path d="M120 46 L170 56 L172 82" fill="none" stroke="${gold}" stroke-width="${n(w * 0.8)}" stroke-linecap="round" stroke-linejoin="round"/>` +
      `<path d="M168 80 L176 80 L178 94 L166 94 Z" fill="${gold}" ${line(ink, w * 0.5)}/>`,
    body: (ink, w) =>
      `<rect ${FILL} fill="${black}"/>` +
      `<path d="M102 178 L120 196 L138 178 Z" fill="#FFFFFF" ${line(ink, w * 0.4)}/>` +
      `<path d="M96 180 L104 240 M144 180 L136 240" stroke="${gold}" stroke-width="${n(w * 2)}"/>` +
      `<g transform="rotate(-25 120 214)"><rect x="104" y="208" width="32" height="10" rx="5" fill="#FFF8E7" ${line(ink, w * 0.45)}/>` +
      `<rect x="117" y="207" width="5" height="12" fill="#D0343C"/></g>`,
  }
}

function raja(): Art {
  const gold = '#F2C14E'
  const deep = '#D99A2B'
  const red = '#C8323C'
  const ermine = '#FFFFFF'
  const points = 'M74 64 L72 28 L90 44 L104 16 L120 38 L136 16 L150 44 L168 28 L166 64 Z'
  return {
    sleeve: red,
    crown: (ink, w) =>
      `<path d="${points}" fill="${gold}" ${line(ink, w)}/>` +
      `<rect x="72" y="52" width="96" height="14" rx="3" fill="${deep}" ${line(ink, w * 0.7)}/>` +
      dots(
        [
          [72, 26, 4],
          [104, 14, 4],
          [136, 14, 4],
          [168, 26, 4],
        ],
        gold,
      ) +
      `<circle cx="120" cy="59" r="4.5" fill="${red}"/><circle cx="96" cy="59" r="3.5" fill="#4C8DDB"/><circle cx="144" cy="59" r="3.5" fill="#4C8DDB"/>` +
      `<path d="M82 46 L84 30" stroke="#FFF1C2" stroke-width="${n(w * 0.8)}" stroke-linecap="round"/>`,
    body: (ink, w) =>
      `<rect ${FILL} fill="${red}"/>` +
      `<path d="M20 176 H220 V192 Q120 204 20 192 Z" fill="${ermine}"/>` +
      `<path d="M20 192 Q120 204 220 192" fill="none" stroke="${ink}" stroke-width="${n(w * 0.4)}"/>` +
      dots(
        [
          [84, 186, 2.2],
          [104, 190, 2.2],
          [136, 190, 2.2],
          [156, 186, 2.2],
        ],
        '#2B2427',
      ) +
      `<path d="M96 196 Q120 214 144 196" fill="none" stroke="${gold}" stroke-width="${n(w * 0.9)}"/>` +
      `<circle cx="120" cy="210" r="6" fill="${gold}" ${line(ink, w * 0.45)}/>` +
      pawMon(120, 210.5, 7, deep),
  }
}

/*
 * Pakaian obrolan: hanya badan dan lengan, tanpa tudung atau topi, supaya kucing tetap terlihat seperti
 * dirinya. Detail dibuat tebal karena badan rig pendek (y 178 sampai 220).
 */
function jas(): Art {
  const suit = '#454B57'
  const lapel = '#363B45'
  const tie = '#C8423F'
  return {
    sleeve: suit,
    body: (ink, w) =>
      `<rect ${FILL} fill="${suit}"/>` +
      `<path d="M100 178 L120 214 L140 178 Z" fill="#FFFFFF" ${line(ink, w * 0.4)}/>` +
      `<path d="M100 178 L113 205 L103 199 L94 181 Z M140 178 L127 205 L137 199 L146 181 Z" fill="${lapel}" ${line(ink, w * 0.35)}/>` +
      `<path d="M115 179 H125 L123 187 H117 Z" fill="${tie}" ${line(ink, w * 0.35)}/>` +
      `<path d="M117 187 L113 207 L120 215 L127 207 L123 187 Z" fill="${tie}" ${line(ink, w * 0.35)}/>` +
      `<path d="M116 196 L124 191 M115 203 L125 197" stroke="#9E2F2D" stroke-width="${n(w * 0.45)}" stroke-linecap="round"/>` +
      `<path d="M141 197 H153 L150 191 L147 195 L144 191 Z" fill="#FFFFFF" ${line(ink, w * 0.3)}/>` +
      dots([[120, 219, 2.2]], '#2A2E36'),
  }
}

function seragam(): Art {
  const navy = '#2E4374'
  const gold = '#F2C14E'
  return {
    sleeve: navy,
    body: (ink, w) =>
      `<rect ${FILL} fill="${navy}"/>` +
      `<path d="M102 178 L120 208 L138 178 Z" fill="#FFFFFF" ${line(ink, w * 0.4)}/>` +
      `<path d="M102 178 L114 202 M138 178 L126 202" stroke="#22335A" stroke-width="${n(w * 0.8)}" stroke-linecap="round"/>` +
      `<path d="M115 179 H125 L123 186 H117 Z" fill="#D9534F" ${line(ink, w * 0.35)}/>` +
      `<path d="M117 186 L114 202 L120 209 L126 202 L123 186 Z" fill="#D9534F" ${line(ink, w * 0.35)}/>` +
      `<path d="M115 194 L125 189 M114 201 L125 195" stroke="${gold}" stroke-width="${n(w * 0.55)}" stroke-linecap="round"/>` +
      `<path d="M140 190 H154 V199 Q154 206 147 209 Q140 206 140 199 Z" fill="${gold}" ${line(ink, w * 0.35)}/>` +
      pawMon(147, 198, 9, navy),
  }
}

function kemeja(): Art {
  const shirt = '#D6E6F5'
  const tie = '#2C3E66'
  return {
    sleeve: shirt,
    body: (ink, w) =>
      `<rect ${FILL} fill="${shirt}"/>` +
      `<path d="M120 192 V240" stroke="#AFC6DD" stroke-width="${n(w * 0.6)}"/>` +
      `<path d="M117 186 L113 208 L120 216 L127 208 L123 186 Z" fill="${tie}" ${line(ink, w * 0.35)}/>` +
      `<path d="M116 180 H124 L123 187 H117 Z" fill="${tie}" ${line(ink, w * 0.35)}/>` +
      `<path d="M100 178 L120 186 L110 197 Z M140 178 L120 186 L130 197 Z" fill="#EEF5FC" ${line(ink, w * 0.4)}/>` +
      `<rect x="138" y="198" width="14" height="11" rx="1.5" fill="none" stroke="#9FB8D2" stroke-width="${n(w * 0.45)}"/>` +
      `<path d="M142 201 V193 M147 201 V195" stroke-width="${n(w * 0.7)}" stroke-linecap="round" stroke="#3E73C8"/>` +
      `<path d="M147 201 V195" stroke-width="${n(w * 0.7)}" stroke-linecap="round" stroke="#D9534F"/>`,
  }
}

function celemek(): Art {
  const green = '#3FA066'
  const dark = '#2F7F4F'
  const stripes = Array.from({ length: 12 }, (_, i) => `M${30 + i * 16} 140 V240`).join(' ')
  return {
    sleeve: '#EAF2FB',
    body: (ink, w) =>
      `<rect ${FILL} fill="#EAF2FB"/>` +
      `<path d="${stripes}" stroke="#A9CBEA" stroke-width="${n(w * 0.9)}"/>` +
      `<path d="M100 181 L94 170 M140 181 L146 170" stroke="${green}" stroke-width="${n(w * 1.6)}" stroke-linecap="round"/>` +
      `<path d="M98 180 H142 V194 Q152 196 158 198 V240 H82 V198 Q88 196 98 194 Z" fill="${green}" ${line(ink, w * 0.4)}/>` +
      `<rect x="106" y="204" width="28" height="12" rx="2" fill="${dark}" ${line(ink, w * 0.3)}/>` +
      `<rect x="124" y="185" width="14" height="7" rx="1.5" fill="#FFFFFF" ${line(ink, w * 0.3)}/>` +
      `<path d="M127 188.5 H135" stroke="#7E8999" stroke-width="${n(w * 0.4)}" stroke-linecap="round"/>`,
  }
}

function jasPutih(): Art {
  return { sleeve: '#FFFFFF', body: dokter().body }
}

function petugas(): Art {
  const vest = '#7A2E3B'
  return {
    sleeve: '#FFFFFF',
    body: (ink, w) =>
      `<rect ${FILL} fill="#FFFFFF"/>` +
      `<path d="M20 140 H104 L120 206 L136 140 H220 V240 H20 Z" fill="${vest}"/>` +
      `<path d="M104 178 L120 206 L136 178" fill="none" ${line(ink, w * 0.4)}/>` +
      `<path d="M112 181 L120 185 L112 189 Z M128 181 L120 185 L128 189 Z" fill="#2B2F38" ${line(ink, w * 0.3)}/>` +
      `<path d="M106 179 Q110 200 117 206 M134 179 Q130 200 123 206" fill="none" stroke="#3E73C8" stroke-width="${n(w * 0.7)}"/>` +
      `<rect x="112" y="204" width="16" height="13" rx="2" fill="#FFFFFF" ${line(ink, w * 0.35)}/>` +
      `<rect x="112" y="204" width="16" height="4" rx="1.5" fill="#3E73C8"/>` +
      `<rect x="140" y="192" width="13" height="4" rx="1" fill="#E3B33D"/>`,
  }
}

/* Kostum Fukuoka Tahap 2 sampai 4 dan Hiroshima Tahap 8. */
function panda(): Art {
  const white = '#FAFAF7'
  const black = '#2B2B33'
  return {
    sleeve: black,
    tail: white,
    hood: (ink, w) =>
      hood(ink, w, white, {
        back: roundEars(19, black, '#4A4A55', ink, w),
        inside:
          `<ellipse cx="64" cy="118" rx="22" ry="30" fill="${black}" transform="rotate(-18 64 118)"/>` +
          `<ellipse cx="176" cy="118" rx="22" ry="30" fill="${black}" transform="rotate(18 176 118)"/>` +
          shine('M70 72 Q84 58 104 52', w),
      }),
    body: (ink, w) =>
      `<rect ${FILL} fill="${white}"/>` +
      `<path d="M20 178 Q48 196 70 186 V240 H20 Z M220 178 Q192 196 170 186 V240 H220 Z" fill="${black}"/>` +
      `<path d="M112 200 C104 192 96 202 104 208 L112 214 L120 208 C128 202 120 192 112 200 Z" fill="#7BC67E" ${line(ink, w * 0.4)}/>`,
  }
}

function mentaiko(): Art {
  const pink = '#F2777A'
  const roe = '#FFB3A8'
  const shiso = '#5DA34A'
  const spots: [number, number, number][] = [
    [58, 104, 3.4],
    [76, 80, 3],
    [100, 62, 2.8],
    [140, 62, 2.8],
    [164, 80, 3],
    [182, 104, 3.4],
    [48, 140, 3],
    [192, 140, 3],
    [120, 52, 2.6],
    [70, 168, 2.8],
    [170, 168, 2.8],
  ]
  return {
    sleeve: pink,
    hood: (ink, w) =>
      hood(ink, w, pink, {
        inside:
          dots(spots, roe) +
          `<path d="M44 96 Q60 70 90 58" fill="none" stroke="#FFFFFF" stroke-opacity=".5" stroke-width="${n(w * 1.4)}" stroke-linecap="round"/>`,
        front:
          `<path d="M120 46 C100 46 92 26 104 16 C116 18 124 30 120 46 Z" fill="${shiso}" ${line(ink, w * 0.65)}/>` +
          `<path d="M120 46 C140 46 148 26 136 16 C124 18 116 30 120 46 Z" fill="${shiso}" ${line(ink, w * 0.65)}/>` +
          `<path d="M120 44 L106 22 M120 44 L134 22" stroke="#3E7A31" stroke-width="${n(w * 0.45)}" stroke-linecap="round"/>`,
      }),
    body: (ink, w) =>
      `<rect ${FILL} fill="${pink}"/>` +
      dots(
        [
          [56, 196, 3],
          [82, 212, 2.8],
          [158, 212, 2.8],
          [184, 196, 3],
          [120, 226, 2.6],
        ],
        roe,
      ) +
      `<rect x="20" y="184" width="200" height="7" fill="#FFFFFF"/>` +
      `<path d="M20 184 H220 M20 191 H220" stroke="${ink}" stroke-width="${n(w * 0.35)}"/>`,
  }
}

function taiyaki(): Art {
  const crust = '#D99A45'
  const dark = '#B57635'
  const bean = '#6E3B2A'
  const scales = [96, 120, 144]
    .map(
      (x) =>
        `<path d="M${x - 12} 168 Q${x} 156 ${x + 12} 168" fill="none" stroke="${dark}" stroke-width="${n(2.4)}" stroke-linecap="round"/>`,
    )
    .join('')
  return {
    sleeve: crust,
    tail: dark,
    hood: (ink, w) =>
      hood(ink, w, crust, {
        back:
          `<path d="M84 52 Q104 14 132 18 Q150 24 158 50 Z" fill="${crust}" ${line(ink, w)}/>` +
          `<path d="M100 44 L110 26 M118 42 L124 22 M136 42 L140 26" stroke="${dark}" stroke-width="${n(w * 0.7)}" stroke-linecap="round"/>`,
        inside:
          scales +
          `<path d="M58 72 Q70 60 84 56 M156 56 Q170 60 182 72" fill="none" stroke="${dark}" stroke-width="${n(w * 0.9)}" stroke-linecap="round"/>` +
          shine('M60 100 Q66 84 80 74', w),
        front:
          `<circle cx="62" cy="96" r="9" fill="#FFFFFF" ${line(ink, w * 0.6)}/>` +
          `<circle cx="64" cy="97" r="4.6" fill="#2B2427"/>` +
          `<circle cx="62.5" cy="95" r="1.6" fill="#FFFFFF"/>`,
      }),
    body: (_ink, w) =>
      `<rect ${FILL} fill="${crust}"/>` +
      `<path d="M60 196 Q72 186 84 196 M96 208 Q108 198 120 208 M132 196 Q144 186 156 196 M168 208 Q180 198 192 208" fill="none" stroke="${dark}" stroke-width="${n(w * 0.8)}" stroke-linecap="round"/>` +
      `<path d="M108 222 Q120 214 132 222 Q120 230 108 222 Z" fill="${bean}"/>`,
  }
}

function usagi(): Art {
  const white = '#FFFFFF'
  const pink = '#F6B6C8'
  return {
    sleeve: white,
    tail: white,
    hood: (ink, w) =>
      hood(ink, w, white, {
        back: [
          [94, -10],
          [146, 10],
        ]
          .map(
            ([x, tilt]) =>
              `<g transform="rotate(${tilt} ${x} 60)">` +
              `<ellipse cx="${x}" cy="28" rx="15" ry="36" fill="${white}" ${line(ink, w)}/>` +
              `<ellipse cx="${x}" cy="32" rx="7.5" ry="25" fill="${pink}"/></g>`,
          )
          .join(''),
        inside:
          `<ellipse cx="54" cy="150" rx="10" ry="7" fill="${pink}" opacity=".7"/>` +
          `<ellipse cx="186" cy="150" rx="10" ry="7" fill="${pink}" opacity=".7"/>` +
          `<path d="M42 166 Q60 184 82 186 M198 166 Q180 184 158 186" fill="none" stroke="#E8ECF2" stroke-width="${n(w * 1.4)}" stroke-linecap="round"/>`,
      }),
    body: (ink, w) =>
      `<rect ${FILL} fill="${white}"/>` +
      `<path d="M120 190 C104 176 92 196 108 200 Z M120 190 C136 176 148 196 132 200 Z" fill="${pink}" ${line(ink, w * 0.55)}/>` +
      `<circle cx="120" cy="191" r="4.6" fill="${pink}" ${line(ink, w * 0.55)}/>`,
  }
}

function dango(): Art {
  const stick = '#C89B63'
  const balls: [number, number, string][] = [
    [104, 46, '#F5A3B5'],
    [120, 30, '#FFFDF6'],
    [136, 14, '#9ACD7A'],
  ]
  const kimono = '#8FC4A1'
  return {
    sleeve: kimono,
    crown: (ink, w) =>
      `<path d="M88 64 L150 -2" stroke="${ink}" stroke-width="${n(w * 2.4)}" stroke-linecap="round"/>` +
      `<path d="M88 64 L150 -2" stroke="${stick}" stroke-width="${n(w * 1.2)}" stroke-linecap="round"/>` +
      balls
        .map(
          ([x, y, fill]) =>
            `<circle cx="${x}" cy="${y}" r="13" fill="${fill}" ${line(ink, w * 0.8)}/>`,
        )
        .join('') +
      shine('M98 40 Q100 36 104 35', w),
    body: (ink, w) =>
      `<rect ${FILL} fill="${kimono}"/>` +
      `<path d="M96 178 L120 204 L144 178" fill="none" stroke="#FFFDF6" stroke-width="${n(w * 2.6)}" stroke-linejoin="round"/>` +
      `<rect x="20" y="206" width="200" height="10" fill="#F5A3B5"/>` +
      `<path d="M20 206 H220 M20 216 H220" stroke="${ink}" stroke-width="${n(w * 0.35)}"/>` +
      dots(
        [
          [104, 211, 3],
          [120, 211, 3],
          [136, 211, 3],
        ],
        '#FFFDF6',
      ),
  }
}

function kappa(): Art {
  const green = '#6FBF73'
  const dark = '#3F8A4E'
  const plate = '#EEF3E6'
  const belly = '#F2D675'
  const fringe = Array.from({ length: 9 }, (_, i) => {
    const x = 56 + i * 16
    return `<path d="M${x - 8} 70 Q${x} 92 ${x + 8} 70" fill="${dark}"/>`
  }).join('')
  return {
    sleeve: green,
    tail: green,
    hood: (ink, w) =>
      hood(ink, w, green, {
        inside:
          `<path d="M40 76 Q120 34 200 76 V66 H40 Z" fill="${dark}"/>` +
          fringe +
          shine('M56 112 Q60 98 70 90', w),
        front:
          `<ellipse cx="120" cy="40" rx="34" ry="11" fill="${plate}" ${line(ink, w * 0.8)}/>` +
          `<ellipse cx="120" cy="38" rx="22" ry="5.5" fill="#FFFFFF" opacity=".8"/>`,
      }),
    body: (ink, w) =>
      `<rect ${FILL} fill="${green}"/>` +
      `<ellipse cx="120" cy="208" rx="34" ry="30" fill="${belly}" ${line(ink, w * 0.4)}/>` +
      `<path d="M98 196 H142 M96 210 H144 M100 224 H140" stroke="#D9B84F" stroke-width="${n(w * 0.7)}" stroke-linecap="round"/>`,
  }
}

function koi(): Art {
  const white = '#FFFBF5'
  const red = '#E8553B'
  const fin = '#F7C1AE'
  return {
    sleeve: white,
    tail: red,
    hood: (ink, w) =>
      hood(ink, w, white, {
        back:
          `<path d="M40 112 Q8 96 14 134 Q26 132 42 130 Z" fill="${fin}" ${line(ink, w * 0.8)}/>` +
          `<path d="M200 112 Q232 96 226 134 Q214 132 198 130 Z" fill="${fin}" ${line(ink, w * 0.8)}/>`,
        inside:
          `<path d="M70 40 C96 30 130 34 150 46 C136 66 98 72 72 62 Z" fill="${red}"/>` +
          `<path d="M168 92 C190 98 200 120 196 140 C180 132 168 116 168 92 Z" fill="${red}"/>` +
          `<path d="M44 150 C58 156 66 172 62 182 C50 176 42 164 44 150 Z" fill="${red}"/>` +
          shine('M50 110 Q54 94 64 84', w),
      }),
    body: (_ink, w) =>
      `<rect ${FILL} fill="${white}"/>` +
      `<path d="M28 186 C54 180 76 196 72 216 C52 222 30 208 28 186 Z" fill="${red}"/>` +
      `<path d="M150 200 C172 192 200 200 208 222 C186 230 160 222 150 200 Z" fill="${red}"/>` +
      `<path d="M104 198 Q120 190 136 198" fill="none" stroke="#F0D6C8" stroke-width="${n(w * 0.8)}" stroke-linecap="round"/>`,
  }
}

function chochin(): Art {
  const red = '#D9363E'
  const rib = '#B02A31'
  const black = '#2A2A30'
  const ribs = [70, 96, 152, 178]
    .map(
      (y) =>
        `<path d="M28 ${y} Q120 ${y + 14} 212 ${y}" fill="none" stroke="${rib}" stroke-width="${n(2.2)}"/>`,
    )
    .join('')
  return {
    sleeve: red,
    tail: black,
    hood: (ink, w) =>
      hood(ink, w, red, {
        outer: EGG,
        inside: ribs + shine('M46 112 Q48 92 60 78', w),
        front:
          `<rect x="88" y="20" width="64" height="14" rx="4" fill="${black}" ${line(ink, w * 0.6)}/>` +
          `<path d="M120 20 V8" stroke="${black}" stroke-width="${n(w * 1.2)}" stroke-linecap="round"/>` +
          `<circle cx="120" cy="7" r="4" fill="${black}"/>`,
      }),
    body: (ink, w) =>
      `<rect ${FILL} fill="${red}"/>` +
      `<path d="M20 192 Q120 204 220 192 M20 220 Q120 232 220 220" fill="none" stroke="${rib}" stroke-width="${n(w * 0.7)}"/>` +
      `<circle cx="120" cy="204" r="11" fill="#FFF4E0" ${line(ink, w * 0.4)}/>` +
      pawMon(120, 204.5, 13, red) +
      `<rect x="20" y="230" width="200" height="10" fill="${black}"/>`,
  }
}

function lebah(): Art {
  const yellow = '#F6C744'
  const black = '#2E2A26'
  const wing = '#EAF4FF'
  return {
    sleeve: yellow,
    tail: black,
    hood: (ink, w) =>
      hood(ink, w, yellow, {
        back:
          `<path d="M100 50 Q90 26 76 16 M140 50 Q150 26 164 16" fill="none" stroke="${ink}" stroke-width="${n(w * 1.1)}" stroke-linecap="round"/>` +
          `<circle cx="74" cy="14" r="7" fill="${black}"/><circle cx="166" cy="14" r="7" fill="${black}"/>`,
        inside:
          `<path d="M30 74 Q120 40 210 74 V92 Q120 60 30 92 Z" fill="${black}"/>` +
          `<path d="M30 160 Q120 140 210 160 V178 Q120 160 30 178 Z" fill="${black}"/>` +
          shine('M48 118 Q52 104 60 96', w),
      }),
    body: (ink, w) =>
      `<rect ${FILL} fill="${yellow}"/>` +
      `<rect x="20" y="196" width="200" height="12" fill="${black}"/>` +
      `<rect x="20" y="222" width="200" height="12" fill="${black}"/>` +
      `<ellipse cx="54" cy="192" rx="20" ry="11" fill="${wing}" ${line(ink, w * 0.5)} transform="rotate(-24 54 192)"/>` +
      `<ellipse cx="186" cy="192" rx="20" ry="11" fill="${wing}" ${line(ink, w * 0.5)} transform="rotate(24 186 192)"/>`,
  }
}

function kuma(): Art {
  const brown = '#8A5A3B'
  const inner = '#C99773'
  const cream = '#E8CFAE'
  return {
    sleeve: brown,
    tail: brown,
    hood: (ink, w) =>
      hood(ink, w, brown, {
        back: roundEars(20, brown, inner, ink, w, 56),
        inside:
          `<ellipse cx="120" cy="188" rx="80" ry="26" fill="${cream}"/>` +
          shine('M64 80 Q78 62 100 54', w),
      }),
    body: (ink, w) =>
      `<rect ${FILL} fill="${brown}"/>` +
      `<ellipse cx="120" cy="208" rx="30" ry="26" fill="${cream}" ${line(ink, w * 0.35)}/>` +
      `<path d="M106 186 Q120 196 134 186 L130 200 Q120 206 110 200 Z" fill="#F5B83D" ${line(ink, w * 0.45)}/>`,
  }
}

function tako(): Art {
  const red = '#EE6B5B'
  const sucker = '#FFC2B4'
  const outer =
    'M30 140 C24 70 66 18 120 18 C174 18 216 70 210 140 C206 178 176 192 120 192 C64 192 34 178 30 140 Z'
  return {
    sleeve: red,
    tail: red,
    hood: (ink, w) =>
      hood(ink, w, red, {
        outer,
        inside:
          dots(
            [
              [48, 150, 5],
              [192, 150, 5],
              [56, 172, 4],
              [184, 172, 4],
              [86, 44, 4.5],
              [154, 44, 4.5],
              [120, 34, 3.6],
            ],
            sucker,
          ) + shine('M52 92 Q60 64 82 46', w),
        front:
          `<path d="M60 64 Q120 50 180 64" fill="none" stroke="${ink}" stroke-width="${n(w * 4.4)}" stroke-linecap="round"/>` +
          `<path d="M60 64 Q120 50 180 64" fill="none" stroke="#FFFFFF" stroke-width="${n(w * 3)}" stroke-linecap="round"/>` +
          `<path d="M60 64 Q120 50 180 64" fill="none" stroke="#3E57B0" stroke-width="${n(w * 1)}" stroke-dasharray="6 6" stroke-linecap="round"/>`,
      }),
    body: (_ink, w) =>
      `<rect ${FILL} fill="${red}"/>` +
      `<path d="M20 214 Q36 230 52 214 Q68 230 84 214 Q100 230 116 214 Q132 230 148 214 Q164 230 180 214 Q196 230 212 214" fill="none" stroke="${sucker}" stroke-width="${n(w * 1.2)}" stroke-linecap="round"/>` +
      dots(
        [
          [72, 196, 3.4],
          [120, 200, 3.4],
          [168, 196, 3.4],
        ],
        sucker,
      ),
  }
}

function sushi(): Art {
  const salmon = '#F59A6B'
  const fat = '#FFE1CF'
  const rice = '#FFFDF7'
  const nori = '#24392B'
  return {
    sleeve: rice,
    hood: (ink, w) =>
      hood(ink, w, rice, {
        inside:
          `<path d="M24 116 C24 64 70 30 120 30 C170 30 216 64 216 116 C190 96 160 90 120 90 C80 90 50 96 24 116 Z" fill="${salmon}"/>` +
          `<path d="M54 58 Q76 74 70 100 M94 38 Q112 58 106 90 M140 38 Q156 58 150 90 M182 58 Q170 76 172 100" fill="none" stroke="${fat}" stroke-width="${n(w * 1.4)}" stroke-linecap="round"/>` +
          dots(
            [
              [50, 150, 2.2],
              [64, 166, 2.2],
              [186, 152, 2.2],
              [176, 170, 2.2],
            ],
            '#EDE6D6',
          ),
      }),
    body: (ink, w) =>
      `<rect ${FILL} fill="${rice}"/>` +
      `<rect x="96" y="178" width="48" height="62" fill="${nori}"/>` +
      `<path d="M96 178 V240 M144 178 V240" stroke="${ink}" stroke-width="${n(w * 0.4)}"/>` +
      dots(
        [
          [62, 200, 2.2],
          [178, 206, 2.2],
          [72, 222, 2.2],
        ],
        '#EDE6D6',
      ),
  }
}

const OUTFIT_ART: Record<WearableOutfit, () => Art> = {
  jas,
  seragam,
  kemeja,
  celemek,
  'jas-putih': jasPutih,
  petugas,
}

/* ---------- Okayama ---------- */

function peach(cx: number, cy: number, r: number, ink: string, w: number) {
  return (
    `<path d="M${cx} ${n(cy + r)} C${n(cx - r * 1.2)} ${n(cy + r * 0.6)} ${n(cx - r * 1.1)} ${n(cy - r * 0.9)} ${cx} ${n(cy - r * 0.6)} C${n(cx + r * 1.1)} ${n(cy - r * 0.9)} ${n(cx + r * 1.2)} ${n(cy + r * 0.6)} ${cx} ${n(cy + r)} Z" fill="#FFB3BE" ${line(ink, w * 0.6)}/>` +
    `<path d="M${cx} ${n(cy - r * 0.55)} Q${n(cx - r * 0.25)} ${cy} ${cx} ${n(cy + r * 0.85)}" fill="none" stroke="#F0899B" stroke-width="${n(w * 0.5)}" stroke-linecap="round"/>` +
    `<ellipse cx="${n(cx + r * 0.55)}" cy="${n(cy - r * 0.75)}" rx="${n(r * 0.5)}" ry="${n(r * 0.22)}" transform="rotate(-25 ${n(cx + r * 0.55)} ${n(cy - r * 0.75)})" fill="#6BB35A" ${line(ink, w * 0.45)}/>`
  )
}

function momotaro(): Art {
  const white = '#FFFFFF'
  const vest = '#3E73C8'
  return {
    sleeve: '#F4E7CF',
    crown: (ink, w) =>
      `<path d="M46 86 Q120 66 194 86 L194 98 Q120 80 46 98 Z" fill="${white}" ${line(ink, w * 0.8)}/>` +
      `<path d="M188 92 L206 84 L204 104 Z" fill="${white}" ${line(ink, w * 0.6)}/>` +
      peach(120, 80, 13, ink, w),
    body: (ink, w) =>
      `<rect ${FILL} fill="#F4E7CF"/>` +
      `<path d="M20 178 H96 L104 240 H20 Z M220 178 H144 L136 240 H220 Z" fill="${vest}"/>` +
      `<path d="M96 178 L104 240 M144 178 L136 240" stroke="${ink}" stroke-width="${n(w * 0.45)}"/>` +
      peach(60, 206, 10, ink, w) +
      `<path d="M20 222 H220" stroke="#C9A54A" stroke-width="${n(w * 1.2)}"/>`,
  }
}

function momo(): Art {
  const pink = '#FFB8C3'
  const deep = '#F0899B'
  return {
    sleeve: pink,
    hood: (ink, w) =>
      hood(ink, w, pink, {
        outer: EGG,
        inside:
          `<path d="M120 30 Q104 80 120 130" fill="none" stroke="${deep}" stroke-width="${n(w * 0.9)}" stroke-linecap="round"/>` +
          `<ellipse cx="62" cy="150" rx="18" ry="12" fill="${deep}" opacity=".45"/><ellipse cx="178" cy="150" rx="18" ry="12" fill="${deep}" opacity=".45"/>` +
          shine('M58 90 Q70 62 98 46', w),
        front:
          `<path d="M120 32 Q118 18 124 8" fill="none" stroke="#7A5233" stroke-width="${n(w * 0.9)}" stroke-linecap="round"/>` +
          `<path d="M124 20 C136 6 160 10 164 20 C150 30 132 30 124 20 Z" fill="#6BB35A" ${line(ink, w * 0.6)}/>` +
          `<path d="M118 22 C106 10 86 14 84 24 C96 32 112 30 118 22 Z" fill="#82C46E" ${line(ink, w * 0.6)}/>`,
      }),
    body: (_ink, w) =>
      `<rect ${FILL} fill="${pink}"/>` +
      `<path d="M120 178 Q112 210 120 240" fill="none" stroke="${deep}" stroke-width="${n(w * 0.7)}"/>`,
  }
}

function kiji(): Art {
  const green = '#2F8F6B'
  const red = '#E5484D'
  const brown = '#A0703F'
  return {
    sleeve: brown,
    tail: brown,
    hood: (ink, w) =>
      hood(ink, w, green, {
        inside:
          `<path d="M50 100 Q60 80 82 92 Q72 104 50 100 Z M190 100 Q180 80 158 92 Q168 104 190 100 Z" fill="${red}"/>` +
          shine('M62 74 Q78 58 102 52', w),
        front:
          `<path d="M112 44 Q104 20 118 6 Q124 24 120 44 Z" fill="${green}" ${line(ink, w * 0.6)}/>` +
          `<path d="M120 44 Q126 22 144 14 Q138 34 126 46 Z" fill="#3FA77E" ${line(ink, w * 0.6)}/>` +
          `<path d="M108 168 L120 184 L132 168 Z" fill="#F5B83D" ${line(ink, w * 0.6)}/>`,
      }),
    body: (_ink, w) =>
      `<rect ${FILL} fill="${brown}"/>` +
      `<path d="M20 178 Q120 198 220 178 V196 Q120 214 20 196 Z" fill="${green}"/>` +
      [70, 100, 140, 170]
        .map(
          (x) =>
            `<path d="M${x - 8} 220 Q${x} 212 ${x + 8} 220" fill="none" stroke="#7A522C" stroke-width="${n(w * 0.6)}" stroke-linecap="round"/>`,
        )
        .join(''),
  }
}

function inu(): Art {
  const tan = '#D9A066'
  const cream = '#F6E3C6'
  const ear = '#8A5A3B'
  return {
    sleeve: tan,
    tail: tan,
    hood: (ink, w) =>
      hood(ink, w, tan, {
        back: mirror(
          `<path d="M52 70 Q20 80 26 140 Q40 154 56 132 Q62 100 70 78 Z" fill="${ear}" ${line(ink, w)}/>`,
        ),
        inside:
          `<ellipse cx="120" cy="186" rx="70" ry="22" fill="${cream}"/>` +
          shine('M64 78 Q80 60 102 54', w),
        front: `<ellipse cx="120" cy="40" rx="16" ry="9" fill="${cream}"/>`,
      }),
    body: (ink, w) =>
      `<rect ${FILL} fill="${tan}"/>` +
      `<path d="M78 180 Q120 194 162 180" fill="none" stroke="#E5484D" stroke-width="${n(w * 2.4)}" stroke-linecap="round"/>` +
      `<circle cx="120" cy="196" r="7" fill="#F5B83D" ${line(ink, w * 0.5)}/>` +
      `<ellipse cx="120" cy="222" rx="28" ry="16" fill="${cream}"/>`,
  }
}

function saru(): Art {
  const brown = '#9B6A45'
  const face = '#F2B8A0'
  return {
    sleeve: brown,
    tail: brown,
    hood: (ink, w) =>
      hood(ink, w, brown, {
        back: mirror(
          `<circle cx="40" cy="122" r="18" fill="${face}" ${line(ink, w)}/><circle cx="42" cy="122" r="9" fill="#E59B85"/>`,
        ),
        inside:
          `<path d="M120 52 C104 52 98 64 104 74 C112 70 128 70 136 74 C142 64 136 52 120 52 Z" fill="${face}"/>` +
          shine('M62 80 Q76 62 98 56', w),
      }),
    body: (ink, w) =>
      `<rect ${FILL} fill="${brown}"/>` +
      `<ellipse cx="120" cy="214" rx="32" ry="26" fill="${face}" ${line(ink, w * 0.35)}/>` +
      `<path d="M76 186 Q66 196 70 210" fill="none" stroke="#7A4F31" stroke-width="${n(w * 0.7)}" stroke-linecap="round"/>`,
  }
}

function oni(): Art {
  const redFill = '#E5484D'
  const yellow = '#F5C842'
  return {
    sleeve: redFill,
    crown: (ink, w) =>
      `<path d="M74 72 Q60 70 52 92 Q120 70 188 92 Q180 70 166 72 Q150 54 120 54 Q90 54 74 72 Z" fill="#3B3340" ${line(ink, w * 0.8)}/>` +
      mirror(
        `<path d="M80 62 Q76 34 88 20 Q96 40 96 60 Z" fill="${yellow}" ${line(ink, w * 0.7)}/><path d="M80 48 Q86 46 92 50" fill="none" stroke="#D9A72D" stroke-width="${n(w * 0.5)}"/>`,
      ),
    body: (ink, w) =>
      `<rect ${FILL} fill="${yellow}"/>` +
      [40, 72, 104, 136, 168, 200]
        .map(
          (x) =>
            `<path d="M${x} 178 Q${x + 8} 196 ${x - 2} 214 L${x + 10} 214 Q${x + 18} 196 ${x + 10} 178 Z" fill="#2B2B33"/>`,
        )
        .join('') +
      `<path d="M20 222 H220 V240 H20 Z" fill="${redFill}"/>` +
      `<path d="M20 222 H220" stroke="${ink}" stroke-width="${n(w * 0.45)}"/>`,
  }
}

function anggur(): Art {
  const green = '#9FD36A'
  const dark = '#7BB24B'
  const grapes: [number, number, number][] = [
    [70, 76, 15],
    [100, 56, 15],
    [140, 56, 15],
    [170, 76, 15],
    [52, 112, 14],
    [188, 112, 14],
    [120, 44, 13],
  ]
  return {
    sleeve: green,
    hood: (ink, w) =>
      hood(ink, w, green, {
        inside: grapes
          .map(
            ([x, y, r]) =>
              `<circle cx="${x}" cy="${y}" r="${r}" fill="${dark}" ${line(ink, w * 0.4)}/><circle cx="${x - 4}" cy="${y - 5}" r="${n(r * 0.28)}" fill="#E7F7C9"/>`,
          )
          .join(''),
        front:
          `<path d="M120 32 Q122 16 130 8" fill="none" stroke="#7A5233" stroke-width="${n(w * 0.9)}" stroke-linecap="round"/>` +
          `<path d="M128 14 C142 2 166 8 168 22 C152 28 136 26 128 14 Z" fill="#5DA34A" ${line(ink, w * 0.6)}/>`,
      }),
    body: (ink, w) =>
      `<rect ${FILL} fill="${green}"/>` +
      [
        [70, 200],
        [120, 214],
        [170, 200],
      ]
        .map(
          ([x, y]) => `<circle cx="${x}" cy="${y}" r="9" fill="${dark}" ${line(ink, w * 0.35)}/>`,
        )
        .join(''),
  }
}

function denim(): Art {
  const blue = '#3D5A8A'
  const light = '#5C7DB3'
  const stitch = '#E9B949'
  return {
    sleeve: '#F7F2E8',
    crown: (ink, w) =>
      `<path d="M58 80 Q60 44 120 42 Q180 44 182 80 Z" fill="${blue}" ${line(ink, w * 0.8)}/>` +
      `<path d="M120 42 V80" stroke="${light}" stroke-width="${n(w * 0.6)}"/>` +
      `<path d="M176 76 Q206 78 214 90 Q190 92 174 86 Z" fill="${blue}" ${line(ink, w * 0.7)}/>` +
      stitches('M62 76 Q120 70 178 76', stitch, w) +
      `<circle cx="120" cy="44" r="4" fill="${light}"/>`,
    body: (ink, w) =>
      `<rect ${FILL} fill="#F7F2E8"/>` +
      `<path d="M70 190 H170 V240 H70 Z" fill="${blue}" ${line(ink, w * 0.45)}/>` +
      `<path d="M74 190 L64 176 M166 190 L176 176" stroke="${blue}" stroke-width="${n(w * 2.2)}" stroke-linecap="round"/>` +
      `<rect x="100" y="200" width="40" height="22" rx="3" fill="${light}" ${line(ink, w * 0.35)}/>` +
      stitches('M104 204 H136', stitch, w) +
      `<circle cx="80" cy="196" r="3" fill="${stitch}"/><circle cx="160" cy="196" r="3" fill="${stitch}"/>`,
  }
}

function tsuru(): Art {
  const white = '#FFFFFF'
  const black = '#2B2B33'
  const red = '#E5484D'
  return {
    sleeve: white,
    tail: black,
    hood: (ink, w) =>
      hood(ink, w, white, {
        inside: `<path d="M44 150 Q56 178 84 186 M196 150 Q184 178 156 186" fill="none" stroke="${black}" stroke-width="${n(w * 2.2)}" stroke-linecap="round"/>`,
        front:
          `<ellipse cx="120" cy="44" rx="18" ry="11" fill="${red}" ${line(ink, w * 0.6)}/>` +
          `<path d="M108 168 L120 196 L132 168 Z" fill="#E9B949" ${line(ink, w * 0.6)}/>`,
      }),
    body: (_ink, w) =>
      `<rect ${FILL} fill="${white}"/>` +
      `<path d="M20 214 Q60 196 90 214 Q60 232 20 222 Z M220 214 Q180 196 150 214 Q180 232 220 222 Z" fill="${black}"/>` +
      `<path d="M96 178 L120 200 L144 178" fill="none" stroke="#D9DEE5" stroke-width="${n(w * 0.8)}"/>`,
  }
}

function matahari(): Art {
  const sun = '#FFC93C'
  const ray = '#FF9F2E'
  const rays = Array.from({ length: 12 }, (_, i) => {
    const a = (i * 30 * Math.PI) / 180
    const x = 120 + 104 * Math.cos(a)
    const y = 118 + 92 * Math.sin(a)
    const x2 = 120 + 80 * Math.cos(a - 0.14)
    const y2 = 118 + 72 * Math.sin(a - 0.14)
    const x3 = 120 + 80 * Math.cos(a + 0.14)
    const y3 = 118 + 72 * Math.sin(a + 0.14)
    return `M${n(x)} ${n(y)} L${n(x2)} ${n(y2)} L${n(x3)} ${n(y3)} Z`
  }).join(' ')
  return {
    sleeve: sun,
    hood: (ink, w) =>
      hood(ink, w, sun, {
        back: `<path d="${rays}" fill="${ray}" ${line(ink, w * 0.7)}/>`,
        inside: shine('M58 92 Q70 64 98 50', w),
      }),
    body: (ink, w) =>
      `<rect ${FILL} fill="${sun}"/>` +
      `<circle cx="120" cy="208" r="13" fill="${ray}" ${line(ink, w * 0.45)}/>` +
      `<path d="M20 230 H220" stroke="${ray}" stroke-width="${n(w * 1.4)}"/>`,
  }
}

function awan(): Art {
  const white = '#FFFFFF'
  const shade = '#DCE7F5'
  const puffs: [number, number, number][] = [
    [60, 96, 30],
    [90, 62, 30],
    [130, 52, 32],
    [168, 70, 30],
    [190, 108, 28],
    [44, 138, 26],
    [196, 146, 24],
  ]
  const cloud = puffs.map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}"/>`).join('')
  return {
    sleeve: white,
    hood: (ink, w) =>
      hood(ink, w, white, {
        custom:
          `<g fill="${ink}" transform="translate(0 0)">${puffs.map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${n(r + w)}"/>`).join('')}<ellipse cx="120" cy="140" rx="${n(80 + w)}" ry="${n(52 + w)}"/></g>` +
          `<g fill="${white}">${cloud}<ellipse cx="120" cy="140" rx="80" ry="52"/></g>` +
          `<path d="M150 64 Q170 60 182 76" fill="none" stroke="${shade}" stroke-width="${n(w * 1.4)}" stroke-linecap="round"/>`,
        front: `<path d="M98 34 Q102 46 98 52 Q94 46 98 34 Z M146 28 Q150 40 146 46 Q142 40 146 28 Z" fill="#7CC4F2"/>`,
      }),
    body: (ink, w) =>
      `<rect ${FILL} fill="${white}"/>` +
      `<path d="M60 206 Q72 192 86 204 Q100 194 110 208 Q96 220 74 218 Q56 220 60 206 Z" fill="${shade}"/>` +
      `<path d="M140 222 L150 202 L146 214 L158 212 L148 232 L152 220 Z" fill="#F5C842" ${line(ink, w * 0.4)}/>`,
  }
}

function pelangi(): Art {
  const colors = ['#E5484D', '#FF9F2E', '#F5C842', '#5DB85C', '#3E9BE0', '#7A62D9']
  return {
    sleeve: '#FFFFFF',
    crown: (ink, w) =>
      colors
        .map(
          (c, i) =>
            `<path d="M${40 + i * 7} 92 Q120 ${8 + i * 7} ${200 - i * 7} 92" fill="none" stroke="${c}" stroke-width="7" stroke-linecap="round"/>`,
        )
        .join('') +
      `<path d="M40 92 Q120 8 200 92" fill="none" ${line(ink, w * 0.5)}/>` +
      `<circle cx="38" cy="96" r="12" fill="#FFFFFF" ${line(ink, w * 0.6)}/><circle cx="202" cy="96" r="12" fill="#FFFFFF" ${line(ink, w * 0.6)}/>`,
    body: (ink, w) =>
      `<rect ${FILL} fill="#FFFFFF"/>` +
      colors
        .map((c, i) => `<rect x="20" y="${186 + i * 9}" width="200" height="9" fill="${c}"/>`)
        .join('') +
      `<path d="M20 186 H220" stroke="${ink}" stroke-width="${n(w * 0.4)}"/>`,
  }
}

function semangka(): Art {
  const green = '#3E9B4F'
  const stripe = '#2A7239'
  const flesh = '#F2545B'
  return {
    sleeve: green,
    hood: (ink, w) =>
      hood(ink, w, green, {
        inside:
          [60, 90, 120, 150, 180]
            .map(
              (x) =>
                `<path d="M${x} 30 Q${x + (x - 120) * 0.2 - 10} 100 ${x} 190" fill="none" stroke="${stripe}" stroke-width="${n(w * 2)}" stroke-linecap="round"/>`,
            )
            .join('') + shine('M60 88 Q72 62 98 50', w),
        rim: '#F7F2E8',
      }),
    body: () =>
      `<rect ${FILL} fill="${flesh}"/>` +
      `<rect x="20" y="176" width="200" height="8" fill="#F7F2E8"/>` +
      dots(
        [
          [64, 204, 3.4],
          [100, 222, 3.4],
          [140, 204, 3.4],
          [178, 222, 3.4],
          [120, 196, 3],
        ],
        '#2B2B33',
      ),
  }
}

function karasu(): Art {
  const black = '#2B2B38'
  const sheen = '#4B4B66'
  return {
    sleeve: black,
    tail: black,
    hood: (ink, w) =>
      hood(ink, w, black, {
        inside:
          shine('M62 80 Q78 60 104 52', w) +
          `<path d="M150 56 Q170 66 182 90" fill="none" stroke="${sheen}" stroke-width="${n(w * 1.6)}" stroke-linecap="round"/>`,
        front:
          `<path d="M120 26 L104 46 L136 46 Z" fill="${black}" ${line(ink, w * 0.6)}/>` +
          `<path d="M104 166 L120 188 L136 166 Z" fill="#F5B83D" ${line(ink, w * 0.6)}/>`,
      }),
    body: (ink, w) =>
      `<rect ${FILL} fill="${black}"/>` +
      `<path d="M20 196 Q50 186 74 200 Q50 214 20 210 Z M220 196 Q190 186 166 200 Q190 214 220 210 Z" fill="${sheen}"/>` +
      `<circle cx="120" cy="208" r="6" fill="#E9B949" ${line(ink, w * 0.4)}/>`,
  }
}

function kura(): Art {
  const shell = '#6BA544'
  const plate = '#8BC25E'
  const skin = '#C9DD8F'
  const cells: [number, number][] = [
    [120, 66],
    [84, 92],
    [156, 92],
    [60, 132],
    [180, 132],
  ]
  const hexes = cells
    .map(
      ([x, y]) =>
        `<path d="M${x - 16} ${y} L${x - 8} ${y - 14} L${x + 8} ${y - 14} L${x + 16} ${y} L${x + 8} ${y + 14} L${x - 8} ${y + 14} Z" fill="${plate}" stroke="#4E7F31" stroke-width="2.4"/>`,
    )
    .join('')
  return {
    sleeve: skin,
    hood: (ink, w) => hood(ink, w, shell, { inside: hexes, rim: '#E9D9A6' }),
    body: (ink, w) =>
      `<rect ${FILL} fill="${skin}"/>` +
      `<path d="M74 182 H166 V236 Q120 246 74 236 Z" fill="#F0E2A8" ${line(ink, w * 0.45)}/>` +
      `<path d="M74 200 H166 M74 218 H166 M120 182 V240" stroke="#C9B676" stroke-width="${n(w * 0.5)}"/>`,
  }
}

function pemadam(): Art {
  const redFill = '#D7373D'
  const navy = '#2C3A5A'
  const gold = '#E9B949'
  return {
    sleeve: navy,
    crown: (ink, w) =>
      `<path d="M44 92 Q42 40 120 34 Q198 40 196 92 Z" fill="${redFill}" ${line(ink, w)}/>` +
      `<path d="M30 92 Q120 82 210 92 Q212 100 200 102 Q120 92 40 102 Q28 100 30 92 Z" fill="${redFill}" ${line(ink, w * 0.8)}/>` +
      `<path d="M120 34 V90" stroke="#B02A2F" stroke-width="${n(w * 1.6)}"/>` +
      `<path d="M120 52 L132 60 L128 74 L112 74 L108 60 Z" fill="${gold}" ${line(ink, w * 0.5)}/>`,
    body: (_ink, w) =>
      `<rect ${FILL} fill="${navy}"/>` +
      `<rect x="20" y="206" width="200" height="8" fill="${gold}"/>` +
      `<rect x="20" y="222" width="200" height="8" fill="#C9D1DC"/>` +
      `<path d="M120 178 V240" stroke="#1E283F" stroke-width="${n(w * 0.6)}"/>`,
  }
}

function polisi(): Art {
  const navy = '#24345C'
  const blue = '#4A6BC2'
  const gold = '#E9B949'
  return {
    sleeve: blue,
    crown: (ink, w) =>
      `<path d="M58 72 Q60 34 120 30 Q180 34 182 72 Z" fill="${navy}" ${line(ink, w * 0.8)}/>` +
      `<rect x="56" y="66" width="128" height="14" rx="4" fill="#1A2440" ${line(ink, w * 0.6)}/>` +
      `<path d="M70 80 Q120 104 170 80 Q150 92 120 92 Q90 92 70 80 Z" fill="#1A2440" ${line(ink, w * 0.6)}/>` +
      star(120, 50, 10, gold),
    body: (_ink, w) =>
      `<rect ${FILL} fill="${blue}"/>` +
      `<path d="M102 178 L120 198 L138 178" fill="none" stroke="${navy}" stroke-width="${n(w * 1.2)}"/>` +
      `<path d="M120 198 V240" stroke="${navy}" stroke-width="${n(w * 1.6)}"/>` +
      star(84, 206, 8, gold) +
      `<rect x="20" y="224" width="200" height="10" fill="${navy}"/>`,
  }
}

function pilot(): Art {
  const navy = '#22304F'
  const white = '#FFFFFF'
  const gold = '#E9B949'
  return {
    sleeve: navy,
    crown: (ink, w) =>
      `<path d="M50 72 Q52 38 120 32 Q188 38 190 72 Z" fill="${white}" ${line(ink, w * 0.8)}/>` +
      `<rect x="54" y="66" width="132" height="14" rx="4" fill="${navy}" ${line(ink, w * 0.6)}/>` +
      `<path d="M74 80 Q120 100 166 80 Z" fill="#111827" ${line(ink, w * 0.6)}/>` +
      `<path d="M96 56 Q108 48 120 56 Q132 48 144 56 L120 62 Z" fill="${gold}" ${line(ink, w * 0.4)}/>`,
    body: (ink, w) =>
      `<rect ${FILL} fill="${navy}"/>` +
      `<path d="M102 178 L120 200 L138 178 Z" fill="${white}" ${line(ink, w * 0.4)}/>` +
      `<path d="M120 196 L114 220 L120 226 L126 220 Z" fill="#111827"/>` +
      `<path d="M68 204 Q78 198 88 204 Q78 208 68 204 Z M152 204 Q162 198 172 204 Q162 208 152 204 Z" fill="${gold}"/>` +
      `<path d="M20 232 H220" stroke="${gold}" stroke-width="${n(w * 1)}"/>`,
  }
}

function yukata(): Art {
  const indigo = '#2E4A8A'
  const sash = '#F2A33A'
  return {
    sleeve: indigo,
    crown: (ink, w) =>
      `<g transform="rotate(-18 176 70)"><path d="M150 70 L176 40 L202 70 Z" fill="#F7EFE0" ${line(ink, w * 0.6)}/>` +
      `<path d="M176 40 L176 70 M163 55 L176 70 M189 55 L176 70" stroke="#C9A06B" stroke-width="${n(w * 0.4)}"/>` +
      `<circle cx="176" cy="60" r="5" fill="#E5484D"/></g>`,
    body: (ink, w) =>
      `<rect ${FILL} fill="${indigo}"/>` +
      bunga(60, 200, 14, '#FFFFFF', '#F5C842') +
      bunga(180, 228, 12, '#FFFFFF', '#F5C842') +
      `<path d="M96 178 L130 214 M144 178 L120 202" stroke="#F7EFE0" stroke-width="${n(w * 1.4)}"/>` +
      `<rect x="20" y="212" width="200" height="16" fill="${sash}"/>` +
      `<path d="M20 212 H220 M20 228 H220" stroke="${ink}" stroke-width="${n(w * 0.4)}"/>`,
  }
}

function pelukis(): Art {
  const beret = '#C2373D'
  const smock = '#F7F2E8'
  return {
    sleeve: smock,
    crown: (ink, w) =>
      `<path d="M52 78 Q40 44 110 36 Q190 30 194 66 Q188 82 120 80 Q70 82 52 78 Z" fill="${beret}" ${line(ink, w * 0.8)}/>` +
      `<path d="M126 36 Q128 24 136 22" fill="none" stroke="${ink}" stroke-width="${n(w * 0.9)}" stroke-linecap="round"/>`,
    body: (_ink, w) =>
      `<rect ${FILL} fill="${smock}"/>` +
      dots(
        [
          [62, 200, 5],
          [84, 222, 4],
          [160, 196, 5],
          [178, 220, 4],
        ],
        '#3E9BE0',
      ) +
      dots(
        [
          [104, 210, 4],
          [146, 232, 4],
        ],
        '#F5C842',
      ) +
      `<path d="M96 178 Q120 196 144 178" fill="none" stroke="${beret}" stroke-width="${n(w * 1.8)}" stroke-linecap="round"/>` +
      `<path d="M132 194 L120 188 L126 200 Z" fill="${beret}"/>`,
  }
}

function astronot(): Art {
  const white = '#F4F6FA'
  const grey = '#C5CCD8'
  const visor = '#3E73C8'
  return {
    sleeve: white,
    hood: (ink, w) =>
      hood(ink, w, white, {
        outer: EGG,
        inside:
          `<ellipse cx="120" cy="134" rx="74" ry="52" fill="none" stroke="${grey}" stroke-width="${n(w * 3)}"/>` +
          shine('M56 96 Q66 60 100 42', w),
        rim: visor,
        front: `<rect x="112" y="18" width="16" height="16" rx="4" fill="${grey}" ${line(ink, w * 0.6)}/><circle cx="120" cy="14" r="5" fill="#E5484D" ${line(ink, w * 0.5)}/>`,
      }),
    body: (ink, w) =>
      `<rect ${FILL} fill="${white}"/>` +
      `<rect x="96" y="194" width="48" height="30" rx="6" fill="${grey}" ${line(ink, w * 0.45)}/>` +
      `<circle cx="110" cy="209" r="4" fill="#E5484D"/><circle cx="130" cy="209" r="4" fill="#5DB85C"/>` +
      `<rect x="56" y="198" width="22" height="14" fill="#E5484D"/><rect x="56" y="198" width="22" height="5" fill="${visor}"/>`,
  }
}

function bajakLaut(): Art {
  const black = '#26232B'
  return {
    sleeve: '#FFFFFF',
    crown: (ink, w) =>
      `<path d="M30 84 Q60 30 120 40 Q180 30 210 84 Q120 66 30 84 Z" fill="${black}" ${line(ink, w)}/>` +
      `<path d="M38 82 Q120 64 202 82" fill="none" stroke="#E9B949" stroke-width="${n(w * 0.9)}"/>` +
      `<circle cx="120" cy="56" r="8" fill="#FFFFFF"/><path d="M112 66 L128 74 M128 66 L112 74" stroke="#FFFFFF" stroke-width="${n(w * 0.9)}" stroke-linecap="round"/>`,
    body: (ink, w) =>
      `<rect ${FILL} fill="#FFFFFF"/>` +
      [184, 202, 220]
        .map((y) => `<rect x="20" y="${y}" width="200" height="9" fill="#E5484D"/>`)
        .join('') +
      `<path d="M20 214 Q120 222 220 214" fill="none" stroke="${black}" stroke-width="${n(w * 2.4)}"/>` +
      `<rect x="110" y="208" width="20" height="14" rx="2" fill="#E9B949" ${line(ink, w * 0.4)}/>`,
  }
}

function kapten(): Art {
  const white = '#FFFFFF'
  const navy = '#22304F'
  const gold = '#E9B949'
  return {
    sleeve: white,
    crown: (ink, w) =>
      `<path d="M52 72 Q54 36 120 30 Q186 36 188 72 Z" fill="${white}" ${line(ink, w * 0.8)}/>` +
      `<rect x="56" y="66" width="128" height="14" rx="4" fill="${navy}" ${line(ink, w * 0.6)}/>` +
      `<path d="M74 80 Q120 100 166 80 Z" fill="#111827" ${line(ink, w * 0.6)}/>` +
      `<circle cx="120" cy="54" r="9" fill="none" stroke="${gold}" stroke-width="${n(w * 0.8)}"/><path d="M120 46 V62 M113 54 H127" stroke="${gold}" stroke-width="${n(w * 0.6)}"/>`,
    body: (_ink, w) =>
      `<rect ${FILL} fill="${white}"/>` +
      `<path d="M102 178 L120 198 L138 178" fill="none" stroke="${navy}" stroke-width="${n(w * 1.1)}"/>` +
      dots(
        [
          [120, 206, 3],
          [120, 220, 3],
          [120, 234, 3],
        ],
        gold,
      ) +
      `<rect x="20" y="190" width="40" height="8" fill="${gold}"/><rect x="180" y="190" width="40" height="8" fill="${gold}"/>`,
  }
}

function harimau(): Art {
  const orange = '#F28C28'
  const black = '#2B2B33'
  const cream = '#FFF1DC'
  return {
    sleeve: orange,
    tail: orange,
    hood: (ink, w) =>
      hood(ink, w, orange, {
        back: roundEars(17, orange, cream, ink, w, 60),
        inside:
          `<path d="M120 36 V58 M104 40 L110 58 M136 40 L130 58" stroke="${black}" stroke-width="${n(w * 1.8)}" stroke-linecap="round"/>` +
          mirror(
            `<path d="M42 110 L64 116 M40 136 L62 138 M46 160 L66 156" stroke="${black}" stroke-width="${n(w * 1.8)}" stroke-linecap="round"/>`,
          ) +
          `<ellipse cx="120" cy="190" rx="70" ry="22" fill="${cream}"/>`,
      }),
    body: (_ink, w) =>
      `<rect ${FILL} fill="${orange}"/>` +
      `<ellipse cx="120" cy="214" rx="30" ry="24" fill="${cream}"/>` +
      mirror(
        `<path d="M24 190 L50 196 M24 210 L48 212 M26 230 L50 226" stroke="${black}" stroke-width="${n(w * 1.8)}" stroke-linecap="round"/>`,
      ),
  }
}

const ART: Record<CostumeId, () => Art> = {
  onigiri,
  maneki,
  'jam-weker': jamWeker,
  katak,
  bebek,
  daruma,
  samurai,
  shinkansen,
  shiba,
  happi,
  sakura,
  tanuki,
  'teru-teru': teruTeru,
  pinguin,
  ramen,
  ninja,
  penyihir,
  dokter,
  koki,
  naga,
  kado,
  kitsune,
  unicorn,
  wisuda,
  raja,
  okonomiyaki,
  rusa,
  momiji,
  panda,
  mentaiko,
  taiyaki,
  usagi,
  dango,
  kappa,
  koi,
  chochin,
  lebah,
  kuma,
  tako,
  sushi,
  momotaro,
  momo,
  kiji,
  inu,
  saru,
  oni,
  anggur,
  denim,
  tsuru,
  matahari,
  awan,
  pelangi,
  semangka,
  karasu,
  kura,
  pemadam,
  polisi,
  pilot,
  yukata,
  pelukis,
  astronot,
  'bajak-laut': bajakLaut,
  kapten,
  harimau,
}

/*
 * Penampilan khas kucing tuan rumah di layar tiba. Sengaja tidak memakai kostum puzzle atau pakaian obrolan,
 * supaya keempatnya punya ciri sendiri yang tidak bisa dimiliki kucing pengguna.
 */
function kepalaStasiun(): Art {
  const navy = '#24345E'
  const gold = '#E9B949'
  const black = '#1E222B'
  return {
    sleeve: navy,
    crown: (ink, w) =>
      `<g transform="translate(120 70) scale(1.32) translate(-120 -58)">` +
      `<path d="M84 52 C78 34 92 20 120 18 C148 20 162 34 156 52 Z" fill="${navy}" ${line(ink, w * 0.9)}/>` +
      `<path d="M96 30 Q108 22 122 22" fill="none" stroke="#3B4F86" stroke-width="${n(w * 1.2)}" stroke-linecap="round"/>` +
      `<rect x="90" y="44" width="60" height="12" rx="2" fill="${black}" ${line(ink, w * 0.7)}/>` +
      `<path d="M92 50 H148" stroke="${gold}" stroke-width="${n(w * 0.9)}" stroke-dasharray="4 3"/>` +
      pawMon(120, 33, 13, gold) +
      `<path d="M86 56 Q120 72 154 56 Q120 63 86 56 Z" fill="${black}" ${line(ink, w * 0.7)}/>` +
      `<path d="M100 60 Q112 64 124 64" fill="none" stroke="#5A6272" stroke-width="${n(w * 0.7)}" stroke-linecap="round"/></g>`,
    body: (ink, w) =>
      `<rect ${FILL} fill="${navy}"/>` +
      `<path d="M104 178 L120 200 L136 178 Z" fill="#FFFFFF" ${line(ink, w * 0.4)}/>` +
      `<path d="M117 180 H123 L122 186 H118 Z M118 186 L116 198 L120 202 L124 198 L122 186 Z" fill="#B33A3A" ${line(ink, w * 0.3)}/>` +
      `<path d="M104 178 L114 206 L108 240 M136 178 L126 206 L132 240" fill="none" stroke="#1A2748" stroke-width="${n(w * 0.7)}" stroke-linejoin="round"/>` +
      dots(
        [
          [110, 214, 2.8],
          [130, 214, 2.8],
          [110, 228, 2.8],
          [130, 228, 2.8],
        ],
        gold,
      ) +
      `<path d="M138 186 Q146 198 142 210" fill="none" stroke="#C9CED6" stroke-width="${n(w * 0.45)}"/>` +
      `<rect x="137" y="208" width="11" height="6" rx="3" fill="#D8DDE4" ${line(ink, w * 0.3)}/>` +
      `<path d="M74 184 H96 M144 184 H166" stroke="${gold}" stroke-width="${n(w * 0.9)}" stroke-linecap="round"/>`,
  }
}

function kafeSantai(): Art {
  const beret = '#A4454E'
  const knit = '#ECE0CB'
  const rib = '#D3C3A6'
  const stripes = Array.from({ length: 8 }, (_, i) => `M20 ${182 + i * 8} H220`).join(' ')
  return {
    sleeve: knit,
    crown: (ink, w) =>
      `<g transform="translate(0 14) rotate(-9 124 44) translate(124 46) scale(1.15) translate(-124 -46)">` +
      `<ellipse cx="124" cy="46" rx="46" ry="15" fill="${beret}" ${line(ink, w * 0.9)}/>` +
      `<path d="M86 44 Q120 30 160 40" fill="none" stroke="#C25E66" stroke-width="${n(w * 1.1)}" stroke-linecap="round"/>` +
      `<path d="M80 50 Q124 62 168 50" fill="none" stroke="#7E3139" stroke-width="${n(w * 0.8)}" stroke-linecap="round"/>` +
      `<path d="M124 31 V24" stroke="${ink}" stroke-width="${n(w * 1.6)}" stroke-linecap="round"/>` +
      `<path d="M124 31 V24" stroke="${beret}" stroke-width="${n(w * 0.8)}" stroke-linecap="round"/></g>`,
    body: (ink, w) =>
      `<rect ${FILL} fill="#F7F4EE"/>` +
      `<path d="${stripes}" stroke="#3F5A8A" stroke-width="${n(w * 0.9)}"/>` +
      `<path d="M20 140 H108 L114 240 H20 Z M220 140 H132 L126 240 H220 Z" fill="${knit}"/>` +
      `<path d="M108 178 L114 240 M132 178 L126 240" fill="none" stroke="${rib}" stroke-width="${n(w * 2.2)}"/>` +
      `<path d="M108 178 L114 240 M132 178 L126 240" fill="none" ${line(ink, w * 0.35)}/>` +
      dots(
        [
          [104, 200, 3],
          [106, 218, 3],
        ],
        '#8C6B4A',
      ) +
      `<path d="M30 190 Q40 196 50 190 M30 206 Q40 212 50 206 M190 190 Q200 196 210 190 M190 206 Q200 212 210 206" fill="none" stroke="${rib}" stroke-width="${n(w * 0.5)}"/>` +
      `<rect x="84" y="222" width="18" height="12" rx="2" fill="${rib}" ${line(ink, w * 0.3)}/>`,
  }
}

function jurumasakYatai(): Art {
  const indigo = '#2A447C'
  const knot = 'M46 96 Q120 58 194 96'
  const spots: [number, number, number][] = [
    [64, 86, 2.2],
    [84, 77, 2.2],
    [104, 72, 2.2],
    [124, 71, 2.2],
    [144, 73, 2.2],
    [164, 79, 2.2],
    [182, 88, 2.2],
  ]
  return {
    sleeve: '#FFFFFF',
    crown: (ink, w) =>
      `<path d="${knot}" fill="none" stroke="${ink}" stroke-width="${n(w * 5.2)}" stroke-linecap="round"/>` +
      `<path d="${knot}" fill="none" stroke="${indigo}" stroke-width="${n(w * 3.6)}" stroke-linecap="round"/>` +
      dots(spots, '#FFFFFF') +
      `<path d="M52 92 C38 92 30 100 32 110 C40 106 46 104 54 104 Z" fill="${indigo}" ${line(ink, w * 0.6)}/>` +
      `<path d="M54 96 C44 104 42 118 48 126 C52 116 56 110 62 104 Z" fill="${indigo}" ${line(ink, w * 0.6)}/>` +
      `<circle cx="54" cy="96" r="6" fill="${indigo}" ${line(ink, w * 0.6)}/>` +
      dots(
        [
          [38, 104, 1.6],
          [50, 116, 1.6],
        ],
        '#FFFFFF',
      ),
    body: (ink, w) =>
      `<rect ${FILL} fill="#FFFFFF"/>` +
      `<path d="M106 178 Q120 188 134 178" fill="none" stroke="#D9DEE5" stroke-width="${n(w * 0.7)}"/>` +
      `<path d="M98 182 L104 196 M142 182 L136 196" stroke="${indigo}" stroke-width="${n(w * 1.5)}" stroke-linecap="round"/>` +
      `<path d="M74 196 H166 V240 H74 Z" fill="${indigo}" ${line(ink, w * 0.45)}/>` +
      `<path d="M74 202 H166" stroke="#1F3462" stroke-width="${n(w * 0.8)}"/>` +
      `<circle cx="120" cy="210" r="8.5" fill="#FFFFFF" ${line(ink, w * 0.35)}/>` +
      pawMon(120, 210.5, 10, indigo),
  }
}

function pelautPantai(): Art {
  const straw = '#EFCB82'
  const strawDark = '#D3A85A'
  const pink = '#F08BA8'
  const navy = '#2B3F78'
  return {
    sleeve: '#FFFFFF',
    hideEars: true,
    crown: (ink, w) =>
      `<g transform="translate(0 16)">` +
      `<ellipse cx="120" cy="58" rx="94" ry="19" fill="${straw}" ${line(ink, w * 0.9)}/>` +
      `<ellipse cx="120" cy="58" rx="80" ry="13" fill="none" stroke="${strawDark}" stroke-width="${n(w * 0.5)}" stroke-dasharray="3 4"/>` +
      `<path d="M80 60 C78 30 96 16 120 16 C144 16 162 30 160 60 Q120 66 80 60 Z" fill="${straw}" ${line(ink, w * 0.9)}/>` +
      `<path d="M88 34 Q120 26 152 34 M84 44 Q120 36 156 44" fill="none" stroke="${strawDark}" stroke-width="${n(w * 0.5)}" stroke-dasharray="3 4"/>` +
      `<path d="M81 50 Q120 44 159 50 L160 60 Q120 66 80 60 Z" fill="${pink}" ${line(ink, w * 0.6)}/>` +
      `<path d="M150 52 C162 42 176 46 172 56 C166 58 160 58 154 56 Z M154 56 C164 62 170 74 160 76 C156 70 154 64 152 58 Z" fill="${pink}" ${line(ink, w * 0.6)}/>` +
      `<circle cx="153" cy="55" r="4.5" fill="#E2668A" ${line(ink, w * 0.5)}/>` +
      `<path d="M100 22 Q112 18 124 18" fill="none" stroke="#FFF3D2" stroke-width="${n(w * 1.1)}" stroke-linecap="round"/></g>`,
    body: (ink, w) =>
      `<rect ${FILL} fill="#FFFFFF"/>` +
      `<path d="M80 178 H100 L120 204 L140 178 H160 L120 214 Z" fill="${navy}" ${line(ink, w * 0.4)}/>` +
      `<path d="M88 181 L120 209 L152 181" fill="none" stroke="#FFFFFF" stroke-width="${n(w * 0.55)}"/>` +
      `<path d="M120 204 L109 214 L114 219 L120 212 L126 219 L131 214 Z" fill="#D9475B" ${line(ink, w * 0.35)}/>` +
      `<circle cx="120" cy="205" r="3.2" fill="#D9475B" ${line(ink, w * 0.35)}/>` +
      `<path d="M20 234 H220" stroke="${navy}" stroke-width="${n(w * 0.9)}"/>`,
  }
}

const HOST_ART: Record<MascotId, () => Art> = {
  atum: kepalaStasiun,
  miko: kafeSantai,
  ace: jurumasakYatai,
  mochi: pelautPantai,
}

const cache = new Map<string, Art>()
const artOf = (id: CostumeId) => {
  let art = cache.get(id)
  if (!art) {
    art = ART[id]()
    cache.set(id, art)
  }
  return art
}
const outfitArtOf = (id: WearableOutfit) => {
  let art = cache.get(`pakaian:${id}`)
  if (!art) {
    art = OUTFIT_ART[id]()
    cache.set(`pakaian:${id}`, art)
  }
  return art
}

const numbers = (d: string) => (d.match(/-?\d+(?:\.\d+)?/g) ?? []).map(Number)
const byClass = (root: Element, name: string) => [...root.querySelectorAll(`[class~="${name}"]`)]
/** Bagian isian rig. Lapisan garis tepi (kelas ol) memakai kelas bagian yang sama supaya ikut bergerak. */
const part = (root: Element, name: string) =>
  byClass(root, name).find((el) => !el.closest('[class~="ol"]'))
/** Garis tepi sebuah bagian di lapisan ol, digambar dua kali tebal garis yang terlihat. */
const outlineOf = (root: Element, d: string) =>
  [...(byClass(root, 'ol')[0]?.querySelectorAll('path') ?? [])].find(
    (el) => el.getAttribute('d') === d,
  )

function fragment(doc: Document, markup: string) {
  const parsed = new DOMParser().parseFromString(
    `<svg xmlns="${SVG_NS}">${markup}</svg>`,
    'image/svg+xml',
  )
  return [...parsed.documentElement.childNodes].map((node) => doc.importNode(node, true))
}

/** Penampilan khas kucing tuan rumah di layar tiba. */
export function applyHostLook(svg: string, mascot: MascotId, face = false): string {
  let art = cache.get(`tuan-rumah:${mascot}`)
  if (!art) {
    art = HOST_ART[mascot]()
    cache.set(`tuan-rumah:${mascot}`, art)
  }
  return applyArt(svg, art, 14, face)
}

/** Menambahkan kostum ke SVG rig. Dipanggil sebelum id diberi awalan per instans. */
export function applyCostume(svg: string, costume: CostumeId, face = false): string {
  return applyArt(svg, artOf(costume), CROWN_TOP[costume] ?? 56, face)
}

/** Pakaian obrolan sesuai tempat dan peran, digambar seperti kostum tanpa tudung atau topi. */
export function applyOutfit(svg: string, outfit: WearableOutfit, face = false): string {
  return applyArt(svg, outfitArtOf(outfit), 56, face)
}

function applyArt(svg: string, art: Art, crownTop: number, face: boolean): string {
  const doc = new DOMParser().parseFromString(svg, 'image/svg+xml')
  const root = doc.documentElement
  const headMove = part(root, 'head-move')
  const body = part(root, 'body')
  if (!headMove || !body) return svg
  const headPath = [...headMove.children].find(
    (el) => el.tagName === 'path' && (el.getAttribute('fill') ?? 'none') !== 'none',
  )
  const bodyPath = [...body.children].find(
    (el) => el.tagName === 'path' && (el.getAttribute('fill') ?? 'none') !== 'none',
  )
  const headD = headPath?.getAttribute('d')
  const bodyD = bodyPath?.getAttribute('d')
  if (!headD || !bodyD) return svg
  const h = numbers(headD)
  const [left, , , , , , cx, top, , , , , right, , , , , , , bottom] = h as number[]
  const b = numbers(bodyD)
  const xs = b.filter((_, i) => i % 2 === 0)
  const ys = b.filter((_, i) => i % 2 === 1)
  const headLine = outlineOf(root, headD)
  const ink = headLine?.getAttribute('stroke') ?? '#4B4146'
  const headSw = Number(headLine?.getAttribute('stroke-width') ?? 9.2) / 2
  const bodySw = Number(outlineOf(root, bodyD)?.getAttribute('stroke-width') ?? headSw * 2) / 2
  if ([left, cx, top, right, bottom].some((v) => v === undefined || Number.isNaN(v))) return svg

  const sx = (right! - left!) / REF_HEAD_W
  const sy = (bottom! - top!) / REF_HEAD_H
  const bodyLeft = Math.min(...xs)
  const bodyRight = Math.max(...xs)
  const bodyBottom = Math.max(...ys)
  const bsx = (bodyRight - bodyLeft) / REF_BODY_W
  const bsy = (bodyBottom - bottom!) / (220 - 178)

  const defs = doc.createElementNS(SVG_NS, 'defs')
  defs.append(...fragment(doc, `<clipPath id="cos-body"><path d="${bodyD}"/></clipPath>`))
  root.insertBefore(defs, root.firstChild)

  if (art.hood || art.hideEars)
    for (const ear of ['ear-l', 'ear-r', 'ear-base'].flatMap((name) => byClass(root, name)))
      ear.remove()
  if (art.hood) {
    const transform = `translate(${n(cx!)} ${n(top!)}) scale(${n(sx)} ${n(sy)}) translate(-120 -56)`
    headMove.append(
      ...fragment(
        doc,
        `<g transform="${transform}">${art.hood(ink, headSw / ((sx + sy) / 2))}</g>`,
      ),
    )
    if (face) {
      // Kotak wajah diperlebar supaya tudung beserta hiasannya ikut terlihat.
      const x0 = cx! + (14 - 120) * sx
      const y0 = top! + (8 - 56) * sy
      root.setAttribute('data-face-box', `${n(x0)} ${n(y0)} ${n(212 * sx)} ${n(186 * sy)}`)
    }
  }

  if (art.crown) {
    // Topi diberi kelas crown dan titik putar sendiri supaya bisa digerakkan terpisah dari kepala.
    const transform = `translate(${n(cx!)} ${n(top!)}) scale(${n(sx)} ${n(sy)}) translate(-120 -56)`
    headMove.append(
      ...fragment(
        doc,
        `<g class="crown" style="--o-crown:${n(cx!)}px ${n(top! - 22 * sy)}px"><g transform="${transform}">${art.crown(ink, headSw / ((sx + sy) / 2))}</g></g>`,
      ),
    )
    const box = root.getAttribute('data-face-box')?.split(' ').map(Number)
    const hatTop = top! + (crownTop - 6 - 56) * sy
    if (face && box?.length === 4 && hatTop < box[1]!) {
      // Kotak wajah dipertinggi supaya topi di atas kepala tidak terpotong.
      const [x, y, w, h] = box as [number, number, number, number]
      root.setAttribute('data-face-box', `${n(x)} ${n(hatTop)} ${n(w)} ${n(h + y - hatTop)}`)
    }
  }

  const armAt = [...body.children].find((el) => el.getAttribute('class') === 'arm-l') ?? null
  // Ekor dewasa melingkar di depan kaki dan digambar setelah badan; baju harus di bawahnya supaya ekor
  // tidak tertutup. Garis ekor tebal, berbeda dari garis tipis bulu dada.
  const children = [...body.children]
  const frontTail = children.filter(
    (el, index) =>
      bodyPath !== undefined &&
      index > children.indexOf(bodyPath) &&
      el.tagName === 'path' &&
      el.getAttribute('fill') === 'none' &&
      Number(el.getAttribute('stroke-width') ?? 0) >= 8,
  )
  const transform = `translate(${n(cx!)} ${n(bottom!)}) scale(${n(bsx)} ${n(bsy)}) translate(-120 -178)`
  for (const node of fragment(
    doc,
    `<g clip-path="url(#cos-body)"><g transform="${transform}">${art.body(ink, bodySw / ((bsx + bsy) / 2))}</g></g>` +
      `<path d="${bodyD}" fill="none" stroke="${ink}" stroke-width="${bodySw}" stroke-linecap="round" stroke-linejoin="round"/>`,
  ))
    body.insertBefore(node, frontTail[0] ?? armAt)

  // Lengan baju menutup pangkal lengan; telapak tetap warna bulu.
  for (const name of ['arm-l', 'arm-r']) {
    const local = part(root, name)?.querySelector('g[transform]')
    if (!local) continue
    local.append(
      ...fragment(
        doc,
        `<g clip-path="url(#armclip)"><rect x="-14" y="-16" width="28" height="24" fill="${art.sleeve}"/>` +
          `<path d="M-11 8Q0 10.5 11 8" fill="none" stroke="${ink}" stroke-width="2.4" stroke-linecap="round"/></g>`,
      ),
    )
  }

  if (art.tail) {
    const tails = [
      ...byClass(root, 'tail').flatMap((tail) => [...tail.querySelectorAll('path')]),
      ...frontTail,
    ]
    for (const el of body.children) {
      if (el === bodyPath) break
      if (el.tagName === 'path' && el.getAttribute('fill') === 'none')
        tails.push(el as SVGPathElement)
    }
    for (const path of tails) {
      const color = path.getAttribute('stroke')
      if (color && color !== ink) path.setAttribute('stroke', art.tail)
    }
  }

  if (art.plate && !face) {
    const whole = part(root, 'whole')
    if (whole) {
      const rx = (bodyRight - bodyLeft) * 0.66
      const [plate] = fragment(
        doc,
        // Telapak kaki rig selalu di y 220; tepi bawah badan sedikit di atasnya karena kaki menonjol.
        `<ellipse cx="${n(cx!)}" cy="${n(Math.max(bodyBottom, 220))}" rx="${n(rx)}" ry="${n(rx * 0.13)}" fill="#FFFFFF" stroke="${ink}" stroke-width="${n(bodySw * 0.8)}"/>`,
      )
      if (plate) whole.insertBefore(plate, body)
    }
  }

  return new XMLSerializer().serializeToString(root)
}

/** Ikat kepala hachimaki untuk kucing tanpa kostum di halaman kombo x5. */
export function applyHeadband(svg: string): string {
  const doc = new DOMParser().parseFromString(svg, 'image/svg+xml')
  const root = doc.documentElement
  const headMove = part(root, 'head-move')
  if (!headMove) return svg
  const headPath = [...headMove.children].find(
    (el) => el.tagName === 'path' && (el.getAttribute('fill') ?? 'none') !== 'none',
  )
  const headD = headPath?.getAttribute('d')
  if (!headPath || !headD) return svg
  const ink = outlineOf(root, headD)?.getAttribute('stroke') ?? '#4B4146'
  const [left, , , , , , cx, top, , , , , right, , , , , , , bottom] = numbers(headD)
  if ([left, cx, top, right, bottom].some((v) => v === undefined || Number.isNaN(v))) return svg
  const sx = (right! - left!) / REF_HEAD_W
  const sy = (bottom! - top!) / REF_HEAD_H
  const place = (markup: string) =>
    `<g transform="translate(${n(cx!)} ${n(top!)}) scale(${n(sx)} ${n(sy)}) translate(-120 -56)">${markup}</g>`
  const edge = `stroke="${ink}" stroke-linejoin="round"`

  headMove.insertBefore(
    fragment(
      doc,
      place(
        `<g class="headband-tail"><path d="M182 84C204 70 222 76 240 62L242 78C226 88 206 86 186 94Z" fill="#FFFFFF" ${edge} stroke-width="3.6"/>` +
          `<path d="M184 90C206 92 220 106 236 104L230 118C214 116 200 104 182 98Z" fill="#FFFFFF" ${edge} stroke-width="3.6"/></g>`,
      ),
    )[0]!,
    headPath,
  )
  const band = fragment(
    doc,
    `<clipPath id="headband"><path d="${headD}"/></clipPath><g clip-path="url(#headband)">${place(
      `<path d="M20 80Q120 98 220 80" fill="none" stroke="${ink}" stroke-width="24"/>` +
        '<path d="M20 80Q120 98 220 80" fill="none" stroke="#FFFFFF" stroke-width="15"/>' +
        '<circle cx="120" cy="89" r="7.5" fill="#E2483D"/>',
    )}</g>`,
  )
  const knot = fragment(
    doc,
    place(`<ellipse cx="189" cy="90" rx="7" ry="8" fill="#FFFFFF" ${edge} stroke-width="3.4"/>`),
  )
  // Di atas isian dan corak kepala, di bawah pipi dan wajah.
  const face = part(root, 'blush') ?? null
  for (const node of [...band, ...knot]) headMove.insertBefore(node, face)
  return new XMLSerializer().serializeToString(root)
}
