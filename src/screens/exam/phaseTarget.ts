import { citiesOf, cityStages, HIDDEN_CITIES } from '@/domain/city'
import {
  HIROSHIMA_STAGE_ID_BASE,
  KOBE_STAGE_ID_BASE,
  KYOTO_STAGE_ID_BASE,
  NAGOYA_STAGE_ID_BASE,
  SHIZUOKA_STAGE_ID_BASE,
  YOKOHAMA_STAGE_ID_BASE,
  TOKYO_STAGE_ID_BASE,
  SENDAI_STAGE_ID_BASE,
  OSAKA_STAGE_ID_BASE,
  OKAYAMA_STAGE_ID_BASE,
  PAW_STAGE_ID_BASE,
  pawCityExamId,
  pawCityFinalStage,
  pawCityOfStage,
  pawsOfCity,
  pawStageDone,
  pawStageExamsOf,
  pawStageNumberOf,
  PAW_MAP_CITIES,
  type PawMapCity,
} from '@/domain/pawMap'
import { BADGE_IDS, type BadgeId, type ProgressDoc } from '@/domain/progressModel'
import { course } from '@/services/local/contentService'
import { t } from '@/strings'

const isBadge = (value: string | undefined): value is BadgeId =>
  (BADGE_IDS as readonly string[]).includes(value ?? '')

export interface PhaseExamTarget {
  examId: string
  pawIds: string[]
  kind: 'stage' | 'city'
  title: string
  badge: BadgeId | null
  city: PawMapCity
  cityName: string
  cityKanji: string
}

/** Ujian kota peta Paw (tahap akhir kota) atau ujian satu tahap peta Paw, dari id tahap di alamat. */
export function phaseTarget(stageId: number): PhaseExamTarget | null {
  const finalCity = PAW_MAP_CITIES.find((city) => stageId === pawCityFinalStage(city))
  if (finalCity) {
    const legacy = cityStages(course, finalCity).at(-1)?.exam
    const meta = citiesOf(course).find((entry) => entry.id === finalCity)
    const name = meta?.name ?? finalCity
    return {
      examId: pawCityExamId(finalCity),
      pawIds: pawsOfCity(finalCity).map((paw) => paw.id),
      kind: 'city',
      title: legacy?.title ?? t.exam.cityExam(name),
      badge: isBadge(legacy?.badge) ? legacy.badge : null,
      city: finalCity,
      cityName: name,
      cityKanji: meta?.kanji ?? '',
    }
  }
  const city = pawCityOfStage(stageId)
  const number = pawStageNumberOf(stageId)
  const exam = city && number ? pawStageExamsOf(city)[number - 1] : undefined
  if (!city || !number || !exam) return null
  const meta = citiesOf(course).find((entry) => entry.id === city)
  const name = meta?.name ?? city
  return {
    examId: exam.id,
    pawIds: [...exam.paws],
    kind: 'stage',
    title: t.exam.stageExam(number, name),
    badge: null,
    city,
    cityName: name,
    cityKanji: meta?.kanji ?? '',
  }
}

/** Ujian kota bisa dilatih kalau sudah lulus; ujian tahap kalau tahapnya tuntas (lewat Paw atau lompat tahap). */
export function practiceOpen(
  progress: ProgressDoc,
  target: PhaseExamTarget,
  stageId: number,
  admin = false,
) {
  if (!admin && HIDDEN_CITIES.includes(target.city)) return false
  if (target.kind === 'city') return progress.units[target.examId]?.status === 'completed'
  const number = pawStageNumberOf(stageId)
  return number !== null && pawStageDone(progress, target.city, number)
}

const STAGE_BASE: Record<PawMapCity, number> = {
  fukuoka: PAW_STAGE_ID_BASE,
  hiroshima: HIROSHIMA_STAGE_ID_BASE,
  okayama: OKAYAMA_STAGE_ID_BASE,
  kobe: KOBE_STAGE_ID_BASE,
  osaka: OSAKA_STAGE_ID_BASE,
  kyoto: KYOTO_STAGE_ID_BASE,
  nagoya: NAGOYA_STAGE_ID_BASE,
  shizuoka: SHIZUOKA_STAGE_ID_BASE,
  yokohama: YOKOHAMA_STAGE_ID_BASE,
  tokyo: TOKYO_STAGE_ID_BASE,
  sendai: SENDAI_STAGE_ID_BASE,
}

/**
 * Daftar Latihan ujian tahap di segmen Ujian: tiap kota peta Paw yang terbuka, ujian tiap tahapnya lalu ujian
 * kotanya. `open` kalau tahapnya tuntas atau ujian kotanya sudah lulus.
 */
export function practiceList(progress: ProgressDoc, admin = false) {
  return PAW_MAP_CITIES.filter((city) => admin || !HIDDEN_CITIES.includes(city)).flatMap((city) => {
    const stageIds = new Set([
      ...pawStageExamsOf(city).map((_, index) => STAGE_BASE[city] + index + 1),
      pawCityFinalStage(city),
    ])
    return [...stageIds].flatMap((stageId) => {
      const target = phaseTarget(stageId)
      return target
        ? [{ stageId, target, open: practiceOpen(progress, target, stageId, admin) }]
        : []
    })
  })
}
