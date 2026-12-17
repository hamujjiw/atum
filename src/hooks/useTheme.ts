import { useLayoutEffect } from 'react'
import { useAppState } from './useAppState'

const DARK_MEDIA = '(prefers-color-scheme: dark)'

function readToken(root: HTMLElement, name: string): string | null {
  const value = window.getComputedStyle(root).getPropertyValue(name).trim()
  return value || null
}

/**
 * Menerapkan pilihan tampilan. Bawaannya terang: `index.html` sudah memasang `data-theme="light"` supaya tidak ada
 * kedipan gelap saat dimuat. "Ikuti HP" melepas atributnya, jadi CSS memakai setelan sistem. Tag meta
 * `color-scheme` dan `theme-color` ikut disinkronkan agar bilah browser/PWA mengikuti tema aktif.
 */
export function useTheme() {
  const { user } = useAppState()
  const theme = user?.settings.theme ?? 'light'

  useLayoutEffect(() => {
    const root = document.documentElement
    const previous = root.dataset.theme
    const colorSchemeMeta = document.querySelector<HTMLMetaElement>('meta[name="color-scheme"]')
    const themeColorMeta = document.querySelector<HTMLMetaElement>('meta[name="theme-color"]')
    const previousScheme = colorSchemeMeta?.getAttribute('content') ?? null
    const previousColor = themeColorMeta?.getAttribute('content') ?? null

    if (theme === 'system') delete root.dataset.theme
    else root.dataset.theme = theme

    const media = typeof window.matchMedia === 'function' ? window.matchMedia(DARK_MEDIA) : null
    const syncMeta = () => {
      const isDark = theme === 'dark' || (theme === 'system' && Boolean(media?.matches))
      if (colorSchemeMeta) {
        colorSchemeMeta.setAttribute('content', theme === 'system' ? 'light dark' : theme)
      }
      if (themeColorMeta) {
        const nextColor = isDark
          ? readToken(root, '--night')
          : (readToken(root, '--ai-600') ?? previousColor)
        if (nextColor) themeColorMeta.setAttribute('content', nextColor)
      }
    }
    syncMeta()

    if (theme === 'system' && media) media.addEventListener?.('change', syncMeta)

    return () => {
      if (theme === 'system' && media) media.removeEventListener?.('change', syncMeta)
      if (previous === undefined) delete root.dataset.theme
      else root.dataset.theme = previous
      if (colorSchemeMeta && previousScheme !== null) {
        colorSchemeMeta.setAttribute('content', previousScheme)
      }
      if (themeColorMeta && previousColor !== null) {
        themeColorMeta.setAttribute('content', previousColor)
      }
    }
  }, [theme])
}
