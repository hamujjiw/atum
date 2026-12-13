import type { Item } from '@/domain/content'
import { pawWordSections, type PawWord } from '@/domain/pawWords'
import { localeService } from '@/services/local/localeService'
import { itemList, itemsById } from '@/services/local/contentService'

// Gambar lama dipakai lagi kalau kata yang sama punya emoji di butir kurikulum lama.
const emojiByWord = new Map<string, string>()
for (const item of itemList)
  if (item.emoji && !emojiByWord.has(item.jp)) emojiByWord.set(item.jp, item.emoji)

/** Kata Paw sebagai butir soal: arti sesuai bahasa, dengan gambar lama kalau ada. */
export function wordItem(word: PawWord): Item {
  const emoji =
    emojiByWord.get(word.jp) ??
    word.spellings?.map((spelling) => emojiByWord.get(spelling)).find(Boolean)
  return {
    ...(itemsById[word.id] ?? { id: word.id, type: 'vocab', jp: word.jp, audioText: word.jp }),
    meaning: word.meaning[localeService.locale],
    wordClass: word.wordClass,
    ...(emoji ? { emoji } : {}),
  }
}

/** Semua kata Paw sebagai butir, urut sesuai peta. */
export const wordOrder: Item[] = pawWordSections.flatMap((section) => section.words.map(wordItem))
export const wordItems: Record<string, Item> = {
  ...itemsById,
  ...Object.fromEntries(wordOrder.map((item) => [item.id, item])),
}
