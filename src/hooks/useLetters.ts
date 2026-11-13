import { useMemo } from 'react'
import { letterToOffer, newLetters, unlockedLetters, type LetterScript } from '@/domain/letters'
import { contentService } from '@/services'
import { course } from '@/services/local/contentService'
import { useAppState } from './useAppState'
import { useAsync } from './useAsync'

/** Surat Tegami dan keadaannya: terbuka, baru (belum dibuka), dan satu yang ditawarkan di popup. */
export function useLetters(): {
  letters: LetterScript[]
  unlocked: LetterScript[]
  fresh: LetterScript[]
  offer: LetterScript | null
} {
  const progress = useAppState().progress
  const letters = useAsync(() => contentService.getLetters(), []).data
  return useMemo(() => {
    const all = letters ?? []
    return {
      letters: all,
      unlocked: unlockedLetters(course, progress, all),
      fresh: newLetters(course, progress, all),
      offer: letterToOffer(course, progress, all),
    }
  }, [letters, progress])
}

/** Surat yang akan ditawarkan popup di peta Belajar (aturan penundaan menyusul bersama popupnya). */
export function useLetterOffer(): LetterScript | null {
  return useLetters().offer
}
