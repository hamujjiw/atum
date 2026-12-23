import type { Item } from './content'
import { kanjiGlyphReading } from './kanjiGlyph'
import { isOneMora } from './voice'

/**
 * Suara satu butir, selalu sama dengan bacaan yang tampil. Kanji dibaca dari bacaan di atas hurufnya (学 = がく),
 * bukan dari kata contohnya (がくせい); bacaan satu suku kata memakai klip huruf supaya は tidak dibaca wa.
 */
export function itemSound(item: Item): { text: string; speaker?: 'kana' } {
  if (item.type === 'kana') return { text: item.jp, speaker: 'kana' }
  if (item.type !== 'kanji') return { text: item.audioText }
  const text = item.kana ?? kanjiGlyphReading(item)
  return isOneMora(text) ? { text, speaker: 'kana' } : { text }
}
