import type { ChoiceQuestionL03, ChoiceQuestionL04, Item, MatchQuestion, Question } from './content'
import { LEARN_BATCH } from './kanaSession'
import { sample, shuffle } from './shuffle'
import type { SrsItem } from './srs'

const PRACTICE_SIZE = 6
const BARE_ENDING = 2

let counter = 0
const nextId = () => `kj${(counter += 1)}`

export function kanjiOrder(dictionary: Record<string, Item>): Item[] {
  return Object.values(dictionary).filter((item) => item.type === 'kanji')
}

export function nextKanjiToLearn(
  dictionary: Record<string, Item>,
  srs: Record<string, SrsItem>,
): Item[] {
  return kanjiOrder(dictionary)
    .filter((item) => !srs[item.id])
    .slice(0, LEARN_BATCH)
}

function others(pool: Item[], answer: Item, count: number, key: (item: Item) => string) {
  const values = new Set<string>()
  for (const item of shuffle(pool)) {
    const value = key(item)
    if (value && value !== key(answer)) values.add(value)
    if (values.size >= count) break
  }
  return [...values]
}

const meaningOf = (item: Item) => item.meaning ?? ''
const readingOf = (item: Item) => item.audioText

function meaning(kanji: Item, pool: Item[], count: number): ChoiceQuestionL03 {
  return {
    id: nextId(),
    type: 'L03',
    prompt: { jp: kanji.jp, audioText: kanji.audioText },
    choices: [meaningOf(kanji), ...others(pool, kanji, count, meaningOf)],
    answer: meaningOf(kanji),
    items: [kanji.id],
  }
}

function pickKanji(kanji: Item, pool: Item[], count: number): ChoiceQuestionL04 {
  return {
    id: nextId(),
    type: 'L04',
    prompt: { id: meaningOf(kanji) },
    choices: [kanji.jp, ...others(pool, kanji, count, (item) => item.jp)],
    answer: kanji.jp,
    items: [kanji.id],
  }
}

/** Cara baca contoh kata, tanpa furigana. */
function reading(kanji: Item, pool: Item[], words: Record<string, Item>): ChoiceQuestionL04 | null {
  const word = kanji.example ? words[kanji.example] : undefined
  if (!word) return null
  return {
    id: nextId(),
    type: 'L04',
    reading: true,
    prompt: { id: word.meaning ?? '', jp: word.jp },
    choices: [readingOf(word), ...others(pool, kanji, 2, readingOf)],
    answer: readingOf(word),
    items: [kanji.id],
  }
}

function match(kanji: Item[]): MatchQuestion {
  return {
    id: nextId(),
    type: 'L05',
    pairs: kanji.map((item) => [item.jp, meaningOf(item)]),
    items: kanji.map((item) => item.id),
  }
}

function withBareEnding(questions: Question[]): Question[] {
  const picked = new Set<Question>()
  for (let i = questions.length - 1; i >= 0 && picked.size < BARE_ENDING; i -= 1) {
    const question = questions[i]
    if (
      question &&
      (question.type === 'L03' || question.type === 'L04') &&
      !('reading' in question && question.reading)
    )
      picked.add(question)
  }
  const rest = questions.filter((question) => !picked.has(question))
  const ending = questions.filter((question) => picked.has(question))
  return [...rest, ...ending.map((question) => ({ ...question, bare: true }))]
}

export interface KanjiPlan {
  questions: Question[]
  freshIds: string[]
}

/** Sesi kanji di tab Huruf (beta): kenalan 2 kanji baru, atau latihan kanji yang paling lemah. */
export function planKanjiSession(
  mode: 'learn' | 'practice',
  srs: Record<string, SrsItem>,
  dictionary: Record<string, Item>,
): KanjiPlan {
  const all = kanjiOrder(dictionary)
  const words = Object.fromEntries(
    Object.values(dictionary)
      .filter((item) => item.type === 'vocab')
      .map((item) => [item.jp, item]),
  )
  const learned = all.filter((item) => srs[item.id])
  const readingPool = all.map((item) => ({
    ...item,
    audioText: item.example ? (words[item.example]?.audioText ?? '') : '',
  }))
  // Kalau kanji yang dikenal belum cukup, pengecoh diambil dari kanji terdekat di urutan belajar.
  const poolOf = (list: Item[]) =>
    list.length >= 4 ? list : [...list, ...all.filter((item) => !list.includes(item))].slice(0, 6)

  if (mode === 'learn') {
    const fresh = nextKanjiToLearn(dictionary, srs)
    const warm = sample(learned, 2)
    const pool = poolOf([...fresh, ...learned])
    const questions: Question[] = []
    for (const kanji of fresh) {
      questions.push(meaning(kanji, pool, 2))
      const read = reading(kanji, readingPool, words)
      if (read) questions.push(read)
      questions.push(pickKanji(kanji, pool, 2))
    }
    for (const kanji of warm) questions.push(meaning(kanji, pool, 3))
    const matchSet = [...fresh, ...warm]
    if (matchSet.length >= 3) questions.push(match(matchSet))
    for (const kanji of fresh) questions.push(pickKanji(kanji, pool, 3), meaning(kanji, pool, 3))
    return { questions: withBareEnding(questions), freshIds: fresh.map((item) => item.id) }
  }

  const weakest = [...learned]
    .sort((a, b) => {
      const left = srs[a.id]
      const right = srs[b.id]
      return (left?.lvl ?? 0) - (right?.lvl ?? 0) || (right?.ng ?? 0) - (left?.ng ?? 0)
    })
    .slice(0, PRACTICE_SIZE)
  const pool = poolOf(learned)
  const questions: Question[] = []
  shuffle(weakest).forEach((kanji, index) => {
    if (index % 3 === 0) questions.push(meaning(kanji, pool, 3))
    else if (index % 3 === 1) questions.push(pickKanji(kanji, pool, 3))
    else questions.push(reading(kanji, readingPool, words) ?? meaning(kanji, pool, 3))
  })
  if (weakest.length >= 3) questions.splice(3, 0, match(sample(weakest, 4)))
  for (const kanji of weakest.slice(0, 2)) questions.push(pickKanji(kanji, pool, 3))
  return { questions: withBareEnding(questions), freshIds: [] }
}
