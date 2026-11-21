import { createContext, use, useCallback } from 'react'
import { hasKanji } from '@/domain/hints'
import { aidOn } from '@/domain/readingLetters'
import { useAppState } from './useAppState'

interface Aid {
  romaji: boolean
  furigana?: boolean
  taps: boolean
  audio: boolean
}

export const FULL_AID: Aid = { romaji: true, taps: true, audio: true }
/** Tes penempatan: romaji dan arti ketuk dimatikan supaya tidak membocorkan jawaban. */
export const PLACEMENT_AID: Aid = { romaji: false, taps: false, audio: true }
export const EXERCISE_AID: Aid = { ...FULL_AID, romaji: false, furigana: false }
/** Bagian "Tanpa bantuan" di akhir ulangan: tanpa romaji, arti ketuk, dan suara. */
export const NO_AID: Aid = { romaji: false, taps: false, audio: false }

export const AidContext = createContext<Aid>(FULL_AID)

export function useAid(): Aid {
  return use(AidContext)
}

export { aidOn }

export interface Reading {
  /** Romaji di atas setiap huruf kana dan setiap kanji. */
  romaji: boolean
  /** Furigana kana di atas kanji, hanya kalau romaji tidak tampil (satu jenis bantuan per tampilan). */
  furigana: boolean
}

/** Bantuan baca yang berlaku di tampilan ini, dari pengaturan Romaji dan Furigana serta konteks bantuan. */
export function useReading(): Reading {
  const { user } = useAppState()
  const { romaji, furigana = true } = useAid()
  const romajiShown = romaji && aidOn(user?.settings.romaji)
  return {
    romaji: romajiShown,
    furigana: furigana && !romajiShown && aidOn(user?.settings.furigana),
  }
}

/** Furigana surat Tegami: semua kata berkanji, kalau pengaturan Furigana menyala. */
export function useFurigana() {
  const { user } = useAppState()
  const on = aidOn(user?.settings.furigana)
  return useCallback((word: string): boolean => on && hasKanji(word), [on])
}
