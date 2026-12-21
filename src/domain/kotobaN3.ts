import type { Item } from './content'
import type { SrsItem } from './srs'

export const KOTOBA_N3_PREFIX = 'kn3-'
export const KOTOBA_N3_TOTAL = 800

export type KotobaN3Category = 'noun' | 'adverb' | 'katakana' | 'verb' | 'adjective'
export type KotobaN3PairRole = 'vi' | 'vt'

export interface KotobaN3Example {
  jp: string
  kana: string
  meaning: string
}

export interface KotobaN3Word {
  id: string
  key: string
  jp: string
  kana: string
  audioText?: string
  wordClass: string
  meaning: string
  pair?: string
  pairRole?: KotobaN3PairRole
  example: KotobaN3Example
}

export interface KotobaN3Theme {
  id: string
  category: KotobaN3Category
  title: string
  words: KotobaN3Word[]
}

export interface KotobaN3Pack {
  version: number
  wave: number
  totalWords: number
  themes: KotobaN3Theme[]
}

export const isKotobaN3Id = (id: string): boolean => id.startsWith(KOTOBA_N3_PREFIX)

export function hasKotobaN3Srs(srsItems: Readonly<Record<string, unknown>>): boolean {
  for (const id in srsItems) {
    if (id.startsWith(KOTOBA_N3_PREFIX)) return true
  }
  return false
}

export function countLearnedKotobaN3(srsItems: Readonly<Record<string, SrsItem>>): number {
  let count = 0
  for (const id in srsItems) {
    if (id.startsWith(KOTOBA_N3_PREFIX)) count += 1
  }
  return count
}

export function kotobaN3ToItem(word: KotobaN3Word): Item {
  return {
    id: word.id,
    type: 'vocab',
    jp: word.jp,
    kana: word.kana,
    meaning: word.meaning,
    audioText: word.audioText ?? word.kana,
    wordClass: word.wordClass,
    jlpt: 'N3',
  }
}

export function kotobaN3ThemeLearned(
  theme: KotobaN3Theme,
  srsItems: Readonly<Record<string, SrsItem>>,
): number {
  let count = 0
  for (const word of theme.words) {
    if (srsItems[word.id]) count += 1
  }
  return count
}
