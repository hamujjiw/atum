import { useCallback } from 'react'
import type { CityView, CourseView } from '@/domain/courseView'
import { progressService } from '@/services'
import { useAppState } from './useAppState'

/**
 * Kota yang dibuka di peta Belajar: pilihan terakhir pengguna kalau kota itu terbuka, selain itu kota
 * terbuka paling jauh yang sudah punya unit.
 */
export function useCity(view: CourseView): {
  city: CityView
  select: (id: string) => Promise<void>
} {
  const chosen = useAppState().user?.settings.city
  const open = view.cities.filter((city) => city.unlocked && city.available)
  const city =
    open.find((entry) => entry.meta.id === chosen) ?? open.at(-1) ?? (view.cities[0] as CityView)
  const select = useCallback((id: string) => progressService.updateSettings({ city: id }), [])
  return { city, select }
}
