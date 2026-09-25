import { useLayoutEffect } from 'react'
import { useAppState } from './useAppState'

/** Menerapkan pilihan tampilan. "Ikuti HP" tidak menyentuh atribut, jadi CSS memakai setelan sistem. */
export function useTheme() {
  const { user } = useAppState()
  const theme = user?.settings.theme ?? 'system'

  useLayoutEffect(() => {
    if (theme === 'system') return
    const root = document.documentElement
    const previous = root.dataset.theme
    root.dataset.theme = theme
    return () => {
      if (previous === undefined) delete root.dataset.theme
      else root.dataset.theme = previous
    }
  }, [theme])
}
