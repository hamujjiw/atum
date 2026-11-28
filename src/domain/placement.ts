import { FIRST_UNIT } from './city'
import type { KanaScript, Question } from './content'
import {
  PAW_MAP_CITY,
  PAWS_PER_STAGE,
  allMapPaws,
  isPawId,
  isPawMapCity,
  mapPaws,
  pawIndexOf,
  pawsOfCity,
  type PawMapCity,
} from './pawMap'

/**
 * Tes penempatan adaptif yang singkat. Huruf diuji dua putaran per aksara: huruf dasar (gojūon), lalu
 * dakuten dan huruf gabungan; putaran kedua hanya muncul kalau putaran pertama lulus. Kosakata diuji
 * per tahap di dalam satu kota: mulai Tahap 1, lompat dua tahap kalau lulus, mundur satu tahap kalau gagal.
 * Setelah tahap awalnya ketemu, unit di dalam tahap itu diuji dengan pencarian biner supaya titik mulainya pas.
 * Tesnya dua bagian: Fukuoka dulu, lalu Hiroshima hanya kalau bagian Fukuoka hampir sempurna (`cityOffer`).
 */
export const KANA_TIERS = ['dasar', 'lanjut'] as const
export type KanaTier = (typeof KANA_TIERS)[number]

export const TIER_SIZE = 4
export const TIER_PASS = 3
/**
 * Pos tahap: 6 soal, lulus kalau 5 benar. Satu pos hanya sampel dari 2 sampai 3 bab, jadi tes awal paling jauh
 * melewati MAX_SKIP_STAGE tahap; tahap sesudahnya selalu dijalani dari unit pertamanya, tanpa uji unit.
 */
export const MAX_SKIP_STAGE = 4
export const STAGE_SIZE = 6
export const STAGE_PASS = 5
/** Putaran hiragana dan katakana yang harus lulus sebelum tes kosakata. */
const VOCAB_GATE_TIERS = 1

export type KanaLevel = 'fluent' | 'partial' | 'none'

export interface TierScore {
  tier: KanaTier
  correct: number
  total: number
}

export interface StageScore {
  stage: number
  correct: number
  total: number
}

export interface UnitScore {
  unit: string
  correct: number
  total: number
}

export interface PlacementScores {
  kanaVerified?: boolean
  hiragana: TierScore[]
  katakana: TierScore[] | null
  stages: StageScore[]
  units?: UnitScore[]
}

/** Soal per unit yang diuji di dalam tahap awal, dan jumlah benar supaya unit itu dianggap dikuasai. */
export const UNIT_PROBE_SIZE = 3
export const UNIT_PASS = 2

export const tierPassed = (score: TierScore) => score.correct >= Math.min(TIER_PASS, score.total)
export const stagePassed = (score: StageScore) => score.correct >= Math.min(STAGE_PASS, score.total)
export const unitPassed = (score: UnitScore) => score.correct >= Math.min(UNIT_PASS, score.total)

export function tiersPassed(scores: TierScore[] | null): number {
  if (!scores) return 0
  const failed = scores.findIndex((score) => !tierPassed(score))
  return failed === -1 ? scores.length : failed
}

/** Putaran huruf berikutnya, atau null kalau tes huruf untuk aksara ini selesai. */
export function nextTier(scores: TierScore[]): KanaTier | null {
  const last = scores.at(-1)
  if (last && !tierPassed(last)) return null
  return KANA_TIERS[scores.length] ?? null
}

export function kanaLevel(scores: TierScore[] | null): KanaLevel {
  const passed = tiersPassed(scores)
  return passed === KANA_TIERS.length ? 'fluent' : passed > 0 ? 'partial' : 'none'
}

/** Kosakata memakai kata katakana, jadi katakana yang diuji juga harus lulus putaran dasarnya. */
export function canTakeVocab(scores: PlacementScores): boolean {
  if (scores.kanaVerified) return true
  return (
    tiersPassed(scores.hiragana) >= VOCAB_GATE_TIERS &&
    (scores.katakana === null || tiersPassed(scores.katakana) >= VOCAB_GATE_TIERS)
  )
}

