import pawIndex from '../../content/paw-index.json' with { type: 'json' }
import type { PawDrill, PawSession } from './pawDrill'
import { ticketPassed } from './city'
import { paw01, pawEvidence, pawWordId } from './paw01'
import { paw02, paw02WordId } from './paw02'
import type { ProgressDoc } from './progressModel'
import { katakanaToHiragana } from './romaji'

type Text = { id: string; en: string }
export type CoursePawWord = { key: string; jp: string; meaning: Text; extension?: boolean }
/** `pattern` null: kalimat ini hanya memakai pola lama, bukan uji pola Paw-nya. */
export type CoursePawLine = { pattern: string | null; words: string[]; jp: string; meaning: Text }
type Card =
  | { words: string[] }
  | { carrier: string }
  | { pattern: string; title: string; use?: Text; body: Text; examples: CoursePawLine[] }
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

/** Kartu tanpa contoh dan penjelasan pola, seperti di indeks ringkas. */
export type CoursePawCardSummary =
  { words: string[] } | { carrier: string } | { pattern: string; title: string }
export type CoursePawStepSummary = {
  key: string
  title: Text
  cards: CoursePawCardSummary[]
  sessions: { cards: CoursePawCardSummary[] }[]
}
/**
 * Ringkasan satu Paw dari content/paw-index.json: kata, kanji, pola, dan langkah tanpa soal. Isi soal lengkap
 * dimuat saat Paw dibuka (`loadCoursePaw` di pawCourseLoad.ts), supaya aplikasi tidak memuat semua Paw sejak awal.
 */
export type CoursePawSummary = Omit<CoursePaw, 'steps'> & { steps: CoursePawStepSummary[] }

const summaries = pawIndex.paws as unknown as CoursePawSummary[]
const pawRange = (first: number, last: number) =>
  summaries.filter(({ id }) => {
    const n = Number(id.slice('paw-'.length))
    return n >= first && n <= last
  })

export const fukuokaPawCourse = pawRange(3, 18)
export const hiroshimaPawCourse = pawRange(19, 36)
export const okayamaPawCourse = pawRange(37, 60)
/** Kobe 24 Paw (61–84). */
export const kobePawCourse = pawRange(61, 84)
/** Osaka 24 Paw (85–108), kota N3 pertama. Masih di `HIDDEN_CITIES`, jadi hanya admin yang melihatnya. */
export const osakaPawCourse = pawRange(85, 108)
/** Kyoto 24 Paw (109–132), kota N3 kedua. Masih di `HIDDEN_CITIES`, jadi hanya admin yang melihatnya. */
export const kyotoPawCourse = pawRange(109, 132)
/** Nagoya 24 Paw (133–156), kota N3 ketiga. Masih di `HIDDEN_CITIES`, jadi hanya admin yang melihatnya. */
export const nagoyaPawCourse = pawRange(133, 156)

export const pawCourse: CoursePawSummary[] = [
  ...fukuokaPawCourse,
  ...hiroshimaPawCourse,
  ...okayamaPawCourse,
  ...kobePawCourse,
  ...osakaPawCourse,
  ...kyotoPawCourse,
  ...nagoyaPawCourse,
]

const HIROSHIMA_FIRST_PAW = hiroshimaPawCourse[0]!.id
const OKAYAMA_FIRST_PAW = okayamaPawCourse[0]!.id
const KOBE_FIRST_PAW = kobePawCourse[0]!.id
const OSAKA_FIRST_PAW = osakaPawCourse[0]!.id
const KYOTO_FIRST_PAW = kyotoPawCourse[0]!.id
const NAGOYA_FIRST_PAW = nagoyaPawCourse[0]!.id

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
/**
 * Paw pertama Okayama (`paw-37`) terbuka begitu pengguna punya akses ke Okayama (lulus `paw-36`,
 * lulus tes tiket `tiket-okayama`, selesai unit terakhir Hiroshima lama `h-u18`, atau sudah punya
 * progres Okayama lama `k2-u*` dari tes penempatan/migrasi).
 */
export const okayamaPawUnlocked = (progress: ProgressDoc) =>
  Boolean(pawEvidence(progress, 'palm', hiroshimaPawCourse.at(-1)!.id)) ||
  ticketPassed(progress, 'okayama') ||
  progress.units['h-u18']?.status === 'completed' ||
  Object.keys(progress.units).some((id) => id.startsWith('k2-u'))
/**
 * Paw pertama Kobe (`paw-61`) terbuka begitu pengguna punya akses ke Kobe (lulus `paw-60`, lulus tes
 * tiket `tiket-kobe`, selesai unit terakhir Okayama lama `k2-u16`, atau sudah punya progres Kobe lama
 * `k4-u*` dari tes penempatan/migrasi).
 */
export const kobePawUnlocked = (progress: ProgressDoc) =>
  Boolean(pawEvidence(progress, 'palm', okayamaPawCourse.at(-1)!.id)) ||
  ticketPassed(progress, 'kobe') ||
  progress.units['k2-u16']?.status === 'completed' ||
  Object.keys(progress.units).some((id) => id.startsWith('k4-u'))
/** Paw pertama Osaka (`paw-85`) terbuka begitu pengguna lulus `paw-84` atau lulus tes tiket `tiket-osaka`. */
export const osakaPawUnlocked = (progress: ProgressDoc) =>
  Boolean(pawEvidence(progress, 'palm', kobePawCourse.at(-1)!.id)) ||
  ticketPassed(progress, 'osaka')
/** Paw pertama Kyoto (`paw-109`) terbuka begitu pengguna lulus `paw-108` atau lulus tes tiket `tiket-kyoto`. */
export const kyotoPawUnlocked = (progress: ProgressDoc) =>
  Boolean(pawEvidence(progress, 'palm', osakaPawCourse.at(-1)!.id)) ||
  ticketPassed(progress, 'kyoto')
/** Paw pertama Nagoya (`paw-133`) terbuka begitu pengguna lulus `paw-132` atau lulus tes tiket `tiket-nagoya`. */
export const nagoyaPawUnlocked = (progress: ProgressDoc) =>
  Boolean(pawEvidence(progress, 'palm', kyotoPawCourse.at(-1)!.id)) ||
  ticketPassed(progress, 'nagoya')
export const coursePawReady = (paw: { id: string; prev: string }, progress: ProgressDoc) =>
  Boolean(pawEvidence(progress, 'palm', paw.prev)) ||
  (paw.id === HIROSHIMA_FIRST_PAW && hiroshimaPawUnlocked(progress)) ||
  (paw.id === OKAYAMA_FIRST_PAW && okayamaPawUnlocked(progress)) ||
  (paw.id === KOBE_FIRST_PAW && kobePawUnlocked(progress)) ||
  (paw.id === OSAKA_FIRST_PAW && osakaPawUnlocked(progress)) ||
  (paw.id === KYOTO_FIRST_PAW && kyotoPawUnlocked(progress)) ||
  (paw.id === NAGOYA_FIRST_PAW && nagoyaPawUnlocked(progress))
export const coursePawStepItemIds = (step: { cards: readonly (Card | CoursePawCardSummary)[] }) =>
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
