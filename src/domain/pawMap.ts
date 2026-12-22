import paw01Json from '../../content/paw-01.json' with { type: 'json' }
import { cityOfStage, HIDDEN_CITIES } from './city'
import type { Course } from './content'
import type { LessonView, StageView, UnitView } from './courseView'
import { paw01, pawEvidence, pawReviewReady, pawStepId } from './paw01'
import { paw02 } from './paw02'
import {
  fukuokaPawCourse,
  hiroshimaPawCourse,
  kobePawCourse,
  okayamaPawCourse,
  kyotoPawCourse,
  nagoyaPawCourse,
  osakaPawCourse,
  sendaiPawCourse,
  shizuokaPawCourse,
  tokyoPawCourse,
  yokohamaPawCourse,
} from './pawCourse'
import { pawTeaching } from './pawSteps'
import type { LessonProgress, ProgressDoc } from './progressModel'

type Text = { id: string; en: string }
type MapStep = { key: string; title: Text; sessions?: unknown[] }
type MapPaw = { id: string; title?: Text; steps: MapStep[] }

/** Kota pertama yang petanya memakai Paw kurikulum baru (dipakai juga oleh tes lama). */
export const PAW_MAP_CITY = 'fukuoka'
/** Semua kota yang petanya memakai Paw kurikulum baru, bukan unit lama. */
export const PAW_MAP_CITIES = [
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
export type PawMapCity = (typeof PAW_MAP_CITIES)[number]

export const isPawMapCity = (city: string): city is PawMapCity =>
  (PAW_MAP_CITIES as readonly string[]).includes(city)

export const PAW_TOES = ['one', 'two', 'three', 'four'] as const
export const PAWS_PER_STAGE = 2
export const PAW_STAGE_ID_BASE = 1000
export const HIROSHIMA_STAGE_ID_BASE = 2000
export const OKAYAMA_STAGE_ID_BASE = 3000
export const KOBE_STAGE_ID_BASE = 4000
export const OSAKA_STAGE_ID_BASE = 5000
export const KYOTO_STAGE_ID_BASE = 6000
export const NAGOYA_STAGE_ID_BASE = 7000
export const YOKOHAMA_STAGE_ID_BASE = 8000
export const TOKYO_STAGE_ID_BASE = 9000
export const SHIZUOKA_STAGE_ID_BASE = 10000
export const SENDAI_STAGE_ID_BASE = 11000
const TOES = PAW_TOES
const STAGE_ID_BASE = PAW_STAGE_ID_BASE

export const fukuokaPaws: MapPaw[] = [
  { id: paw01.id, steps: paw01Json.steps },
  paw02,
  ...fukuokaPawCourse,
]
export const hiroshimaPaws: MapPaw[] = [...hiroshimaPawCourse]
export const okayamaPaws: MapPaw[] = [...okayamaPawCourse]
export const kobePaws: MapPaw[] = [...kobePawCourse]
export const osakaPaws: MapPaw[] = [...osakaPawCourse]
export const kyotoPaws: MapPaw[] = [...kyotoPawCourse]
export const nagoyaPaws: MapPaw[] = [...nagoyaPawCourse]
export const shizuokaPaws: MapPaw[] = [...shizuokaPawCourse]
export const yokohamaPaws: MapPaw[] = [...yokohamaPawCourse]
export const tokyoPaws: MapPaw[] = [...tokyoPawCourse]
export const sendaiPaws: MapPaw[] = [...sendaiPawCourse]
export const pawCityPaws: Record<PawMapCity, MapPaw[]> = {
  fukuoka: fukuokaPaws,
  hiroshima: hiroshimaPaws,
  okayama: okayamaPaws,
  kobe: kobePaws,
  osaka: osakaPaws,
  kyoto: kyotoPaws,
  nagoya: nagoyaPaws,
  shizuoka: shizuokaPaws,
  yokohama: yokohamaPaws,
  tokyo: tokyoPaws,
  sendai: sendaiPaws,
}
/** Daftar Paw Fukuoka (24 Paw), dipertahankan untuk pemanggil dan tes yang sudah ada. */
export const mapPaws: MapPaw[] = fukuokaPaws
/** Semua Paw yang terdaftar lintas kota peta Paw (Fukuoka 1..24 sampai Sendai 241..264). */
export const allMapPaws: MapPaw[] = [
  ...fukuokaPaws,
  ...hiroshimaPaws,
  ...okayamaPaws,
  ...kobePaws,
  ...osakaPaws,
  ...kyotoPaws,
  ...nagoyaPaws,
  ...shizuokaPaws,
  ...yokohamaPaws,
  ...tokyoPaws,
  ...sendaiPaws,
]

export const pawsOfCity = (city: string): MapPaw[] => (isPawMapCity(city) ? pawCityPaws[city] : [])

export const pawCityOf = (pawId: string): PawMapCity | null => {
  if (fukuokaPaws.some((entry) => entry.id === pawId)) return 'fukuoka'
  if (hiroshimaPaws.some((entry) => entry.id === pawId)) return 'hiroshima'
  if (okayamaPaws.some((entry) => entry.id === pawId)) return 'okayama'
  if (kobePaws.some((entry) => entry.id === pawId)) return 'kobe'
  if (osakaPaws.some((entry) => entry.id === pawId)) return 'osaka'
  if (kyotoPaws.some((entry) => entry.id === pawId)) return 'kyoto'
  if (nagoyaPaws.some((entry) => entry.id === pawId)) return 'nagoya'
  if (shizuokaPaws.some((entry) => entry.id === pawId)) return 'shizuoka'
  if (yokohamaPaws.some((entry) => entry.id === pawId)) return 'yokohama'
  if (tokyoPaws.some((entry) => entry.id === pawId)) return 'tokyo'
  if (sendaiPaws.some((entry) => entry.id === pawId)) return 'sendai'
  return null
}

export const pawStageIdBase = (city: PawMapCity): number =>
  city === 'sendai'
    ? SENDAI_STAGE_ID_BASE
    : city === 'tokyo'
      ? TOKYO_STAGE_ID_BASE
      : city === 'yokohama'
        ? YOKOHAMA_STAGE_ID_BASE
        : city === 'shizuoka'
          ? SHIZUOKA_STAGE_ID_BASE
          : city === 'nagoya'
            ? NAGOYA_STAGE_ID_BASE
            : city === 'kyoto'
              ? KYOTO_STAGE_ID_BASE
              : city === 'osaka'
                ? OSAKA_STAGE_ID_BASE
                : city === 'kobe'
                  ? KOBE_STAGE_ID_BASE
                  : city === 'okayama'
                    ? OKAYAMA_STAGE_ID_BASE
                    : city === 'hiroshima'
                      ? HIROSHIMA_STAGE_ID_BASE
                      : PAW_STAGE_ID_BASE

/** Peta balik id tahap Paw (`1001..11012`) ke kota dan nomor tahap `1..12` (dipakai surat Tegami tahap Paw). */
export function pawStageOfId(stageId: number): { city: PawMapCity; stage: number } | null {
  for (const city of PAW_MAP_CITIES) {
    const base = pawStageIdBase(city)
    const count = Math.ceil(pawCityPaws[city].length / PAWS_PER_STAGE)
    if (stageId > base && stageId <= base + count) return { city, stage: stageId - base }
  }
  return null
}

export const pawMapDone = (progress: ProgressDoc, city: PawMapCity = PAW_MAP_CITY) => {
  const last = pawCityPaws[city].at(-1)
  return Boolean(last && pawEvidence(progress, 'palm', last.id))
}

export const PAW_STAGES = Math.ceil(fukuokaPaws.length / PAWS_PER_STAGE)
export const HIROSHIMA_PAW_STAGES = Math.ceil(hiroshimaPaws.length / PAWS_PER_STAGE)
export const OKAYAMA_PAW_STAGES = Math.ceil(okayamaPaws.length / PAWS_PER_STAGE)
export const KOBE_PAW_STAGES = Math.ceil(kobePaws.length / PAWS_PER_STAGE)
export const OSAKA_PAW_STAGES = Math.ceil(osakaPaws.length / PAWS_PER_STAGE)
export const KYOTO_PAW_STAGES = Math.ceil(kyotoPaws.length / PAWS_PER_STAGE)
export const NAGOYA_PAW_STAGES = Math.ceil(nagoyaPaws.length / PAWS_PER_STAGE)
export const SHIZUOKA_PAW_STAGES = Math.ceil(shizuokaPaws.length / PAWS_PER_STAGE)
export const YOKOHAMA_PAW_STAGES = Math.ceil(yokohamaPaws.length / PAWS_PER_STAGE)
export const TOKYO_PAW_STAGES = Math.ceil(tokyoPaws.length / PAWS_PER_STAGE)
export const SENDAI_PAW_STAGES = Math.ceil(sendaiPaws.length / PAWS_PER_STAGE)
/** Tahap terakhir peta Paw Fukuoka, tempat ujian kota Fukuoka. */
export const PAW_CITY_STAGE = STAGE_ID_BASE + PAW_STAGES
/** Tahap terakhir peta Paw Hiroshima, tempat ujian kota Hiroshima. */
export const HIROSHIMA_CITY_STAGE = HIROSHIMA_STAGE_ID_BASE + HIROSHIMA_PAW_STAGES
/** Tahap terakhir peta Paw Okayama, tempat ujian kota Okayama. */
export const OKAYAMA_CITY_STAGE = OKAYAMA_STAGE_ID_BASE + OKAYAMA_PAW_STAGES
/** Tahap terakhir peta Paw Kobe, tempat ujian kota Kobe. */
export const KOBE_CITY_STAGE = KOBE_STAGE_ID_BASE + KOBE_PAW_STAGES
/** Tahap terakhir peta Paw Osaka, tempat ujian kota Osaka. */
export const OSAKA_CITY_STAGE = OSAKA_STAGE_ID_BASE + OSAKA_PAW_STAGES
/** Tahap terakhir peta Paw Kyoto, tempat ujian kota Kyoto. */
export const KYOTO_CITY_STAGE = KYOTO_STAGE_ID_BASE + KYOTO_PAW_STAGES
/** Tahap terakhir peta Paw Nagoya, tempat ujian kota Nagoya. */
export const NAGOYA_CITY_STAGE = NAGOYA_STAGE_ID_BASE + NAGOYA_PAW_STAGES
/** Tahap terakhir peta Paw Shizuoka, tempat ujian kota Shizuoka. */
export const SHIZUOKA_CITY_STAGE = SHIZUOKA_STAGE_ID_BASE + SHIZUOKA_PAW_STAGES
/** Tahap terakhir peta Paw Yokohama, tempat ujian kota Yokohama. */
export const YOKOHAMA_CITY_STAGE = YOKOHAMA_STAGE_ID_BASE + YOKOHAMA_PAW_STAGES
/** Tahap terakhir peta Paw Tokyo, tempat ujian kota Tokyo. */
export const TOKYO_CITY_STAGE = TOKYO_STAGE_ID_BASE + TOKYO_PAW_STAGES
/** Tahap terakhir peta Paw Sendai, tempat ujian kota Sendai. */
export const SENDAI_CITY_STAGE = SENDAI_STAGE_ID_BASE + SENDAI_PAW_STAGES
export const PAW_CITY_EXAM = 'paw-fukuoka-ujian'
export const PAW_HIROSHIMA_EXAM = 'paw-hiroshima-ujian'
export const PAW_OKAYAMA_EXAM = 'paw-okayama-ujian'
export const PAW_KOBE_EXAM = 'paw-kobe-ujian'
export const PAW_OSAKA_EXAM = 'paw-osaka-ujian'
export const PAW_KYOTO_EXAM = 'paw-kyoto-ujian'
export const PAW_NAGOYA_EXAM = 'paw-nagoya-ujian'
export const PAW_SHIZUOKA_EXAM = 'paw-shizuoka-ujian'
export const PAW_YOKOHAMA_EXAM = 'paw-yokohama-ujian'
export const PAW_TOKYO_EXAM = 'paw-tokyo-ujian'
export const PAW_SENDAI_EXAM = 'paw-sendai-ujian'

export const pawCityExamId = (city: PawMapCity): string =>
  city === 'sendai'
    ? PAW_SENDAI_EXAM
    : city === 'tokyo'
      ? PAW_TOKYO_EXAM
      : city === 'yokohama'
        ? PAW_YOKOHAMA_EXAM
        : city === 'shizuoka'
          ? PAW_SHIZUOKA_EXAM
          : city === 'nagoya'
            ? PAW_NAGOYA_EXAM
            : city === 'kyoto'
              ? PAW_KYOTO_EXAM
              : city === 'osaka'
                ? PAW_OSAKA_EXAM
                : city === 'kobe'
                  ? PAW_KOBE_EXAM
                  : city === 'okayama'
                    ? PAW_OKAYAMA_EXAM
                    : city === 'hiroshima'
                      ? PAW_HIROSHIMA_EXAM
                      : PAW_CITY_EXAM

export const pawCityFinalStage = (city: PawMapCity): number =>
  city === 'sendai'
    ? SENDAI_CITY_STAGE
    : city === 'tokyo'
      ? TOKYO_CITY_STAGE
      : city === 'yokohama'
        ? YOKOHAMA_CITY_STAGE
        : city === 'shizuoka'
          ? SHIZUOKA_CITY_STAGE
          : city === 'nagoya'
            ? NAGOYA_CITY_STAGE
            : city === 'kyoto'
              ? KYOTO_CITY_STAGE
              : city === 'osaka'
                ? OSAKA_CITY_STAGE
                : city === 'kobe'
                  ? KOBE_CITY_STAGE
                  : city === 'okayama'
                    ? OKAYAMA_CITY_STAGE
                    : city === 'hiroshima'
                      ? HIROSHIMA_CITY_STAGE
                      : PAW_CITY_STAGE

/** Bank ujian tingkat per tahap peta Paw Fukuoka, masing-masing dari dua Paw. */
export const pawStageExams = Array.from({ length: PAW_STAGES }, (_, index) => ({
  id: `paw-tahap-${index + 1}-ujian`,
  paws: fukuokaPaws
    .slice(index * PAWS_PER_STAGE, (index + 1) * PAWS_PER_STAGE)
    .map((paw) => paw.id),
}))

/** Bank ujian tingkat per tahap peta Paw Hiroshima, masing-masing dari dua Paw. */
export const hiroshimaStageExams = Array.from({ length: HIROSHIMA_PAW_STAGES }, (_, index) => ({
  id: `paw-hiroshima-tahap-${index + 1}-ujian`,
  paws: hiroshimaPaws
    .slice(index * PAWS_PER_STAGE, (index + 1) * PAWS_PER_STAGE)
    .map((paw) => paw.id),
}))

/** Bank ujian tingkat per tahap peta Paw Okayama, masing-masing dari dua Paw. */
export const okayamaStageExams = Array.from({ length: OKAYAMA_PAW_STAGES }, (_, index) => ({
  id: `paw-okayama-tahap-${index + 1}-ujian`,
  paws: okayamaPaws
    .slice(index * PAWS_PER_STAGE, (index + 1) * PAWS_PER_STAGE)
    .map((paw) => paw.id),
}))

/** Bank ujian tingkat per tahap peta Paw Kobe, masing-masing dari dua Paw. */
export const kobeStageExams = Array.from({ length: KOBE_PAW_STAGES }, (_, index) => ({
  id: `paw-kobe-tahap-${index + 1}-ujian`,
  paws: kobePaws.slice(index * PAWS_PER_STAGE, (index + 1) * PAWS_PER_STAGE).map((paw) => paw.id),
}))

/** Bank ujian tingkat per tahap peta Paw Osaka, masing-masing dari dua Paw. */
export const osakaStageExams = Array.from({ length: OSAKA_PAW_STAGES }, (_, index) => ({
  id: `paw-osaka-tahap-${index + 1}-ujian`,
  paws: osakaPaws.slice(index * PAWS_PER_STAGE, (index + 1) * PAWS_PER_STAGE).map((paw) => paw.id),
}))

/** Bank ujian tingkat per tahap peta Paw Kyoto, masing-masing dari dua Paw. */
export const kyotoStageExams = Array.from({ length: KYOTO_PAW_STAGES }, (_, index) => ({
  id: `paw-kyoto-tahap-${index + 1}-ujian`,
  paws: kyotoPaws.slice(index * PAWS_PER_STAGE, (index + 1) * PAWS_PER_STAGE).map((paw) => paw.id),
}))

/** Bank ujian tingkat per tahap peta Paw Nagoya, masing-masing dari dua Paw. */
export const nagoyaStageExams = Array.from({ length: NAGOYA_PAW_STAGES }, (_, index) => ({
  id: `paw-nagoya-tahap-${index + 1}-ujian`,
  paws: nagoyaPaws.slice(index * PAWS_PER_STAGE, (index + 1) * PAWS_PER_STAGE).map((paw) => paw.id),
}))

/** Bank ujian tingkat per tahap peta Paw Shizuoka, masing-masing dari dua Paw. */
export const shizuokaStageExams = Array.from({ length: SHIZUOKA_PAW_STAGES }, (_, index) => ({
  id: `paw-shizuoka-tahap-${index + 1}-ujian`,
  paws: shizuokaPaws
    .slice(index * PAWS_PER_STAGE, (index + 1) * PAWS_PER_STAGE)
    .map((paw) => paw.id),
}))

/** Bank ujian tingkat per tahap peta Paw Yokohama, masing-masing dari dua Paw. */
export const yokohamaStageExams = Array.from({ length: YOKOHAMA_PAW_STAGES }, (_, index) => ({
  id: `paw-yokohama-tahap-${index + 1}-ujian`,
  paws: yokohamaPaws
    .slice(index * PAWS_PER_STAGE, (index + 1) * PAWS_PER_STAGE)
    .map((paw) => paw.id),
}))

/** Bank ujian tingkat per tahap peta Paw Tokyo, masing-masing dari dua Paw. */
export const tokyoStageExams = Array.from({ length: TOKYO_PAW_STAGES }, (_, index) => ({
  id: `paw-tokyo-tahap-${index + 1}-ujian`,
  paws: tokyoPaws.slice(index * PAWS_PER_STAGE, (index + 1) * PAWS_PER_STAGE).map((paw) => paw.id),
}))

/** Bank ujian tingkat per tahap peta Paw Sendai, masing-masing dari dua Paw. */
export const sendaiStageExams = Array.from({ length: SENDAI_PAW_STAGES }, (_, index) => ({
  id: `paw-sendai-tahap-${index + 1}-ujian`,
  paws: sendaiPaws.slice(index * PAWS_PER_STAGE, (index + 1) * PAWS_PER_STAGE).map((paw) => paw.id),
}))

export const allPawStageExams = [
  ...pawStageExams,
  ...hiroshimaStageExams,
  ...okayamaStageExams,
  ...kobeStageExams,
  ...osakaStageExams,
  ...kyotoStageExams,
  ...nagoyaStageExams,
  ...shizuokaStageExams,
  ...yokohamaStageExams,
  ...tokyoStageExams,
  ...sendaiStageExams,
]

export const pawStageExamsOf = (city: PawMapCity) =>
  city === 'sendai'
    ? sendaiStageExams
    : city === 'tokyo'
      ? tokyoStageExams
      : city === 'yokohama'
        ? yokohamaStageExams
        : city === 'shizuoka'
          ? shizuokaStageExams
          : city === 'nagoya'
            ? nagoyaStageExams
            : city === 'kyoto'
              ? kyotoStageExams
              : city === 'osaka'
                ? osakaStageExams
                : city === 'kobe'
                  ? kobeStageExams
                  : city === 'okayama'
                    ? okayamaStageExams
                    : city === 'hiroshima'
                      ? hiroshimaStageExams
                      : pawStageExams

/** Cek apakah id adalah Paw yang terdaftar di peta Paw (Fukuoka, Hiroshima, Okayama, maupun Kobe). */
export const isPawId = (id: string): boolean => allMapPaws.some((entry) => entry.id === id)

/** Urutan Paw (0-based) di seluruh jalur Paw, atau -1 kalau bukan id Paw. */
export const pawIndexOf = (id: string): number => allMapPaws.findIndex((entry) => entry.id === id)

/** Kota pemilik id tahap peta Paw (1001..1012 Fukuoka, 2001..2012 Hiroshima, 3001..3012 Okayama, 4001..4012 Kobe, 5001..5012 Osaka, 6001..6012 Kyoto, 7001..7012 Nagoya), atau null. */
export const pawCityOfStage = (stageId: number): PawMapCity | null => {
  if (!Number.isInteger(stageId)) return null
  if (stageId > PAW_STAGE_ID_BASE && stageId <= PAW_STAGE_ID_BASE + PAW_STAGES) return 'fukuoka'
  if (
    stageId > HIROSHIMA_STAGE_ID_BASE &&
    stageId <= HIROSHIMA_STAGE_ID_BASE + HIROSHIMA_PAW_STAGES
  )
    return 'hiroshima'
  if (stageId > OKAYAMA_STAGE_ID_BASE && stageId <= OKAYAMA_STAGE_ID_BASE + OKAYAMA_PAW_STAGES)
    return 'okayama'
  if (stageId > KOBE_STAGE_ID_BASE && stageId <= KOBE_STAGE_ID_BASE + KOBE_PAW_STAGES) return 'kobe'
  if (stageId > OSAKA_STAGE_ID_BASE && stageId <= OSAKA_STAGE_ID_BASE + OSAKA_PAW_STAGES)
    return 'osaka'
  if (stageId > KYOTO_STAGE_ID_BASE && stageId <= KYOTO_STAGE_ID_BASE + KYOTO_PAW_STAGES)
    return 'kyoto'
  if (stageId > NAGOYA_STAGE_ID_BASE && stageId <= NAGOYA_STAGE_ID_BASE + NAGOYA_PAW_STAGES)
    return 'nagoya'
  if (stageId > SHIZUOKA_STAGE_ID_BASE && stageId <= SHIZUOKA_STAGE_ID_BASE + SHIZUOKA_PAW_STAGES)
    return 'shizuoka'
  if (stageId > YOKOHAMA_STAGE_ID_BASE && stageId <= YOKOHAMA_STAGE_ID_BASE + YOKOHAMA_PAW_STAGES)
    return 'yokohama'
  if (stageId > TOKYO_STAGE_ID_BASE && stageId <= TOKYO_STAGE_ID_BASE + TOKYO_PAW_STAGES)
    return 'tokyo'
  if (stageId > SENDAI_STAGE_ID_BASE && stageId <= SENDAI_STAGE_ID_BASE + SENDAI_PAW_STAGES)
    return 'sendai'
  return null
}

/** Cek apakah id tahap milik peta Paw (1001..1009 Fukuoka atau 2001..2009 Hiroshima). */
export const isPawStageId = (stageId: number): boolean => pawCityOfStage(stageId) !== null

/** Nomor tahap (1-based) di kotanya dari id tahap peta Paw, atau null kalau bukan tahap Paw. */
export const pawStageNumberOf = (stageId: number): number | null => {
  const city = pawCityOfStage(stageId)
  return city ? stageId - pawStageIdBase(city) : null
}

/** Id ujian tahap peta Paw (1-based), dihitung dinamis dari `pawStageExamsOf(city)`. */
export const pawStageExamId = (stageId: number): string | null => {
  const city = pawCityOfStage(stageId)
  const num = pawStageNumberOf(stageId)
  return city && num ? (pawStageExamsOf(city)[num - 1]?.id ?? null) : null
}

/** Cek apakah tahap `stageNumber` (1-based) di kota peta Paw sudah tuntas lewat Paw atau lompat tahap. */
export function pawStageDone(progress: ProgressDoc, city: PawMapCity, stageNum: number): boolean {
  const exam = pawStageExamsOf(city)[stageNum - 1]
  if (!exam) return false
  if (progress.units[exam.id]?.status === 'completed') return true
  const lastPaw = exam.paws.at(-1)
  if (lastPaw && pawEvidence(progress, 'palm', lastPaw)) return true
  if (stageNum === pawStageExamsOf(city).length) {
    return progress.units[pawCityExamId(city)]?.status === 'completed'
  }
  return false
}

/** Semua butir ajar (kosakata & kanji) dari daftar Paw, berurutan dan tanpa duplikat. */
export function pawItemIds(pawIds: readonly string[]): string[] {
  const wanted = new Set(pawIds)
  const ids = new Set<string>()
  for (const entry of pawTeaching) {
    if (!wanted.has(entry.id)) continue
    for (const itemId of entry.items) ids.add(itemId)
  }
  return [...ids]
}

/**
 * Tandai semua langkah Paw yang dilewati (jari, telapak, dan ulasan) sebagai selesai tanpa menimpa
 * bukti langkah yang sudah pernah dikerjakan pengguna.
 */
export function markPawsCompleted(
  lessons: Record<string, LessonProgress>,
  pawIds: readonly string[],
  now: number,
): Record<string, LessonProgress> {
  if (pawIds.length === 0) return lessons
  let next: Record<string, LessonProgress> | null = null
  for (const pawId of pawIds) {
    const paw = allMapPaws.find((entry) => entry.id === pawId)
    if (!paw) continue
    for (const step of paw.steps) {
      const lessonId = pawStepId(step.key, paw.id)
      const sessions = pawStepSessions(step)
      const existing = lessons[lessonId]
      if (existing?.completedAt != null && existing.sessionsDone >= sessions) continue
      next ??= { ...lessons }
      next[lessonId] = {
        ...existing,
        completedAt: existing?.completedAt ?? now,
        bestAccuracy: Math.max(existing?.bestAccuracy ?? 0, 1),
        timesCompleted: Math.max(existing?.timesCompleted ?? 0, 1),
        sessionsDone: Math.max(existing?.sessionsDone ?? 0, sessions),
      }
    }
  }
  return next ?? lessons
}

/** Paw pertama yang belum lulus telapaknya, atau null kalau semua Paw sudah selesai. */
/** Paw dari kota yang belum rilis (`HIDDEN_CITIES`) hanya terbuka untuk admin. */
export const pawReleased = (id: string, admin = false) =>
  admin || !HIDDEN_CITIES.includes(pawCityOf(id) ?? '')

/** Paw pertama yang telapaknya belum lulus; tanpa kota, hanya di antara Paw yang sudah rilis. */
export function nextIncompletePawId(progress: ProgressDoc, city?: PawMapCity): string | null {
  const list = city ? pawCityPaws[city] : allMapPaws.filter((paw) => pawReleased(paw.id))
  return list.find((paw) => !pawEvidence(progress, 'palm', paw.id))?.id ?? null
}

/** Id Paw dari id langkah di peta (`paw-03:two`, `paw-19:one`), atau null untuk pelajaran lama. */
export function pawOfNode(id: string): string | null {
  const paw = id.split(':')[0]!
  return allMapPaws.some((entry) => entry.id === paw) ? paw : null
}

/** Rute satu langkah Paw: jari, telapak, atau ulang membuka langkahnya sendiri. */
export function pawStepPath(id: string): string | null {
  const paw = pawOfNode(id)
  const step = id.split(':')[1]
  return paw ? `/pelajaran/${paw}${step ? `?langkah=${step}` : ''}` : null
}

/** Jumlah sesi satu langkah Paw; langkah tanpa daftar sesi berisi satu sesi. */
export const pawStepSessions = (step: MapStep) => Math.max(1, step.sessions?.length ?? 0)

/** Unit lama di kota peta Paw (Fukuoka atau Hiroshima) tidak tampil lagi di peta utama. */
export function inPawMapCity(course: Course, unitId: string) {
  if (isPawId(unitId)) return true
  const stage = course.stages.find((entry) => entry.units.some((unit) => unit.id === unitId))
  return stage !== undefined && isPawMapCity(cityOfStage(course, stage))
}

export const unitDone = (
  course: Course,
  progress: ProgressDoc,
  unitId: string,
  includeHidden = false,
) => {
  // Kegiatan kota tanpa unit lama (Osaka) tersambung langsung ke Paw: selesai begitu telapaknya lulus.
  if (isPawId(unitId)) {
    if (!includeHidden && !pawReleased(unitId, false)) return false
    return Boolean(pawEvidence(progress, 'palm', unitId))
  }
  if (progress.units[unitId]?.status === 'completed') return true
  const stage = course.stages.find((entry) => entry.units.some((unit) => unit.id === unitId))
  if (!stage) return false
  const city = cityOfStage(course, stage)
  return isPawMapCity(city) && pawMapDone(progress, city)
}

const pawNumberOf = (id: string, fallback: number): number => {
  const parsed = Number(id.replace('paw-', ''))
  return Number.isFinite(parsed) && parsed > 0 ? parsed : fallback
}

/**
 * Peta kota dari Paw kurikulum baru (semua 7 kota seragam 24 Paw / 12 tahap): tiap Paw satu unit,
 * empat langkah pertama jadi jari kaki dan telapak jadi bantalan. Paw pertama kota langsung terbuka
 * begitu pengguna masuk ke peta kotanya (mis. lewat tiket/penempatan), tanpa terkunci Paw terakhir
 * kota sebelumnya.
 */
export function buildPawMap(
  progress: ProgressDoc,
  labels: {
    paw: (paw: MapPaw) => string
    step: (title: Text) => string
    stage: readonly string[]
    exam: string
  },
  openAll = false,
  city: PawMapCity = PAW_MAP_CITY,
  legacyCityDone = false,
  canOpen: (pawId: string) => boolean = () => true,
): StageView[] {
  const paws = pawCityPaws[city]
  const base = pawStageIdBase(city)
  const cityExam = pawCityExamId(city)
  let ready = true
  const units = paws.map((paw, index): UnitView => {
    const paid = !canOpen(paw.id)
    const unlocked = (ready && !paid) || openAll
    const completed = Boolean(pawEvidence(progress, 'palm', paw.id))
    ready = completed
    const status = completed ? 'completed' : unlocked ? 'current' : 'locked'
    let currentFound = false
    const lessons = TOES.map((key, toe): LessonView => {
      const step = paw.steps.find((entry) => entry.key === key)!
      const sessions = pawStepSessions(step)
      const evidence = progress.lessons[pawStepId(key, paw.id)]
      // Bukti lama satu sesi punya completedAt, jadi jari yang sudah lulus tetap selesai walau sesinya bertambah.
      const done =
        completed || evidence?.completedAt != null || (evidence?.sessionsDone ?? 0) >= sessions
      let lessonStatus: LessonView['status'] = 'locked'
      if (done) lessonStatus = 'done'
      else if (status === 'current' && !currentFound) {
        lessonStatus = 'current'
        currentFound = true
      }
      return {
        meta: {
          id: pawStepId(key, paw.id),
          title: labels.step(step.title),
          kind: 'pola',
          sessions,
          playableSessions: sessions,
        },
        index: toe,
        status: lessonStatus,
        sessionsDone: done ? sessions : Math.min(evidence?.sessionsDone ?? 0, sessions),
      }
    })
    const lessonsDone = lessons.filter((lesson) => lesson.status === 'done').length
    // Setelah telapak lulus, bantalan menjadi langkah ulang esok hari sampai ulangnya selesai.
    const review = completed && !pawEvidence(progress, 'review', paw.id)
    const pad = paw.steps.find((step) => step.key === (review ? 'review' : 'palm'))!
    const pawNo = pawNumberOf(paw.id, index + 1)
    return {
      meta: {
        id: paw.id,
        stage: base + Math.floor(index / PAWS_PER_STAGE) + 1,
        order: pawNo,
        code: String(pawNo),
        title: labels.paw(paw),
        goal: '',
        romajiMode: 'never',
        items: [],
        lessons: lessons.map((lesson) => lesson.meta),
        test: { id: pawStepId(pad.key, paw.id), title: labels.step(pad.title), playable: true },
      },
      status,
      lessons,
      lessonsDone,
      test: {
        status: review
          ? pawReviewReady(progress, undefined, paw.id)
            ? 'current'
            : 'locked'
          : completed
            ? 'done'
            : status === 'current' && lessonsDone === lessons.length
              ? 'current'
              : 'locked',
      },
      gated: false,
      ...(paid && { paid }),
    }
  })

  const stageCount = Math.ceil(units.length / PAWS_PER_STAGE)
  return Array.from({ length: stageCount }, (_, index): StageView => {
    const title = labels.stage[index] ?? ''
    const own = units.slice(index * PAWS_PER_STAGE, (index + 1) * PAWS_PER_STAGE)
    return {
      meta: {
        id: base + index + 1,
        city,
        number: index + 1,
        title,
        units: own.map((unit) => unit.meta),
      },
      city,
      units: own,
      unitsDone: own.filter((unit) => unit.status === 'completed').length,
      exam:
        index === stageCount - 1
          ? {
              id: cityExam,
              title: labels.exam,
              status:
                progress.units[cityExam]?.status === 'completed'
                  ? 'done'
                  : pawMapDone(progress, city) || legacyCityDone
                    ? 'current'
                    : 'locked',
            }
          : null,
    }
  })
}
