import { useMemo } from 'react'
import { HIDDEN_CITIES } from '@/domain/city'
import { buildCourseView } from '@/domain/courseView'
import { course, itemList } from '@/services/local/contentService'
import { useAdmin } from './useAdmin'
import { useAppState } from './useAppState'

const kanaIds = itemList.filter((item) => item.type === 'kana').map((item) => item.id)
export function useCourseView() {
  const { progress, srs } = useAppState()
  const admin = useAdmin()
  // Semua kana sudah dipelajari (tab Huruf atau tes awal): gerbang kana tidak perlu ujian.
  const kanaReady = useMemo(() => kanaIds.every((id) => srs.items[id]), [srs])
  return useMemo(() => {
    const view = buildCourseView(course, progress, kanaReady, admin)
    return { ...view, cities: view.cities.filter((city) => !HIDDEN_CITIES.includes(city.meta.id)) }
  }, [progress, kanaReady, admin])
}
