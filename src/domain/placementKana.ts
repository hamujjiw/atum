import { confusablesOf } from './confusable'
import type {
  ChoiceQuestionL01,
  ChoiceQuestionL04,
  KanaCell,
  KanaScript,
  KanaTable,
  Question,
} from './content'
import { TIER_SIZE, type KanaTier } from './placement'
import { kanaToRomaji } from './romaji'
import { sample, shuffle } from './shuffle'

const GOJUON_SPLIT = 5

const cellsOf = (rows: (KanaCell | null)[][]) =>
  rows.flat().filter((cell): cell is KanaCell => cell !== null)

/** Putaran dasar: semua gojūon. Putaran lanjut: dakuten dan huruf gabungan. */
export function tierCells(table: KanaTable, script: KanaScript, tier: KanaTier): KanaCell[] {
  const sections = table[script]
  return tier === 'dasar'
    ? cellsOf(sections.gojuon)
    : [...cellsOf(sections.dakuten), ...cellsOf(sections.yoon)]
}

let counter = 0
const nextId = () => `p${(counter += 1)}`

function similarFirst(target: string, pool: string[], count: number): string[] {
  const similar = confusablesOf(target).filter((kana) => pool.includes(kana))
  const rest = shuffle(pool.filter((kana) => kana !== target && !similar.includes(kana)))
  return [...new Set([...shuffle(similar), ...rest])].slice(0, count)
}

function readQuestion(cell: KanaCell, pool: KanaCell[], id: string): ChoiceQuestionL01 {
  const others = similarFirst(
    cell.kana,
    pool.map((other) => other.kana),
    3,
  ).map((kana) => pool.find((other) => other.kana === kana)?.romaji ?? '')
  return {
    id: nextId(),
    type: 'L01',
    prompt: { jp: cell.kana },
    choices: shuffle([cell.romaji, ...new Set(others.filter((romaji) => romaji !== cell.romaji))]),
    answer: cell.romaji,
    items: [id],
  }
}

function pickQuestion(cell: KanaCell, pool: KanaCell[], id: string): ChoiceQuestionL04 {
  const others = similarFirst(
    cell.kana,
    pool.filter((other) => other.romaji !== cell.romaji).map((other) => other.kana),
    3,
  )
  return {
    id: nextId(),
    type: 'L04',
    prompt: { id: cell.romaji },
    choices: shuffle([cell.kana, ...others]),
    answer: cell.kana,
    items: [id],
  }
}

const SMALL_TO_BIG: Record<string, string> = {
  ゃ: 'や',
  ゅ: 'ゆ',
  ょ: 'よ',
  ャ: 'ヤ',
  ュ: 'ユ',
  ョ: 'ヨ',
}

/** Salah baca yang umum: っ terlewat, huruf kecil dibaca besar, bunyi panjang dipendekkan. */
export function misreadings(word: string): string[] {
  const variants = [
    word.replace(/[っッ]/g, ''),
    word.replace(/[ゃゅょャュョ]/g, (char) => SMALL_TO_BIG[char] ?? char),
    word.replace(/ー/g, ''),
    word.replace(/([おこそとのほもよろごぞどぼぽょ])う/g, '$1'),
    word.replace(/^([^ー])([^ーっッゃゅょャュョ])/, (_, a: string, b: string) =>
      /[ァ-ヺ]/.test(a) ? `${a}ッ${b}` : `${a}っ${b}`,
    ),
  ]
  const correct = kanaToRomaji(word)
  const romajiSlips = [
    correct.replace(/([aeiou])/, '$1$1'),
    correct.replace(/([aeiou])\1/, '$1'),
    correct.replace(/([^aeiou])\1/, '$1'),
  ]
  return [...new Set([...variants.map(kanaToRomaji), ...romajiSlips])].filter(
    (romaji) => romaji && romaji !== correct,
  )
}

function wordQuestion(word: string, ids: string[]): ChoiceQuestionL01 | null {
  const wrong = sample(misreadings(word), 3)
  if (wrong.length < 2) return null
  const answer = kanaToRomaji(word)
  return {
    id: nextId(),
    type: 'L01',
    prompt: { jp: word },
    choices: shuffle([answer, ...wrong]),
    answer,
    items: ids,
  }
}

/**
 * Empat soal untuk satu putaran, bergantian baca huruf dan pilih huruf. Putaran dasar mengambil dua huruf
 * dari tiap separuh tabel; putaran lanjut dua dakuten, satu huruf gabungan, dan satu kata yang rawan salah baca.
 */
export function kanaTierQuestions(
  table: KanaTable,
  script: KanaScript,
  tier: KanaTier,
  words: string[],
): Question[] {
  const sections = table[script]
  const pool = [...tierCells(table, script, 'dasar'), ...tierCells(table, script, 'lanjut')]
  const picks =
    tier === 'dasar'
      ? [
          ...sample(cellsOf(sections.gojuon.slice(0, GOJUON_SPLIT)), TIER_SIZE / 2),
          ...sample(cellsOf(sections.gojuon.slice(GOJUON_SPLIT)), TIER_SIZE / 2),
        ]
      : [...sample(cellsOf(sections.dakuten), 2), ...sample(cellsOf(sections.yoon), 1)]
  const questions: Question[] = picks.map((cell, index) =>
    index % 2 === 0 ? readQuestion(cell, pool, cell.id) : pickQuestion(cell, pool, cell.id),
  )
  if (tier === 'dasar') return questions
  const reading = sample(words, 3).flatMap((word) => wordQuestion(word, []) ?? [])
  return [...questions, ...reading].slice(0, TIER_SIZE)
}
