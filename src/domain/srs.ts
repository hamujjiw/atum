import { HOUR } from './dates'

export type SavedFrom = 'letter' | 'latsol'

export interface SrsItem {
  lvl: number
  due: number
  ok: number
  ng: number
  last: number
  savedFrom?: SavedFrom
}

export function isKanjiLearned(items: Readonly<Record<string, SrsItem>>, char: string): boolean {
  return (items[`kanji:${char}`]?.lvl ?? 0) > 0
}

/** Furigana kanji baru hilang di tingkat ini: masih diingat setelah 3 hari (keputusan pemilik, 4 Desember 2026). */
export const KANJI_READ_LEVEL = 4

export function isKanjiRead(items: Readonly<Record<string, SrsItem>>, char: string): boolean {
  return (items[`kanji:${char}`]?.lvl ?? 0) >= KANJI_READ_LEVEL
}

const INTERVAL_HOURS: Record<number, number> = { 1: 4, 2: 24, 3: 72, 4: 168, 5: 336, 6: 720 }
export const MASTERED_LEVEL = 6
export const KANJI_RECOGNITION_CAP = MASTERED_LEVEL - 1
export const REVIEW_SESSION_SIZE = 15

const hoursFor = (level: number) => INTERVAL_HOURS[level] ?? 4

export function newSrsItem(now: number): SrsItem {
  return { lvl: 1, due: now + hoursFor(1) * HOUR, ok: 0, ng: 0, last: now }
}

function reviewItem(item: SrsItem, correct: boolean, now: number): SrsItem {
  const lvl = correct ? Math.min(MASTERED_LEVEL, item.lvl + 1) : Math.max(1, item.lvl - 2)
  return {
    ...item,
    lvl,
    ok: item.ok + (correct ? 1 : 0),
    ng: item.ng + (correct ? 0 : 1),
    last: now,
    due: now + hoursFor(lvl) * HOUR,
  }
}

/**
 * Jawaban di luar sesi ulangan (pelajaran, kana, kanji, ulangan unit). Salah selalu menurunkan level;
 * benar hanya menaikkan level kalau butirnya sudah jatuh tempo, supaya butir tidak dianggap dikuasai
 * karena diulang berkali-kali dalam sehari.
 */
function answerItem(item: SrsItem, correct: boolean, now: number): SrsItem {
  if (!correct || item.due <= now) return reviewItem(item, correct, now)
  return { ...item, ok: item.ok + 1, last: now }
}

/** Menandai butir jatuh tempo sekarang (Simpan kata dari surat): butir baru dimulai dari level 1, yang lama tetap levelnya. */
export function markDue(items: Record<string, SrsItem>, id: string, now: number): SrsItem {
  const item = items[id]
  return item ? { ...item, due: Math.min(item.due, now) } : { ...newSrsItem(now), due: now }
}

/** Menerapkan jawaban pertama tiap butir. Butir yang belum ada di SRS dilewati. */
export function applyAnswers(
  items: Record<string, SrsItem>,
  answers: { itemIds: string[]; correct: boolean; almost?: boolean; production?: boolean }[],
  now: number,
): { items: Record<string, SrsItem>; leveledUp: number } {
  const next = { ...items }
  const seen = new Set<string>()
  const production = new Map<string, { correct: boolean }>()
  for (const answer of answers)
    if (answer.production)
      for (const id of answer.itemIds)
        if (id.startsWith('kanji:') && !production.has(id)) production.set(id, answer)
  let leveledUp = 0
  for (const answer of answers) {
    for (const id of answer.itemIds) {
      const item = next[id]
      if (!item || seen.has(id)) continue
      seen.add(id)
      const produced = production.get(id)
      if (answer.almost && !produced) {
        // Hampir benar (salah ketik kecil): level tetap, butirnya diulang lagi secepat level 1.
        next[id] = { ...item, due: Math.min(item.due, now + hoursFor(1) * HOUR), last: now }
        continue
      }
      next[id] = answerItem(item, produced?.correct ?? answer.correct, now)
      if (
        id.startsWith('kanji:') &&
        !produced &&
        item.lvl < MASTERED_LEVEL &&
        next[id].lvl > KANJI_RECOGNITION_CAP
      )
        next[id] = {
          ...next[id],
          lvl: KANJI_RECOGNITION_CAP,
          due: now + hoursFor(KANJI_RECOGNITION_CAP) * HOUR,
        }
      if ((next[id]?.lvl ?? 0) > item.lvl) leveledUp += 1
    }
  }
  return { items: next, leveledUp }
}

export function dueItemIds(items: Record<string, SrsItem>, now: number): string[] {
  return Object.entries(items)
    .filter(([, item]) => item.due <= now)
    .sort(([, a], [, b]) => a.due - b.due)
    .map(([id]) => id)
}

export function nextReview(
  items: Record<string, SrsItem>,
  now: number,
): { at: number; count: number } | null {
  const upcoming = Object.values(items)
    .filter((item) => item.due > now)
    .map((item) => item.due)
    .sort((a, b) => a - b)
  const at = upcoming[0]
  if (at === undefined) return null
  return { at, count: upcoming.filter((due) => due <= at + HOUR).length }
}
