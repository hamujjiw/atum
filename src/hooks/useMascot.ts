import { DEFAULT_MASCOT, type MascotId } from '@/domain/mascot'
import { useAppState } from './useAppState'

export function useMascot(): MascotId {
  return useAppState().user?.mascot ?? DEFAULT_MASCOT
}
