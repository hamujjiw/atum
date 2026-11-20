import fukuokaMap from '../../content/migrations/fukuoka-v10.json' with { type: 'json' }
import type { Course, UnitMeta } from './content'
import { allUnits } from './courseView'
import type { ProgressDoc } from './progressModel'
import type { SrsItem } from './srs'

const LESSON_INTRO = fukuokaMap.newLessons as Record<string, string[]>

/** Butir yang dikenalkan pelajaran ini: tabel kenalan Fukuoka, atau butir unitnya untuk kota lain. */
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
  }
  return null
}

/**
 * Butir yang sudah diajarkan di jalur sekarang: butir pelajaran yang urutannya sebelum posisi pengguna (pelajaran
 * pertama yang belum selesai; selesai karena migrasi kurikulum lama ikut dihitung, tapi celah di depan menahan
 * posisi), ditambah pelajaran dan unit yang benar-benar dikerjakan di jalur ini (juga paket fokus).
 */
export function taughtItems(course: Course, progress: ProgressDoc): Set<string> {
  const taught = new Set<string>()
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
    const entry = progress.units[unit.id]
    const unitDone = entry?.status === 'completed' && entry.fromLegacy !== true
    if (unitDone) for (const id of unit.items) taught.add(id)
    for (const lesson of unit.lessons) {
      const played = progress.lessons[lesson.id]
      const done =
        played !== undefined &&
        played.fromLegacy !== true &&
        (played.sessionsDone > 0 || played.completedAt != null)
      if (unitDone || done) for (const id of lessonItems(unit, lesson.id)) taught.add(id)
    }
  }
  return taught
}

const LESSON_ITEM = /^(vocab|pattern):/

/**
 * Butir pelajaran yang belum diajarkan di jalur sekarang. Kalau ada di hafalan, butir itu sisa kurikulum lama:
 * "diistirahatkan" sampai pelajarannya dimainkan (kartu kenalannya tampil seperti biasa).
 */
export function restedItems(course: Course, progress: ProgressDoc): Set<string> {
  const taught = taughtItems(course, progress)
  const rested = new Set<string>()
  for (const unit of allUnits(course))
    for (const lesson of unit.lessons)
      for (const id of lessonItems(unit, lesson.id))
        if (LESSON_ITEM.test(id) && !taught.has(id)) rested.add(id)
  return rested
}

/** Hafalan tanpa butir yang diistirahatkan. Datanya tidak dihapus. */
export function activeSrs(
  srs: Record<string, SrsItem>,
  rested: ReadonlySet<string>,
): Record<string, SrsItem> {
  return Object.fromEntries(Object.entries(srs).filter(([id]) => !rested.has(id)))
}