export function knownScripts(scores: PlacementScores): KanaScript[] {
  const scripts: KanaScript[] = []
  if (kanaLevel(scores.hiragana) === 'fluent') scripts.push('hira')
  if (kanaLevel(scores.katakana) === 'fluent') scripts.push('kata')
  return scripts
}

/** Tahap tertinggi yang lulus. Tahap yang dilompati di bawahnya dianggap ikut dikuasai. */
function highestPassedStage(scores: StageScore[]): number {
  return Math.max(0, ...scores.filter(stagePassed).map((score) => score.stage))
}

/**
 * Tahap berikutnya yang diuji dari daftar tahap yang punya soal, atau null kalau tes kosakata selesai.
 * Lulus: lompat dua tahap (tidak melewati tahap yang sudah gagal). Gagal: uji tahap tepat di bawahnya
 * kalau belum diuji dan masih di atas tahap tertinggi yang lulus.
 */
export function nextCheckpoint(scores: StageScore[], available: number[]): number | null {
  const last = scores.at(-1)
  if (!last) return available[0] ?? null
  const tested = new Set(scores.map((score) => score.stage))
  const failed = scores.filter((score) => !stagePassed(score)).map((score) => score.stage)
  const lowestFailed = Math.min(Number.POSITIVE_INFINITY, ...failed)
  const index = available.indexOf(last.stage)
  if (stagePassed(last)) {
    const jump = available[Math.min(index + 2, available.length - 1)]
    const step = available[index + 1]
    const candidate = jump !== undefined && jump < lowestFailed && !tested.has(jump) ? jump : step
    return candidate !== undefined && candidate < lowestFailed && !tested.has(candidate)
      ? candidate
      : null
  }
  const below = available[index - 1]
  return below !== undefined && below > highestPassedStage(scores) && !tested.has(below)
    ? below
    : null
}

interface StageUnits {
  id: number
  units: string[]
}

/**
 * Tahap tempat pengguna mulai: tahap sesudah tahap tertinggi yang lulus. Null kalau tes kosakata tidak
 * diikuti atau semua tahap lulus.
 */
function placementStage(
  scores: PlacementScores,
  stages: StageUnits[],
  maxSkip = MAX_SKIP_STAGE,
): StageUnits | null {
  if (!canTakeVocab(scores) || scores.stages.length === 0) return null
  const highest = Math.min(highestPassedStage(scores.stages), maxSkip)
  return stages.find((stage) => stage.id > highest && stage.units.length > 0) ?? null
}

/** Salah paling banyak di seluruh pos kota pertama supaya tes kota berikutnya ditawarkan. */
const OFFER_MAX_WRONG = 1

/**
 * Tawaran tes kota berikutnya: kedua aksara lancar, semua pos tahap yang diuji lulus sampai tahap terakhir kota
 * itu, dan paling banyak satu salah di seluruh pos.
 */
export function cityOffer(scores: PlacementScores, stageCount: number): boolean {
  if (
    !scores.kanaVerified &&
    (kanaLevel(scores.hiragana) !== 'fluent' || kanaLevel(scores.katakana) !== 'fluent')
  )
    return false
  if (scores.stages.length === 0 || !scores.stages.every(stagePassed)) return false
  if (highestPassedStage(scores.stages) < Math.min(stageCount, MAX_SKIP_STAGE)) return false
  const wrong = scores.stages.reduce((sum, score) => sum + score.total - score.correct, 0)
  return wrong <= OFFER_MAX_WRONG
}

/**
 * Unit di tahap awal yang perlu diuji. Pos tahap itu yang tidak dijawab benar sama sekali berarti
 * mulai dari unit pertamanya tanpa uji unit.
 */
export function probeUnits(
  scores: PlacementScores,
  stages: StageUnits[],
  maxSkip = MAX_SKIP_STAGE,
): string[] {
  const stage = placementStage(scores, stages, maxSkip)
  if (!stage) return []
  if (stage.id > MAX_SKIP_STAGE) return []
  const post = scores.stages.find((score) => score.stage === stage.id)
  return post && post.correct === 0 ? [] : stage.units
}

