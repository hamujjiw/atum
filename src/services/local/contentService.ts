import type {
  Course,
  ExamContent,
  Item,
  KanaTable,
  PlacementContent,
  StrokeData,
  UnitContent,
} from '@/domain/content'
import type { ChatScript } from '@/domain/chat'
import { hasKanji, tokenize, type Gloss } from '@/domain/hints'
import { kanaToRomaji } from '@/domain/romaji'
import glossaryJson from '../../../content/glossary.json'
import courseJson from '../../../content/stages.json'
import itemsJson from '../../../content/items.json'
import kanaJson from '../../../content/kana.json'
import placementJson from '../../../content/placement.json'
import type { ContentService } from '../types'
import { contentTranslator, type ContentTranslator, type Dictionary } from './contentLocale'
import { localeService } from './localeService'

const unitFiles = import.meta.glob<{ default: UnitContent }>('../../../content/units/*.json')
const examFiles = import.meta.glob<{ default: ExamContent }>('../../../content/exams/*.json')

/** Isi pelajaran ditulis dalam bahasa Indonesia; bahasa lain diterjemahkan dari kamusnya saat dimuat. */
const translator: ContentTranslator | null =
  localeService.locale === 'en'
    ? contentTranslator(
        (await import('../../../content/i18n/en.json')).default as unknown as Dictionary,
      )
    : null

export const course = (
  translator ? translator.course(courseJson as unknown as Course) : courseJson
) as Course
export const itemList = (itemsJson as unknown as Item[]).map((item) =>
  translator ? translator.item(item) : item,
)
export const kanaTable = kanaJson as unknown as KanaTable
export const itemsById: Record<string, Item> = Object.fromEntries(
  itemList.map((item) => [item.id, item]),
)

export const glossary = new Map<string, Gloss>([
  ...(glossaryJson as (Gloss & { jp: string })[]).map((entry): [string, Gloss] => [
    entry.jp,
    translator ? translator.gloss(entry) : entry,
  ]),
  ...itemList
    .filter((item) => item.type === 'vocab')
    .map((item): [string, Gloss] => [
      item.jp,
      {
        romaji: item.romaji ?? '',
        meaning: item.meaning ?? '',
        id: item.id,
        ...(item.kana && item.kana !== item.jp ? { kana: item.kana } : {}),
      },
    ]),
])

/**
 * Kamus untuk teks yang ditampilkan: kanji tunggal ikut masuk (dengan bacaan untuk suaranya sebagai furigana)
 * supaya soal seperti "Apa artinya? 六" juga berfurigana. Tidak dipakai untuk suara.
 */
export const displayGlossary = new Map<string, Gloss>([
  ...itemList
    .filter((item) => item.type === 'kanji' && item.audioText)
    .map((item): [string, Gloss] => [
      item.jp,
      { romaji: '', meaning: item.meaning ?? '', id: item.id, kana: item.audioText },
    ]),
  ...glossary,
])

/**
 * Kamus untuk suara: ditambah bacaan kana kata berkanji (かようび untuk 火曜日) supaya teks kana di
 * `audioText` tidak dipotong jadi partikel. Bacaan satu huruf dilewati karena bentrok dengan partikel.
 */
export const speechGlossary = new Map<string, Gloss>([
  ...[...glossary.values()].flatMap((gloss): [string, Gloss][] =>
    gloss.kana && gloss.kana.length > 1 && !glossary.has(gloss.kana) ? [[gloss.kana, gloss]] : [],
  ),
  ...glossary,
])

/** Kanji yang diajarkan, dari huruf ke id butir SRS-nya. */
export const kanjiChars = new Map(
  itemList.filter((item) => item.type === 'kanji').map((item) => [item.jp, item.id]),
)

/** Bacaan kana sebuah teks: kata berkanji diganti bacaannya, untuk suara dan romaji. */
export function kanaOf(text: string): string {
  if (!hasKanji(text)) return text
  return tokenize(text, glossary)
    .map((segment) => segment.gloss?.kana ?? segment.text)
    .join('')
}

const kanaByJp = new Map(
  itemList.filter((item) => item.type === 'kana').map((item) => [item.jp, item]),
)

export function romajiOf(kana: string): string | undefined {
  return kanaByJp.get(kana)?.romaji
}

const PUNCTUATION = /^[.,?!]+$/

export function readingOf(text: string): string {
  const single = romajiOf(text)
  if (single) return single
  let out = ''
  for (const segment of tokenize(text, glossary)) {
    const piece = (segment.gloss?.romaji ?? kanaToRomaji(segment.text)).trim()
    if (!piece) continue
    out += PUNCTUATION.test(piece) || !out ? piece : ` ${piece}`
  }
  return out.replace(/\s*([.,?!])/g, '$1').replace(/([,])(?=\S)/g, '$1 ')
}

export const kanaTexts = new Set(
  itemList.filter((item) => item.type === 'kana').map((item) => item.jp),
)

export const kanaChars = new Map(
  itemList
    .filter((item) => item.type === 'kana' && [...item.jp].length === 1)
    .map((item) => [item.jp, item.id]),
)

const pictured = itemList.filter((item) => item.type === 'vocab' && item.emoji)
// Kata yang kemudian ditulis dengan kanji (がっこう jadi 学校) tetap bergambar di soal lama yang memakai kananya.
const pictureByJp = new Map([
  ...pictured.flatMap((item) =>
    item.kana && item.kana !== item.jp && !pictured.some((other) => other.jp === item.kana)
      ? [[item.kana, item.emoji ?? ''] as const]
      : [],
  ),
  ...pictured.map((item) => [item.jp, item.emoji ?? ''] as const),
])

export function pictureOf(jp: string): string | undefined {
  return pictureByJp.get(jp)
}

export const contentService: ContentService = {
  async getCourse() {
    return course
  },
  async getUnit(unitId) {
    const loader = unitFiles[`../../../content/units/${unitId}.json`]
    if (!loader) return null
    const unit = (await loader()).default
    return translator ? translator.unit(unit) : unit
  },
  async getItems() {
    return itemsById
  },
  async getKanaTable() {
    return kanaTable
  },
  async getPlacement() {
    const placement = placementJson as unknown as PlacementContent
    return translator ? translator.placement(placement) : placement
  },
  async getStrokes() {
    return (await import('../../../content/strokes.json')).default as StrokeData
  },
  async getExam(examId) {
    const loader = examFiles[`../../../content/exams/${examId}.json`]
    if (!loader) return null
    const exam = (await loader()).default
    return translator ? translator.exam(exam) : exam
  },
  async getChats() {
    const { chats } = (await import('../../../content/chats.json')).default as unknown as {
      chats: ChatScript[]
    }
    return translator ? chats.map(translator.chat) : chats
  },
}
