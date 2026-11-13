import type { ItemId, Slot, Wear } from '@/domain/costume'

/*
 * GAMBAR SEMENTARA aksesori (PRD Kostum v2 langkah A2): bentuk dasar berwarna dengan garis siluet, cukup untuk
 * menguji Lemari, Toko, dan pratinjau. Diganti aset final di langkah A3 dan A4 (src/assets/costume/<id>.svg).
 *
 * Koordinat:
 * - kepala dan badan: koordinat rig remaja (kepala 43,8 sampai 196,2 x 56 sampai 178, badan 70 sampai 170 x
 *   178 sampai 220), lalu diskalakan ke kepala dan badan tiap rig.
 * - tangan: bingkai lengan kanan, titik pegang di (0, 0) dan benda tegak ke atas (-y).
 * Kelas grup berawalan `acc-` supaya animasi CSS rig tidak berjalan dua kali.
 */

const SVG_NS = 'http://www.w3.org/2000/svg'
const REF_HEAD_W = 152.4
const REF_HEAD_H = 122
const REF_BODY_W = 100

type Draw = (ink: string, w: number) => string

interface Item {
  slot: Slot
  draw: Draw
  /** Kepala: puncak gambar di koordinat rig remaja, untuk kotak wajah. */
  top?: number
  /** Kepala: sembunyikan telinga kucing, hanya untuk bentuk yang memang menutupnya. */
  hideEars?: boolean
}

const n = (value: number) => Math.round(value * 100) / 100
const edge = (ink: string, w: number) =>
  `stroke="${ink}" stroke-width="${n(w)}" stroke-linejoin="round" stroke-linecap="round"`
const shape = (d: string, fill: string, ink: string, w: number) =>
  `<path d="${d}" fill="${fill}" ${edge(ink, w)}/>`
const circle = (cx: number, cy: number, r: number, fill: string, ink: string, w: number) =>
  `<circle cx="${cx}" cy="${cy}" r="${r}" fill="${fill}" ${edge(ink, w)}/>`
const stroke = (d: string, color: string, w: number) =>
  `<path d="${d}" fill="none" stroke="${color}" stroke-width="${n(w)}" stroke-linecap="round" stroke-linejoin="round"/>`
const dot = (cx: number, cy: number, r: number, fill: string) =>
  `<circle cx="${cx}" cy="${cy}" r="${r}" fill="${fill}"/>`
function star(cx: number, cy: number, r: number, fill: string, ink: string, w: number) {
  const points = Array.from({ length: 10 }, (_, i) => {
    const radius = i % 2 === 0 ? r : r * 0.45
    const angle = (Math.PI / 5) * i - Math.PI / 2
    return `${n(cx + radius * Math.cos(angle))} ${n(cy + radius * Math.sin(angle))}`
  })
  return shape(`M${points.join('L')}Z`, fill, ink, w)
}
function flower(cx: number, cy: number, r: number, petal: string, ink: string, w: number) {
  const petals = Array.from({ length: 5 }, (_, i) => {
    const angle = ((Math.PI * 2) / 5) * i - Math.PI / 2
    return circle(n(cx + r * Math.cos(angle)), n(cy + r * Math.sin(angle)), r * 0.72, petal, ink, w)
  }).join('')
  return petals + dot(cx, cy, r * 0.5, '#F7D56B')
}

