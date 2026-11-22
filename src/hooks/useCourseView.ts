import { useMemo } from 'react'
import { HIDDEN_CITIES } from '@/domain/city'
import { buildCourseView } from '@/domain/courseView'
import { kanaPassed } from '@/domain/kanaGate'
import { course } from '@/services/local/contentService'
import { useAdmin } from './useAdmin'
import { useAppState } from './useAppState'

export function useCourseView() {
  const { progress } = useAppState()
  const admin = useAdmin()
  const kanaReady = kanaPassed(progress.kana)
  return useMemo(() => {
    const view = buildCourseView(course, progress, kanaReady, admin)
    return { ...view, cities: view.cities.filter((city) => !HIDDEN_CITIES.includes(city.meta.id)) }
  }, [progress, kanaReady, admin])
}
