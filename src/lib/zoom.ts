/**
 * Perbesaran halaman di tingkat layar besar (`--page-zoom` di tokens.css, dipasang sebagai `zoom` di html).
 * getBoundingClientRect, innerWidth, innerHeight, clientX, dan scrollY memakai piksel layar (sudah terkali zoom),
 * sedangkan nilai yang ditulis ke style memakai piksel CSS di dalam halaman. Ubah dulu dengan fungsi di sini.
 */
export function pageZoom(): number {
  if (typeof document === 'undefined') return 1
  const root = document.documentElement as HTMLElement & { currentCSSZoom?: number }
  const zoom = root.currentCSSZoom ?? parseFloat(getComputedStyle(root).zoom)
  return Number.isFinite(zoom) && zoom > 0 ? zoom : 1
}

/** Kotak elemen dalam piksel CSS halaman. */
export function cssRect(element: Element, zoom = pageZoom()): DOMRect {
  return toCss(element.getBoundingClientRect(), zoom)
}

export function toCss(rect: DOMRect, zoom = pageZoom()): DOMRect {
  if (zoom === 1) return rect
  return new DOMRect(rect.x / zoom, rect.y / zoom, rect.width / zoom, rect.height / zoom)
}

/** Lebar dan tinggi layar dalam piksel CSS halaman. */
export const viewportWidth = (zoom = pageZoom()) => window.innerWidth / zoom
export const viewportHeight = (zoom = pageZoom()) => window.innerHeight / zoom
