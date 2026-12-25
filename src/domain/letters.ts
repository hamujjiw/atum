import { CITY_IDS, cityOfStage, HIDDEN_CITIES, stageNumber } from './city'
import type { Course, StageMeta } from './content'
import type { MascotId } from './mascot'
import { isPawMapCity, pawStageDone, pawStageOfId } from './pawMap'
import type { LessonProgress, ProgressDoc } from './progressModel'
import { toKana } from './romaji'

/** Nama profil tetap utuh; isi surat Jepang tidak menampilkan huruf Latin. */
export function letterAddressee(
  name: string,
  sender?: LetterSender,
  fallbackName?: string,
): string {
  const mascots: Record<string, string> = {
    atum: 'アトム',
    miko: 'ミコ',
    ace: 'エース',
    mochi: 'モチ',
  }
  const lower = name.trim().toLowerCase()
  if (sender && sender !== 'bersama' && lower === sender) {
    if (fallbackName && fallbackName.trim() && fallbackName.trim().toLowerCase() !== sender) {
      return letterAddressee(fallbackName, sender)
    }
    return 'あなた'
  }
  if (Object.hasOwn(mascots, lower)) return mascots[lower]!
  const kana = toKana(name.normalize('NFKC'), { final: true, katakana: true, preserveKana: true })
  return /\p{Script=Latin}/u.test(kana) || !kana.trim() ? 'あなた' : kana
}

/** Surat dari kucing teman (Tegami), satu per tahap pemicu (content/letters.json). */
export type LetterSender = MascotId | 'bersama'

export interface LetterPara {
  kind: 'to' | 'body' | 'from'
  /** Teks Jepang sesuai bentuk kanji unit pemicu; `{nama}` diganti nama kucing pengguna. */
  jp: string
  audioText: string
  meaning?: string
  items: string[]
}

export interface LetterSheet {
  paras: LetterPara[]
}

export interface LetterReplyText {
  text: string
  reading: string
}

export interface LetterQuestion {
  prompt: string
  choices: string[]
  /** Indeks pilihan yang benar. */
  answer: number
}

export interface LetterScript {
  id: string
  stage: number
  sender: LetterSender
  place: string
  paper: string
  title: string
  sheets: LetterSheet[]
  newItems: string[]
  questions: LetterQuestion[]
  reply?: {
    frame: string
    /** Petunjuk balasan dalam bahasa Indonesia. */
    prompt: string
    model: LetterReplyText
    accept: LetterReplyText[]
  }
  /** Panjang surat tanpa tanda baca, untuk karakter per menit. */
  chars: number
  /** Nomor tahap peta Paw kotanya yang membuka surat ini, kalau berbeda dari nomor tahap lamanya (Okayama 24 Paw). */
  pawStage?: number
}

/** Waktu baca di atas ini dianggap tidak sah dan tidak dicatat sebagai rekor. */
export const READ_MAX_MS = 30 * 60 * 1000

/** Surat disimpan di `progress.lessons[<id surat>]`, tanpa migrasi. */
/** Suara pembaca surat: pengirimnya; surat bersama dibacakan Atum, kecuali surat-h9 yang dibacakan Mochi. */
export const letterSpeaker = (letter: Pick<LetterScript, 'id' | 'sender'>): MascotId =>
  letter.id === 'surat-h9' ? 'mochi' : letter.sender === 'bersama' ? 'atum' : letter.sender

/**
 * Kalimat surat seperti yang direkam: nama pembaca tidak bisa direkam lebih dulu, jadi `{nama}さん` dibacakan
 * あなた. Sama dengan scripts/voice/texts.mjs dan scripts/check-content.mjs.
 */
export const spokenSentence = (jp: string): string => jp.replaceAll('{nama}さん', 'あなた')

const SIGNATURES = [
  ['アトム', 'atum'],
  ['ミコ', 'miko'],
  ['エース', 'ace'],
  ['モチ', 'mochi'],
] as const

/** Kucing yang menandatangani surat; surat bersama ditandatangani beberapa kucing. */
export function letterWriters(letter: LetterScript) {
  if (letter.sender !== 'bersama') return [letter.sender]
  const signature = letter.sheets.at(-1)?.paras.at(-1)?.jp ?? ''
  return SIGNATURES.filter(([jp]) => signature.includes(jp)).map(([, mascot]) => mascot)
}

export const letterKey = (letterId: string) => letterId

export interface LetterLocation {
  city: string
  pawStage: number
  stage?: StageMeta
}

