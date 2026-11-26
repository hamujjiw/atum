import type { PawDrill, PawSession } from './pawDrill'
import paw03 from '../../content/paw-03.json' with { type: 'json' }
import paw04 from '../../content/paw-04.json' with { type: 'json' }
import paw05 from '../../content/paw-05.json' with { type: 'json' }
import paw06 from '../../content/paw-06.json' with { type: 'json' }
import paw07 from '../../content/paw-07.json' with { type: 'json' }
import paw08 from '../../content/paw-08.json' with { type: 'json' }
import paw09 from '../../content/paw-09.json' with { type: 'json' }
import paw10 from '../../content/paw-10.json' with { type: 'json' }
import paw11 from '../../content/paw-11.json' with { type: 'json' }
import paw12 from '../../content/paw-12.json' with { type: 'json' }
import paw13 from '../../content/paw-13.json' with { type: 'json' }
import paw14 from '../../content/paw-14.json' with { type: 'json' }
import paw15 from '../../content/paw-15.json' with { type: 'json' }
import paw16 from '../../content/paw-16.json' with { type: 'json' }
import paw17 from '../../content/paw-17.json' with { type: 'json' }
import paw18 from '../../content/paw-18.json' with { type: 'json' }
import paw19 from '../../content/paw-19.json' with { type: 'json' }
import paw20 from '../../content/paw-20.json' with { type: 'json' }
import paw21 from '../../content/paw-21.json' with { type: 'json' }
import paw22 from '../../content/paw-22.json' with { type: 'json' }
import paw23 from '../../content/paw-23.json' with { type: 'json' }
import paw24 from '../../content/paw-24.json' with { type: 'json' }
import paw25 from '../../content/paw-25.json' with { type: 'json' }
import paw26 from '../../content/paw-26.json' with { type: 'json' }
import paw27 from '../../content/paw-27.json' with { type: 'json' }
import paw28 from '../../content/paw-28.json' with { type: 'json' }
import paw29 from '../../content/paw-29.json' with { type: 'json' }
import paw30 from '../../content/paw-30.json' with { type: 'json' }
import paw31 from '../../content/paw-31.json' with { type: 'json' }
import paw32 from '../../content/paw-32.json' with { type: 'json' }
import paw33 from '../../content/paw-33.json' with { type: 'json' }
import paw34 from '../../content/paw-34.json' with { type: 'json' }
import paw35 from '../../content/paw-35.json' with { type: 'json' }
import paw36 from '../../content/paw-36.json' with { type: 'json' }
import { ticketPassed } from './city'
import { paw01, pawEvidence, pawWordId } from './paw01'
import { paw02, paw02WordId } from './paw02'
import type { ProgressDoc } from './progressModel'
import { katakanaToHiragana } from './romaji'

type Text = { id: string; en: string }
export type CoursePawWord = { key: string; jp: string; meaning: Text; extension?: boolean }
export type CoursePawLine = { pattern: string; words: string[]; jp: string; meaning: Text }
type Card =
  | { words: string[] }
  | { carrier: string }
  | { pattern: string; title: string; body: Text; examples: CoursePawLine[] }
export type CoursePawWrite = {
  key: string
  kind: 'write'
  target: string
  prompt: Text
  accept: string[]
  example: string
  words: string[]
  cue?: Text
  context?: CoursePawLine
}
type Exercise =
  | CoursePawWrite
  | { key: string; kind: 'match'; words: string[] }
  | { key: string; kind: 'carrier'; target: string; chars: string[]; choices: string[] }
  | {
      key: string
      kind: 'read' | 'listen'
      lines: CoursePawLine[]
      choices: CoursePawLine[][]
      focus?: 'first'
    }
  | PawDrill
export type CoursePawStep = {
  key: string
  title: Text
  cards: Card[]
  exercises: Exercise[]
  sessions?: PawSession<Card>[]
}
export type CoursePaw = {
  id: string
  prev: string
  title: Text
  words: CoursePawWord[]
  carriers: {
    char: string
    word: string
    jp: string
    reading: string
    example?: { jp: string; kana: string; meaning: Text }
  }[]
  patterns: Record<string, { title: string; reason: Text }>
  steps: CoursePawStep[]
}

export const fukuokaPawCourse = [
  paw03,
  paw04,
  paw05,
  paw06,
  paw07,
  paw08,
  paw09,
  paw10,
  paw11,
  paw12,
  paw13,
  paw14,
  paw15,
  paw16,
  paw17,
  paw18,
] as CoursePaw[]

