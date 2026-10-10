import type { KanaScript } from './content'

/**
 * Tes penempatan adaptif yang singkat. Huruf diuji dua putaran per aksara: huruf dasar (gojūon), lalu
 * dakuten dan huruf gabungan; putaran kedua hanya muncul kalau putaran pertama lulus. Kosakata diuji
 * per tahap: mulai Tahap 1, lompat dua tahap kalau lulus, mundur satu tahap kalau gagal.
 */
export const KANA_TIERS = ['dasar', 'lanjut'] as const
export type KanaTier = (typeof KANA_TIERS)[number]

export const TIER_SIZE = 4
export const TIER_PASS = 3
export const STAGE_PASS = 3
/** Putaran hiragana yang harus lulus sebelum tes kosakata. */
export const VOCAB_GATE_TIERS = 1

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

export interface PlacementScores {
  hiragana: TierScore[]
  katakana: TierScore[] | null
  stages: StageScore[]
}

export const tierPassed = (score: TierScore) => score.correct >= Math.min(TIER_PASS, score.total)
export const stagePassed = (score: StageScore) => score.correct >= Math.min(STAGE_PASS, score.total)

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

export function canTakeVocab(scores: PlacementScores): boolean {
  return tiersPassed(scores.hiragana) >= VOCAB_GATE_TIERS
}

export function knownScripts(scores: PlacementScores): KanaScript[] {
  const scripts: KanaScript[] = []
  if (kanaLevel(scores.hiragana) === 'fluent') scripts.push('hira')
  if (kanaLevel(scores.katakana) === 'fluent') scripts.push('kata')
  return scripts
}

/** Tahap tertinggi yang lulus. Tahap yang dilompati di bawahnya dianggap ikut dikuasai. */
export function highestPassedStage(scores: StageScore[]): number {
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

export interface StageUnits {
  id: number
  units: string[]
}

/** Unit pertama di tahap sesudah tahap tertinggi yang lulus. */
export function placementStartUnit(scores: PlacementScores, stages: StageUnits[]): string {
  const order = stages.flatMap((stage) => stage.units)
  const first = order[0] ?? 'u1'
  if (!canTakeVocab(scores)) return first
  const highest = highestPassedStage(scores.stages)
  if (highest === 0) return first
  const next = stages.find((stage) => stage.id > highest && stage.units.length > 0)
  return next?.units[0] ?? order.at(-1) ?? first
}
