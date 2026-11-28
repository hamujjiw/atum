import { useMemo } from 'react'
import { useCity } from './useCity'
import { useCourseView } from './useCourseView'

/**
 * Kota yang terbuka, dengan aturan yang sama dengan pemilih kota dan peta (tiket, Paw kota sebelumnya, tes lompat,
 * admin), dan kota yang sedang dipilih di peta. Dipakai tab Kata, tab Huruf (kanji), dan Profil.
 */
export function useOpenCities(): { open: ReadonlySet<string>; current: string } {
  const view = useCourseView()
  const { city } = useCity(view)
  const key = view.cities
    .filter((entry) => entry.unlocked)
    .map((entry) => entry.meta.id)
    .join()
  return useMemo(
    () => ({ open: new Set(key.split(',').filter(Boolean)), current: city.meta.id }),
    [key, city.meta.id],
  )
}
