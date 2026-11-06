import type { CityMeta, Course, StageMeta } from './content'
import type { ProgressDoc } from './progressModel'

/** Kota di peta, mengikuti jalur Shinkansen dari barat. */
export const CITY_IDS = ['fukuoka', 'hiroshima', 'okayama'] as const
export type CityId = (typeof CITY_IDS)[number]

export const FIRST_CITY: CityId = 'fukuoka'
/** Unit pertama Kota 1, untuk pengguna baru yang belum bisa kana. */
export const FIRST_UNIT = 'k1-u1'

/** Jalur Shinkansen sampai Tokyo, untuk papan stasiun (stasiun sebelum dan sesudahnya). */
export const ROUTE_KANA = [
  'ふくおか',
  'ひろしま',
  'おかやま',
  'こうべ',
  'おおさか',
  'きょうと',
  'なごや',
  'よこはま',
  'とうきょう',
] as const

export const isCityId = (value: unknown): value is CityId =>
  typeof value === 'string' && (CITY_IDS as readonly string[]).includes(value)

/** Tes tiket ke kota berikutnya: soal dari semua tahap kota sebelumnya. */
export const TICKET_PER_STAGE = 5
export const TICKET_PASS = 0.85
export const TICKET_COOLDOWN = 24 * 60 * 60 * 1000

/** Id hasil tes tiket di `progress.units`, supaya tidak butuh kolom baru di Supabase. */
export const ticketId = (city: string) => `tiket-${city}`

/** Layar tiba kota, lalu lanjut ke `next` (bawaannya peta Belajar). */
export const arrivalPath = (next?: string, city: string = FIRST_CITY) => {
  const params = new URLSearchParams()
  if (city !== FIRST_CITY) params.set('kota', city)
  if (next) params.set('lanjut', next)
  const query = params.toString()
  return query ? `/tiba?${query}` : '/tiba'
}

/** Tujuan sesudah layar tiba hanya boleh rute di dalam aplikasi. */
export function safeNext(value: string | null): string {
  return value && value.startsWith('/') && !value.startsWith('//') ? value : '/belajar'
}

/** Kota dari content/stages.json. Konten lama tanpa daftar kota dianggap satu kota Fukuoka. */
export function citiesOf(course: Course): CityMeta[] {
  if (course.cities?.length) return course.cities
  return [
    {
      id: FIRST_CITY,
      name: 'Fukuoka',
      kanji: '福岡',
      kana: 'ふくおか',
      summary: '',
      stages: course.stages.map((stage) => stage.id),
    },
  ]
}

export function cityOfStage(course: Course, stage: StageMeta): string {
  return (
    stage.city ?? citiesOf(course).find((city) => city.stages.includes(stage.id))?.id ?? FIRST_CITY
  )
}

/** Warna tahap (`data-tahap` 1 sampai 8) dari nomor tahap di kotanya, jadi tahap yang berurutan tidak pernah sewarna. */
export const tahapOf = (stage: StageMeta) => ((stageNumber(stage) - 1) % 8) + 1

/** Nomor tahap yang tampil: urutan di dalam kotanya. */
export function stageNumber(stage: StageMeta): number {
  return stage.number ?? stage.id
}

export function cityStages(course: Course, city: string): StageMeta[] {
  return course.stages.filter((stage) => cityOfStage(course, stage) === city)
}

export function ticketPassed(progress: ProgressDoc, city: string): boolean {
  return progress.units[ticketId(city)]?.status === 'completed'
}

/** Kota terbuka kalau itu kota pertama, tiketnya sudah didapat, atau semua unit kota sebelumnya selesai. */
export function cityUnlocked(course: Course, progress: ProgressDoc, city: string): boolean {
  const cities = citiesOf(course)
  const index = cities.findIndex((entry) => entry.id === city)
  if (index <= 0) return index === 0
  if (ticketPassed(progress, city)) return true
  const previous = cities[index - 1]
  if (!previous) return false
  const units = cityStages(course, previous.id).flatMap((stage) => stage.units)
  return units.length > 0 && units.every((unit) => progress.units[unit.id]?.status === 'completed')
}

/** Sisa jeda sebelum tes tiket boleh diambil lagi, dalam milidetik. 0 berarti boleh sekarang. */
export function ticketWait(failedAt: number | undefined, now: number): number {
  if (!failedAt) return 0
  return Math.max(0, failedAt + TICKET_COOLDOWN - now)
}
