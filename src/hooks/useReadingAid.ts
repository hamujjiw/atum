import { createContext, use, useCallback, useMemo } from 'react'
import { hasKanji } from '@/domain/hints'
import { kanjiWordId } from '@/domain/kanjiSession'
import type { RomajiAid } from '@/services/types'
import { kanaChars, kanjiChars } from '@/services/local/contentService'
import { useAppState } from './useAppState'

const READABLE_LEVEL = 2

export interface Aid {
  romaji: boolean
  taps: boolean
  audio: boolean
  /** Unit yang sudah lewat tahap kana: romaji hanya tampil kalau pengguna memilih Selalu. */
  romajiOff?: boolean
}

export const FULL_AID: Aid = { romaji: true, taps: true, audio: true }
export const KANA_READER_AID: Aid = { ...FULL_AID, romajiOff: true }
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
  const { romaji, romajiOff } = useAid()
  const setting = user?.settings.romaji ?? 'auto'
  const mode = !romaji || (romajiOff && setting !== 'always') ? 'never' : setting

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

/** Nilai lama pengaturan furigana berupa boolean; true dibaca sebagai selalu tampil. */
export function furiganaMode(value: unknown): RomajiAid {
  if (value === 'never' || value === false) return 'never'
  return value === 'auto' ? 'auto' : 'always'
}

/** Kanji yang sudah cukup dikuasai di tab Huruf sehingga furigananya boleh memudar (mode Otomatis). */
const KNOWN_KANJI_LEVEL = 3

/**
 * Furigana tampil di atas kata berkanji, termasuk di bagian "Tanpa bantuan". Mode Otomatis menyembunyikannya
 * per kata: kata yang bacaannya sudah level 3 di tab Huruf, atau semua kanjinya sudah level 3, tampil tanpa
 * furigana (tugas 19).
 */
export function useFurigana() {
  const { user, srs } = useAppState()
  const mode = furiganaMode(user?.settings.furigana)
  const known = useMemo(() => {
    const chars = new Set<string>()
    if (mode !== 'auto') return chars
    for (const [char, id] of kanjiChars) {
      if ((srs.items[id]?.lvl ?? 0) >= KNOWN_KANJI_LEVEL) chars.add(char)
    }
    return chars
  }, [mode, srs])
  return useCallback(
    (word: string): boolean => {
      if (mode === 'never' || !hasKanji(word)) return false
      if (mode === 'always') return true
      // Kata yang bacaannya sudah dihafal di tab Huruf, atau semua kanjinya sudah dikuasai.
      if ((srs.kanji?.[kanjiWordId(word)]?.lvl ?? 0) >= KNOWN_KANJI_LEVEL) return false
      return [...word].some((char) => hasKanji(char) && !known.has(char))
    },
    [mode, known, srs],
  )
}
