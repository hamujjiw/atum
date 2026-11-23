import fukuokaMap from '../../content/migrations/fukuoka-v10.json' with { type: 'json' }
import hiroshimaMap from '../../content/migrations/hiroshima-v11.json' with { type: 'json' }
import type { Course, UnitMeta } from './content'
import { allUnits } from './courseView'
import { pawSessionsDone } from './paw01'
import { pawTeaching } from './pawSteps'
import type { ProgressDoc } from './progressModel'
import type { SrsItem } from './srs'

const LESSON_INTRO: Record<string, string[]> = {
  ...fukuokaMap.newLessons,
  ...hiroshimaMap.newLessons,
}

/** Butir yang dikenalkan pelajaran ini, atau butir unitnya bila belum ada tabel kenalan. */
function lessonItems(unit: UnitMeta, lessonId: string): readonly string[] {
  return LESSON_INTRO[lessonId] ?? unit.items
}

/**
 * Butir yang dikenalkan pelajaran yang urutannya sebelum `lessonId` di jalur sekarang. Null untuk pelajaran di luar
 * jalur (paket fokus): tidak dibatasi posisi.
 */
export function taughtBefore(course: Course, lessonId: string): Set<string> | null {
  const taught = new Set<string>()
  for (const unit of allUnits(course)) {
    for (const lesson of unit.lessons) {
      if (lesson.id === lessonId) return taught
      for (const id of lessonItems(unit, lesson.id)) taught.add(id)
    }
    for (const id of unit.items) taught.add(id)
  }
  return null
}

/**
 * Butir yang sudah diajarkan di jalur sekarang: butir pelajaran yang urutannya sebelum posisi pengguna (pelajaran
 * pertama yang belum selesai; selesai karena migrasi kurikulum lama ikut dihitung, tapi celah di depan menahan
 * posisi), ditambah pelajaran yang benar-benar dimainkan dan paket fokus.
 */
export function taughtItems(course: Course, progress: ProgressDoc): Set<string> {
  const taught = new Set<string>()
  for (const { id, key, session, items } of pawTeaching) {
    if (pawSessionsDone(progress, key, id) > session) items.forEach((item) => taught.add(item))
  }
  let beforePosition = true
  for (const unit of allUnits(course)) {
    const unitDone = progress.units[unit.id]?.status === 'completed'
    for (const lesson of unit.lessons) {
      const entry = progress.lessons[lesson.id]
      const done =
        unitDone || (entry?.sessionsDone ?? 0) >= lesson.sessions || entry?.completedAt != null
      if (!done) beforePosition = false
      if (beforePosition) for (const id of lessonItems(unit, lesson.id)) taught.add(id)
    }
    // Unit yang seluruhnya sebelum posisi: semua butirnya, termasuk kata koleksi di luar tabel kenalan.
    if (beforePosition) for (const id of unit.items) taught.add(id)
  }
  for (const unit of [...allUnits(course), ...(course.focus ?? [])]) {
    const unitEntry = progress.units[unit.id]
    const unitDone = unitEntry?.status === 'completed' && unitEntry.fromLegacy !== true
    if (unitDone) for (const id of unit.items) taught.add(id)
    for (const lesson of unit.lessons) {
      const entry = progress.lessons[lesson.id]
      if (
        unitDone ||
        (entry &&
          entry.fromLegacy !== true &&
          (entry.sessionsDone > 0 || entry.completedAt != null))
      )
        for (const id of lessonItems(unit, lesson.id)) taught.add(id)
    }
  }
  return taught
}

/** Hanya hafalan yang sudah diajarkan di jalur sekarang; sisanya tetap tersimpan. */
export function activeSrs(
  course: Course,
  progress: ProgressDoc,
  srs: Record<string, SrsItem>,
  words: Record<string, SrsItem> = {},
): Record<string, SrsItem> {
  const taught = taughtItems(course, progress)
  return Object.fromEntries(
    Object.entries({ ...srs, ...words }).filter(
      ([id, item]) =>
        taught.has(id) ||
        id.startsWith('kana:') ||
        id.startsWith('kanji:') ||
        item.savedFrom === 'letter' ||
        words[id] !== undefined,
    ),
  )
}
