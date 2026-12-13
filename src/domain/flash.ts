import type { ChoiceQuestion, Item } from './content'
import { inCourse } from './practice'
import { distractors } from './reviewQuestions'
import { shuffle } from './shuffle'
import type { SrsItem } from './srs'
import { isOneMora } from './voice'
import { exerciseSpelling, learnedKanjiOf } from './exerciseDisplay'

/** Tantangan kilat di tab Ulangan (tugas 23): 60 detik, soal datang terus, skor = jawaban benar. */
export const FLASH_SECONDS = 60
/** Setiap kelipatan kombo ini menambah waktu. */
const FLASH_BONUS_EVERY = 5
export const FLASH_BONUS_SECONDS = 2
/** Butir yang paling baru dipelajari untuk cakupan "Yang baru". */
const FLASH_RECENT = 20
export const FLASH_MIN_WORDS = 4
const FLASH_DECK_MAX = 80
/** Disimpan di progress.lessons tanpa migrasi: bestAccuracy berisi skor terbaik. */
export const FLASH_KEY = 'kilat'

export type FlashScope = 'recent' | 'all'

function flashWords(
  srs: Record<string, SrsItem>,
  dictionary: Record<string, Item>,
  scope: FlashScope,
): Item[] {
  const learned = Object.entries(inCourse(srs, dictionary))
    .filter(([id]) => dictionary[id]?.type === 'vocab' && dictionary[id]?.meaning)
    .sort(([, a], [, b]) => b.last - a.last)
  const picked = scope === 'recent' ? learned.slice(0, FLASH_RECENT) : learned
  return picked.flatMap(([id]) => (dictionary[id] ? [dictionary[id]] : []))
}

export function flashAvailable(
  srs: Record<string, SrsItem>,
  dictionary: Record<string, Item>,
): boolean {
  return flashWords(srs, dictionary, 'all').length >= FLASH_MIN_WORDS
}

/**
 * Deret soal pendek untuk satu tantangan: pilih arti, pilih kata, dan dengar, bergantian. Soal yang sama tidak
 * berdempetan; deretnya cukup panjang untuk 60 detik dan diulang dari awal kalau habis.
 */
export function buildFlashDeck(
  srs: Record<string, SrsItem>,
  dictionary: Record<string, Item>,
  scope: FlashScope,
  voiced?: (text: string) => boolean,
): ChoiceQuestion[] {
  const words = flashWords(srs, dictionary, scope)
  if (words.length < FLASH_MIN_WORDS) return []
  const all = Object.values(dictionary)
  const learned = new Set(Object.keys(srs))
  const kanji = learnedKanjiOf(srs)
  const deck: ChoiceQuestion[] = []
  let round = 0
  while (deck.length < 40) {
    for (const item of shuffle(words)) {
      // Pengecoh dihitung per soal; dengan ribuan kata (tampilan admin) deck yang tak dibatasi membekukan layar.
      if (deck.length >= FLASH_DECK_MAX) break
      const kind = (deck.length + round) % 3
      const id = `kilat-${deck.length}`
      const jp = () =>
        shuffle([
          item.jp,
          ...distractors(
            all,
            item,
            learned,
            (other) => other.jp,
            (other) => exerciseSpelling(other.jp, other.kana ?? other.audioText, kanji),
          ),
        ])
      const listen = kind === 2 && voiced?.(item.audioText) && !isOneMora(item.audioText)
      if (listen) {
        deck.push({
          id,
          type: 'L02',
          audioText: item.audioText,
          choices: jp(),
          answer: item.jp,
          items: [item.id],
        })
      } else if (kind === 1) {
        deck.push({
          id,
          type: 'L04',
          prompt: { id: item.meaning ?? '' },
          choices: jp(),
          answer: item.jp,
          items: [item.id],
        })
      } else {
        const meaning = item.meaning ?? ''
        deck.push({
          id,
          type: 'L03',
          prompt: { jp: item.jp, audioText: item.audioText },
          choices: shuffle([
            meaning,
            ...distractors(all, item, learned, (other) => other.meaning ?? ''),
          ]),
          answer: meaning,
          items: [item.id],
        })
      }
    }
    round += 1
  }
  return deck
}

/** Detik tambahan setelah jawaban benar yang membuat kombo menjadi `combo`. */
export function flashBonus(combo: number): number {
  return combo > 0 && combo % FLASH_BONUS_EVERY === 0 ? FLASH_BONUS_SECONDS : 0
}