/** Rentang kemungkinan unit mulai: unit sebelum `low` dikuasai, unit `high` belum. */
function unitBounds(units: string[], scores: UnitScore[]) {
  let low = 0
  let high = Math.max(0, units.length - 1)
  for (const score of scores) {
    const index = units.indexOf(score.unit)
    if (index < 0) continue
    if (unitPassed(score)) low = Math.max(low, index + 1)
    else high = Math.min(high, index)
  }
  return { low: Math.min(low, high), high }
}

/** Unit berikutnya yang diuji (pencarian biner), atau null kalau unit mulai sudah ketemu. */
export function nextUnitProbe(units: string[], scores: UnitScore[]): string | null {
  const { low, high } = unitBounds(units, scores)
  if (low >= high) return null
  return units[Math.floor((low + high) / 2)] ?? null
}

/** Unit tempat pengguna mulai belajar. */
export function placementStartUnit(
  scores: PlacementScores,
  stages: StageUnits[],
  maxSkip = MAX_SKIP_STAGE,
): string {
  const order = stages.flatMap((stage) => stage.units)
  const first = order[0] ?? FIRST_UNIT
  if (!canTakeVocab(scores) || scores.stages.length === 0) return first
  const stage = placementStage(scores, stages, maxSkip)
  if (!stage) return order.at(-1) ?? first
  const units = probeUnits(scores, stages, maxSkip)
  if (units.length === 0) return stage.units[0] ?? first
  return units[unitBounds(units, scores.units ?? []).low] ?? first
}

/**
 * Soal untuk menguji satu unit, diambil dari ulangan unitnya: soal kalimat didahulukan, lalu arti dan
 * dengar. Soal kanji dan soal yang perlu diketuk berpasangan atau digores dilewati.
 */
export function unitProbeQuestions(test: Question[], size = UNIT_PROBE_SIZE): Question[] {
  const usable = test.filter(
    (question) =>
      question.type !== 'L05' &&
      question.type !== 'L08' &&
      !question.items.some((id) => id.startsWith('kanji:')),
  )
  const sentence = (question: Question) => question.type === 'L06' || question.type === 'L09'
  const picked: Question[] = []
  const covered = new Set<string>()
  const take = (question: Question) => {
    if (picked.length >= size || picked.includes(question)) return
    if (question.items.some((id) => covered.has(id)) && usable.length > size) return
    picked.push(question)
    question.items.forEach((id) => covered.add(id))
  }
  usable.filter(sentence).slice(0, 2).forEach(take)
  usable.filter((question) => !sentence(question) && question.type !== 'L02').forEach(take)
  usable.forEach(take)
  return picked
}

/**
 * Tahap-tahap Paw (masing-masing 2 Paw) untuk tes penempatan kota peta Paw (Fukuoka 18 Paw = 9 tahap,
 * Hiroshima 18 Paw = 9 tahap). Dihitung dinamis dari `pawsOfCity`.
 */
export function pawPlacementRanks(
  city: PawMapCity = PAW_MAP_CITY,
): { id: number; units: string[] }[] {
  const paws = pawsOfCity(city)
  const stageCount = Math.ceil(paws.length / PAWS_PER_STAGE)
  return Array.from({ length: stageCount }, (_, index) => ({
    id: index + 1,
    units: paws.slice(index * PAWS_PER_STAGE, (index + 1) * PAWS_PER_STAGE).map((paw) => paw.id),
  })).filter((stage) => stage.units.length > 0)
}

/**
 * Pemetaan target hasil tes penempatan ke id jalur aktif:
 * - Di kota peta Paw (`fukuoka`, `hiroshima`), id unit lama (`f-u1`..`f-u16`, `h-u1`..`h-u18`)
 *   dipetakan proporsional ke Paw aktif kotanya (`paw-01`..`paw-18` atau `paw-19`..`paw-36`), dan
 *   semua Paw kota sebelumnya ikut ditandai dilewati agar gerbang kota & peta tetap konsisten.
 * - Di kota 3+ (`okayama`, dst.), semua Paw Fukuoka & Hiroshima ikut ditandai dilewati ditambah unit
 *   kota sebelumnya yang dilewati.
 */
