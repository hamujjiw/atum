import { HIDDEN_CITIES } from './city'
import {
  PAW_CITY_EXAM,
  PAW_HIROSHIMA_EXAM,
  PAW_KOBE_EXAM,
  PAW_KYOTO_EXAM,
  PAW_NAGOYA_EXAM,
  PAW_OKAYAMA_EXAM,
  PAW_OSAKA_EXAM,
  PAWS_PER_STAGE,
  PAW_SHIZUOKA_EXAM,
  PAW_YOKOHAMA_EXAM,
  PAW_TOKYO_EXAM,
  PAW_SENDAI_EXAM,
  pawsOfCity,
} from './pawMap'

/** A passed live city is the smallest skippable placement block. */
export const placementCities = [
  { id: 'fukuoka', name: 'Fukuoka', exam: PAW_CITY_EXAM, level: 'earlyN5' as const },
  { id: 'hiroshima', name: 'Hiroshima', exam: PAW_HIROSHIMA_EXAM, level: 'N5' as const },
  { id: 'okayama', name: 'Okayama', exam: PAW_OKAYAMA_EXAM, level: 'earlyN4' as const },
  { id: 'kobe', name: 'Kobe', exam: PAW_KOBE_EXAM, level: 'N4' as const },
  { id: 'osaka', name: 'Osaka', exam: PAW_OSAKA_EXAM, level: 'earlyN3' as const },
  { id: 'kyoto', name: 'Kyoto', exam: PAW_KYOTO_EXAM, level: 'midN3' as const },
  { id: 'nagoya', name: 'Nagoya', exam: PAW_NAGOYA_EXAM, level: 'N3' as const },
  { id: 'shizuoka', name: 'Shizuoka', exam: PAW_SHIZUOKA_EXAM, level: 'earlyN2' as const },
  { id: 'yokohama', name: 'Yokohama', exam: PAW_YOKOHAMA_EXAM, level: 'midN2' as const },
  { id: 'tokyo', name: 'Tokyo', exam: PAW_TOKYO_EXAM, level: 'midN2' as const },
  { id: 'sendai', name: 'Sendai', exam: PAW_SENDAI_EXAM, level: 'N2' as const },
].filter((city) => !HIDDEN_CITIES.includes(city.id))

/** Indeks kota penempatan pertama yang belum tuntas seluruh Paw-nya, atau -1 bila semua kota aktif sudah selesai. */
export function firstOpenPlacementIndex(isPawDone: (pawId: string) => boolean): number {
  return placementCities.findIndex((entry) =>
    pawsOfCity(entry.id).some((paw) => !isPawDone(paw.id)),
  )
}

export type PlacementLevel = 'N5' | 'N4' | 'N3' | 'N2'

/** Level yang masih bisa dites, masing-masing dengan indeks kota pertamanya yang belum tuntas. */
export function openPlacementLevels(
  isPawDone: (pawId: string) => boolean,
): { level: PlacementLevel; cityIndex: number }[] {
  const open: { level: PlacementLevel; cityIndex: number }[] = []
  placementCities.forEach((city, cityIndex) => {
    const level = city.level.slice(-2) as PlacementLevel
    if (open.some((entry) => entry.level === level)) return
    if (pawsOfCity(city.id).some((paw) => !isPawDone(paw.id))) open.push({ level, cityIndex })
  })
  return open
}

/** Salah sebanyak ini di satu kelompok Paw menghentikan Paw yang dibuka tes penempatan. */
export const PLACEMENT_GROUP_MISTAKES = 2

/**
 * Jumlah Paw kota yang dikuasai menurut tes kotanya: soal berurutan per kelompok Paw (satu tahap peta), dan Paw
 * terbuka sampai tepat sebelum kelompok pertama dengan banyak salah. Soal yang belum dijawab dihitung salah.
 */
export function placementReach(
  cityId: string,
  questionIds: readonly string[],
  answers: readonly { questionId: string; correct: boolean }[],
): number {
  const paws = pawsOfCity(cityId).map((paw) => paw.id)
  const first = new Map<string, boolean>()
  for (const answer of answers)
    if (!first.has(answer.questionId)) first.set(answer.questionId, answer.correct)
  for (let start = 0; start < paws.length; start += PAWS_PER_STAGE) {
    const group = paws.slice(start, start + PAWS_PER_STAGE)
    const wrong = questionIds.filter(
      (id) => group.includes(id.split(':')[0]!) && first.get(id) !== true,
    ).length
    if (wrong >= PLACEMENT_GROUP_MISTAKES) return start
  }
  return paws.length
}

export function cityPlacementOutcome(cityIndex: number, passed: boolean, reach = 0) {
  const city = placementCities[cityIndex]
  if (!city) throw new Error('Unknown placement city')
  const next = passed ? placementCities[cityIndex + 1] : undefined
  const completed = placementCities.slice(0, cityIndex + (passed ? 1 : 0))
  const startPaws = pawsOfCity(next?.id ?? city.id)
  const known = passed ? 0 : Math.min(Math.max(reach, 0), startPaws.length - 1)
  const skippedUnitIds = [
    ...completed.flatMap((entry) => pawsOfCity(entry.id).map((paw) => paw.id)),
    ...startPaws.slice(0, known).map((paw) => paw.id),
  ]
  const finished = passed && !next
  const startUnit = finished ? startPaws.at(-1)!.id : startPaws[known]!.id
  return {
    startUnit,
    skippedUnitIds,
    arrivePath: finished ? '/belajar' : `/pelajaran/${startUnit}`,
  }
}
