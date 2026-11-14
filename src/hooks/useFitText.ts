import { useLayoutEffect, type RefObject } from 'react'

/** Skala ukuran teks Jepang dari besar ke kecil; --jp-xs (16 px) adalah batas bawah (keputusan bagian 6). */
const STEPS = ['--jp-xl', '--jp-lg', '--jp-md', '--jp-sm', '--jp-xs'] as const

function room(box: HTMLElement): number {
  const style = getComputedStyle(box)
  return box.clientWidth - parseFloat(style.paddingLeft) - parseFloat(style.paddingRight)
}

/**
 * Kotak yang lebarnya menentukan: kartu (`button`) atau wadah bertanda `data-fit-box`, bukan pembungkus yang
 * lebarnya mengikuti isi. Cadangannya elemen terdekat yang bukan inline.
 */
function boxOf(element: HTMLElement): HTMLElement | null {
  const marked = element.closest<HTMLElement>('button, [data-fit-box]')
  if (marked) return marked
  let node = element.parentElement
  while (node && getComputedStyle(node).display === 'inline') node = node.parentElement
  return node
}

/** Kata terlebar kalau tidak dibungkus. */
function widest(element: HTMLElement): number {
  element.dataset.measuring = ''
  let max = 0
  for (const word of element.querySelectorAll<HTMLElement>('[data-word]'))
    max = Math.max(
      max,
      word.offsetWidth +
        parseFloat(getComputedStyle(word).marginLeft) +
        parseFloat(getComputedStyle(word).marginRight) +
        1,
    )
  delete element.dataset.measuring
  return max
}

/**
 * Teks di kartu, ubin, dan pilihan: ukuran turun bertahap dalam skala --jp-* sampai --jp-xs selama ada kata
 * yang lebih lebar dari kotaknya. Kalau di --jp-xs masih tidak muat, kata dibungkus di batas huruf (CSS).
 */
export function useFitText(ref: RefObject<HTMLElement | null>, enabled: boolean, key: string) {
  useLayoutEffect(() => {
    const element = ref.current
    if (!enabled || !element) return
    const box = boxOf(element)
    if (!box) return
    const fit = () => {
      element.style.fontSize = ''
      const base = parseFloat(getComputedStyle(element).fontSize)
      const root = getComputedStyle(document.documentElement)
      const steps = STEPS.filter((token) => parseFloat(root.getPropertyValue(token)) < base - 0.5)
      const space = room(box)
      if (widest(element) <= space) return
      for (const token of steps) {
        element.style.fontSize = `var(${token})`
        if (widest(element) <= space) return
      }
    }
    fit()
    let width = box.clientWidth
    const observer = new ResizeObserver(() => {
      if (box.clientWidth === width) return
      width = box.clientWidth
      fit()
    })
    observer.observe(box)
    void document.fonts?.ready.then(fit)
    return () => observer.disconnect()
  }, [ref, enabled, key])
}
