import type { KanaScript } from './content'

/**
 * Tes penempatan adaptif. Huruf diuji bertingkat: tingkat berikutnya hanya muncul kalau
 * tingkat sebelumnya lulus. Kosakata diuji per unit dengan cara naik-turun: mulai di unit
 * kedua, naik kalau lulus, turun satu kali kalau gagal.
 */
export const KANA_TIERS = ['dasar', 'lanjut', 'dakuten', 'gabungan'] as const
export type KanaTier = (typeof KANA_TIERS)[number]

export const TIER_SIZE = 4
export const TIER_PASS = 3
export const UNIT_PASS = 3
/** Tingkat hiragana yang harus lulus sebelum tes kosakata. */
export const VOCAB_GATE_TIERS = 2
const VOCAB_START_INDEX = 1

export type KanaLevel = 'fluent' | 'partial' | 'none'

export interface TierScore {
  tier: KanaTier
  correct: number
  total: number
}

export interface UnitScore {
  unitId: string
  correct: number
  total: number
}

export interface PlacementScores {
  hiragana: TierScore[]
  katakana: TierScore[] | null
  units: UnitScore[]
}

export const tierPassed = (score: TierScore) => score.correct >= Math.min(TIER_PASS, score.total)
export const unitPassed = (score: UnitScore) => score.correct >= Math.min(UNIT_PASS, score.total)

export function tiersPassed(scores: TierScore[] | null): number {
  if (!scores) return 0
  const failed = scores.findIndex((score) => !tierPassed(score))
  return failed === -1 ? scores.length : failed
}

/** Tingkat huruf berikutnya, atau null kalau tes huruf untuk aksara ini selesai. */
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

/** Unit berikutnya yang diuji, atau null kalau tes kosakata selesai. */
export function nextVocabUnit(scores: UnitScore[], unitOrder: string[]): string | null {
  const last = scores.at(-1)
  if (!last) return unitOrder[Math.min(VOCAB_START_INDEX, unitOrder.length - 1)] ?? null
  const index = unitOrder.indexOf(last.unitId)
  const tested = new Set(scores.map((score) => score.unitId))
  const candidate = unitPassed(last) ? unitOrder[index + 1] : unitOrder[index - 1]
  if (!candidate || tested.has(candidate)) return null
  if (!unitPassed(last) && scores.length > 1) return null
  return candidate
}

/** Unit sesudah unit tertinggi yang lulus. */
export function placementStartUnit(scores: PlacementScores, unitOrder: string[]): string {
  const first = unitOrder[0] ?? 'u1'
  if (!canTakeVocab(scores)) return first
  const highest = Math.max(
    -1,
    ...scores.units.filter(unitPassed).map((score) => unitOrder.indexOf(score.unitId)),
  )
  const lowestFailed = Math.min(
    unitOrder.length,
    ...scores.units
      .filter((score) => !unitPassed(score))
      .map((score) => unitOrder.indexOf(score.unitId)),
  )
  const start = Math.min(highest + 1, lowestFailed, unitOrder.length - 1)
  return unitOrder[Math.max(0, start)] ?? first
}
