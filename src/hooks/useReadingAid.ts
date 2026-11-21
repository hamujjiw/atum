import { createContext, use, useCallback } from 'react'
import { furiganaParts, hasKanji, type Segment } from '@/domain/hints'
import { aidOn, splitKanjiRun } from '@/domain/readingLetters'
import { isKanjiLearned } from '@/domain/srs'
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

export const AidContext = createContext<Aid>(FULL_AID)

export function useAid(): Aid {
  return use(AidContext)
}

export { aidOn }

export function useKanjiLearned() {
  const { srs } = useAppState()
  return useCallback((char: string) => isKanjiLearned(srs.items, char), [srs.items])
}

export function unreadKanjiParts(
  { text, gloss }: Segment,
  isKanjiLearned: (char: string) => boolean,
) {
  if (!gloss?.kana || !hasKanji(text)) return [{ text, reading: undefined }]
  return furiganaParts(text, gloss.kana).flatMap((part) => {
    if (!part.reading) return [{ text: part.text, reading: undefined }]
    const chars = [...part.text]
    const known = (char: string, index: number) =>
      !hasKanji(char) || isKanjiLearned(char === '々' ? (chars[index - 1] ?? char) : char)
    if (chars.every(known)) return [{ text: part.text, reading: undefined }]
    if (!chars.some(known)) return [{ text: part.text, reading: part.reading }]
    return splitKanjiRun(part.text, part.reading, kanjiReadings).map(({ text, kana }, index) => ({
      text,
      reading: text.length === 1 && known(text, index) ? undefined : kana,
    }))
  })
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
