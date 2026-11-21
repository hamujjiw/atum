import { use, useCallback, useMemo } from 'react'
import { exerciseSpelling } from '@/domain/exerciseDisplay'
import { readingLetters } from '@/domain/readingLetters'
import { displayGlossary, kanjiReadings } from '@/services/local/contentService'
import { useAppState } from './useAppState'
import { ExerciseContext } from './useReadingAid'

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

export function useExerciseDisplay() {
  const exercise = use(ExerciseContext)
  const learned = useLearnedKanji()
  return useCallback(
    (text: string, kana?: string) =>
      exercise === 'regular' ? exerciseSpelling(text, kana, learned) : text,
    [exercise, learned],
  )
}

export function useDisplayText() {
  const spelling = useExerciseDisplay()
  return useCallback(
    (text: string) =>
      readingLetters(text, displayGlossary, kanjiReadings)
        .map((word) => spelling(word.segment.text, word.segment.gloss?.kana))
        .join(''),
    [spelling],
  )
}
