import { cityOfStage } from './city'
import type { ChoiceQuestionL10, Course, Item, MatchQuestion, Question } from './content'
import { MATCH_PAIRS, pickMatchItems } from './matchPairs'
import { sample, shuffle } from './shuffle'
import type { SrsItem } from './srs'

/** Kata baru per sesi "Pelajari kata". */
const WORD_BATCH = 3
const PRACTICE_SIZE = 8

let counter = 0
const nextId = () => `kt${(counter += 1)}`

interface WordSection {
  id: string
  /** Kota tempat unit ini, untuk judul kota di papan kata. */
  city: string
  code: string
  title: string
  words: Item[]
}

/** Kata di tab Kata: kata benda bergambar per unit, urut sesuai kurikulum. */
export function wordSections(course: Course, dictionary: Record<string, Item>): WordSection[] {
  return course.stages.flatMap((stage) =>
    stage.units
      .map((unit) => ({
        id: unit.id,
        city: cityOfStage(course, stage),
        code: unit.code,
        title: unit.title,
        words: (unit.words ?? [])
          .map((id) => dictionary[id])
          .filter((item): item is Item => Boolean(item?.emoji)),
      }))
      .filter((section) => section.words.length > 0),
  )
}

export function nextWordsToLearn(order: Item[], progress: Record<string, SrsItem>): Item[] {
  return order.filter((item) => !progress[item.id]).slice(0, WORD_BATCH)
}

const meaningOf = (item: Item) => item.meaning ?? ''
const wordOf = (item: Item) => item.jp

/** Pengecoh dari kata lain yang emojinya berbeda, supaya kartu emoji tidak punya dua jawaban. */
function others(pool: Item[], answer: Item, count: number, key: (item: Item) => string) {
  const values = new Set<string>()
  for (const item of shuffle(pool)) {
    if (item.id === answer.id || item.emoji === answer.emoji) continue
    const value = key(item)
    if (value && value !== key(answer)) values.add(value)
    if (values.size >= count) break
  }
  return [...values]
}

function card(
  word: Item,
  face: ChoiceQuestionL10['face'],
  pool: Item[],
  count: number,
  fresh = false,
): ChoiceQuestionL10 {
  const key = face === 'emoji' ? wordOf : meaningOf
  return {
    id: nextId(),
    type: 'L10',
    face,
    ...(fresh ? { fresh: true } : {}),
    choices: [key(word), ...others(pool, word, count, key)],
    answer: key(word),
    items: [word.id],
  }
}

function match(words: Item[]): MatchQuestion {
  return {
    id: nextId(),
    type: 'L05',
    pairs: words.map((item) => [item.jp, meaningOf(item)]),
    items: words.map((item) => item.id),
  }
}

interface WordPlan {
  questions: Question[]
  freshIds: string[]
}

/**
 * Sesi tab Kata. Belajar: 3 kata baru dikenalkan lewat kartu bergambar, lalu ditebak dari emojinya, dipasangkan
 * bersama kata lama, dan ditebak lagi tanpa gambar. Latihan: kata yang paling lemah, bergantian tebak arti dan
 * tebak kata dari emoji. Progresnya terpisah dari pelajaran.
 */
export function planWordSession(
  mode: 'learn' | 'practice',
  progress: Record<string, SrsItem>,
  order: Item[],
): WordPlan {
  const learned = order.filter((item) => progress[item.id])
  // Kalau kata yang dikenal belum cukup, pengecoh diambil dari kata terdekat di urutan belajar.
  const poolOf = (list: Item[]) =>
    list.length >= 6 ? list : [...list, ...order.filter((item) => !list.includes(item))].slice(0, 8)

  if (mode === 'learn') {
    const fresh = nextWordsToLearn(order, progress)
    const warm = sample(learned, 2)
    const pool = poolOf([...fresh, ...learned])
    const questions: Question[] = [
      ...fresh.map((word) => card(word, 'both', pool, 2, true)),
      ...fresh.map((word) => card(word, 'emoji', pool, 2)),
      ...warm.map((word) => card(word, 'word', pool, 3)),
    ]
    const matchSet = pickMatchItems(
      [...fresh, ...warm],
      [...fresh, ...learned],
      (item) => ({ id: item.id, left: item.jp, right: meaningOf(item) }),
      MATCH_PAIRS,
    )
    if (matchSet.length >= 3) questions.push(match(matchSet))
    questions.push(...shuffle(fresh).map((word) => card(word, 'word', pool, 3)))
    return { questions, freshIds: fresh.map((item) => item.id) }
  }

  const weakest = [...learned]
    .sort((a, b) => {
      const left = progress[a.id]
      const right = progress[b.id]
      return (left?.lvl ?? 0) - (right?.lvl ?? 0) || (right?.ng ?? 0) - (left?.ng ?? 0)
    })
    .slice(0, PRACTICE_SIZE)
  const pool = poolOf(learned)
  const questions: Question[] = shuffle(weakest).map((word, index) =>
    card(word, index % 2 === 0 ? 'word' : 'emoji', pool, 3),
  )
  const practiceMatch = pickMatchItems(
    sample(weakest, MATCH_PAIRS),
    learned,
    (item) => ({ id: item.id, left: item.jp, right: meaningOf(item) }),
    MATCH_PAIRS,
  )
  if (practiceMatch.length >= 4) questions.splice(4, 0, match(practiceMatch))
  return { questions, freshIds: [] }
}
