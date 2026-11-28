import type { Course, Item } from './content'
import { pawEvidence } from './paw01'
import { isPawId } from './pawMap'
import type { ProgressDoc } from './progressModel'

export function availableKanji(
  kanji: Item[],
  course: Course,
  progress: ProgressDoc,
  currentIds: (string | null)[],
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
        if ((item.jlpt !== 'N5' && item.jlpt !== 'N4') || item.paw === undefined) return true
        const id = `paw-${String(item.paw).padStart(2, '0')}`
        const next = `paw-${String(item.paw + 1).padStart(2, '0')}`
        return !shipped.has(id) || completed(id) || currentIds.includes(next)
      })
      .map((item) => item.id),
  )
}