const ITEM_ART: Record<ItemId, Item> = {
  // Kepala: duduk di atas kepala (puncak kepala di y 56).
  'topi-kondektur': {
    slot: 'head',
    top: 28,
    draw: (ink, w) =>
      shape('M80 70 C80 44 98 32 120 32 C142 32 160 44 160 70 Z', '#2F4A8C', ink, w) +
      shape('M72 70 H168 Q168 80 158 80 H82 Q72 80 72 70 Z', '#1F3166', ink, w) +
      circle(120, 52, 8, '#F2C84B', ink, w * 0.65) +
      dot(120, 52, 3, '#2F4A8C'),
  },
  'topi-jerami': {
    slot: 'head',
    top: 30,
    draw: (ink, w) =>
      shape('M54 70 Q120 56 186 70 Q120 84 54 70 Z', '#EBC97E', ink, w) +
      shape('M82 70 C82 42 98 34 120 34 C142 34 158 42 158 70 Q120 78 82 70 Z', '#F2D68F', ink, w) +
      shape('M83 62 Q120 70 157 62 L158 70 Q120 78 82 70 Z', '#D9534F', ink, w * 0.65),
  },
  baret: {
    slot: 'head',
    top: 34,
    draw: (ink, w) =>
      `<g transform="rotate(-8 124 58)">` +
      shape(
        'M78 62 C78 42 100 38 124 38 C148 38 170 44 170 62 C170 72 148 70 124 70 C100 70 78 72 78 62 Z',
        '#B5495B',
        ink,
        w,
      ) +
      stroke('M126 38 V30', ink, w * 1.4) +
      '</g>',
  },
  beanie: {
    slot: 'head',
    top: 14,
    hideEars: true,
    draw: (ink, w) =>
      shape('M54 84 C54 48 88 30 120 30 C152 30 186 48 186 84 Z', '#E7745A', ink, w) +
      shape('M50 80 H190 V96 Q120 104 50 96 Z', '#F2A38E', ink, w) +
      stroke('M74 82 V98 M96 84 V100 M120 84 V102 M144 84 V100 M166 82 V98', ink, w * 0.5) +
      circle(120, 26, 12, '#FFF1E0', ink, w),
  },
  'topi-koki': {
    slot: 'head',
    top: 8,
    draw: (ink, w) =>
      circle(94, 36, 17, '#FFFFFF', ink, w) +
      circle(146, 36, 17, '#FFFFFF', ink, w) +
      circle(120, 26, 19, '#FFFFFF', ink, w) +
      shape('M88 40 H152 V72 Q120 78 88 72 Z', '#FFFFFF', ink, w) +
      stroke('M96 54 V68 M120 56 V70 M144 54 V68', '#D5DBE5', w * 0.5),
  },
  'mahkota-sakura': {
    slot: 'head',
    top: 46,
    draw: (ink, w) =>
      stroke('M64 76 Q120 46 176 76', '#7FB069', w * 1.6) +
      flower(68, 74, 7, '#F7B6CB', ink, w * 0.6) +
      flower(94, 60, 8, '#F7B6CB', ink, w * 0.6) +
      flower(120, 54, 9, '#F7B6CB', ink, w * 0.6) +
      flower(146, 60, 8, '#F7B6CB', ink, w * 0.6) +
      flower(172, 74, 7, '#F7B6CB', ink, w * 0.6),
  },
  'topi-detektif': {
    slot: 'head',
    top: 28,
    draw: (ink, w) =>
      shape('M72 70 C74 44 98 34 120 34 C142 34 166 44 168 70 Q120 78 72 70 Z', '#A8825A', ink, w) +
      shape(
        'M66 70 Q120 82 174 70 Q174 80 164 82 Q120 90 76 82 Q66 80 66 70 Z',
        '#8A6A47',
        ink,
        w * 0.8,
      ) +
      stroke('M100 40 V72 M140 40 V72 M80 58 H160', '#7C5C3B', w * 0.5) +
      circle(120, 36, 4, '#7C5C3B', ink, w * 0.5),
  },
  'topi-penyihir': {
    slot: 'head',
    top: -12,
    draw: (ink, w) =>
      shape('M82 70 L120 -10 L158 70 Z', '#6B4FA8', ink, w) +
      shape('M46 72 Q120 58 194 72 Q120 88 46 72 Z', '#4F3A86', ink, w) +
      stroke('M88 62 Q120 70 152 62', '#F2C84B', w * 1.2) +
      star(122, 30, 9, '#F2C84B', ink, w * 0.5),
  },
  mahkota: {
    slot: 'head',
    top: 28,
    draw: (ink, w) =>
      shape(
        'M78 72 L82 38 L102 54 L120 30 L138 54 L158 38 L162 72 Q120 80 78 72 Z',
        '#F2C84B',
        ink,
        w,
      ) +
      dot(120, 62, 5, '#D9475B') +
      dot(96, 64, 3.5, '#4C8DDB') +
      dot(144, 64, 3.5, '#4C8DDB'),
  },
  kabuto: {
    slot: 'head',
    top: 6,
    hideEars: true,
    draw: (ink, w) =>
      shape('M50 86 L56 104 H184 L190 86 Q120 96 50 86 Z', '#B5342F', ink, w) +
      shape('M58 88 C58 46 88 32 120 32 C152 32 182 46 182 88 Q120 98 58 88 Z', '#3B3F4A', ink, w) +
      stroke('M120 34 V92', '#F2C84B', w * 0.8) +
      shape('M108 38 Q100 12 82 8 Q94 24 98 40 Z', '#F2C84B', ink, w * 0.8) +
      shape('M132 38 Q140 12 158 8 Q146 24 142 40 Z', '#F2C84B', ink, w * 0.8),
  },
  // Badan: pendek di atas badan, menyisakan perut dan corak dada.
  celemek: {
    slot: 'body',
    draw: (ink, w) =>
      stroke('M98 186 L108 176 M142 186 L132 176', '#E9A5B5', w * 0.9) +
      shape('M98 184 H142 L150 232 H90 Z', '#FBE3E9', ink, w * 0.7) +
      shape('M106 208 H134 V222 H106 Z', '#F6C6D2', ink, w * 0.5),
  },
  syal: {
    slot: 'body',
    draw: (ink, w) =>
      shape('M68 176 Q120 200 172 176 V192 Q120 214 68 192 Z', '#D9534F', ink, w * 0.8) +
      shape('M136 198 L150 232 L134 238 L124 204 Z', '#D9534F', ink, w * 0.8) +
      stroke('M80 188 L80 200 M100 194 L100 206 M140 194 L140 206', '#F7D5C6', w * 0.5),
  },
  'kerah-pelaut': {
    slot: 'body',
    draw: (ink, w) =>
      shape('M76 176 H102 L120 204 L138 176 H164 L120 216 Z', '#2B3F78', ink, w * 0.7) +
      stroke('M88 180 L120 210 L152 180', '#FFFFFF', w * 0.5) +
      shape('M120 202 L110 214 L116 218 L120 212 L124 218 L130 214 Z', '#D9475B', ink, w * 0.5),
  },
  happi: {
    slot: 'body',
    draw: (ink, w) =>
      shape('M68 176 H172 V228 H68 Z', '#2A447C', ink, w * 0.7) +
      stroke('M102 178 L112 228 M138 178 L128 228', '#FFFFFF', w * 3) +
      stroke('M68 214 H172', '#F2C84B', w * 1.1),
  },
  'jas-hujan': {
    slot: 'body',
    draw: (ink, w) =>
      shape('M68 176 H172 V230 H68 Z', '#F5D547', ink, w * 0.7) +
      stroke('M120 178 V230', '#C9A92B', w * 0.8) +
      dot(112, 196, 3, '#C9A92B') +
      dot(128, 196, 3, '#C9A92B') +
      dot(112, 212, 3, '#C9A92B') +
      dot(128, 212, 3, '#C9A92B'),
  },
  'rompi-detektif': {
    slot: 'body',
    draw: (ink, w) =>
      shape('M82 176 H112 L108 230 H82 Z', '#B89B6E', ink, w * 0.7) +
      shape('M158 176 H128 L132 230 H158 Z', '#B89B6E', ink, w * 0.7) +
      shape('M86 206 H106 V220 H86 Z', '#9C8058', ink, w * 0.5) +
      shape('M154 206 H134 V220 H154 Z', '#9C8058', ink, w * 0.5) +
      dot(111, 192, 2.5, '#6E5A3C') +
      dot(129, 192, 2.5, '#6E5A3C'),
  },
  haori: {
    slot: 'body',
    draw: (ink, w) =>
      shape('M68 176 H172 V228 H68 Z', '#2F7A74', ink, w * 0.7) +
      stroke('M106 178 L112 228 M134 178 L128 228', '#F4EFE2', w * 2.4) +
      stroke('M114 200 Q120 206 126 200', '#F2C84B', w),
  },
  jubah: {
    slot: 'body',
    draw: (ink, w) =>
      shape('M64 176 H176 V232 H64 Z', '#B5342F', ink, w * 0.7) +
      shape('M66 176 Q120 204 174 176 V192 Q120 214 66 192 Z', '#FFF8EC', ink, w * 0.7) +
      dot(92, 196, 2.2, '#2B2B33') +
      dot(120, 204, 2.2, '#2B2B33') +
      dot(148, 196, 2.2, '#2B2B33') +
      circle(120, 190, 5, '#F2C84B', ink, w * 0.5),
  },
  // Tangan: titik pegang (0, 0), benda tegak ke atas.
  cangkir: {
    slot: 'hand',
    draw: (ink, w) =>
      stroke('M-3 -12 Q-6 -17 -3 -21 M3 -12 Q0 -17 3 -21', '#C9CED6', w * 0.55) +
      shape('M-9 -9 H8 V7 Q8 14 0 14 H-1 Q-9 14 -9 7 Z', '#FFFFFF', ink, w * 0.7) +
      stroke('M8 -4 Q15 -4 15 2 Q15 8 8 8', ink, w * 0.7) +
      stroke('M-9 -3 H8', '#E2483D', w * 0.5),
  },
  onigiri: {
    slot: 'hand',
    draw: (ink, w) =>
      shape('M0 -14 L13 9 Q0 14 -13 9 Z', '#FFFFFF', ink, w * 0.7) +
      shape('M-7 3 H7 L11 9 Q0 13 -11 9 Z', '#2B3140', ink, w * 0.4),
  },
  dango: {
    slot: 'hand',
    draw: (ink, w) =>
      stroke('M0 -20 V16', '#B88A5A', w * 0.8) +
      circle(0, -11, 6.5, '#F7B6CB', ink, w * 0.6) +
      circle(0, 0, 6.5, '#FFFFFF', ink, w * 0.6) +
      circle(0, 11, 6.5, '#9CC98F', ink, w * 0.6),
  },
  uchiwa: {
    slot: 'hand',
    draw: (ink, w) =>
      shape('M-2 0 H2 V16 H-2 Z', '#C79A68', ink, w * 0.6) +
      circle(0, -11, 14, '#FFFFFF', ink, w * 0.7) +
      circle(0, -11, 5, '#E2483D', ink, w * 0.4),
  },
  surat: {
    slot: 'hand',
    draw: (ink, w) =>
      shape('M-13 -8 H13 V9 H-13 Z', '#FFFDF5', ink, w * 0.7) +
      stroke('M-13 -8 L0 2 L13 -8', ink, w * 0.5) +
      dot(0, 3, 3, '#D9475B'),
  },
  wagasa: {
    slot: 'hand',
    draw: (ink, w) =>
      stroke('M0 -6 V18', '#B88A5A', w * 0.8) +
      shape('M-28 -4 Q0 -42 28 -4 Q14 -9 0 -4 Q-14 -9 -28 -4 Z', '#D9475B', ink, w * 0.7) +
      stroke('M0 -26 V-6 M-14 -22 L-8 -6 M14 -22 L8 -6', '#FFFFFF', w * 0.5),
  },
  'tongkat-bintang': {
    slot: 'hand',
    draw: (ink, w) =>
      stroke('M0 -4 V20', '#E58FB1', w * 1.1) + star(0, -14, 12, '#F2C84B', ink, w * 0.7),
  },
}

