import type { Course, Item } from './content'
import { addDays } from './dates'
import { sessionsForUnits } from './focus'
import type { DailyGoal } from './goals'
import type { ProgressDoc } from './progressModel'
import type { SrsItem } from './srs'

export interface Journey {
  stageId: number
  stageCount: number
  unitsDone: number
  unitsTotal: number
  finishDay: string | null
}

/** Posisi pengguna di jalur menuju N5 dan perkiraan selesai dengan target hariannya. */
export function journeyOf(
  course: Course,
  progress: ProgressDoc,
  goal: DailyGoal,
  today: string,
): Journey {
  const unitsTotal = course.stages.reduce(
    (sum, stage) => sum + (stage.units.length || (stage.unitCount ?? 0)),
    0,
  )
  const units = course.stages.flatMap((stage) => stage.units)
  const unitsDone = units.filter((unit) => progress.units[unit.id]?.status === 'completed').length
  const current = course.stages.find((stage) =>
    stage.units.some((unit) => progress.units[unit.id]?.status !== 'completed'),
  )
  const remaining = unitsTotal - unitsDone
  return {
    stageId: current?.id ?? course.stages.at(-1)?.id ?? 1,
    stageCount: course.stages.length,
    unitsDone,
    unitsTotal,
    finishDay: remaining > 0 ? addDays(today, Math.ceil(sessionsForUnits(remaining) / goal)) : null,
  }
}

export interface LearningCounts {
  words: number
  kana: number
  kanji: number
  accuracy: number | null
}

export function learningCounts(
  srs: Record<string, SrsItem>,
  dictionary: Record<string, Item>,
): LearningCounts {
  let words = 0
  let kana = 0
  let kanji = 0
  let ok = 0
  let ng = 0
  for (const [id, entry] of Object.entries(srs)) {
    const type = dictionary[id]?.type
    if (type === 'vocab') words += 1
    if (type === 'kana') kana += 1
    if (type === 'kanji') kanji += 1
    ok += entry.ok
    ng += entry.ng
  }
  return { words, kana, kanji, accuracy: ok + ng > 0 ? ok / (ok + ng) : null }
}

/** Tanggal lima minggu terakhir, dimulai hari Senin, untuk kalender belajar. */
export function calendarDays(today: string, weeks = 5): string[] {
  const [year = 1970, month = 1, date = 1] = today.split('-').map(Number)
  const day = new Date(year, month - 1, date, 12).getDay()
  const sinceMonday = (day + 6) % 7
  const start = addDays(today, -sinceMonday - (weeks - 1) * 7)
  return Array.from({ length: weeks * 7 }, (_, index) => addDays(start, index))
}
