import type {
  ChoiceQuestionL01,
  ChoiceQuestionL02,
  ChoiceQuestionL04,
  Item,
  KanaCell,
  KanaScript,
  KanaTable,
  MatchQuestion,
  OrderQuestion,
  Question,
  TraceQuestion,
} from './content'
import { confusablesOf } from './confusable'
import { kanaToRomaji } from './romaji'
import { sample, shuffle } from './shuffle'
import type { SrsItem } from './srs'

export const LEARN_BATCH = 2
const PRACTICE_SIZE = 8

function distractors(pool: Item[], answer: Item, count: number, key: (item: Item) => string) {
  const similar = confusablesOf(answer.jp)
  const ordered = [
    ...shuffle(pool.filter((item) => similar.includes(item.jp))),
    ...shuffle(pool.filter((item) => !similar.includes(item.jp))),
  ]
  const values = new Set<string>()
  for (const item of ordered) {
    const value = key(item)
    if (value && value !== key(answer)) values.add(value)
    if (values.size >= count) break
  }
  return [...values]
}

let counter = 0
const nextId = () => `k${(counter += 1)}`

function readKana(kana: Item, pool: Item[], count = 3): ChoiceQuestionL01 {
  const romaji = kana.romaji ?? ''
  return {
    id: nextId(),
    type: 'L01',
    prompt: { jp: kana.jp },
    choices: [romaji, ...distractors(pool, kana, count, (item) => item.romaji ?? '')],
    answer: romaji,
    items: [kana.id],
  }
}

/** Kebalikan readKana: bunyinya ditulis dalam romaji, pengguna memilih hurufnya. */
function pickKana(kana: Item, pool: Item[], count = 3): ChoiceQuestionL04 {
  const others = pool.filter((item) => item.romaji !== kana.romaji)
  return {
    id: nextId(),
    type: 'L04',
    prompt: { id: kana.romaji ?? '' },
    choices: [kana.jp, ...distractors(others, kana, count, (item) => item.jp)],
    answer: kana.jp,
    items: [kana.id],
  }
}

/** Dengar bunyi hurufnya (klip huruf tunggal), lalu pilih hurufnya. */
function listenKana(kana: Item, pool: Item[], count = 3): ChoiceQuestionL02 {
  const others = pool.filter((item) => item.romaji !== kana.romaji)
  return {
    id: nextId(),
    type: 'L02',
    audioText: kana.jp,
    choices: [kana.jp, ...distractors(others, kana, count, (item) => item.jp)],
    answer: kana.jp,
    items: [kana.id],
  }
}

/** Huruf yang punya klip suara; tanpa pemeriksa, soal dengar tidak dibuat. */
export type Voiced = (kana: string) => boolean

function matchKana(kana: Item[]): MatchQuestion {
  return {
    id: nextId(),
    type: 'L05',
    pairs: kana.map((item) => [item.jp, item.romaji ?? '']),
    items: kana.map((item) => item.id),
  }
}

const BARE_ENDING = 3

function trace(kana: Item, guided: boolean): TraceQuestion[] {
  if ([...kana.jp].length !== 1) return []
  return [{ id: nextId(), type: 'L08', kana: kana.jp, guided, items: [kana.id] }]
}

/** Soal baca dan susun di bagian akhir dipindah ke ujung dan dijadikan tanpa bantuan. */
export function withBareEnding(questions: Question[], count = BARE_ENDING): Question[] {
  const picked = new Set<Question>()
  for (let i = questions.length - 1; i >= 0 && picked.size < count; i -= 1) {
    const question = questions[i]
    if (question && (question.type === 'L01' || question.type === 'L06')) picked.add(question)
  }
  const rest = questions.filter((question) => !picked.has(question))
  const ending = questions.filter((question) => picked.has(question))
  return [...rest, ...ending.map((question) => ({ ...question, bare: true }))]
}

export interface ReadingWord {
  jp: string
  romaji: string
  meaning: string
  kanaIds: string[]
}

function buildWord(word: ReadingWord, pool: Item[]): OrderQuestion {
  const chars = [...word.jp]
  const spare = pool.map((item) => item.jp).filter((kana) => !chars.includes(kana))
  const similar = chars.flatMap(confusablesOf).filter((kana) => spare.includes(kana))
  const extra = [...new Set([...shuffle(similar), ...shuffle(spare)])].slice(0, 2)
  return {
    id: nextId(),
    type: 'L06',
    prompt: { id: `${word.romaji} · ${word.meaning}` },
    tokens: chars,
    distractors: extra,
    items: word.kanaIds,
    kana: true,
  }
}

function readWord(word: ReadingWord, others: ReadingWord[]): ChoiceQuestionL01 | null {
  const wrong = shuffle(others)
    .map((other) => other.romaji)
    .filter((romaji, index, list) => romaji !== word.romaji && list.indexOf(romaji) === index)
    .slice(0, 2)
  if (wrong.length === 0) return null
  return {
    id: nextId(),
    type: 'L01',
    prompt: { jp: word.jp },
    choices: [word.romaji, ...wrong],
    answer: word.romaji,
    items: word.kanaIds,
  }
}

