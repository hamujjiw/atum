import { useMemo } from 'react'
import type { ProgressDoc } from '@/domain/progressModel'
import type { SrsItem } from '@/domain/srs'
import { activeSrs, taughtItems } from '@/domain/taught'
import { course } from '@/services/local/contentService'
import { useAdmin, useLearnedView } from './useAdmin'
import { useAppState } from './useAppState'

/**
 * Hafalan tanpa butir kurikulum lama yang belum diajarkan di jalur sekarang (diistirahatkan, tidak dihapus).
 * `view` memakai tampilan admin semua dipelajari (`useLearnedView`); pemutar pelajaran memakai hafalan asli.
 */
export function useActiveSrs(view = false) {
  const real = useAppState()
  const shown = useLearnedView()
  const admin = useAdmin()
  // Tampilan admin semua dipelajari: semua butir dianggap sudah diajarkan, tanpa diistirahatkan.
  const allLearned = view && shown !== real
  const { srs, progress } = allLearned ? shown : real
  const items = useMemo(
    () => (allLearned ? srs.items : sharedActive(progress, srs.items, srs.words, admin)),
    [allLearned, srs.items, srs.words, progress, admin],
  )
  const taught = useMemo(
    () => (allLearned ? Object.keys(srs.items) : sharedTaught(progress, admin)),
    [allLearned, srs.items, progress, admin],
  )
  return { items, taught }
}

// Banyak komponen memakai hook ini sekaligus; hasil bersama membuat turunannya (mis. ulangan jatuh tempo di
// useDueReview) cukup dihitung sekali untuk keadaan yang sama.
let lastActive: { args: unknown[]; value: ReturnType<typeof activeSrs> } | null = null
let lastTaught: { progress: unknown; admin: boolean; value: string[] } | null = null

function sharedActive(
  ...args: [ProgressDoc, Record<string, SrsItem>, Record<string, SrsItem> | undefined, boolean]
) {
  if (!lastActive || lastActive.args.some((value, index) => value !== args[index])) {
    lastActive = { args, value: activeSrs(course, ...args) }
  }
  return lastActive.value
}

function sharedTaught(progress: ProgressDoc, admin: boolean) {
  if (!lastTaught || lastTaught.progress !== progress || lastTaught.admin !== admin) {
    lastTaught = { progress, admin, value: [...taughtItems(course, progress, admin)] }
  }
  return lastTaught.value
}
