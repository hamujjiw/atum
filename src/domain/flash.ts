import type { ChoiceQuestion, Item } from './content'
import { isJapaneseChoice } from './exerciseAudio'
import { inCourse } from './practice'
import { distractors } from './reviewQuestions'
import { shuffle } from './shuffle'
import type { SrsItem } from './srs'
import { isOneMora } from './voice'
import { exerciseSpelling, learnedKanjiOf } from './exerciseDisplay'

/** Tantangan kilat di tab Ulangan (tugas 23): 60 detik, soal datang terus, skor = jawaban benar. */
export const FLASH_SECONDS = 60
/** Jeda singkat memperlihatkan jawaban benar sebelum soal berikutnya. */
export const FLASH_REVEAL_MS = 420
/** Jeda lebih panjang untuk jawaban salah supaya koreksi sempat terbaca. */
export const FLASH_WRONG_REVEAL_MS = 1400
/** Waktu minimal sebelum ketukan atau tombol boleh menutup umpan balik salah lebih awal. */
export const FLASH_WRONG_DISMISS_MS = 350
const FLASH_MISSED_MAX = 30
/** Setiap kelipatan kombo ini menambah waktu. */
const FLASH_BONUS_EVERY = 5
export const FLASH_BONUS_SECONDS = 2
/** Kata yang paling baru disentuh untuk cakupan "Terbaru"; sekitar tiga kali isi satu tantangan 60 detik. */
const FLASH_RECENT = 60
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
  // Tiap jawaban ikut memperbarui `last`, jadi urutan `last` saja mengunci kata yang sama. Di antara kata terbaru,
  // yang paling jarang dijawab didahulukan.
  const answered = ({ ok, ng }: SrsItem) => ok + ng
  const picked =
    scope === 'recent'
      ? shuffle(learned.slice(0, FLASH_RECENT)).sort(([, a], [, b]) => answered(a) - answered(b))
      : shuffle(learned)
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
    for (const item of round === 0 ? words : shuffle(words)) {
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

export interface FlashMissed {
  prompt: string
  picked: string
  answer: string
  promptJa?: boolean
  answerJa?: boolean
  pickedJa?: boolean
}

export function flashMissedOf(question: ChoiceQuestion, picked: string): FlashMissed {
  let prompt: string
  switch (question.type) {
    case 'L01':
    case 'L03':
      prompt = question.prompt.jp
      break
    case 'L02':
      prompt = question.audioText
      break
    case 'L04':
      prompt = question.prompt.jp || question.prompt.id
      break
    case 'L09':
      prompt = `${question.prompt.before}＿${question.prompt.after}`
      break
    case 'L10':
      prompt = question.answer
      break
  }
  return {
    prompt,
    picked,
    answer: question.answer,
    promptJa: isJapaneseChoice(prompt),
    answerJa: isJapaneseChoice(question.answer),
    pickedJa: isJapaneseChoice(picked),
  }
}

export function recordFlashMissed(list: readonly FlashMissed[], entry: FlashMissed): FlashMissed[] {
  const key = `${entry.prompt}::${entry.answer}`
  const index = list.findIndex((item) => `${item.prompt}::${item.answer}` === key)
  if (index !== -1) {
    const next = list.slice()
    next[index] = entry
    return next
  }
  if (list.length >= FLASH_MISSED_MAX) return list.slice()
  return [...list, entry]
}