export function kanaLearnQuestions(
  fresh: Item[],
  known: Item[],
  words: ReadingWord[] = [],
  voiced?: Voiced,
): Question[] {
  const [a, b] = fresh
  if (!a) return []
  const warm = sample(known, 2)
  const pair = b ? [a, b] : [a, ...warm.slice(0, 1)]
  const pool = [...fresh, ...warm]
  const listen = (item: Item, from: Item[], count: number) =>
    voiced?.(item.jp) ? [listenKana(item, from, count)] : []
  const questions: Question[] = [readKana(a, pair, 1), pickKana(a, pair, 1), ...trace(a, true)]
  if (b) {
    questions.push(readKana(b, pair, 1), pickKana(b, pair, 1), ...trace(b, true))
    questions.push(...listen(a, pair, 1), readKana(a, pool, 2))
  }
  for (const item of warm) questions.push(pickKana(item, pool, 3))
  if (pool.length >= 3) questions.push(matchKana(pool.slice(0, 5)))
  if (b) questions.push(pickKana(b, pool, 3))
  questions.push(readKana(a, pool, 3))
  if (b) questions.push(readKana(b, pool, 3), ...listen(b, pool, 3), pickKana(a, pool, 3))
  else questions.push(...listen(a, pool, 3))
  const [first, second] = sample(words, 2)
  if (first) {
    const question = readWord(first, words)
    if (question) questions.push(question)
    questions.push(buildWord(second ?? first, pool))
  }
  return withBareEnding(questions)
}

export function kanaPracticeQuestions(
  focus: Item[],
  pool: Item[],
  words: ReadingWord[] = [],
  voiced?: Voiced,
): Question[] {
  // Bergantian baca huruf, pilih huruf dari romaji, dan dengar lalu pilih hurufnya.
  const questions: Question[] = shuffle(focus).map((item, index) =>
    index % 3 === 2 && voiced?.(item.jp)
      ? listenKana(item, pool)
      : index % 3 === 0
        ? readKana(item, pool)
        : pickKana(item, pool),
  )
  if (focus.length >= 3) {
    questions.splice(Math.min(4, questions.length), 0, matchKana(sample(focus, 5)))
  }
  const [first, ...rest] = sample(words, 3)
  if (first) {
    const question = readWord(first, words)
    if (question) questions.push(question)
  }
  for (const word of rest) questions.push(buildWord(word, pool))
  for (const item of focus.slice(0, 2)) questions.push(...trace(item, false))
  return withBareEnding(questions)
}

export function kanaOrder(table: KanaTable, script: KanaScript): KanaCell[] {
  const sections = table[script]
  return [...sections.gojuon, ...sections.dakuten, ...sections.yoon]
    .flat()
    .filter((cell): cell is KanaCell => cell !== null)
}

export function nextKanaToLearn(
  table: KanaTable,
  script: KanaScript,
  srs: Record<string, SrsItem>,
): KanaCell[] {
  return kanaOrder(table, script)
    .filter((cell) => !srs[cell.id])
    .slice(0, LEARN_BATCH)
}

export interface KanaPlan {
  questions: Question[]
  freshIds: string[]
}

export function planKanaSession(
  mode: 'learn' | 'practice',
  table: KanaTable,
  script: KanaScript,
  srs: Record<string, SrsItem>,
  dictionary: Record<string, Item>,
  voiced?: Voiced,
): KanaPlan {
  const cells = kanaOrder(table, script)
  const toItems = (list: KanaCell[]) => list.flatMap((cell) => dictionary[cell.id] ?? [])
  const learnedCells = cells.filter((cell) => srs[cell.id])
  const freshCells = mode === 'learn' ? nextKanaToLearn(table, script, srs) : []
  const readable = new Map([...learnedCells, ...freshCells].map((cell) => [cell.kana, cell.id]))
  const freshChars = new Set(freshCells.map((cell) => cell.kana))
  const words = Object.values(dictionary)
    .filter((item) => item.type === 'vocab' && item.meaning && !item.jp.includes('ー'))
    .map((item) => ({ chars: [...item.jp], meaning: item.meaning ?? '' }))
    .filter(({ chars }) => chars.length >= 2 && chars.every((char) => readable.has(char)))
    .filter(({ chars }) => mode === 'practice' || chars.some((char) => freshChars.has(char)))
    .map(({ chars, meaning }): ReadingWord => ({
      jp: chars.join(''),
      romaji: kanaToRomaji(chars.join('')),
      meaning,
      kanaIds: [...new Set(chars.map((char) => readable.get(char) ?? ''))],
    }))
  const learned = toItems(learnedCells)
  if (mode === 'learn') {
    const fresh = toItems(freshCells)
    return {
      questions: kanaLearnQuestions(fresh, learned, words, voiced),
      freshIds: fresh.map((item) => item.id),
    }
  }
  const weakest = [...learned]
    .sort((a, b) => {
      const left = srs[a.id]
      const right = srs[b.id]
      return (left?.lvl ?? 0) - (right?.lvl ?? 0) || (right?.ng ?? 0) - (left?.ng ?? 0)
    })
    .slice(0, PRACTICE_SIZE)
  return { questions: kanaPracticeQuestions(weakest, learned, words, voiced), freshIds: [] }
}
