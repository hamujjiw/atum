import pawIndex from '../../content/paw-index.json' with { type: 'json' }
import type { PawDrill, PawSession } from './pawDrill'
import { ticketPassed } from './city'
import { paw01, pawEvidence, pawWordId } from './paw01'
import { paw02, paw02WordId } from './paw02'
import type { ProgressDoc } from './progressModel'
import { katakanaToHiragana, toKana } from './romaji'

type Text = { id: string; en: string }
export type CoursePawWord = {
  key: string
  jp: string
  meaning: Text
  extension?: boolean
  spellings?: string[]
}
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
const pawNumber = (id: string) => Number(id.slice('paw-'.length))
const pawRange = (first: number, last: number) =>
  summaries
    .filter(({ id }) => {
      const n = pawNumber(id)
      return n >= first && n <= last
    })
    .sort((a, b) => pawNumber(a.id) - pawNumber(b.id))

/** Fukuoka 24 Paw (1–24; Paw 1–2 punya modul sendiri). */
export const fukuokaPawCourse = pawRange(3, 24)
/** Hiroshima 24 Paw (25–48). */
export const hiroshimaPawCourse = pawRange(25, 48)
/** Okayama 24 Paw (49–72). */
export const okayamaPawCourse = pawRange(49, 72)
/** Kobe 24 Paw (73–96). */
export const kobePawCourse = pawRange(73, 96)
/** Osaka 24 Paw (97–120), kota N3 pertama. */
export const osakaPawCourse = pawRange(97, 120)
/** Kyoto 24 Paw (121–144), kota N3 kedua. */
export const kyotoPawCourse = pawRange(121, 144)
/** Nagoya 24 Paw (145–168), kota N3 ketiga. */
export const nagoyaPawCourse = pawRange(145, 168)
/** Shizuoka 24 Paw (169–192), kota N2 pertama. */
export const shizuokaPawCourse = pawRange(169, 192)
/** Yokohama 24 Paw (193–216), kota N2 kedua. */
export const yokohamaPawCourse = pawRange(193, 216)
/** Tokyo 24 Paw (217–240), kota N2 ketiga. */
export const tokyoPawCourse = pawRange(217, 240)
/** Sendai 24 Paw (241–264), kota N2 keempat. */
export const sendaiPawCourse = pawRange(241, 264)

export const pawCourse: CoursePawSummary[] = [
  ...fukuokaPawCourse,
  ...hiroshimaPawCourse,
  ...okayamaPawCourse,
  ...kobePawCourse,
  ...osakaPawCourse,
  ...kyotoPawCourse,
  ...nagoyaPawCourse,
  ...shizuokaPawCourse,
  ...yokohamaPawCourse,
  ...tokyoPawCourse,
  ...sendaiPawCourse,
]

const HIROSHIMA_FIRST_PAW = hiroshimaPawCourse[0]!.id
const OKAYAMA_FIRST_PAW = okayamaPawCourse[0]!.id
const KOBE_FIRST_PAW = kobePawCourse[0]!.id
const OSAKA_FIRST_PAW = osakaPawCourse[0]!.id
const KYOTO_FIRST_PAW = kyotoPawCourse[0]!.id
const NAGOYA_FIRST_PAW = nagoyaPawCourse[0]!.id
const SHIZUOKA_FIRST_PAW = shizuokaPawCourse[0]?.id ?? 'paw-169'
const YOKOHAMA_FIRST_PAW = yokohamaPawCourse[0]?.id ?? 'paw-193'
const TOKYO_FIRST_PAW = tokyoPawCourse[0]?.id ?? 'paw-217'
const SENDAI_FIRST_PAW = sendaiPawCourse[0]?.id ?? 'paw-241'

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
 * Paw pertama Hiroshima (`paw-25`) terbuka begitu pengguna punya akses ke Hiroshima (lulus `paw-24`,
 * lulus tes tiket `tiket-hiroshima`, selesai unit terakhir Fukuoka lama, atau sudah punya progres
 * Hiroshima dari tes penempatan/migrasi).
 */
export const hiroshimaPawUnlocked = (progress: ProgressDoc) =>
  Boolean(pawEvidence(progress, 'palm', fukuokaPawCourse.at(-1)!.id)) ||
  ticketPassed(progress, 'hiroshima') ||
  progress.units['f-u16']?.status === 'completed' ||
  Object.keys(progress.units).some((id) => id.startsWith('h-u'))
