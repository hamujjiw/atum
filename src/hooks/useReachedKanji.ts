import { useMemo } from 'react'
import { kanjiUnits } from '@/domain/kanjiShelves'
import { course } from '@/services/local/contentService'

/** Kanji yang bisa dipelajari: semuanya, seperti kana, tanpa menunggu unitnya di peta. */
export function useReachedKanji(): Set<string> {
  return useMemo(() => new Set(kanjiUnits(course).keys()), [])
}
