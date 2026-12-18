import type { SetId } from '@/domain/costume'
import { SET_ART, type SetArt } from './setArtData'

const SET_ART_MAP: Partial<Record<SetId, SetArt>> = SET_ART

/*
 * Kostum satu set (docs/PRD_Kostum_Set_atum.md Bagian 4): topi di kepala dan baju penuh berlengan di badan,
 * digambar di koordinat rig remaja (keempat maskot memakai geometri yang sama). Tabung lengan baju memakai kelas
 * grup lengan rig, jadi ikut berputar bersama animasi CSS rig; lengan bulu rig dikosongkan sesudah salinan
 * telapaknya diambil (Bagian 4.7).
 */

const SVG_NS = 'http://www.w3.org/2000/svg'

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
  const art = SET_ART_MAP[id]
  if (!art) return svg
  const doc = new DOMParser().parseFromString(svg, 'image/svg+xml')
  const root = doc.documentElement
  const whole = root.querySelector(':scope > .whole')
  const body = whole?.querySelector(':scope > .body')
  const headMove = whole?.querySelector(':scope > .head .head-move')
  if (!whole || !body || !headMove) return svg

  headMove.append(...fragment(doc, `<g class="set-head">${art.head}</g>`))
  const box = root.getAttribute('data-face-box')?.split(' ').map(Number)
  const hatTop = art.top - 6
  if (box?.length === 4 && hatTop < box[1]!) {
    // Kotak wajah dipertinggi supaya topi di atas kepala tidak terpotong.
    const [x, y, w, h] = box as [number, number, number, number]
    root.setAttribute('data-face-box', `${n(x)} ${n(hatTop)} ${n(w)} ${n(h + y - hatTop)}`)
  }
  if (face) return new XMLSerializer().serializeToString(root)

  if (art.aura)
    root.insertBefore(
      fragment(doc, `<g class="set-aura" aria-hidden="true">${art.aura}</g>`)[0]!,
      whole,
    )
  if (art.back)
    whole.insertBefore(
      fragment(doc, `<g class="set-back body">${art.back}</g>`)[0]!,
      whole.firstChild,
    )
  body.append(...fragment(doc, `<g class="set-body">${art.body}</g>`))
  copyArms(whole)
  if (art.front)
    root.append(...fragment(doc, `<g class="set-front" aria-hidden="true">${art.front}</g>`))
  return new XMLSerializer().serializeToString(root)
}
