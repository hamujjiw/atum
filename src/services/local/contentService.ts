import type {
  Course,
  ExamContent,
  Item,
  KanaTable,
  PlacementContent,
  StrokeData,
  UnitContent,
} from '@/domain/content'
import { tokenize, type Gloss } from '@/domain/hints'
import { kanaToRomaji } from '@/domain/romaji'
import glossaryJson from '../../../content/glossary.json'
import courseJson from '../../../content/stages.json'
import itemsJson from '../../../content/items.json'
import kanaJson from '../../../content/kana.json'
import placementJson from '../../../content/placement.json'
import type { ContentService } from '../types'

const unitFiles = import.meta.glob<{ default: UnitContent }>('../../../content/units/*.json')
const examFiles = import.meta.glob<{ default: ExamContent }>('../../../content/exams/*.json')

export const course = courseJson as unknown as Course
export const itemList = itemsJson as unknown as Item[]
export const kanaTable = kanaJson as unknown as KanaTable
export const itemsById: Record<string, Item> = Object.fromEntries(
  itemList.map((item) => [item.id, item]),
)

export const glossary = new Map<string, Gloss>([
  ...glossaryJson.map((entry): [string, Gloss] => [entry.jp, entry]),
  ...itemList
    .filter((item) => item.type === 'vocab')
    .map((item): [string, Gloss] => [
      item.jp,
      { romaji: item.romaji ?? '', meaning: item.meaning ?? '', id: item.id },
    ]),
])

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

const pictureByJp = new Map(
  itemList.flatMap((item) =>
    item.type === 'vocab' && item.emoji ? [[item.jp, item.emoji] as const] : [],
  ),
)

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
    return (await loader()).default
  },
  async getItems() {
    return itemsById
  },
  async getKanaTable() {
    return kanaTable
  },
  async getPlacement() {
    return placementJson as unknown as PlacementContent
  },
  async getStrokes() {
    return (await import('../../../content/strokes.json')).default as StrokeData
  },
  async getExam(examId) {
    const loader = examFiles[`../../../content/exams/${examId}.json`]
    if (!loader) return null
    return (await loader()).default
  },
}
