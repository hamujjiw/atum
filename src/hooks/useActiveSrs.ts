import { useMemo } from 'react'
import { activeSrs, taughtItems } from '@/domain/taught'
import { course } from '@/services/local/contentService'
import { useAppState } from './useAppState'

/** Hafalan tanpa butir kurikulum lama yang belum diajarkan di jalur sekarang (diistirahatkan, tidak dihapus). */
export function useActiveSrs() {
  const { srs, progress } = useAppState()
  const items = useMemo(
    () => activeSrs(course, progress, srs.items, srs.words),
    [srs.items, srs.words, progress],
  )
  const taught = useMemo(() => [...taughtItems(course, progress)], [progress])
  return { items, taught }
}
