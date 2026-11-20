import { useMemo } from 'react'
import { activeSrs, restedItems } from '@/domain/taught'
import { course } from '@/services/local/contentService'
import { useAppState } from './useAppState'

/** Hafalan tanpa butir kurikulum lama yang belum diajarkan di jalur sekarang (diistirahatkan, tidak dihapus). */
export function useActiveSrs() {
  const { srs, progress } = useAppState()
  const rested = useMemo(() => restedItems(course, progress), [progress])
  const items = useMemo(() => activeSrs(srs.items, rested), [srs.items, rested])
  return { items }
}
