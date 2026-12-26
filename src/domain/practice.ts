import type { Course, Item, MatchQuestion, Question } from './content'
import { lastSessionIds } from './practiceFocus'
import { buildReviewQuestions, distractors } from './reviewQuestions'
import { isSentence } from './sessionVariety'
import { dueItemIds, REVIEW_SESSION_SIZE, type SrsItem } from './srs'
import { chunk, sample, shuffle } from './shuffle'
import { isOneMora } from './voice'
import { exerciseSpelling, learnedKanjiOf } from './exerciseDisplay'
import { MATCH_PAIRS, pickMatchItems } from './matchPairs'

export const PRACTICE_KINDS = ['due', 'weak', 'listen', 'bare', 'pairs'] as const
export type PracticeKind = (typeof PRACTICE_KINDS)[number]

const PRACTICE_SIZE = 10
const PAIRS_PER_ROUND = MATCH_PAIRS
const PAIR_ROUNDS = 3
export const MIN_WORDS = 4

export function isPracticeKind(value: string | null): value is PracticeKind {
  return PRACTICE_KINDS.includes(value as PracticeKind)
}

function learnedWords(srs: Record<string, SrsItem>, dictionary: Record<string, Item>): Item[] {
  return Object.keys(srs).flatMap((id) => {
    const item = dictionary[id]
    return item?.type === 'vocab' && item.meaning ? [item] : []
  })
}

function matchingWords(words: Item[], srs: Record<string, SrsItem>): Item[] {
  const kanji = learnedKanjiOf(srs)
  const japanese = new Set<string>()
  const meanings = new Set<string>()
  return words.filter((item) => {
    const spelling = exerciseSpelling(item.jp, item.kana ?? item.audioText, kanji)
    const meaning = item.meaning ?? ''
    if (japanese.has(spelling) || meanings.has(meaning)) return false
    japanese.add(spelling)
    meanings.add(meaning)
    return true
  })
}

/** Butir yang sudah tidak dipakai kurikulum tetap tersimpan di hafalan, tapi tidak bisa jadi soal. */
export function inCourse(
  srs: Record<string, SrsItem>,
  dictionary: Record<string, Item>,
): Record<string, SrsItem> {
  return Object.fromEntries(Object.entries(srs).filter(([id]) => id in dictionary))
}

/** Kata satu suku kata tidak diputar, jadi tidak bisa jadi soal dengar. */
const listenable = (words: Item[]) =>
  words.filter((item) => !isOneMora(item.kana ?? item.audioText))

function uniquePairs(words: Item[]): Item[] {
  const japanese = new Set<string>()
  const meanings = new Set<string>()
  return words.filter((item) => {
    const jp = item.jp.normalize('NFKC')
    const meaning = item.meaning ?? ''
    if (japanese.has(jp) || meanings.has(meaning)) return false
    japanese.add(jp)
    meanings.add(meaning)
    return true
  })
}

function weakestIds(srs: Record<string, SrsItem>, limit = PRACTICE_SIZE): string[] {
  const resting = lastSessionIds(Object.keys(srs), srs, limit)
  return Object.entries(srs)
    .sort(
      ([idA, a], [idB, b]) =>
        Number(resting.has(idA)) - Number(resting.has(idB)) ||
        a.lvl - b.lvl ||
        b.ng - b.ok - (a.ng - a.ok) ||
        a.last - b.last,
    )
    .slice(0, limit)
    .map(([id]) => id)
}

/** Berapa item yang bisa dipakai tiap jenis latihan; 0 berarti latihan belum terbuka. */
export function practiceSize(
  kind: PracticeKind,
  srs: Record<string, SrsItem>,
  dictionary: Record<string, Item>,
  now: number,
): number {
  srs = inCourse(srs, dictionary)
  const words = learnedWords(srs, dictionary).length
  switch (kind) {
    case 'due':
      return Math.min(dueItemIds(srs, now).length, REVIEW_SESSION_SIZE)
    case 'weak':
      return Math.min(Object.keys(srs).length, PRACTICE_SIZE)
    case 'listen': {
      const count = listenable(learnedWords(srs, dictionary)).length
      return count >= MIN_WORDS ? Math.min(count, PRACTICE_SIZE) : 0
    }
    case 'bare':
      return words >= MIN_WORDS ? Math.min(words, PRACTICE_SIZE) : 0
    case 'pairs':
      return matchingWords(uniquePairs(learnedWords(srs, dictionary)), srs).length >=
        PAIRS_PER_ROUND
        ? PAIR_ROUNDS * PAIRS_PER_ROUND
        : 0
  }
}

/** Butir yang diulang di latihan jatuh tempo dan kata lemah. */
function reviewIds(kind: PracticeKind, srs: Record<string, SrsItem>, now: number): string[] {
  if (kind === 'due') return dueItemIds(srs, now)
  if (kind === 'weak') return weakestIds(srs)
  return []
}

/** Unit yang perlu dimuat supaya pola kalimat di latihan bisa diulang lewat soal kalimatnya. */
export function practiceUnits(
  kind: PracticeKind,
  srs: Record<string, SrsItem>,
  dictionary: Record<string, Item>,
  now: number,
  course: Course,
): string[] {
  const patterns = reviewIds(kind, inCourse(srs, dictionary), now).filter(
    (id) => dictionary[id]?.type === 'pattern',
  )
  return course.stages
    .flatMap((stage) => stage.units)
    .filter((unit) => patterns.some((id) => unit.items.includes(id)))
    .map((unit) => unit.id)
}

