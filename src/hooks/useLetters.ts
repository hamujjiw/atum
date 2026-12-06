import { useMemo } from 'react'
import { cityOfStage, HIDDEN_CITIES } from '@/domain/city'
import { letterToOffer, newLetters, unlockedLetters, type LetterScript } from '@/domain/letters'
import { contentService } from '@/services'
import { course } from '@/services/local/contentService'
import { useAdmin } from './useAdmin'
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
  const admin = useAdmin()
  const letters = useAsync(() => contentService.getLetters(), []).data
  return useMemo(() => {
    // Surat kota tersembunyi (Kobe sebelum rilis) hanya terlihat oleh admin.
    const all = (letters ?? []).filter((letter) => {
      if (admin) return true
      const stage = course.stages.find((candidate) => candidate.id === letter.stage)
      return !stage || !HIDDEN_CITIES.includes(cityOfStage(course, stage))
    })
    return {
      letters: all,
      unlocked: unlockedLetters(course, progress, all),
      fresh: newLetters(course, progress, all),
      offer: letterToOffer(course, progress, all),
    }
  }, [letters, progress, admin])
}

/** Surat yang akan ditawarkan popup di peta Belajar (aturan penundaan menyusul bersama popupnya). */
export function useLetterOffer(): LetterScript | null {
  return useLetters().offer
}