const numbers = (d: string) => (d.match(/-?\d+(?:\.\d+)?/g) ?? []).map(Number)
const byClass = (root: Element, name: string) => [...root.querySelectorAll(`[class~="${name}"]`)]
/** Bagian isian rig. Lapisan garis tepi (kelas ol) memakai kelas bagian yang sama supaya ikut bergerak. */
const part = (root: Element, name: string) =>
  byClass(root, name).find((el) => !el.closest('[class~="ol"]'))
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

/**
 * Menambahkan sampai tiga aksesori ke SVG rig: kepala di dalam `head-move`, badan di atas isian badan, dan
 * tangan di dalam `arm-r-move`. Dipanggil sebelum id diberi awalan per instans.
 */
export function applyAccessories(svg: string, wear: Wear, face = false): string {
  const head = wear.head && ITEM_ART[wear.head]
  const body = wear.body && ITEM_ART[wear.body]
  const hand = wear.hand && ITEM_ART[wear.hand]
  if (!head && !body && !hand) return svg
  const doc = new DOMParser().parseFromString(svg, 'image/svg+xml')
  const root = doc.documentElement
  const headMove = part(root, 'head-move')
  const bodyEl = part(root, 'body')
  if (!headMove || !bodyEl) return svg
  const filled = (el: Element) =>
    el.tagName === 'path' && (el.getAttribute('fill') ?? 'none') !== 'none'
  const headD = [...headMove.children].find(filled)?.getAttribute('d')
  const bodyD = [...bodyEl.children].find(filled)?.getAttribute('d')
  if (!headD || !bodyD) return svg
  const [left, , , , , , cx, top, , , , , right, , , , , , , bottom] = numbers(headD) as number[]
  if ([left, cx, top, right, bottom].some((v) => v === undefined || Number.isNaN(v))) return svg
  const ink = outlineOf(root, headD)?.getAttribute('stroke') ?? '#4B4146'
  const headSw = Number(outlineOf(root, headD)?.getAttribute('stroke-width') ?? 7.2) / 2
  const sx = (right! - left!) / REF_HEAD_W
  const sy = (bottom! - top!) / REF_HEAD_H

  if (head) {
    if (head.hideEars)
      for (const ear of ['ear-l', 'ear-r', 'ear-base'].flatMap((name) => byClass(root, name)))
        ear.remove()
    const transform = `translate(${n(cx!)} ${n(top!)}) scale(${n(sx)} ${n(sy)}) translate(-120 -56)`
    headMove.append(
      ...fragment(
        doc,
        `<g class="acc-head"><g transform="${transform}">${head.draw(ink, headSw / ((sx + sy) / 2))}</g></g>`,
      ),
    )
    const box = root.getAttribute('data-face-box')?.split(' ').map(Number)
    const hatTop = top! + ((head.top ?? 56) - 6 - 56) * sy
    if (face && box?.length === 4 && hatTop < box[1]!) {
      // Kotak wajah dipertinggi supaya topi di atas kepala tidak terpotong.
      const [x, y, w, h] = box as [number, number, number, number]
      root.setAttribute('data-face-box', `${n(x)} ${n(hatTop)} ${n(w)} ${n(h + y - hatTop)}`)
    }
  }

  if (body) {
    const b = numbers(bodyD)
    const xs = b.filter((_, i) => i % 2 === 0)
    const ys = b.filter((_, i) => i % 2 === 1)
    const bodyLeft = Math.min(...xs)
    const bodyRight = Math.max(...xs)
    const bodyBottom = Math.max(...ys)
    const bsx = (bodyRight - bodyLeft) / REF_BODY_W
    const bsy = (bodyBottom - bottom!) / (220 - 178)
    const bodySw = Number(outlineOf(root, bodyD)?.getAttribute('stroke-width') ?? 7.2) / 2
    const transform = `translate(${n(cx!)} ${n(bottom!)}) scale(${n(bsx)} ${n(bsy)}) translate(-120 -178)`
    const defs = doc.createElementNS(SVG_NS, 'defs')
    defs.append(...fragment(doc, `<clipPath id="acc-body-clip"><path d="${bodyD}"/></clipPath>`))
    root.insertBefore(defs, root.firstChild)
    // Ekor dewasa melingkar di depan badan dan digambar setelahnya; aksesori harus di bawahnya.
    const children = [...bodyEl.children]
    const bodyPath = children.find(filled)
    const frontTail = children.filter(
      (el, index) =>
        bodyPath !== undefined &&
        index > children.indexOf(bodyPath) &&
        el.tagName === 'path' &&
        el.getAttribute('fill') === 'none' &&
        Number(el.getAttribute('stroke-width') ?? 0) >= 8,
    )
    const armAt = children.find((el) => el.getAttribute('class') === 'arm-l') ?? null
    for (const node of fragment(
      doc,
      `<g class="acc-body" clip-path="url(#acc-body-clip)"><g transform="${transform}">${body.draw(ink, bodySw / ((bsx + bsy) / 2))}</g></g>`,
    ))
      bodyEl.insertBefore(node, frontTail[0] ?? armAt)
  }

  if (hand) {
    const local = part(root, 'arm-r')?.querySelector('g[transform]')
    // Lengan miring keluar; benda diputar balik supaya tegak, lalu digambar di depan telapak.
    const tilt = Number(
      /rotate\((-?[\d.]+)\)/.exec(local?.getAttribute('transform') ?? '')?.[1] ?? 0,
    )
    if (local)
      local.append(
        ...fragment(
          doc,
          `<g class="acc-hand" transform="translate(0 12) rotate(${n(-tilt)})">${hand.draw(ink, headSw)}</g>`,
        ),
      )
  }

  return new XMLSerializer().serializeToString(root)
}
