import type { SetId } from '@/domain/costume'
import { BASE_ART, type SetArt } from './setArtData'

/*
 * Kostum satu set (docs/PRD_Kostum_Set_atum.md Bagian 4): topi di kepala dan baju penuh berlengan di badan,
 * digambar di koordinat rig remaja (keempat maskot memakai geometri yang sama). Tabung lengan baju memakai kelas
 * grup lengan rig, jadi ikut berputar bersama animasi CSS rig; lengan bulu rig dikosongkan sesudah salinan
 * telapaknya diambil (Bagian 4.7).
 */

const SVG_NS = 'http://www.w3.org/2000/svg'

type BaseId = keyof typeof BASE_ART

/** Gambar sementara: bentuk tema terdekat dengan warna lain, sampai A5. */
const recolor = (art: SetArt, map: Record<string, string>): SetArt => {
  const swap = (markup: string) =>
    markup.replace(/#[0-9A-Fa-f]{6}/g, (hex) => map[hex.toUpperCase()] ?? hex)
  return {
    top: art.top,
    head: swap(art.head),
    body: swap(art.body),
    ...(art.back ? { back: swap(art.back) } : {}),
  }
}

const PLACEHOLDERS: Record<string, [BaseId, Record<string, string>]> = {
  sekolah: [
    'kondektur',
    { '#A9BCF5': '#7F8FD0', '#8FA6E6': '#5F6FB5', '#9EB3F0': '#6F7FC2', '#FCE3A0': '#F7B2A5' },
  ],
  pelaut: ['kondektur', { '#A9BCF5': '#E8F1FB', '#FCE3A0': '#F7B2A5' }],
  ramen: [
    'kerja',
    { '#E8D2BC': '#FFF8EE', '#DCC3A8': '#F5E8D6', '#C7A584': '#E3CFB4', '#D4B392': '#FFF8EE' },
  ],
  piyama: [
    'ninja',
    {
      '#BCC3E8': '#C9BDF2',
      '#AAB2E0': '#B8ABEA',
      '#99A2D4': '#A596E0',
      '#DFE3F6': '#E9E2FA',
      '#F7B2A5': '#FCE3A0',
    },
  ],
  yukata: [
    'kimono',
    { '#F8CFE0': '#BFE7F2', '#EFA9C6': '#8FD0E4', '#F2BFD5': '#CDEBF5', '#E3A2BF': '#86C5DA' },
  ],
  parfait: [
    'kimono',
    { '#F8CFE0': '#FFF1D6', '#EFA9C6': '#F7B2A5', '#F2BFD5': '#FFE3C2', '#E3A2BF': '#E8C9A0' },
  ],
  dingin: [
    'kerja',
    {
      '#E8D2BC': '#F4B6A6',
      '#DCC3A8': '#E9A292',
      '#C7A584': '#D58876',
      '#D4B392': '#E88D7B',
      '#F7B2A5': '#FFF8EE',
    },
  ],
  penyihir: [
    'ninja',
    {
      '#BCC3E8': '#B7A3E8',
      '#AAB2E0': '#A894DD',
      '#99A2D4': '#8D79CC',
      '#DFE3F6': '#E3D8F8',
      '#F7B2A5': '#FCE3A0',
    },
  ],
  kerajaan: [
    'samurai',
    { '#A9BCF5': '#EFA9C6', '#8FA6E6': '#DB8AAE', '#C3D1FA': '#FBD3E3', '#9EB3F0': '#E598BA' },
  ],
  bulan: [
    'samurai',
    { '#A9BCF5': '#7C86C9', '#8FA6E6': '#5D69B0', '#C3D1FA': '#A9B2E8', '#9EB3F0': '#6B77BC' },
  ],
}

const ART: Record<SetId, SetArt> = {
  ...(BASE_ART as Record<BaseId, SetArt>),
  ...Object.fromEntries(
    Object.entries(PLACEHOLDERS).map(([id, [base, map]]) => [id, recolor(BASE_ART[base], map)]),
  ),
} as Record<SetId, SetArt>

const n = (value: number) => Math.round(value * 100) / 100

function fragment(doc: Document, markup: string) {
  const parsed = new DOMParser().parseFromString(
    `<svg xmlns="${SVG_NS}">${markup}</svg>`,
    'image/svg+xml',
  )
  return [...parsed.documentElement.childNodes].map((node) => doc.importNode(node, true))
}

/** Isian dan garis lengan rig: bagian yang bergerak lewat kelas lengan di grup `body` dan lapisan `ol`. */
function copyArms(whole: Element) {
  for (const side of ['l', 'r']) {
    const fill = whole.querySelector(`:scope > .body > .arm-${side} g[transform]`)
    const outline = whole.querySelector(`:scope > .ol .arm-${side} g[transform]`)
    const fillSlot = whole.querySelector(`[data-arm="${side}"]`)
    const outlineSlot = whole.querySelector(`[data-arm-ol="${side}"]`)
    if (fill && fillSlot)
      for (const child of [...fill.children]) fillSlot.append(child.cloneNode(true))
    if (outline && outlineSlot)
      for (const child of [...outline.children]) outlineSlot.append(child.cloneNode(true))
    // Lengan bulu rig disembunyikan: hanya salinan telapak di grup tabung yang terlihat.
    for (const group of [fill, outline])
      if (group)
        for (const child of [...group.children]) if (child.tagName !== 'clipPath') child.remove()
  }
}

/**
 * Memakaikan satu set ke SVG rig remaja: topi di akhir `head-move`, badan baju sesudah kedua lengan di grup
 * `body`, dan sayap (kalau ada) di belakang. Mode wajah hanya memasang topi dan memperluas kotak wajah.
 * Dipanggil sebelum id diberi awalan per instans.
 */
export function applySet(svg: string, id: SetId, face = false): string {
  const art = ART[id]
  if (!art) return svg
  const doc = new DOMParser().parseFromString(svg, 'image/svg+xml')
  const root = doc.documentElement
  const whole = root.querySelector(':scope > .whole')
  const body = whole?.querySelector(':scope > .body')
  const headMove = whole?.querySelector(':scope > .head .head-move')
  if (!whole || !body || !headMove) return svg

  headMove.append(...fragment(doc, `<g class="set-head">${art.head}</g>`))
  const box = root.getAttribute('data-face-box')?.split(' ').map(Number)
  const hatTop = art.top - 4
  if (box?.length === 4 && hatTop < box[1]!) {
    // Kotak wajah dipertinggi supaya topi di atas kepala tidak terpotong.
    const [x, y, w, h] = box as [number, number, number, number]
    root.setAttribute('data-face-box', `${n(x)} ${n(hatTop)} ${n(w)} ${n(h + y - hatTop)}`)
  }
  if (face) return new XMLSerializer().serializeToString(root)

  if (art.back)
    whole.insertBefore(
      fragment(doc, `<g class="set-back body">${art.back}</g>`)[0]!,
      whole.firstChild,
    )
  body.append(...fragment(doc, `<g class="set-body">${art.body}</g>`))
  copyArms(whole)
  return new XMLSerializer().serializeToString(root)
}
