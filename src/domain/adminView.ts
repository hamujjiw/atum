import type { Item } from './content'
import { KANA_GROUPS, KANA_STAGE_VERSION, type KanaProgress } from './kanaGate'
import { kanjiWordId } from './kanjiSession'
import type { ProgressDoc } from './progressModel'
import { MASTERED_LEVEL, type SrsItem } from './srs'

interface LearnedView {
  progress: ProgressDoc
  srs: {
    items: Record<string, SrsItem>
    words?: Record<string, SrsItem>
    kanji?: Record<string, SrsItem>
  }
}

/** Jatuh tempo jauh di depan, supaya tampilan semua dipelajari tidak membanjiri ulangan. */
const FAR_DUE = Date.UTC(2999, 0, 1)
const MASTERED: SrsItem = { lvl: MASTERED_LEVEL, due: FAR_DUE, ok: 1, ng: 0, last: 0 }
const LEARNED_TYPES = new Set<Item['type']>(['kana', 'kanji', 'vocab'])

const atLeastMastered = (entry: SrsItem | undefined) =>
  entry && entry.lvl >= MASTERED_LEVEL ? entry : MASTERED

/**
 * Tampilan admin "semua sudah dipelajari": semua kana, kanji, dan kata dianggap hafal dan tahap kana lulus. Hanya
 * dipakai untuk membaca di layar; hasilnya tidak pernah disimpan, jadi progres akun tetap apa adanya.
 */
export function learnedAllView<T extends LearnedView>(state: T, items: readonly Item[]): T {
  const srsItems = { ...state.srs.items }
  const kanjiWords = { ...state.srs.kanji }
  for (const item of items) {
    if (!LEARNED_TYPES.has(item.type)) continue
    srsItems[item.id] = atLeastMastered(srsItems[item.id])
    if (item.type === 'kanji') {
      for (const word of item.words ?? []) {
        const id = kanjiWordId(word.jp)
        kanjiWords[id] = atLeastMastered(kanjiWords[id])
      }
    }
  }
  const kana: KanaProgress = {
    version: KANA_STAGE_VERSION,
    passed: Object.fromEntries(KANA_GROUPS.map(({ id }) => [id, true])),
    choseStart: true,
    marksLesson: true,
  }
  return {
    ...state,
    progress: { ...state.progress, kana },
    srs: { ...state.srs, items: srsItems, kanji: kanjiWords },
  }
}