export function buildPractice(
  kind: PracticeKind,
  srs: Record<string, SrsItem>,
  dictionary: Record<string, Item>,
  now: number,
  voiced?: (text: string) => boolean,
  pool: Question[] = [],
  fallbackIds: readonly string[] = [],
): Question[] {
  srs = inCourse(srs, dictionary)
  const all = Object.values(dictionary)
  const learned = new Set(Object.keys(srs))
  const words = learnedWords(srs, dictionary)

  if (kind === 'due' || kind === 'weak') {
    const questions = buildReviewQuestions(
      reviewIds(kind, srs, now),
      srs,
      dictionary,
      voiced,
      pool,
      fallbackIds,
    )
    return kind === 'due' ? questions.slice(0, REVIEW_SESSION_SIZE) : questions
  }

  if (kind === 'pairs') {
    const candidates = matchingWords(uniquePairs(words), srs)
    if (candidates.length === 0) return []
    const kanji = learnedKanjiOf(srs)
    const keyOf = (item: Item) => ({
      id: item.id,
      left: exerciseSpelling(item.jp, item.kana ?? item.audioText, kanji),
      right: item.meaning ?? '',
    })
    const rounds = chunk(sample(candidates, PAIR_ROUNDS * PAIRS_PER_ROUND), PAIRS_PER_ROUND)
      .filter((round) => round.length >= 3)
      .map((round) =>
        candidates.length >= PAIRS_PER_ROUND && round.length < PAIRS_PER_ROUND
          ? pickMatchItems(round, candidates, keyOf, PAIRS_PER_ROUND)
          : round,
      )
    return rounds.map((round, index): MatchQuestion => ({
      id: `p-${index}`,
      type: 'L05',
      pairs: round.map((item) => [item.jp, item.meaning ?? '']),
      items: round.map((item) => item.id),
    }))
  }

  const picks = sample(kind === 'listen' ? listenable(words) : words, PRACTICE_SIZE)
  const kanji = learnedKanjiOf(srs)
  return picks.map((item, index): Question => {
    const id = `${kind}-${item.id}`
    const jpChoices = () =>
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
    if (kind === 'listen') {
      return {
        id,
        type: 'L02',
        audioText: item.audioText,
        choices: jpChoices(),
        answer: item.jp,
        items: [item.id],
      }
    }
    if (index % 2 === 0) {
      return {
        id,
        type: 'L04',
        prompt: { id: item.meaning ?? '' },
        choices: jpChoices(),
        answer: item.jp,
        items: [item.id],
        bare: true,
      }
    }
    const meaning = item.meaning ?? ''
    return {
      id,
      type: 'L03',
      prompt: { jp: item.jp },
      choices: shuffle([
        meaning,
        ...distractors(all, item, learned, (other) => other.meaning ?? ''),
      ]),
      answer: meaning,
      items: [item.id],
      bare: true,
    }
  })
}

/** Jumlah soal di sesi ulang unit yang sudah tamat. */
export const UNIT_PRACTICE_SIZE = 12

/**
 * Sesi ulang untuk unit yang sudah tamat: butir unit itu yang paling lemah atau jatuh tempo, diulang lewat soal
 * kalimat dari pelajaran unit itu (kalau ada), selain itu soal kata biasa.
 */
export function buildUnitPractice(
  unitItems: string[],
  srs: Record<string, SrsItem>,
  dictionary: Record<string, Item>,
  pool: Question[],
  now: number,
  voiced?: (text: string) => boolean,
): Question[] {
  srs = inCourse(srs, dictionary)
  const resting = lastSessionIds(unitItems, srs, UNIT_PRACTICE_SIZE)
  const ids = unitItems
    .filter(
      (id) => srs[id] && (dictionary[id]?.type === 'vocab' || dictionary[id]?.type === 'pattern'),
    )
    .sort((a, b) => {
      const left = srs[a]
      const right = srs[b]
      if (!left || !right) return 0
      return (
        Number(right.due <= now) - Number(left.due <= now) ||
        Number(resting.has(a)) - Number(resting.has(b)) ||
        left.lvl - right.lvl ||
        right.ng - left.ng ||
        left.last - right.last
      )
    })
    .slice(0, UNIT_PRACTICE_SIZE)
  const sentences = shuffle(
    pool.filter(
      (question) =>
        isSentence(question) &&
        !question.bare &&
        question.type !== 'L05' &&
        question.type !== 'L08' &&
        question.items.every((id) => srs[id]) &&
        (question.type !== 'L02' || !voiced || voiced(question.audioText)),
    ),
  )
  const used = new Set<Question>()
  const questions = ids.flatMap((id, index): Question[] => {
    const found = sentences.find((question) => !used.has(question) && question.items.includes(id))
    if (!found) return buildReviewQuestions([id], srs, dictionary, voiced, pool)
    used.add(found)
    return [{ ...found, id: `u${index}-${found.id}` }]
  })
  return shuffle(questions)
}
