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
import { MATCH_PAIRS, pickMatchItems } from './matchPairs'
import { kanaToRomaji } from './romaji'
import { sample, shuffle } from './shuffle'
import type { SrsItem } from './srs'

/** Paling banyak huruf baru per sesi Pelajari; satu baris tabel (あいうえお) muat. */
const LEARN_MAX = 5
const PRACTICE_SIZE = 8
/** Tempat di sesi Latihan untuk huruf paling lemah; sisanya bergiliran. */
const PRACTICE_WEAK = 3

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
type Voiced = (kana: string) => boolean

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
function withBareEnding(questions: Question[], count = BARE_ENDING): Question[] {
  const picked = new Set<Question>()
  for (let i = questions.length - 1; i >= 0 && picked.size < count; i -= 1) {
    const question = questions[i]
    if (question && (question.type === 'L01' || question.type === 'L06')) picked.add(question)
  }
  const rest = questions.filter((question) => !picked.has(question))
  const ending = questions.filter((question) => picked.has(question))
  return [...rest, ...ending.map((question) => ({ ...question, bare: true }))]
}

interface ReadingWord {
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

/**
 * Sesi Pelajari: tiap huruf baru digores lalu dibaca di antara huruf baru lainnya, kemudian semuanya dipasangkan,
 * dilatih bergantian (pilih huruf dari bunyinya atau dengar), dan tiga di antaranya dibaca lagi di antara huruf lama.
 */
export function kanaLearnQuestions(
  fresh: Item[],
  known: Item[],
  words: ReadingWord[] = [],
  voiced?: Voiced,
): Question[] {
  if (fresh.length === 0) return []
  const warm = sample(known, fresh.length === 1 ? 2 : 1)
  const pool = [...fresh, ...warm]
  const group = fresh.length >= 2 ? fresh : pool
  const questions: Question[] = []
  fresh.forEach((item, index) => {
    questions.push(...trace(item, true))
    // Huruf pertama dibaca di antara huruf baru yang belum dikenal, jadi pilihannya dibuat sedikit.
    questions.push(readKana(item, group.slice(0, Math.max(2, index + 1)), Math.min(index + 1, 2)))
  })
  const matchPool = pickMatchItems(
    pool,
    [...pool, ...known],
    (item) => ({ id: item.id, left: item.jp, right: item.romaji ?? '' }),
    MATCH_PAIRS,
  )
  if (matchPool.length >= 3) questions.push(matchKana(matchPool))
  shuffle(fresh).forEach((item, index) => {
    questions.push(
      index % 2 === 1 && voiced?.(item.jp) ? listenKana(item, pool, 3) : pickKana(item, pool, 3),
    )
  })
  for (const item of warm) questions.push(pickKana(item, pool, 3))
  for (const item of sample(fresh, 3)) questions.push(readKana(item, [...pool, ...known], 3))
  const [first, second] = sample(words, 2)
  if (first) {
    const question = readWord(first, words)
    if (question) questions.push(question)
    questions.push(buildWord(second ?? first, pool))
  }
  return withBareEnding(questions)
}

function kanaPracticeQuestions(
  focus: Item[],
  pool: Item[],
  srs: Record<string, SrsItem>,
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
  const matchPool = pickMatchItems(
    sample(focus, MATCH_PAIRS),
    pool,
    (item) => ({ id: item.id, left: item.jp, right: item.romaji ?? '' }),
    MATCH_PAIRS,
  )
  if (matchPool.length >= 3) {
    questions.splice(Math.min(4, questions.length), 0, matchKana(matchPool))
  }
  const [first, ...rest] = sample(words, 3)
  if (first) {
    const question = readWord(first, words)
    if (question) questions.push(question)
  }
  for (const word of rest) questions.push(buildWord(word, pool))
  // Menulis dari ingatan hanya untuk huruf level 2 ke atas (G26) yang juga ditanya di soal lain, supaya Lewati
  // tidak menjadi satu-satunya jawaban huruf itu.
  const byId = new Map(pool.map((item) => [item.id, item]))
  const asked = new Set([...focus.map((item) => item.id), ...questions.flatMap((q) => q.items)])
  const traceable = [...asked]
    .flatMap((id) => byId.get(id) ?? [])
    .filter((kana) => [...kana.jp].length === 1 && (srs[kana.id]?.lvl ?? 0) >= 2)
  for (const item of traceable.slice(0, 2)) questions.push(...trace(item, false))
  return withBareEnding(questions)
}

export function kanaOrder(table: KanaTable, script: KanaScript): KanaCell[] {
  const sections = table[script]
  return [...sections.gojuon, ...sections.dakuten, ...sections.yoon]
    .flat()
    .filter((cell): cell is KanaCell => cell !== null)
}

/**
 * Huruf berikutnya dipelajari per baris tabel: satu baris gojuon (あいうえお), satu baris dakuten (がぎぐげご), atau satu
 * keluarga huruf gabungan (きゃきゅきょ). Baris yang kurang dari 3 huruf disambung dengan baris berikutnya selama
 * jumlahnya tidak lebih dari LEARN_MAX (わを lalu ん).
 */
export function nextKanaToLearn(
  table: KanaTable,
  script: KanaScript,
  srs: Record<string, SrsItem>,
): KanaCell[] {
  const sections = table[script]
  const rows = [...sections.gojuon, ...sections.dakuten, ...sections.yoon]
    .map((row) => row.filter((cell): cell is KanaCell => cell !== null && !srs[cell.id]))
    .filter((row) => row.length > 0)
  const batch: KanaCell[] = []
  for (const row of rows) {
    if (batch.length > 0 && (batch.length >= 3 || batch.length + row.length > LEARN_MAX)) break
    batch.push(...row.slice(0, LEARN_MAX - batch.length))
  }
  return batch
}

interface KanaPlan {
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
  return {
    questions: kanaPracticeQuestions(practiceFocus(learned, srs), learned, srs, words, voiced),
    freshIds: [],
  }
}

const errorRate = (item?: SrsItem) => (item ? item.ng / Math.max(1, item.ok + item.ng) : 0)

/**
 * Huruf yang dilatih: beberapa yang paling lemah (level terendah, lalu paling sering salah), sisanya huruf yang paling
 * lama tidak dilatih. Huruf yang sama kuatnya diurutkan acak, jadi sesudah lulus kana (semua huruf setara) tiap
 * latihan berganti huruf dan lama-lama mencakup semuanya.
 */
function practiceFocus(learned: Item[], srs: Record<string, SrsItem>): Item[] {
  const last = (item: Item) => srs[item.id]?.last ?? 0
  const ranked = shuffle(learned)
  const weak = [...ranked]
    .sort((a, b) => {
      const left = srs[a.id]
      const right = srs[b.id]
      return (
        (left?.lvl ?? 0) - (right?.lvl ?? 0) ||
        errorRate(right) - errorRate(left) ||
        last(a) - last(b)
      )
    })
    .slice(0, PRACTICE_WEAK)
  const rest = ranked.filter((item) => !weak.includes(item)).sort((a, b) => last(a) - last(b))
  return [...weak, ...rest].slice(0, PRACTICE_SIZE)
}