export const hiroshimaPawCourse = [
  paw19,
  paw20,
  paw21,
  paw22,
  paw23,
  paw24,
  paw25,
  paw26,
  paw27,
  paw28,
  paw29,
  paw30,
  paw31,
  paw32,
  paw33,
  paw34,
  paw35,
  paw36,
] as CoursePaw[]

export const pawCourse: CoursePaw[] = [...fukuokaPawCourse, ...hiroshimaPawCourse]

const HIROSHIMA_FIRST_PAW = hiroshimaPawCourse[0]!.id

const wordIds = new Map<string, string>()
for (const { key } of [...paw01.words, ...paw02.words]) wordIds.set(key, paw02WordId(key))
for (const paw of pawCourse)
  for (const { key } of paw.words) wordIds.set(key, `vocab:${paw.id}:${key}`)

export const coursePawWords: Record<string, CoursePawWord> = Object.fromEntries(
  [...paw01.words, ...paw02.words, ...pawCourse.flatMap(({ words }) => words)].map((word) => [
    word.key,
    word,
  ]),
)
export const coursePawWordId = (key: string) => wordIds.get(key) ?? pawWordId(key)
export const coursePaw = (id: string) => pawCourse.find((paw) => paw.id === id)
export const nextPaw = (id: string) =>
  id === paw02.id ? pawCourse[0] : pawCourse[pawCourse.findIndex((paw) => paw.id === id) + 1]
/**
 * Paw pertama Hiroshima (`paw-19`) terbuka begitu pengguna punya akses ke Hiroshima (lulus `paw-18`,
 * lulus tes tiket `tiket-hiroshima`, selesai unit terakhir Fukuoka lama, atau sudah punya progres
 * Hiroshima dari tes penempatan/migrasi).
 */
export const hiroshimaPawUnlocked = (progress: ProgressDoc) =>
  Boolean(pawEvidence(progress, 'palm', fukuokaPawCourse.at(-1)!.id)) ||
  ticketPassed(progress, 'hiroshima') ||
  progress.units['f-u16']?.status === 'completed' ||
  Object.keys(progress.units).some((id) => id.startsWith('h-u'))
export const coursePawReady = (paw: CoursePaw, progress: ProgressDoc) =>
  Boolean(pawEvidence(progress, 'palm', paw.prev)) ||
  (paw.id === HIROSHIMA_FIRST_PAW && hiroshimaPawUnlocked(progress))
export const coursePawStepItemIds = (step: CoursePawStep) =>
  step.cards.flatMap((card) => {
    if ('words' in card) return card.words.map(coursePawWordId)
    if ('carrier' in card) return [`kanji:${card.carrier}`]
    return []
  })

const japanese = /^[\p{Script=Hiragana}\p{Script=Katakana}\p{Script=Han}々ー・0-9]+$/u
export const normalizePawAnswer = (text: string) =>
  katakanaToHiragana(text.normalize('NFKC')).replace(/[\s、,]/g, '')

export function gradeCoursePawWrite(
  question: CoursePawWrite,
  value: string,
): 'correct' | 'particle' | 'pattern' | 'clarify' {
  const [clause, ...extra] = normalizePawAnswer(value)
    .split(/[。.!！？?]+/u)
    .filter(Boolean)
  if (!clause || extra.length || !japanese.test(clause)) return 'clarify'
  if (fits(question, clause)) return 'correct'
  return particleSlip(question, value) ? 'particle' : 'pattern'
}

const fits = (question: CoursePawWrite, text: string) =>
  question.accept.some((source) => new RegExp(source, 'u').test(text))
const SOUNDS: Record<string, string> = { わ: 'は', お: 'を', え: 'へ' }

/** Partikel yang ditulis sesuai bunyinya (わ untuk は): jawaban benar kalau satu huruf itu diganti. */
export function particleSlip(question: CoursePawWrite, value: string) {
  const clause = normalizePawAnswer(value).replace(/[。.!！？?]+$/u, '')
  for (const [at, char] of [...clause].entries()) {
    const right = SOUNDS[char]
    if (right && fits(question, `${clause.slice(0, at)}${right}${clause.slice(at + 1)}`))
      return { wrong: char, right }
  }
  return undefined
}
