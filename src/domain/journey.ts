import { citiesOf, cityOfStage, cityStages, HIDDEN_CITIES, stageNumber } from './city'
import type { Course, Item } from './content'
import { addDays } from './dates'
import { sessionsForUnits } from './focus'
import { SIMULATIONS, type SimulationLevel } from './examMode'
import type { DailyGoal } from './goals'
import { pawEvidence } from './paw01'
import { PAWS_PER_STAGE, pawsOfCity } from './pawMap'
import { pawWordSections } from './pawWords'
import type { ProgressDoc } from './progressModel'
import type { SrsItem } from './srs'

interface Journey {
  city: string
  stageNumber: number
  stageCount: number
  unitsDone: number
  unitsTotal: number
  finishDay: string | null
}

/** Posisi pengguna di kota yang sedang dijalani dan perkiraan kota itu selesai dengan target hariannya. */
export function journeyOf(
  course: Course,
  progress: ProgressDoc,
  goal: DailyGoal,
  today: string,
  cityId?: string,
): Journey {
  const playable = course.stages.filter(
    (stage) => stage.units.length > 0 && (!cityId || cityOfStage(course, stage) === cityId),
  )
  const current =
    playable.find((stage) =>
      stage.units.some((unit) => progress.units[unit.id]?.status !== 'completed'),
    ) ?? playable.at(-1)
  const city = cityId ?? (current ? cityOfStage(course, current) : (citiesOf(course)[0]?.id ?? ''))
  const stages = cityStages(course, city)
  const unitsTotal = stages.reduce((sum, stage) => sum + stage.units.length, 0)
  const units = stages.flatMap((stage) => stage.units)
  const unitsDone = units.filter((unit) => progress.units[unit.id]?.status === 'completed').length
  const remaining = unitsTotal - unitsDone
  // Kota peta Paw memakai tahap peta (dua Paw per tahap), kecuali pengguna hanya punya progres unit lama di kota itu.
  const paws = pawsOfCity(city)
  const pawIndex = paws.findIndex((paw) => !pawEvidence(progress, 'palm', paw.id))
  const usePaws =
    paws.length > 0 &&
    (unitsDone === 0 || paws.some((paw) => pawEvidence(progress, 'palm', paw.id)))
  const pawStages = Math.ceil(paws.length / PAWS_PER_STAGE)
  return {
    city: citiesOf(course).find((entry) => entry.id === city)?.name ?? city,
    stageNumber: usePaws
      ? pawIndex === -1
        ? pawStages
        : Math.floor(pawIndex / PAWS_PER_STAGE) + 1
      : current
        ? stageNumber(current)
        : 1,
    stageCount: usePaws ? pawStages : stages.length,
    unitsDone,
    unitsTotal,
    finishDay: remaining > 0 ? addDays(today, Math.ceil(sessionsForUnits(remaining) / goal)) : null,
  }
}

interface LearningCounts {
  words: number
  kana: number
  kanji: number
  accuracy: number | null
}

/** Progres unit pada jalur yang tersedia, bukan perkiraan peluang lulus JLPT. */
export function levelProgressOf(course: Course, progress: ProgressDoc) {
  const levels = new Map<string, { level: string; done: number; total: number }>()
  for (const stage of course.stages) {
    if (!stage.level || HIDDEN_CITIES.includes(cityOfStage(course, stage))) continue
    const entry = levels.get(stage.level) ?? { level: stage.level, done: 0, total: 0 }
    entry.total += stage.units.length
    entry.done += stage.units.filter(
      (unit) => progress.units[unit.id]?.status === 'completed',
    ).length
    levels.set(stage.level, entry)
  }
  return [...levels.values()]
    .filter(({ total }) => total > 0)
    .map((entry) => ({ ...entry, percent: Math.round((entry.done / entry.total) * 100) }))
}

