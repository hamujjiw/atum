import type { Item, Question } from './content'
import { buildReviewQuestions } from './reviewQuestions'
import {
  challengeTier,
  fitsAt,
  isSentence,
  settleRepeats,
  sharesTargetVocab,
} from './sessionVariety'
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
 * dikenal, supaya kata diulang di dalam kalimat. Format soal disesuaikan dengan level penguasaan SRS (eskalasi).
 * Kalau tidak ada, soal kata biasa.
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
    const matches = sentences.filter((question) => question.items.includes(id))
    const level = srs[id]?.lvl ?? 1
    // Eskalasi sesuai SRS: level 3 ke atas mendahulukan produksi/rumpang (L06/L09), level 1 mendahulukan pemahaman.
    if (level >= 3) matches.sort((a, b) => challengeTier(b) - challengeTier(a))
    else if (level <= 1) matches.sort((a, b) => challengeTier(a) - challengeTier(b))
    const found = matches[0]
    if (!found) return buildReviewQuestions([id], srs, dictionary, voiced, [], fallbackIds)
    sentences.splice(sentences.indexOf(found), 1)
    return [{ ...found, id: `r${index}-${found.id}` }]
  })
}

/**
 * Mencari indeks sisipan terbaik di sekitar `preferred` (tetap di paruh kedua sesi) agar soal sisipan tidak
 * bersebelahan dengan target kata yang sama atau mengulang tipe soal identik.
 */
function bestInsertIndex(
  mixed: readonly Question[],
  ending: readonly Question[],
  question: Question,
  start: number,
  preferred: number,
  known: ReadonlySet<string>,
): number {
  const candidates: number[] = []
  for (let at = start; at <= mixed.length; at += 1) {
    if (fitsAt([...mixed, ...ending], question, at, known)) candidates.push(at)
  }
  if (candidates.length === 0) return -1
  candidates.sort((a, b) => {
    const penalty = (at: number) => {
      const prev = at > 0 ? mixed[at - 1] : undefined
      const next = at < mixed.length ? mixed[at] : ending[0]
      let p = Math.abs(at - preferred) * 0.5
      if (prev && sharesTargetVocab(prev, question)) p += 20
      if (next && sharesTargetVocab(next, question)) p += 20
      if (prev && prev.type === question.type) p += 8
      if (next && next.type === question.type) p += 8
      return p
    }
    return penalty(a) - penalty(b)
  })
  return candidates[0]!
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
    const preferred = Math.min(mixed.length, start + refreshed * (step + 1))
    const introduced = [...introducedBefore, ...mixed.slice(0, preferred).flatMap((q) => q.items)]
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
    const at = bestInsertIndex(mixed, ending, question, start, preferred, known)
    if (at < 0) continue
    mixed.splice(at, 0, { ...question, id: `r${refreshed}-${question.id.replace(/^r\d*-/, '')}` })
    refreshed += 1
  }
  const settled = settleRepeats([...mixed, ...ending], known)
  return { questions: settled, refreshed, slow }
}
