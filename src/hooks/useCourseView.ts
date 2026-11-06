import { useMemo } from 'react'
import { buildCourseView } from '@/domain/courseView'
import { course, itemList } from '@/services/local/contentService'
import { useAppState } from './useAppState'

const kanaIds = itemList.filter((item) => item.type === 'kana').map((item) => item.id)

export function useCourse() {
  return course
}

export function useCourseView() {
  const { progress, srs } = useAppState()
  // Semua kana sudah dipelajari (tab Huruf atau tes awal): gerbang kana tidak perlu ujian.
  const kanaReady = useMemo(() => kanaIds.every((id) => srs.items[id]), [srs])
  return useMemo(() => buildCourseView(course, progress, kanaReady), [progress, kanaReady])
}
