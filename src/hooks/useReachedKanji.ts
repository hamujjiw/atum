import { useMemo } from 'react'
import { kanjiUnits } from '@/domain/kanjiShelves'
import { course } from '@/services/local/contentService'
import { useAdmin } from './useAdmin'
import { useCourseView } from './useCourseView'

/** Kanji yang unitnya sudah tercapai di peta (sedang berjalan atau selesai); admin membuka semuanya. */
export function useReachedKanji(): Set<string> {
  const view = useCourseView()
  const admin = useAdmin()
  return useMemo(() => {
    const open = new Set(
      view.stages.flatMap((stage) =>
        stage.units.filter((unit) => admin || unit.status !== 'locked').map((unit) => unit.meta.id),
      ),
    )
    return new Set(
      [...kanjiUnits(course)].filter(([, home]) => open.has(home.unitId)).map(([id]) => id),
    )
  }, [view, admin])
}
