import { useMemo } from 'react'
import { citiesOf, HIDDEN_CITIES, isUpcomingLevel } from '@/domain/city'
import {
  letterLocation,
  letterSortOrder,
  letterToOffer,
  newLetters,
  unlockedLetters,
  type LetterScript,
} from '@/domain/letters'
import { contentService } from '@/services'
import { course } from '@/services/local/contentService'
import { useAdmin } from './useAdmin'
import { useAppState } from './useAppState'
import { useAsync } from './useAsync'

const allCities = citiesOf(course)
const levelOfCity = (id: string) => allCities.find((city) => city.id === id)?.jlptLevel ?? ''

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
    // Surat kota di UPCOMING_LEVELS disembunyikan untuk semua pengguna termasuk admin; kota tersembunyi lain hanya admin.
    const all = (letters ?? [])
      .filter((letter) => {
        const loc = letterLocation(course, letter)
        if (!loc) return true
        if (isUpcomingLevel(levelOfCity(loc.city))) return false
        return admin || !HIDDEN_CITIES.includes(loc.city)
      })
      .sort((a, b) => letterSortOrder(course, a) - letterSortOrder(course, b))
    return {
      letters: all,
      unlocked: unlockedLetters(course, progress, all, admin),
      fresh: newLetters(course, progress, all, admin),
      offer: letterToOffer(course, progress, all, admin),
    }
  }, [letters, progress, admin])
}

/** Surat yang akan ditawarkan popup di peta Belajar (aturan penundaan menyusul bersama popupnya). */
export function useLetterOffer(): LetterScript | null {
  return useLetters().offer
}
