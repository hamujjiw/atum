import { createContext, use, useCallback } from 'react'
import { type Segment } from '@/domain/hints'
import { aidOn, unreadKanjiPartsFor, type KanjiPart } from '@/domain/readingLetters'
import { isKanjiRead } from '@/domain/srs'
import { kanjiReadings } from '@/services/local/contentService'
import { useAppState } from './useAppState'

interface Aid {
  romaji: boolean
  taps: boolean
  audio: boolean
}

export const FULL_AID: Aid = { romaji: true, taps: true, audio: true }
export const EXERCISE_AID: Aid = { ...FULL_AID, romaji: false }
export const PLACEMENT_AID: Aid = { ...EXERCISE_AID, taps: false }
export const NO_AID: Aid = { ...PLACEMENT_AID, audio: false }

export const AidContext = createContext<Aid>(EXERCISE_AID)

export function useAid(): Aid {
  return use(AidContext)
}

export { aidOn }

/** Kanji yang sudah cukup dihafal untuk tampil tanpa furigana. */
export function useKanjiLearned() {
  const { srs } = useAppState()
  return useCallback((char: string) => isKanjiRead(srs.items, char), [srs.items])
}

export function unreadKanjiParts(
  segment: Segment,
  isKanjiLearned: (char: string) => boolean,
): KanjiPart[] {
  return unreadKanjiPartsFor(segment, isKanjiLearned, kanjiReadings)
}

export interface Reading {
  /** Romaji di atas kana, bila diizinkan di tampilan ini. */
  romaji: boolean
  /** Furigana kana di atas kanji. */
  furigana: boolean
}

export function useReading(): Reading {
  const { user } = useAppState()
  const { romaji } = useAid()
  return {
    romaji: romaji && aidOn(user?.settings.romaji),
    furigana: true,
  }
}
