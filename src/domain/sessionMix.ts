import type { Item, Question } from './content'
import { buildReviewQuestions } from './reviewQuestions'
import { fitsAt, isSentence, settleRepeats } from './sessionVariety'
import { shuffle } from './shuffle'
import type { SrsItem } from './srs'

/** Soal butir lama (dari pelajaran dan unit sebelumnya) per sesi pelajaran, paling banyak ini (Pedoman G17). */
export const REFRESH_COUNT = 3
/** Butir yang sudah level ini ke atas hanya muncul di tab Ulangan, tidak disisipkan ke pelajaran. */
export const REFRESH_MAX_LEVEL = 3
/** Akurasi sesi di bawah batas ini membuat ringkasan menyarankan tab Ulangan; soal tidak ditambah. */
export const SLOW_ACCURACY = 0.7

/** Butir lama untuk disisipkan: hanya yang jatuh tempo dan belum level 4 ke atas, yang paling lama menunggu dulu. */
function refreshItemIds(
  srs: Record<string, SrsItem>,
  dictionary: Record<string, Item>,
  exclude: Set<string>,
  now: number,
  allowed: (id: string) => boolean,
): string[] {
  // Kanji diulang di tab Huruf, jadi yang disisipkan ke pelajaran hanya kata.
  return Object.entries(srs)
    .filter(
      ([id, item]) =>
        !exclude.has(id) &&
        allowed(id) &&
        dictionary[id]?.type === 'vocab' &&
        item.due <= now &&
        item.lvl <= REFRESH_MAX_LEVEL,
    )
    .sort(([, a], [, b]) => a.due - b.due)
    .map(([id]) => id)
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
  allowed: (id: string) => boolean = () => true,
  fallbackIds: readonly string[] = [],
): Question[] {
  const used = new Set(questions.map((question) => question.id))
  const sentences = shuffle(
    pool.filter(
      (question) =>
        isSentence(question) &&
        !question.bare &&
        !used.has(question.id) &&
        question.items.every(
          (id) =>
            srs[id] &&
            allowed(id) &&
            (!id.startsWith('vocab:') || srs[id].lvl <= REFRESH_MAX_LEVEL),
        ) &&
        (question.type !== 'L02' || !voiced || voiced(question.audioText)),
    ),
  )
  return ids.flatMap((id, index) => {
    const found = sentences.find((question) => question.items.includes(id))
    if (!found) return buildReviewQuestions([id], srs, dictionary, voiced, [], fallbackIds)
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
  /** Butir yang boleh disisipkan: hanya yang sudah diajarkan di jalur sekarang sebelum pelajaran ini. */
  allowed: (id: string) => boolean = () => true,
  introducedBefore: readonly string[] = [],
): { questions: Question[]; refreshed: number; slow: boolean } {
  srs = Object.fromEntries(Object.entries(srs).filter(([id]) => allowed(id)))
  // Akurasi rendah tidak menambah soal; hanya ringkasan sesi yang menyarankan tab Ulangan.
  const slow = lastAccuracy !== undefined && lastAccuracy < SLOW_ACCURACY
  const exclude = new Set(questions.flatMap((question) => question.items))
  const ids = refreshItemIds(srs, dictionary, exclude, now, allowed)
  const known = new Set([...Object.keys(srs), ...introducedBefore])

  const main = questions.filter((question) => !question.bare)
  const ending = questions.filter((question) => question.bare)
  const start = Math.ceil(main.length / 2)
  const mixed = [...main]
  let refreshed = 0
  // Satu butir per giliran, dari yang paling lama jatuh tempo; soal yang melanggar batas sesi dibuang.
  for (const id of ids) {
    if (refreshed >= REFRESH_COUNT) break
    const step = Math.max(1, Math.floor((main.length - start) / REFRESH_COUNT))
    const at = Math.min(mixed.length, start + refreshed * (step + 1))
    const introduced = [...introducedBefore, ...mixed.slice(0, at).flatMap((q) => q.items)]
    const [question] = refreshQuestions(
      [id],
      mixed,
      pool,
      srs,
      dictionary,
      voiced,
      allowed,
      introduced,
    )
    if (!question) continue
    if (!fitsAt([...mixed, ...ending], question, at, known)) continue
    mixed.splice(at, 0, { ...question, id: `r${refreshed}-${question.id.replace(/^r\d*-/, '')}` })
    refreshed += 1
  }
  const settled = settleRepeats([...mixed, ...ending], known)
  return { questions: settled, refreshed, slow }
}