/** Peta surat ke kota dan nomor tahap `1..12` (mendukung tahap lama `stages.json` maupun id tahap Paw `1001..11012`). */
export function letterLocation(course: Course, letter: LetterScript): LetterLocation | undefined {
  const stage = course.stages.find((candidate) => candidate.id === letter.stage)
  if (stage) {
    return {
      city: cityOfStage(course, stage),
      pawStage: letter.pawStage ?? stageNumber(stage),
      stage,
    }
  }
  const paw = pawStageOfId(letter.stage)
  if (paw) return { city: paw.city, pawStage: letter.pawStage ?? paw.stage }
  return undefined
}

/** Kunci urut kronologis surat lintas kota dan tahap (`1..12`), dengan indeks tahap lama sebagai pemecah seri. */
export function letterSortOrder(course: Course, letter: LetterScript): number {
  const loc = letterLocation(course, letter)
  if (!loc) return Number.MAX_SAFE_INTEGER
  const cityIndex = (CITY_IDS as readonly string[]).indexOf(loc.city)
  const rank = cityIndex >= 0 ? cityIndex : CITY_IDS.length
  const stageIdx = course.stages.findIndex((stage) => stage.id === letter.stage)
  return (rank * 100 + loc.pawStage) * 1000 + (stageIdx >= 0 ? stageIdx : 999)
}

/**
 * Surat terbuka begitu ujian tahapnya lulus (unit lama, lompat tahap, tes awal) atau tahap peta Paw
 * yang sepadan di kota itu (mis. Hiroshima Tahap 3..9 lewat Paw 24..36) sudah selesai.
 */
export function unlockedLetters(
  course: Course,
  progress: ProgressDoc,
  letters: LetterScript[],
  includeHidden = false,
): LetterScript[] {
  return letters.filter((letter) => {
    const loc = letterLocation(course, letter)
    if (!loc) return false
    if (!includeHidden && HIDDEN_CITIES.includes(loc.city)) return false
    // Surat yang sudah pernah dibuka tetap bisa dibaca lagi.
    if (progress.lessons[letterKey(letter.id)]?.openedAt !== undefined) return true
    const examId = loc.stage?.exam?.id
    if (examId !== undefined && progress.units[examId]?.status === 'completed') return true
    return isPawMapCity(loc.city) && pawStageDone(progress, loc.city, loc.pawStage)
  })
}

/** Surat terbuka yang belum pernah dibuka. */
export function newLetters(
  course: Course,
  progress: ProgressDoc,
  letters: LetterScript[],
  includeHidden = false,
): LetterScript[] {
  return unlockedLetters(course, progress, letters, includeHidden).filter(
    (letter) => progress.lessons[letterKey(letter.id)]?.openedAt === undefined,
  )
}

/** Satu surat yang ditawarkan di popup: surat baru dengan tahap paling akhir di kursus. */
export function letterToOffer(
  course: Course,
  progress: ProgressDoc,
  letters: LetterScript[],
  includeHidden = false,
): LetterScript | null {
  return newLetters(course, progress, letters, includeHidden).reduce<LetterScript | null>(
    (best, letter) =>
      best === null || letterSortOrder(course, letter) > letterSortOrder(course, best)
        ? letter
        : best,
    null,
  )
}

export const letterProgress = (
  progress: ProgressDoc,
  letterId: string,
): LessonProgress | undefined => progress.lessons[letterKey(letterId)]

/** Karakter satu lembar tanpa tanda baca, spasi, dan `{nama}`. */
export function sheetChars(sheet: LetterSheet): number {
  return sheet.paras.reduce(
    (sum, para) => sum + para.jp.replace(/[。、？！「」…\s]|\{nama\}/g, '').length,
    0,
  )
}

/** Karakter per menit, dibulatkan; null kalau waktunya tidak sah. */
export function cpm(chars: number, ms: number): number | null {
  if (!(ms > 0) || ms > READ_MAX_MS || chars <= 0) return null
  return Math.round(chars / (ms / 60000))
}

export type ReadVerdict =
  | { kind: 'none' }
  | { kind: 'first'; ms: number }
  | { kind: 'faster'; ms: number; by: number }
  | { kind: 'best'; ms: number; best: number }

/** Membandingkan waktu baca dengan waktu terbaik sebelumnya (kosong untuk bacaan pertama). */
export function readVerdict(previousBest: number | undefined, ms: number | null): ReadVerdict {
  if (ms === null || !(ms > 0) || ms > READ_MAX_MS) return { kind: 'none' }
  if (previousBest === undefined) return { kind: 'first', ms }
  if (ms < previousBest) return { kind: 'faster', ms, by: previousBest - ms }
  return { kind: 'best', ms, best: previousBest }
}
