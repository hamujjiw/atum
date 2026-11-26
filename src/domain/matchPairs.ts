import { shuffle } from './shuffle'

/** Jumlah pasangan standar soal Pasangkan (`L05`) bila pool menyediakan >= 5 item unik. */
export const MATCH_PAIRS = 5

export interface MatchKey {
  id: string
  left: string
  right: string
}

/**
 * Memilih tepat `target` (bawaan 5) item unik untuk soal Pasangkan (`L05`) bila `pool`
 * menyediakan >= `target` item unik (berbeda id, teks kiri, dan teks kanan).
 * Bila item unik yang tersedia < `target`, seluruh item unik yang tersedia dipakai tanpa duplikasi.
 */
export function pickMatchItems<T>(
  primary: readonly T[],
  pool: readonly T[],
  keyOf: (item: T) => MatchKey,
  target = MATCH_PAIRS,
): T[] {
  const picked: T[] = []
  const ids = new Set<string>()
  const lefts = new Set<string>()
  const rights = new Set<string>()

  const tryAdd = (item: T) => {
    if (picked.length >= target) return
    const { id, left, right } = keyOf(item)
    if (!left || !right) return
    if (ids.has(id) || lefts.has(left) || rights.has(right)) return
    ids.add(id)
    lefts.add(left)
    rights.add(right)
    picked.push(item)
  }

  for (const item of primary) tryAdd(item)
  if (picked.length < target) {
    for (const item of shuffle(pool)) {
      tryAdd(item)
      if (picked.length >= target) break
    }
  }
  return picked
}
