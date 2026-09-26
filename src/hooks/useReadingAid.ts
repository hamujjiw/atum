import { createContext, use, useCallback, useMemo } from 'react'
import { hasKanji } from '@/domain/hints'
import { kanaChars, kanjiChars } from '@/services/local/contentService'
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

/** Nilai lama pengaturan furigana berupa boolean; true berarti otomatis. */
export function furiganaMode(value: unknown): 'auto' | 'always' | 'never' {
  if (value === 'always' || value === 'never') return value
  return value === false ? 'never' : 'auto'
}

/** Menentukan apakah furigana perlu tampil di atas sebuah kata berkanji. */
export function useFurigana() {
  const { user, srs } = useAppState()
  const { romaji } = useAid()
  const mode = romaji ? furiganaMode(user?.settings.furigana) : 'never'
  return useCallback(
    (word: string): boolean => {
      if (mode === 'never') return false
      if (mode === 'always') return true
      return [...word].some((char) => {
        if (!hasKanji(char)) return false
        const id = kanjiChars.get(char)
        return id === undefined || (srs.items[id]?.lvl ?? 0) < READABLE_LEVEL
      })
    },
    [mode, srs],
  )
}
