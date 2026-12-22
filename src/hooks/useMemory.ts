import type { KanaHint, KanjiHint } from '@/domain/content'
import { contentService } from '@/services'
import { useAsync } from './useAsync'

export interface Memory {
  hint: KanaHint | KanjiHint
  paths: string[]
  ghost?: string[]
}

async function load(type: 'kana' | 'kanji') {
  const [hints, { strokes }] = await Promise.all([
    type === 'kanji' ? contentService.getKanjiHints() : contentService.getKanaHints(),
    contentService.getStrokes(type),
  ])
  return { hints: hints as Record<string, KanaHint | KanjiHint>, strokes }
}

/** Memuat cara ingat kanji lebih awal, supaya halamannya sudah siap saat kartu kanji pertama ditutup. */
export function preloadKanjiMemory() {
  load('kanji').catch(() => undefined)
}

/**
 * Cara ingat satu huruf: gambar yang mirip bentuknya atau bagian-bagian kanjinya. Hanya petunjuk: tidak dibacakan
 * dan tidak diuji. `null` selama dimuat dan untuk huruf tanpa petunjuk.
 */
export function useMemory(letter: string, type: 'kana' | 'kanji' | null): Memory | null {
  const { data } = useAsync(async () => (type ? load(type) : null), [type])
  const hint = data?.hints[letter]
  const paths = data?.strokes[letter]
  if (!data || !hint || !paths) return null
  const ghost = 'ghost' in hint && hint.ghost ? data.strokes[hint.ghost] : undefined
  return { hint, paths, ...(ghost && { ghost }) }
}
