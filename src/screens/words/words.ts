import type { Item } from '@/domain/content'
import { pawWordSections, type PawWord } from '@/domain/pawWords'
import { localeService } from '@/services/local/localeService'
import { itemList, itemsById } from '@/services/local/contentService'

// Gambar lama dipakai lagi kalau kata yang sama punya emoji di butir kurikulum lama.
const emojiByWord = new Map<string, string>()
for (const item of itemList)
  if (item.emoji && !emojiByWord.has(item.jp)) emojiByWord.set(item.jp, item.emoji)

/** Kata Paw yang gambar lamanya menyesatkan karena tidak ada emoji yang pas. */
const MISLEADING_EMOJI_KEYS = new Set([
  'desk', // 🗄️ lemari arsip
  'stomach', // 🍽️ piring
  'ticket-gate', // 🚧 palang jalan rusak
  'zabuton', // 🟫 kotak cokelat
  'moufu', // 🧣 syal
])

/** Kata Paw yang kananya sama dengan butir lama berarti lain (homograf), jadi emoji lama tidak dipinjam. */
const NO_LEGACY_EMOJI_KEYS = new Set([
  'title', // さん (sapaan), bukan 3️⃣ (tiga)
  'hon-counter', // ほん (batang), bukan 📕 (buku)
  'hai-counter', // はい (gelas/mangkuk), bukan ⭕ (ya)
  'get-off-masu', // おります (turun), bukan 🙇 (berada, rendah hati)
  'wind', // かぜ (angin), bukan 🤧 (flu)
  'bridge-n', // はし (jembatan), bukan 🥢 (sumpit)
  'seki-seat', // せき (tempat duduk), bukan 😷 (batuk)
  'shika-only', // しか (hanya), bukan 🦌 (rusa)
])

/** Kata Paw sebagai butir soal: arti sesuai bahasa, dengan gambar lama kalau ada. */
export function wordItem(word: PawWord): Item {
  const emoji =
    NO_LEGACY_EMOJI_KEYS.has(word.key) || MISLEADING_EMOJI_KEYS.has(word.key)
      ? undefined
      : (emojiByWord.get(word.jp) ??
        word.spellings?.map((spelling) => emojiByWord.get(spelling)).find(Boolean))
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
