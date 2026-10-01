import type { CostumeId } from '@/domain/costume'
import { DEFAULT_MASCOT, type MascotId } from '@/domain/mascot'
import { useAppState } from './useAppState'

export function useMascot(): MascotId {
  return useAppState().user?.mascot ?? DEFAULT_MASCOT
}

/** Kostum yang sedang dipakai kucing pengguna. */
export function useCostume(): CostumeId | null {
  return useAppState().user?.costume ?? null
}
