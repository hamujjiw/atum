import type { Item, Question } from './content'
import { buildReviewQuestions } from './reviewQuestions'
import { isSentence } from './sessionVariety'
import { shuffle } from './shuffle'
import type { SrsItem } from './srs'

/** Jumlah soal butir lama (dari pelajaran dan unit sebelumnya) per sesi pelajaran, sekitar sepertiga sesi. */
export const REFRESH_COUNT = 4
/** Setelah sesi dengan akurasi di bawah batas ini, sesi berikutnya menambah soal ulang. */
export const SLOW_ACCURACY = 0.7
export const SLOW_REFRESH_COUNT = 6

/** Butir lama untuk disisipkan: yang jatuh tempo dulu, lalu yang paling sering salah. */
export function refreshItemIds(
  srs: Record<string, SrsItem>,
  dictionary: Record<string, Item>,
  exclude: Set<string>,
  now: number,
  count: number,
): string[] {
  // Kanji diulang di tab Huruf, jadi yang disisipkan ke pelajaran hanya kata.
  const entries = Object.entries(srs).filter(
    ([id]) => !exclude.has(id) && dictionary[id]?.type === 'vocab',
  )
  const due = entries.filter(([, item]) => item.due <= now).sort(([, a], [, b]) => a.due - b.due)
  const weak = entries
    .filter(([, item]) => item.due > now && item.ng > 0)
    .sort(([, a], [, b]) => a.lvl - b.lvl || b.ng - a.ng)
  return [...due, ...weak].slice(0, count).map(([id]) => id)
}

/**
 * Soal ulang untuk butir lama: kalau ada, soal kalimat dari `pool` yang memuat butir itu dan semua butirnya sudah
 * dikenal, supaya kata diulang di dalam kalimat. Kalau tidak ada, soal kata biasa.
 */
function refreshQuestions(
  ids: string[],
  questions: Question[],
  pool: Question[],
  srs: Record<string, SrsItem>,
  dictionary: Record<string, Item>,
  voiced?: (text: string) => boolean,
): Question[] {
  const used = new Set(questions.map((question) => question.id))
  const sentences = shuffle(
    pool.filter(
      (question) =>
        isSentence(question) &&
        !question.bare &&
        !used.has(question.id) &&
        question.items.every((id) => srs[id]) &&
        (question.type !== 'L02' || !voiced || voiced(question.audioText)),
    ),
  )
  return ids.flatMap((id, index) => {
    const found = sentences.find((question) => question.items.includes(id))
    if (!found) return buildReviewQuestions([id], srs, dictionary, voiced)
    sentences.splice(sentences.indexOf(found), 1)
    return [{ ...found, id: `r${index}-${found.id}` }]
  })
}

/**
 * Menyisipkan soal butir lama ke sesi pelajaran. Soal perkenalan tetap di depan dan bagian tanpa bantuan
 * tetap di akhir; soal ulang disebar di paruh kedua sesi.
 */
export function mixLessonSession(
  questions: Question[],
  srs: Record<string, SrsItem>,
  dictionary: Record<string, Item>,
  now: number,
  lastAccuracy: number | undefined,
  voiced?: (text: string) => boolean,
  pool: Question[] = [],
): { questions: Question[]; refreshed: number; slow: boolean } {
  const slow = lastAccuracy !== undefined && lastAccuracy < SLOW_ACCURACY
  const exclude = new Set(questions.flatMap((question) => question.items))
  const ids = refreshItemIds(
    srs,
    dictionary,
    exclude,
    now,
    slow ? SLOW_REFRESH_COUNT : REFRESH_COUNT,
  )
  const extra = refreshQuestions(ids, questions, pool, srs, dictionary, voiced)
  if (extra.length === 0) return { questions, refreshed: 0, slow: false }

  const main = questions.filter((question) => !question.bare)
  const ending = questions.filter((question) => question.bare)
  const start = Math.ceil(main.length / 2)
  const step = Math.max(1, Math.floor((main.length - start) / extra.length))
  const mixed = [...main]
  extra.forEach((question, index) => {
    mixed.splice(Math.min(mixed.length, start + index * (step + 1)), 0, question)
  })
  return { questions: [...mixed, ...ending], refreshed: extra.length, slow }
}
