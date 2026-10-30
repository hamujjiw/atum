import type { CityId } from '@/domain/city'
import { useAppState } from './useAppState'

/** Apakah animasi tiba di kota ini sudah pernah diputar untuk pengguna ini. */
export function useArrivalSeen(city: CityId): boolean {
  return useAppState().user?.settings.arrivals?.includes(city) ?? false
}
