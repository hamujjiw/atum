import { useCallback, useMemo, useRef } from 'react'
import {
  addMarks,
  markOf,
  parseMarks,
  writtenGroups,
  type PracticeKindMark,
} from '@/domain/practiceMarks'
import { prefService } from '@/services'
import { useDevicePref } from './useDevicePref'

export const markPractice = (kind: PracticeKindMark, ids: readonly string[]) => {
  if (ids.length === 0) return
  prefService.set(
    'practiceDone',
    addMarks(
      prefService.get('practiceDone'),
      ids.map((id) => markOf(kind, id)),
    ),
  )
}

/** Apakah satu pecahan latihan sudah pernah diselesaikan. */
export function usePracticeMarks(kind: PracticeKindMark) {
  const [value] = useDevicePref('practiceDone')
  const marks = useMemo(() => parseMarks(value), [value])
  return useCallback((id: string) => marks.has(markOf(kind, id)), [kind, marks])
}

/** Mencatat huruf yang selesai ditulis; kelompoknya ditandai begitu semua hurufnya sudah ditulis. */
export function useWriteMarks(groups: readonly { id: string; letters: readonly string[] }[]) {
  const written = useRef(new Set<string>())
  return (letter: string) => {
    written.current.add(letter)
    markPractice('write', writtenGroups(groups, written.current))
  }
}