export function resolvePlacementOutcome(params: {
  startUnitId: string
  startCity: string
  fukuokaUnitOrder: readonly string[]
  hiroshimaUnitOrder?: readonly string[]
  allUnitOrder: readonly string[]
}): {
  startUnit: string
  skippedUnitIds: string[]
  startPawCode: string
  arrivePath: string
} {
  const { startUnitId, startCity, fukuokaUnitOrder, hiroshimaUnitOrder, allUnitOrder } = params
  if (isPawId(startUnitId)) {
    const pawIdx = Math.max(0, pawIndexOf(startUnitId))
    return {
      startUnit: startUnitId,
      skippedUnitIds: allMapPaws.slice(0, pawIdx).map((paw) => paw.id),
      startPawCode: String(pawIdx + 1).padStart(2, '0'),
      arrivePath: `/pelajaran/${startUnitId}`,
    }
  }

  if (startCity === PAW_MAP_CITY) {
    const oldIdx = fukuokaUnitOrder.indexOf(startUnitId)
    if (oldIdx <= 0 || mapPaws.length === 0) {
      const firstPaw = mapPaws[0]?.id ?? 'paw-01'
      return {
        startUnit: firstPaw,
        skippedUnitIds: [],
        startPawCode: '01',
        arrivePath: `/pelajaran/${firstPaw}`,
      }
    }
    // Pemetaan proporsional dari 16 unit Fukuoka lama ke 18 Paw baru (terjepit ke batas valid mapPaws).
    const ratio = oldIdx / Math.max(1, fukuokaUnitOrder.length)
    const pawIdx = Math.min(mapPaws.length - 1, Math.max(1, Math.round(ratio * mapPaws.length)))
    const targetPaw = mapPaws[pawIdx]!.id
    return {
      startUnit: targetPaw,
      skippedUnitIds: [
        ...mapPaws.slice(0, pawIdx).map((paw) => paw.id),
        ...fukuokaUnitOrder.slice(0, oldIdx),
      ],
      startPawCode: String(pawIdx + 1).padStart(2, '0'),
      arrivePath: `/pelajaran/${targetPaw}`,
    }
  }

  if (isPawMapCity(startCity)) {
    const cityPaws = pawsOfCity(startCity)
    const legacyOrder =
      startCity === 'okayama'
        ? allUnitOrder.filter((id) => id.startsWith('k2-u'))
        : (hiroshimaUnitOrder ?? allUnitOrder.filter((id) => id.startsWith('h-u')))
    const oldIdx = legacyOrder.indexOf(startUnitId)
    const inCityIdx =
      oldIdx <= 0 || cityPaws.length === 0
        ? 0
        : Math.min(
            cityPaws.length - 1,
            Math.max(1, Math.round((oldIdx / Math.max(1, legacyOrder.length)) * cityPaws.length)),
          )
    const targetPaw = cityPaws[inCityIdx]!.id
    const globalIdx = Math.max(0, pawIndexOf(targetPaw))
    const startIndex = Math.max(0, allUnitOrder.indexOf(startUnitId))
    const skippedUnits = allUnitOrder.slice(0, startIndex)
    const skippedWithPaws = Array.from(
      new Set([...allMapPaws.slice(0, globalIdx).map((paw) => paw.id), ...skippedUnits]),
    )
    return {
      startUnit: targetPaw,
      skippedUnitIds: skippedWithPaws,
      startPawCode: String(globalIdx + 1).padStart(2, '0'),
      arrivePath: `/pelajaran/${targetPaw}`,
    }
  }

  // Kota 3+ (Okayama dst.): semua Paw kota peta Paw ikut ditandai selesai + semua unit sebelum startUnitId.
  const startIndex = Math.max(0, allUnitOrder.indexOf(startUnitId))
  const skippedUnits = allUnitOrder.slice(0, startIndex)
  const skippedWithPaws = Array.from(new Set([...allMapPaws.map((paw) => paw.id), ...skippedUnits]))
  const cityOffset = allUnitOrder.findIndex((id) => !fukuokaUnitOrder.includes(id))
  const inCityIndex = cityOffset >= 0 ? Math.max(0, startIndex - cityOffset) : startIndex
  return {
    startUnit: startUnitId,
    skippedUnitIds: skippedWithPaws,
    startPawCode: String(inCityIndex + 1).padStart(2, '0'),
    arrivePath: `/pelajaran/${startUnitId}-l1`,
  }
}
