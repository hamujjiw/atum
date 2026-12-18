import { useMemo } from 'react'
import type { SetId } from '@/domain/costume'
import { DEFAULT_MASCOT, type MascotId } from '@/domain/mascot'
import { normalizeLook, type CatLook } from '@/domain/catLook'
import { t } from '@/strings'
import { useAppState } from './useAppState'

export function useMascot(): MascotId {
  return useAppState().user?.mascot ?? DEFAULT_MASCOT
}

/** Set kostum yang sedang dipakai kucing pengguna. */
export function useWear(): SetId | null {
  return useAppState().user?.closet?.wear ?? null
}

/** Penampilan kucing pengguna: corak, warna, mata, dan bentuk. */
export function useCatLook(): CatLook {
  const look = useAppState().user?.settings.look
  return useMemo(() => normalizeLook(look), [look])
}

/** Nama kucing pengguna: pilihannya sendiri, atau nama karakternya. */
export function useCatName(): string {
  const state = useAppState()
  return state.user?.settings.catName || t.mascots[state.user?.mascot ?? DEFAULT_MASCOT].name
}
