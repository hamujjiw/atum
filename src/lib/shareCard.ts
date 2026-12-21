import { PAW_PAD, PAW_TOES } from '@/components/ui/pawShape'

const NON_RENDERED_SVG_TAGS = new Set([
  'defs',
  'lineargradient',
  'radialgradient',
  'stop',
  'clippath',
  'mask',
  'filter',
  'pattern',
  'style',
  'title',
  'desc',
  'metadata',
])

/**
 * Salinan diam SVG kucing (mendukung rig 2D maupun `CatRig2D` 2.5D): gaya hasil hitungan ditulis langsung
 * di tiap elemen tergambar supaya visibilitas, warna, garis, dan transformasi tetap utuh saat dijadikan gambar.
 */
export function serializeCatSvg(
  svg: Element | null,
  targetSize?: number,
): Promise<HTMLImageElement | null> {
  if (!(svg instanceof SVGSVGElement)) return Promise.resolve(null)
  const copy = svg.cloneNode(true) as SVGSVGElement
  const live = [svg, ...svg.querySelectorAll('*')]
  const cloned = [copy, ...copy.querySelectorAll('*')]

  live.forEach((element, index) => {
    const target = cloned[index]
    if (!target) return
    const tag = element.tagName.toLowerCase()
    if (NON_RENDERED_SVG_TAGS.has(tag) || tag.startsWith('fe')) return
    const style = getComputedStyle(element)
    const parts = [
      `display:${style.display}`,
      `visibility:${style.visibility}`,
      `opacity:${style.opacity}`,
      `fill:${style.fill}`,
      `fill-opacity:${style.fillOpacity}`,
      `fill-rule:${style.fillRule}`,
      `stroke:${style.stroke}`,
      `stroke-width:${style.strokeWidth}`,
      `stroke-linecap:${style.strokeLinecap}`,
      `stroke-linejoin:${style.strokeLinejoin}`,
      `stroke-opacity:${style.strokeOpacity}`,
      `transform:${style.transform}`,
      `transform-origin:${style.transformOrigin}`,
      `transform-box:${style.transformBox}`,
    ]
    if (style.strokeDasharray && style.strokeDasharray !== 'none') {
      parts.push(`stroke-dasharray:${style.strokeDasharray}`)
    }
    target.setAttribute('style', parts.join(';'))
    target.removeAttribute('class')
  })

  const box = svg.getBoundingClientRect()
  const vb = svg.viewBox?.baseVal
  const ratio =
    vb && vb.width > 0 && vb.height > 0
      ? vb.width / vb.height
      : box.width > 0 && box.height > 0
        ? box.width / box.height
        : 1

  let width = Math.max(1, Math.round(box.width))
  let height = Math.max(1, Math.round(box.height))
  if (targetSize && targetSize > 0) {
    if (ratio >= 1) {
      width = targetSize
      height = Math.max(1, Math.round(targetSize / ratio))
    } else {
      height = targetSize
      width = Math.max(1, Math.round(targetSize * ratio))
    }
  }

  copy.setAttribute('xmlns', 'http://www.w3.org/2000/svg')
  copy.setAttribute('width', String(width))
  copy.setAttribute('height', String(height))

  const url = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(new XMLSerializer().serializeToString(copy))}`
  return new Promise((resolve) => {
    const image = new Image()
    image.onload = () => resolve(image)
    image.onerror = () => resolve(null)
    image.src = url
  })
}

/** Paw logo atum (bentuk sama dengan komponen Paw, kotak pandang 6 10 52 50). */
export function drawPawMark(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  size: number,
  color: string,
) {
  ctx.save()
  ctx.translate(x, y)
  ctx.scale(size / 52, size / 52)
  ctx.translate(-6, -10)
  ctx.fillStyle = color
  for (const toe of PAW_TOES) {
    ctx.beginPath()
    ctx.ellipse(toe.cx, toe.cy, toe.rx, toe.ry, (toe.rotate * Math.PI) / 180, 0, Math.PI * 2)
    ctx.fill()
  }
  ctx.fill(new Path2D(PAW_PAD))
  ctx.restore()
}

/** Ikon Kata (siluet kartu dua lapis dari `iconGlyphs.tsx`, kanvas 24 x 24). */
export function drawCardsMark(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  size: number,
  color: string,
) {
  ctx.save()
  ctx.translate(x, y)
  ctx.scale(size / 24, size / 24)
  ctx.fillStyle = color
  ctx.strokeStyle = color
  ctx.lineWidth = 1.2
  ctx.lineJoin = 'round'
  ctx.lineCap = 'round'
  ctx.globalAlpha = 0.62
  const back = new Path2D('M3 6l3 2 3-2h4q2 0 2 2v11q0 2-2 2H5q-2 0-2-2z')
  ctx.fill(back, 'evenodd')
  ctx.stroke(back)
  ctx.globalAlpha = 1
  const front = new Path2D('M9 3l3 2 3-2h4q2 0 2 2v12H9zM12 10h6v2h-6zM12 14h4v1.5h-4z')
  ctx.fill(front, 'evenodd')
  ctx.stroke(front)
  ctx.restore()
}

/** Ikon Kanji (siluet blok dua lapis dari `iconGlyphs.tsx`, kanvas 24 x 24). */
export function drawBlocksMark(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  size: number,
  color: string,
) {
  ctx.save()
  ctx.translate(x, y)
  ctx.scale(size / 24, size / 24)
  ctx.fillStyle = color
  ctx.strokeStyle = color
  ctx.lineWidth = 1.2
  ctx.lineJoin = 'round'
  ctx.lineCap = 'round'
  const topLeft = new Path2D('M3 3l4 3 4-3v8H3z')
  ctx.fill(topLeft, 'evenodd')
  ctx.stroke(topLeft)
  ctx.globalAlpha = 0.62
  const topRight = new Path2D('M13 3l4 3 4-3v8h-8z')
  ctx.fill(topRight, 'evenodd')
  ctx.stroke(topRight)
  ctx.globalAlpha = 1
  const base = new Path2D('M5 14h14q2 0 2 2v3q0 2-2 2H5q-2 0-2-2v-3q0-2 2-2z')
  ctx.fill(base, 'evenodd')
  ctx.stroke(base)
  ctx.restore()
}

/** Kilau bintang empat sudut untuk aksen perayaan streak dan panggung kostum. */
export function drawSparkle(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  radius: number,
  color: string,
  alpha = 0.85,
) {
  ctx.save()
  ctx.translate(cx, cy)
  ctx.fillStyle = color
  ctx.globalAlpha = alpha
  ctx.beginPath()
  ctx.moveTo(0, -radius)
  ctx.quadraticCurveTo(0, 0, radius, 0)
  ctx.quadraticCurveTo(0, 0, 0, radius)
  ctx.quadraticCurveTo(0, 0, -radius, 0)
  ctx.quadraticCurveTo(0, 0, 0, -radius)
  ctx.closePath()
  ctx.fill()
  ctx.restore()
}

/** Persegi panjang bersudut bulat penuh (tanpa sudut runcing, sesuai aturan atum). */
export function drawRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  width: number,
  height: number,
  radius: number,
) {
  const r = Math.min(radius, width / 2, height / 2)
  ctx.beginPath()
  ctx.moveTo(x + r, y)
  ctx.arcTo(x + width, y, x + width, y + height, r)
  ctx.arcTo(x + width, y + height, x, y + height, r)
  ctx.arcTo(x, y + height, x, y, r)
  ctx.arcTo(x, y, x + width, y, r)
  ctx.closePath()
}

export function canvasToPngBlob(canvas: HTMLCanvasElement): Promise<Blob | null> {
  return new Promise((resolve) => canvas.toBlob(resolve, 'image/png'))
}

/** Unduh berkas PNG langsung ke perangkat, melewati Web Share API. */
export function downloadPngBlob(blob: Blob, fileName: string): void {
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = fileName
  link.click()
  window.setTimeout(() => URL.revokeObjectURL(url), 1000)
}

/** Cek apakah browser saat ini menyatakan mendukung berbagi berkas PNG lewat Web Share API. */
export function canSharePngFiles(): boolean {
  if (import.meta.env.MODE === 'mobile' || typeof navigator === 'undefined') return false
  if (typeof navigator.canShare !== 'function' || typeof File !== 'function') return false
  try {
    return navigator.canShare({ files: [new File([], 'atum.png', { type: 'image/png' })] })
  } catch {
    return false
  }
}

/**
 * Bagikan berkas PNG lewat Capacitor Share (mode mobile), Web Share API (web dengan dukungan berkas),
 * atau unduh langsung sebagai cadangan.
 */
export async function shareOrDownloadPng({
  blob,
  fileName,
  title,
  fallbackOnAbort = false,
}: {
  blob: Blob
  fileName: string
  title: string
  /** Jatuh ke unduhan saat Web Share menolak dengan `AbortError` (untuk layar satu tombol seperti hasil ujian). */
  fallbackOnAbort?: boolean
}): Promise<'shared' | 'downloaded' | 'cancelled'> {
  if (import.meta.env.MODE === 'mobile') {
    const { shareNativeImage } = await import('@/services/native/files')
    try {
      await shareNativeImage(fileName, blob, title)
      return 'shared'
    } catch {
      return 'cancelled'
    }
  }

  const file = new File([blob], fileName, { type: 'image/png' })
  if (navigator.canShare?.({ files: [file] })) {
    try {
      await navigator.share({ files: [file], title })
      return 'shared'
    } catch (error) {
      if (!fallbackOnAbort && error instanceof DOMException && error.name === 'AbortError') {
        return 'cancelled'
      }
      // Ditolak browser atau gagal berbagi: jatuh ke unduhan.
    }
  }

  downloadPngBlob(blob, fileName)
  return 'downloaded'
}
