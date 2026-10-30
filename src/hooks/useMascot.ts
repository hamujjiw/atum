import type { CostumeId } from '@/domain/costume'
import { DEFAULT_MASCOT, type MascotId } from '@/domain/mascot'
import { normalizeLook, type CatLook } from '@/domain/catLook'
import { t } from '@/strings'
import { useAppState } from './useAppState'

export function useMascot(): MascotId {
  return useAppState().user?.mascot ?? DEFAULT_MASCOT
}

/** Kostum yang sedang dipakai kucing pengguna. */
export function useCostume(): CostumeId | null {
  return useAppState().user?.costume ?? null
}

/** Biji urutan keping puzzle: waktu akun dibuat, jadi tiap akun mendapat urutan keping sendiri. */
export function usePuzzleSeed(): number {
  return useAppState().user?.createdAt ?? 0
}

/** Penampilan kucing pengguna: corak, warna, mata, dan bentuk. */
export function useCatLook(): CatLook {
  return normalizeLook(useAppState().user?.settings.look)
}

/** Nama kucing pengguna: pilihannya sendiri, atau nama karakternya. */
export function useCatName(): string {
  const state = useAppState()
  return state.user?.settings.catName || t.mascots[state.user?.mascot ?? DEFAULT_MASCOT].name
}
