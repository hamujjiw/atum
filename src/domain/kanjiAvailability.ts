import { CITY_IDS, HIDDEN_CITIES } from './city'
import type { Course, Item } from './content'
import { pawEvidence } from './paw01'
import { okayamaPawCourse } from './pawCourse'
import { isPawId, PAW_MAP_CITIES, pawCityOf } from './pawMap'
import type { ProgressDoc } from './progressModel'

const LAST_MAP_PAW = Number(okayamaPawCourse.at(-1)!.id.slice(4))

/** Kota pemilik Paw sebuah kanji: kota peta Paw, atau kota sesudahnya (Kobe) untuk Paw setelah peta terakhir. */
export const kanjiPawCity = (paw: number): string | null =>
  pawCityOf(`paw-${String(paw).padStart(2, '0')}`) ??
  (paw > LAST_MAP_PAW ? (CITY_IDS[PAW_MAP_CITIES.length] ?? null) : null)

export function availableKanji(
  kanji: Item[],
  course: Course,
  progress: ProgressDoc,
  currentIds: (string | null)[],
  admin = false,
): Set<string> {
  const units = course.stages.flatMap((stage) => stage.units)
  const shipped = new Set(
    units.flatMap((unit) => [unit.id, ...unit.lessons.map((lesson) => lesson.id)]),
  )
  const completed = (id: string) =>
    progress.units[id]?.status === 'completed' ||
    progress.lessons[id]?.completedAt != null ||
    (isPawId(id) && Boolean(pawEvidence(progress, 'palm', id)))
  return new Set(
    kanji
      .filter((item) => {
        // Kanji kota yang masih disembunyikan baru terbuka untuk admin.
        if (
          !admin &&
          item.paw !== undefined &&
          HIDDEN_CITIES.includes(kanjiPawCity(item.paw) ?? '')
        )
          return false
        if ((item.jlpt !== 'N5' && item.jlpt !== 'N4') || item.paw === undefined) return true
        const id = `paw-${String(item.paw).padStart(2, '0')}`
        const next = `paw-${String(item.paw + 1).padStart(2, '0')}`
        return !shipped.has(id) || completed(id) || currentIds.includes(next)
      })
      .map((item) => item.id),
  )
}
