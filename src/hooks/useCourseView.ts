import { useMemo } from 'react'
import { buildCourseView } from '@/domain/courseView'
import { course } from '@/services/local/contentService'
import { useAppState } from './useAppState'

export function useCourse() {
  return course
}

export function useCourseView() {
  const { progress } = useAppState()
  return useMemo(() => buildCourseView(course, progress), [progress])
}
