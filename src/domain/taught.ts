import fukuokaMap from '../../content/migrations/fukuoka-v10.json' with { type: 'json' }
import hiroshimaMap from '../../content/migrations/hiroshima-v11.json' with { type: 'json' }
import { cityOfStage, HIDDEN_CITIES } from './city'
import type { Course, UnitMeta } from './content'
import { allUnits } from './courseView'
import { pawSessionsDone } from './paw01'
import { pawReleased } from './pawMap'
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
const HIDDEN_PAW_VOCAB_RE = /^vocab:(paw-\d+):/

let cachedHiddenOnly: Set<string> | null = null
function hiddenOnlyPawItems(): Set<string> {
  if (cachedHiddenOnly) return cachedHiddenOnly
  const released = new Set<string>()
  const hidden = new Set<string>()
  for (const { id, items } of pawTeaching) {
    const target = pawReleased(id, false) ? released : hidden
    for (const item of items) target.add(item)
  }
  for (const item of released) hidden.delete(item)
  cachedHiddenOnly = hidden
  return cachedHiddenOnly
}

export function taughtItems(
  course: Course,
  progress: ProgressDoc,
  includeHidden = false,
): Set<string> {
  const taught = new Set<string>()
  for (const { id, key, session, items } of pawTeaching) {
    if (!includeHidden && !pawReleased(id, false)) continue
    if (pawSessionsDone(progress, key, id) > session) items.forEach((item) => taught.add(item))
  }
  const units = includeHidden
    ? allUnits(course)
    : course.stages
        .filter((stage) => !HIDDEN_CITIES.includes(cityOfStage(course, stage)))
        .flatMap((stage) => stage.units)
  let beforePosition = true
  for (const unit of units) {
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
  for (const unit of [...units, ...(course.focus ?? [])]) {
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
  includeHidden = false,
): Record<string, SrsItem> {
  const taught = taughtItems(course, progress, includeHidden)
  const hidden = includeHidden ? null : hiddenOnlyPawItems()
  return Object.fromEntries(
    Object.entries({ ...srs, ...words }).filter(([id, item]) => {
      if (hidden) {
        if (hidden.has(id)) return false
        const match = HIDDEN_PAW_VOCAB_RE.exec(id)
        if (match && !pawReleased(match[1]!, false)) return false
      }
      return (
        taught.has(id) ||
        id.startsWith('kana:') ||
        id.startsWith('kanji:') ||
        id.startsWith('kn3-') ||
        item.savedFrom === 'letter' ||
        item.savedFrom === 'latsol' ||
        words[id] !== undefined
      )
    }),
  )
}
