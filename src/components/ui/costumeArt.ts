import type { MascotId } from '@/domain/mascot'
import type { WearableOutfit } from '@/domain/outfit'
import { PAW_PAD, PAW_TOES } from './pawShape'

/*
 * Pakaian obrolan, penampilan kucing tuan rumah, dan ikat kepala, digambar di atas rig kucing. Kostum set yang dijual
 * ada di setArt.ts. Semua bentuk ditulis di koordinat rig remaja (kepala 43,8 sampai 196,2 x 56 sampai 178, badan
 * 70 sampai 170 x 178 sampai 220) lalu diskalakan ke kepala dan badan tiap rig.
 */

const SVG_NS = 'http://www.w3.org/2000/svg'
const REF_HEAD_W = 152.4
const REF_HEAD_H = 122
const REF_BODY_W = 100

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
const FILL = 'x="20" y="140" width="200" height="100"'

function line(ink: string, w: number) {
  return `stroke="${ink}" stroke-width="${n(w)}" stroke-linecap="round" stroke-linejoin="round"`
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

const dots = (spots: [number, number, number][], fill: string) =>
  spots.map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}"/>`).join('')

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

const OUTFIT_ART: Record<WearableOutfit, () => Art> = {
  jas,
  seragam,
  kemeja,
  celemek,
  'jas-putih': jasPutih,
  petugas,
}

/* ---------- Okayama ---------- */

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
