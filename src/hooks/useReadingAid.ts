import { createContext, use, useCallback, useMemo } from 'react'
import { hasKanji } from '@/domain/hints'
import { kanaChars } from '@/services/local/contentService'
import { useAppState } from './useAppState'

const READABLE_LEVEL = 2

export interface Aid {
  romaji: boolean
  taps: boolean
  audio: boolean
}

export const FULL_AID: Aid = { romaji: true, taps: true, audio: true }
/** Tes penempatan: romaji dan arti ketuk dimatikan supaya tidak membocorkan jawaban. */
export const PLACEMENT_AID: Aid = { romaji: false, taps: false, audio: true }
/** Bagian "Tanpa bantuan" di akhir ulangan: tanpa romaji, arti ketuk, dan suara. */
export const NO_AID: Aid = { romaji: false, taps: false, audio: false }

export const AidContext = createContext<Aid>(FULL_AID)

export function useAid(): Aid {
  return use(AidContext)
}

/** Menentukan apakah romaji perlu tampil di atas satu suku kata. */
export function useReadingAid() {
  const { user, srs } = useAppState()
  const { romaji } = useAid()
  const mode = romaji ? (user?.settings.romaji ?? 'auto') : 'never'

  const readable = useMemo(() => {
    const chars = new Set<string>()
    for (const [char, id] of kanaChars) {
      if ((srs.items[id]?.lvl ?? 0) >= READABLE_LEVEL) chars.add(char)
    }
    return chars
  }, [srs])

  return useCallback(
    (mora: string): boolean => {
      if (mode === 'never') return false
      const chars = [...mora].filter((char) => kanaChars.has(char))
      if (chars.length === 0) return false
      return mode === 'always' || chars.some((char) => !readable.has(char))
    },
    [mode, readable],
  )
}

/** Nilai lama pengaturan furigana berupa boolean atau 'auto'; semuanya dibaca sebagai selalu tampil. */
export function furiganaMode(value: unknown): 'always' | 'never' {
  return value === 'never' || value === false ? 'never' : 'always'
}

/** Furigana selalu tampil di atas kata berkanji, termasuk di bagian "Tanpa bantuan", kecuali dimatikan di Pengaturan. */
export function useFurigana() {
  const { user } = useAppState()
  const mode = furiganaMode(user?.settings.furigana)
  return useCallback((word: string): boolean => mode === 'always' && hasKanji(word), [mode])
}