/** Tingkat mengikuti kota aktif, termasuk ketika masuk langsung ke tingkat lebih tinggi. */
export function cityLevelProgressOf(
  course: Course,
  progress: ProgressDoc,
  city: string,
  includeHidden = false,
) {
  const level =
    citiesOf(course).find((entry) => entry.id === city)?.jlptLevel ??
    cityStages(course, city).find((stage) => stage.level)?.level
  if (!level) return null
  const cities = citiesOf(course).flatMap((entry) => {
    if (!includeHidden && HIDDEN_CITIES.includes(entry.id)) return []
    const stages = cityStages(course, entry.id)
    if ((entry.jlptLevel ?? stages.find((stage) => stage.level)?.level) !== level) return []
    const units = stages.flatMap((stage) => stage.units)
    const unitsDone = units.filter((unit) => progress.units[unit.id]?.status === 'completed').length
    const paws = pawsOfCity(entry.id)
    const pawsDone = paws.filter((paw) => pawEvidence(progress, 'palm', paw.id)).length
    const unitCoverage = units.length ? unitsDone / units.length : 0
    const pawCoverage = paws.length ? pawsDone / paws.length : 0
    const weight = paws.length || units.length
    if (!weight) return []
    // Dua kurikulum kota yang sama bukan dua jalur tambahan. Pertahankan cakupan terbaiknya.
    const usePaws = paws.length > 0 && pawCoverage >= unitCoverage
    return [
      {
        city: entry.name,
        kind: usePaws ? ('paws' as const) : ('units' as const),
        done: usePaws ? pawsDone : unitsDone,
        total: usePaws ? paws.length : units.length,
        coverage: Math.max(pawCoverage, unitCoverage),
        weight,
      },
    ]
  })
  const total = cities.reduce((sum, entry) => sum + entry.weight, 0)
  if (!total) return null
  return {
    level,
    percent: Math.round(
      (cities.reduce((sum, entry) => sum + entry.coverage * entry.weight, 0) / total) * 100,
    ),
    cities,
  }
}

function itemTypeOf(id: string, dictionary: Record<string, Item>): Item['type'] | undefined {
  const type = dictionary[id]?.type
  if (type) return type
  // Butir kurikulum lama yang sudah tidak ada di kamus sekarang tetap tercatat di SRS dengan awalan jenisnya.
  if (id.startsWith('vocab:')) return 'vocab'
  if (id.startsWith('kana:')) return 'kana'
  if (id.startsWith('kanji:')) return 'kanji'
  if (id.startsWith('pattern:')) return 'pattern'
  return undefined
}

/**
 * Gabungkan seluruh hafalan SRS untuk tampilan Profil (pelajaran, kurikulum lama yang diistirahatkan dari
 * antrean ulangan aktif, dan kosakata tab Kata). Jika sebuah butir ada di keduanya, statistik benar/salahnya
 * ikut digabungkan tanpa menggandakan jumlah kata.
 */
export function learnedSrsOf(
  srs: Record<string, SrsItem>,
  wordsSrs?: Record<string, SrsItem>,
): Record<string, SrsItem> {
  if (!wordsSrs) return srs
  const merged: Record<string, SrsItem> = { ...srs }
  for (const [id, entry] of Object.entries(wordsSrs)) {
    const existing = merged[id]
    merged[id] = existing
      ? {
          ...existing,
          lvl: Math.max(existing.lvl, entry.lvl),
          due: Math.min(existing.due, entry.due),
          ok: existing.ok + entry.ok,
          ng: existing.ng + entry.ng,
          last: Math.max(existing.last, entry.last),
        }
      : entry
  }
  return merged
}

/**
 * Hitung total capaian belajar di Profil dari seluruh hafalan SRS (termasuk kosakata tab Kata dan butir kurikulum
 * lama yang diistirahatkan dari antrean ulangan aktif).
 */