/**
 * Paw pertama Okayama (`paw-49`) terbuka begitu pengguna punya akses ke Okayama (lulus `paw-48`,
 * lulus tes tiket `tiket-okayama`, selesai unit terakhir Hiroshima lama `h-u18`, atau sudah punya
 * progres Okayama lama `k2-u*` dari tes penempatan/migrasi).
 */
export const okayamaPawUnlocked = (progress: ProgressDoc) =>
  Boolean(pawEvidence(progress, 'palm', hiroshimaPawCourse.at(-1)!.id)) ||
  ticketPassed(progress, 'okayama') ||
  progress.units['h-u18']?.status === 'completed' ||
  Object.keys(progress.units).some((id) => id.startsWith('k2-u'))
/**
 * Paw pertama Kobe (`paw-73`) terbuka begitu pengguna punya akses ke Kobe (lulus `paw-72`, lulus tes
 * tiket `tiket-kobe`, selesai unit terakhir Okayama lama `k2-u16`, atau sudah punya progres Kobe lama
 * `k4-u*` dari tes penempatan/migrasi).
 */
export const kobePawUnlocked = (progress: ProgressDoc) =>
  Boolean(pawEvidence(progress, 'palm', okayamaPawCourse.at(-1)!.id)) ||
  ticketPassed(progress, 'kobe') ||
  progress.units['k2-u16']?.status === 'completed' ||
  Object.keys(progress.units).some((id) => id.startsWith('k4-u'))
/** Paw pertama Osaka (`paw-97`) terbuka begitu pengguna lulus `paw-96` atau lulus tes tiket `tiket-osaka`. */
export const osakaPawUnlocked = (progress: ProgressDoc) =>
  Boolean(pawEvidence(progress, 'palm', kobePawCourse.at(-1)!.id)) ||
  ticketPassed(progress, 'osaka')
/** Paw pertama Kyoto (`paw-121`) terbuka begitu pengguna lulus `paw-120` atau lulus tes tiket `tiket-kyoto`. */
export const kyotoPawUnlocked = (progress: ProgressDoc) =>
  Boolean(pawEvidence(progress, 'palm', osakaPawCourse.at(-1)!.id)) ||
  ticketPassed(progress, 'kyoto')
/** Paw pertama Nagoya (`paw-145`) terbuka begitu pengguna lulus `paw-144` atau lulus tes tiket `tiket-nagoya`. */
export const nagoyaPawUnlocked = (progress: ProgressDoc) =>
  Boolean(pawEvidence(progress, 'palm', kyotoPawCourse.at(-1)!.id)) ||
  ticketPassed(progress, 'nagoya')
/** Paw pertama Shizuoka (`paw-169`) terbuka begitu pengguna lulus `paw-168` atau lulus tes tiket `tiket-shizuoka`. */
export const shizuokaPawUnlocked = (progress: ProgressDoc) =>
  Boolean(pawEvidence(progress, 'palm', nagoyaPawCourse.at(-1)!.id)) ||
  ticketPassed(progress, 'shizuoka')
/** Paw pertama Yokohama (`paw-193`) terbuka begitu pengguna lulus `paw-192` atau lulus tes tiket `tiket-yokohama`. */
export const yokohamaPawUnlocked = (progress: ProgressDoc) =>
  Boolean(pawEvidence(progress, 'palm', shizuokaPawCourse.at(-1)?.id ?? 'paw-192')) ||
  ticketPassed(progress, 'yokohama')
/** Paw pertama Tokyo (`paw-217`) terbuka begitu pengguna lulus `paw-216` atau lulus tes tiket `tiket-tokyo`. */
export const tokyoPawUnlocked = (progress: ProgressDoc) =>
  Boolean(pawEvidence(progress, 'palm', yokohamaPawCourse.at(-1)?.id ?? 'paw-216')) ||
  ticketPassed(progress, 'tokyo')
/** Paw pertama Sendai (`paw-241`) terbuka begitu pengguna lulus `paw-240` atau lulus tes tiket `tiket-sendai`. */
export const sendaiPawUnlocked = (progress: ProgressDoc) =>
  Boolean(pawEvidence(progress, 'palm', tokyoPawCourse.at(-1)?.id ?? 'paw-240')) ||
  ticketPassed(progress, 'sendai')
