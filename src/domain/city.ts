import type { CityMeta, Course, StageMeta } from './content'
import type { ProgressDoc } from './progressModel'

/** Kota di peta, mengikuti jalur Shinkansen dari barat. */
export const CITY_IDS = [
  'fukuoka',
  'hiroshima',
  'okayama',
  'kobe',
  'osaka',
  'kyoto',
  'nagoya',
  'shizuoka',
  'yokohama',
  'tokyo',
  'sendai',
] as const
export type CityId = (typeof CITY_IDS)[number]

/**
 * Saklar rilis N2 (Shizuoka sampai Sendai, Paw 169 sampai 264). `true` membuka kota, simulasi, Latihan soal, dan Buku
 * Paw N2 sekaligus; langkah rilisnya di docs/Rilis_N2_atum.md.
 */
export const N2_RELEASED: boolean = false

/** Kota yang belum siap dan disembunyikan dari daftar kota dan peta. */
export const HIDDEN_CITIES: readonly string[] = N2_RELEASED
  ? []
  : ['shizuoka', 'yokohama', 'tokyo', 'sendai']

/**
 * Tingkat JLPT di atas kota terakhir yang sudah rilis. Kotanya belum dibuat, jadi Pilih Kota dan JLPT menampilkannya
 * sebagai slot terkunci "Segera hadir" (keputusan pemilik 12 Desember 2026), untuk semua
 * pengguna termasuk admin. Hapus tingkat dari daftar ini saat kota pertamanya dirilis.
 */
export type UpcomingLevel = 'N2'
export const UPCOMING_LEVELS: readonly UpcomingLevel[] = N2_RELEASED ? [] : ['N2']
export const isUpcomingLevel = (level: string): level is UpcomingLevel =>
  (UPCOMING_LEVELS as readonly string[]).includes(level)

/** Isi yang sudah dibuka, untuk teks yang menyebut jumlah kota, Paw, dan tingkat tertinggi. */
export const OPEN_CITIES = CITY_IDS.length - HIDDEN_CITIES.length
export const OPEN_PAWS = OPEN_CITIES * 24
export const TOP_LEVEL = N2_RELEASED ? 'N2' : 'N3'

export const FIRST_CITY: CityId = 'fukuoka'
/** Unit pertama Kota 1, untuk pengguna baru yang belum bisa kana. */
export const FIRST_UNIT = 'f-u1'

/** Jalur Shinkansen sampai Sendai, untuk papan stasiun (stasiun sebelum dan sesudahnya). */
export const ROUTE_KANA = [
  'ふくおか',
  'ひろしま',
  'おかやま',
  'こうべ',
  'おおさか',
  'きょうと',
  'なごや',
  'しずおか',
  'よこはま',
  'とうきょう',
  'せんだい',
] as const
/** Tes tiket ke kota berikutnya: soal dari semua tahap kota sebelumnya. */
export const TICKET_PER_STAGE = 5
export const TICKET_PASS = 0.85
const TICKET_COOLDOWN = 24 * 60 * 60 * 1000

/** Id hasil tes tiket di `progress.units`, supaya tidak butuh kolom baru di Supabase. */
export const ticketId = (city: string) => `tiket-${city}`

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

/** Kota ini dilompati: pengguna sudah lulus tes tiket atau tes penempatan ke kota sesudahnya. */
export function cityPassedOver(progress: ProgressDoc, city: string): boolean {
  const index = (CITY_IDS as readonly string[]).indexOf(city)
  return index !== -1 && CITY_IDS.slice(index + 1).some((later) => ticketPassed(progress, later))
}

/** Sisa jeda sebelum tes tiket boleh diambil lagi, dalam milidetik. 0 berarti boleh sekarang. */
export function ticketWait(failedAt: number | undefined, now: number): number {
  if (!failedAt) return 0
  return Math.max(0, failedAt + TICKET_COOLDOWN - now)
}
