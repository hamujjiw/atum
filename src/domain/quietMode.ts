import type { Item, Question } from './content'
import { dialogText } from './dialog'
import { isJapaneseChoice } from './exerciseAudio'

/** Lama soal dengar diganti soal baca sesudah pengguna bilang lagi tidak bisa dengar. */
export const QUIET_MS = 60 * 60 * 1000

/**
 * Soal dengar dalam bentuk baca: isinya sama, kalimatnya tampil sebagai tulisan. Pilihan berbahasa Jepang akan
 * menampilkan jawabannya sendiri, jadi yang ditanyakan artinya. Null: soal ini hanya bisa dikerjakan dengan suara.
 */
export function readingVersion(question: Question, items: Record<string, Item>): Question | null {
  if (question.type !== 'L02') return null
  const { id, items: ids, bare, choices, answer, audioText, audioParts } = question
  const base = { id, items: ids, bare, choices, answer }
  if (!choices.some(isJapaneseChoice)) {
    const word = ids.length === 1 ? items[ids[0]!] : undefined
    const jp = word?.audioText === audioText ? word.jp : audioText
    return {
      ...base,
      type: 'L03',
      instruction: question.firstLine ? question.instruction : undefined,
      prompt: { jp: audioParts ? dialogText(audioParts.map(({ text }) => text)) : jp },
    }
  }
  const meaning =
    question.meaning ?? ids.map((key) => items[key]).find((item) => item?.jp === answer)?.meaning
  if (!meaning || ids.some((key) => key.startsWith('kana:'))) return null
  return { ...base, type: 'L04', prompt: { id: meaning } }
}