export function learningCounts(
  srs: Record<string, SrsItem>,
  dictionary: Record<string, Item>,
  wordsSrs?: Record<string, SrsItem>,
): LearningCounts {
  const merged = learnedSrsOf(srs, wordsSrs)
  let words = 0
  let kana = 0
  let kanji = 0
  let ok = 0
  let ng = 0
  for (const [id, entry] of Object.entries(merged)) {
    const type = itemTypeOf(id, dictionary)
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

export type ReadinessLevel = SimulationLevel

export interface LevelReadiness {
  /** Perkiraan kesiapan materi satu level (0..100). Bukan jaminan lulus ujian resmi. */
  percent: number
  pawsDone: number
  pawsTotal: number
  memoryDone: number
  memoryTotal: number
  /** Nilai terbaik simulasi level itu (0..100), atau null bila belum pernah dicoba. */
  bestSimPercent: number | null
}
export type N5Readiness = LevelReadiness

/** Bobot perkiraan kesiapan materi: Paw selesai 45%, hafalan SRS (level >= 2) 35%, simulasi terbaik 20%. */
export const N5_READINESS_WEIGHTS = { paws: 0.45, memory: 0.35, sim: 0.2 } as const
export const N5_MEMORY_MIN_LEVEL = 2

const READINESS_CITIES: Record<ReadinessLevel, readonly string[]> = {
  N5: ['fukuoka', 'hiroshima'],
  N4: ['okayama', 'kobe'],
  N3: ['osaka', 'kyoto', 'nagoya'],
  N2: ['shizuoka', 'yokohama', 'tokyo', 'sendai'],
}

/**
 * Perkiraan kesiapan materi satu level dari Paw selesai di kota level itu, hafalan SRS kata dan kanjinya
 * (level >= 2), serta skor terbaik simulasinya (`progress.units['jlpt-n5']`, `'jlpt-n4'`, atau `'jlpt-n3'`). Kota yang
 * tersembunyi tidak dihitung kecuali `includeHidden` aktif (pratinjau admin), sama seperti bilah tingkat di Profil.
 * `materialCoverage` (0..1) adalah cakupan yang tampil di bilah itu; bagian materi memakai yang lebih tinggi dari itu
 * dan Paw selesai, supaya progres unit lama tidak membuat kesiapan 0% di samping N5 50%.
 */
export function levelReadinessOf(
  level: ReadinessLevel,
  progress: ProgressDoc,
  srs: Readonly<Record<string, SrsItem>>,
  dictionary: Readonly<Record<string, Item>>,
  materialCoverage = 0,
  includeHidden = false,
): LevelReadiness {
  const cities = READINESS_CITIES[level].filter(
    (city) => includeHidden || !HIDDEN_CITIES.includes(city),
  )
  const paws = cities.flatMap((city) => pawsOfCity(city))
  const pawsTotal = paws.length
  const pawsDone = paws.filter((paw) => pawEvidence(progress, 'palm', paw.id)).length

  const sections = pawWordSections.filter((section) => cities.includes(section.city))
  const wordIds = new Set(sections.flatMap((section) => section.words.map((word) => word.id)))
  const pawNumbers = new Set(sections.map((section) => section.number))
  const kanjiIds = Object.values(dictionary)
    .filter(
      (item) =>
        item.type === 'kanji' &&
        (level === 'N5'
          ? item.jlpt === 'N5' || (item.paw ?? 999) <= SIMULATIONS.N5.last
          : item.paw !== undefined && pawNumbers.has(item.paw)),
    )
    .map((item) => item.id)

  const memoryIds = [...wordIds, ...kanjiIds]
  const memoryTotal = memoryIds.length
  const memoryDone = memoryIds.filter((id) => (srs[id]?.lvl ?? 0) >= N5_MEMORY_MIN_LEVEL).length

  const simUnit = progress.units[SIMULATIONS[level].unit]
  const attemptRatios = (simUnit?.attempts ?? []).map((attempt) => attempt.ratio)
  const bestRatio =
    attemptRatios.length > 0
      ? Math.max(...attemptRatios)
      : simUnit?.testScore !== undefined
        ? simUnit.testScore
        : null
  const clampedSim = bestRatio === null ? null : Math.max(0, Math.min(1, bestRatio))

  const pawRatio = Math.max(pawsTotal > 0 ? pawsDone / pawsTotal : 0, materialCoverage)
  const memRatio = memoryTotal > 0 ? memoryDone / memoryTotal : 0
  const score =
    pawRatio * N5_READINESS_WEIGHTS.paws +
    memRatio * N5_READINESS_WEIGHTS.memory +
    (clampedSim ?? 0) * N5_READINESS_WEIGHTS.sim

  return {
    percent: Math.round(score * 100),
    pawsDone,
    pawsTotal,
    memoryDone,
    memoryTotal,
    bestSimPercent: clampedSim === null ? null : Math.round(clampedSim * 100),
  }
}

/** Kesiapan materi N5 (Fukuoka dan Hiroshima). */
export const n5ReadinessOf = (
  progress: ProgressDoc,
  srs: Readonly<Record<string, SrsItem>>,
  dictionary: Readonly<Record<string, Item>>,
  materialCoverage = 0,
) => levelReadinessOf('N5', progress, srs, dictionary, materialCoverage)