export const coursePawReady = (paw: { id: string; prev: string }, progress: ProgressDoc) =>
  Boolean(pawEvidence(progress, 'palm', paw.prev)) ||
  (paw.id === HIROSHIMA_FIRST_PAW && hiroshimaPawUnlocked(progress)) ||
  (paw.id === OKAYAMA_FIRST_PAW && okayamaPawUnlocked(progress)) ||
  (paw.id === KOBE_FIRST_PAW && kobePawUnlocked(progress)) ||
  (paw.id === OSAKA_FIRST_PAW && osakaPawUnlocked(progress)) ||
  (paw.id === KYOTO_FIRST_PAW && kyotoPawUnlocked(progress)) ||
  (paw.id === NAGOYA_FIRST_PAW && nagoyaPawUnlocked(progress)) ||
  (paw.id === SHIZUOKA_FIRST_PAW && shizuokaPawUnlocked(progress)) ||
  (paw.id === YOKOHAMA_FIRST_PAW && yokohamaPawUnlocked(progress)) ||
  (paw.id === TOKYO_FIRST_PAW && tokyoPawUnlocked(progress)) ||
  (paw.id === SENDAI_FIRST_PAW && sendaiPawUnlocked(progress))
export const coursePawStepItemIds = (step: { cards: readonly (Card | CoursePawCardSummary)[] }) =>
  step.cards.flatMap((card) => {
    if ('words' in card) return card.words.map(coursePawWordId)
    if ('carrier' in card) return [`kanji:${card.carrier}`]
    return []
  })

const japanese = /^[\p{Script=Hiragana}\p{Script=Katakana}\p{Script=Han}々ー・0-9]+$/u
const IGNORED_MARKS = /[\s、,「」『』"“”]/gu
const normalizeRaw = (text: string) =>
  katakanaToHiragana(text.normalize('NFKC'))
    .replace(
      // Tangkap karakter Jepang sebelumnya tanpa lookbehind agar aman di Safari < 16.4.
      /([\p{Script=Hiragana}\p{Script=Katakana}\p{Script=Han}])nn?(?=$|[。.!！？?])/gu,
      '$1ん',
    )
    .replace(IGNORED_MARKS, '')
export const normalizePawAnswer = (text: string) =>
  katakanaToHiragana(toKana(text.normalize('NFKC'), { final: true })).replace(IGNORED_MARKS, '')

const SENTENCE_SEP = /[。.!！？?]+/gu

export function gradeCoursePawWrite(
  question: CoursePawWrite,
  value: string,
): 'correct' | 'particle' | 'pattern' | 'clarify' {
  const allowed = Math.max(1, (question.example ?? '').split(SENTENCE_SEP).filter(Boolean).length)
  const rawParts = normalizeRaw(value).split(SENTENCE_SEP).filter(Boolean)
  const raw = rawParts.length <= allowed ? rawParts.join('') : ''
  if (raw && fits(question, raw)) return 'correct'
  const parts = normalizePawAnswer(value).split(SENTENCE_SEP).filter(Boolean)
  const clause = parts.length <= allowed ? parts.join('') : ''
  if (clause && fits(question, clause)) return 'correct'
  if (!clause || !japanese.test(clause)) return 'clarify'
  return particleSlip(question, value) ? 'particle' : 'pattern'
}

const fits = (question: CoursePawWrite, text: string) =>
  question.accept.some((source) => new RegExp(source, 'u').test(text))
const SOUNDS: Record<string, string> = { わ: 'は', お: 'を', え: 'へ' }

function findParticleSlip(question: CoursePawWrite, clause: string) {
  const chars = [...clause]
  for (const [at, char] of chars.entries()) {
    const right = SOUNDS[char]
    if (right && fits(question, [...chars.slice(0, at), right, ...chars.slice(at + 1)].join('')))
      return { wrong: char, right }
  }
  return undefined
}

/** Partikel yang ditulis sesuai bunyinya (わ untuk は): jawaban benar kalau satu huruf itu diganti. */
export function particleSlip(question: CoursePawWrite, value: string) {
  return (
    findParticleSlip(question, normalizeRaw(value).replace(SENTENCE_SEP, '')) ??
    findParticleSlip(question, normalizePawAnswer(value).replace(SENTENCE_SEP, ''))
  )
}
