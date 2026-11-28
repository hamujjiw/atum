import { useLayoutEffect } from 'react'
import { useAppState } from './useAppState'

/**
 * Menerapkan pilihan tampilan. Bawaannya terang: `index.html` sudah memasang `data-theme="light"` supaya tidak ada
 * kedipan gelap saat dimuat. "Ikuti HP" melepas atributnya, jadi CSS memakai setelan sistem.
 */
export function useTheme() {
  const { user } = useAppState()
  const theme = user?.settings.theme ?? 'light'

  useLayoutEffect(() => {
    const root = document.documentElement
    const previous = root.dataset.theme
    if (theme === 'system') delete root.dataset.theme
    else root.dataset.theme = theme
    return () => {
      if (previous === undefined) delete root.dataset.theme
      else root.dataset.theme = previous
    }
  }, [theme])
}
