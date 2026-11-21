import { useCallback, useMemo } from 'react'
import { useAppState } from './useAppState'

export function useLearnedKanji() {
  const { srs } = useAppState()
  return useMemo(
    () =>
      new Set(
        Object.entries(srs.items)
          .filter(([id, item]) => id.startsWith('kanji:') && item.lvl > 0)
          .map(([id]) => id.slice('kanji:'.length)),
      ),
    [srs.items],
  )
}

export function useDisplayText() {
  return useCallback((text: string) => text, [])
}
