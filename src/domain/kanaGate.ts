import { isTypedCorrect } from './answers'
import type { KanaCell, KanaScript, KanaTable } from './content'
import wordBanks from '../../content/kana-stage.json' with { type: 'json' }

type Family = 'basic' | 'marks' | 'small' | 'double' | 'long' | 'loan'
type Word = readonly [kana: string, id: string, en: string]
interface Group {
  id: KanaGroupId
  script: KanaScript
  family: Family
  banks: readonly (readonly Word[])[]
}

export const KANA_STAGE_VERSION = 1
/** Kata katakana sepanjang ini atau kurang tetap diketik; yang lebih panjang jadi dengar lalu pilih. */
export const KATA_TYPE_MAX = 3
export const KANA_STAGE_PATH = '/persiapan-kana'
export const BEGINNER_PAW_PATH = '/pelajaran/paw-01'

export type KanaGroupId = keyof typeof wordBanks

export const KANA_GROUPS: readonly Group[] = (Object.keys(wordBanks) as KanaGroupId[]).map((id) => {
  const [script, family] = id.split('-') as [KanaScript, Family]
  return {
    id,
    script,
    family,
    banks: wordBanks[id].map((bank) => bank.map(([kana, id, en]) => [kana!, id!, en!])),
  }
})

export type KanaGroup = Group

/** Bagian kana wajib untuk membuka Paw: huruf dasar + tenten/maru Hiragana & Katakana (gabungan menyusul). */
export const PAW_KANA_GROUPS: readonly Group[] = KANA_GROUPS.filter(
  (group) => group.family === 'basic' || group.family === 'marks',
)

/** Semua sel kana dasar + tenten/maru yang menjadi syarat membuka Paw. */
export function pawGateCells(table: KanaTable, script?: KanaScript): KanaCell[] {
  const scripts: KanaScript[] = script ? [script] : ['hira', 'kata']
  return scripts.flatMap((s) =>
    [...table[s].gojuon, ...table[s].dakuten]
      .flat()
      .filter((cell): cell is KanaCell => cell !== null),
  )
}

export interface KanaProgress {
  version: typeof KANA_STAGE_VERSION
  passed: Partial<Record<KanaGroupId, true>>
  attempts?: Partial<Record<KanaGroupId, number>>
  choseStart?: true
  /** Pelajaran "Huruf bertitik" (aturan ゛ ゜) sudah diselesaikan. */
  marksLesson?: true
}

export function kanaProgress(progress?: KanaProgress): KanaProgress {
  if (!progress || typeof progress !== 'object' || Array.isArray(progress))
    return { version: KANA_STAGE_VERSION, passed: {} }
  if (progress.version !== KANA_STAGE_VERSION) return { version: KANA_STAGE_VERSION, passed: {} }
  const passedOk =
    Boolean(progress.passed) &&
    typeof progress.passed === 'object' &&
    !Array.isArray(progress.passed)
  const attemptsOk =
    progress.attempts === undefined ||
    (Boolean(progress.attempts) &&
      typeof progress.attempts === 'object' &&
      !Array.isArray(progress.attempts))
  if (passedOk && attemptsOk) return progress
  const next: KanaProgress = { ...progress, passed: passedOk ? progress.passed : {} }
  if (!attemptsOk) delete next.attempts
  return next
}

export function kanaPassed(progress?: KanaProgress): boolean {
  const { passed } = kanaProgress(progress)
  return PAW_KANA_GROUPS.every(({ id }) => passed?.[id] === true)
}

/**
 * Huruf bertitik (keputusan pemilik 2 Desember 2026) diajarkan sebagai aturan dalam satu pelajaran sesudah 46 + 46 huruf
 * dasar, bukan 50 huruf satu per satu. Pelajaran itu dianggap selesai juga kalau bagian bertitik tes kana sudah lulus
 * (pengguna lama yang belajar dengan alur sebelumnya).
 */
export function marksLessonDone(progress?: KanaProgress): boolean {
  const evidence = kanaProgress(progress)
  return (
    evidence.marksLesson === true ||
    KANA_GROUPS.filter((group) => group.family === 'marks').every(
      (group) => evidence.passed[group.id] === true,
    )
  )
}

/** Huruf dasar satu aksara sudah dikenal: semua sudah dikenalkan, atau bagian dasarnya di tes kana sudah lulus. */
export function basicsKnown(
  table: KanaTable,
  srs: Record<string, unknown>,
  script: KanaScript,
  progress?: KanaProgress,
): boolean {
  return (
    kanaProgress(progress).passed[`${script}-basic`] === true ||
    table[script].gojuon.flat().every((cell) => cell === null || srs[cell.id] !== undefined)
  )
}

/** Aksara yang huruf dasarnya sudah dikenal; huruf bertitiknya boleh dipelajari (hiragana ya hiragana). */
export function marksScripts(
  table: KanaTable,
  srs: Record<string, unknown>,
  progress?: KanaProgress,
): KanaScript[] {
  return (['hira', 'kata'] as const).filter((script) => basicsKnown(table, srs, script, progress))
}

/**
 * Pelajaran huruf bertitik terbuka begitu huruf dasar satu aksara dikenal (keputusan pemilik 21 Desember 2026,
 * menggantikan syarat 46 + 46): pengguna yang baru beres hiragana bisa langsung lanjut ke が dan ぱ.
 */
export function marksLessonOpen(
  table: KanaTable,
  srs: Record<string, unknown>,
  progress?: KanaProgress,
): boolean {
  return marksScripts(table, srs, progress).length > 0
}

/**
 * Bilah "Menuju Paw": huruf dasar yang sudah dikenalkan, ditambah semua huruf bertitik begitu pelajaran aturannya
 * selesai (sebelum itu hanya yang sudah dikenalkan satu per satu dengan alur lama).
 */
export function pawGateProgress(
  table: KanaTable,
  srs: Record<string, unknown>,
  progress?: KanaProgress,
): { done: number; total: number } {
  const cells = pawGateCells(table)
  const marksDone = marksLessonDone(progress)
  // Huruf bertitik suatu aksara terhitung lewat aturannya hanya kalau huruf dasarnya sudah dikenal.
  const marks = new Set(
    marksScripts(table, srs, progress).flatMap((script) =>
      table[script].dakuten.flat().flatMap((cell) => (cell ? [cell.id] : [])),
    ),
  )
  const done = cells.filter(
    (cell) => srs[cell.id] !== undefined || (marksDone && marks.has(cell.id)),
  ).length
  return { done, total: cells.length }
}

export interface MarksQuestion {
  kind: 'listen' | 'romaji'
  kana: string
  /** Pilihan: huruf (listen) atau romaji (romaji). */
  options: string[]
  answer: string
}

/** Huruf polos dari huruf bertitik (が → か, ぱ → は). */
export const unmarked = (kana: string) => kana.normalize('NFD')[0]!

/**
 * ±10 soal latihan acak dari 50 huruf bertitik: dengar lalu pilih huruf, atau lihat huruf lalu pilih romaji. Pengecohnya
 * pasangan tanpa titik (ぎ/き) dan huruf bertitik lain di baris yang sama (ば/ぱ).
 */
export function marksLessonQuestions(
  table: KanaTable,
  random: () => number = Math.random,
  count = 10,
  scripts: readonly KanaScript[] = ['hira', 'kata'],
): MarksQuestion[] {
  // ぢ づ ヂ ヅ dibaca sama dengan じ ず, jadi tidak dipakai supaya tiap soal hanya punya satu jawaban.
  const twin = new Set(['ぢ', 'づ', 'ヂ', 'ヅ'])
  const rows = (scripts.length > 0 ? scripts : (['hira', 'kata'] as const)).flatMap((script) =>
    table[script].dakuten.map((row) =>
      row.filter((cell): cell is KanaCell => cell !== null && !twin.has(cell.kana)),
    ),
  )
  const plain = new Map(
    [...table.hira.gojuon, ...table.kata.gojuon]
      .flat()
      .flatMap((cell) => (cell ? [[cell.kana, cell] as const] : [])),
  )
  const pool = rows.flatMap((row) => row.map((cell) => ({ cell, row })))
  const picked: typeof pool = []
  while (picked.length < count && pool.length)
    picked.push(pool.splice(Math.floor(random() * pool.length), 1)[0]!)
  return picked.map(({ cell, row }, index) => {
    const base = plain.get(unmarked(cell.kana))!
    // ば dan パ berbagi huruf polos: pasangan lainnya jadi pengecoh; selain itu huruf lain di baris yang sama.
    const partner = rows
      .flat()
      .find((other) => other !== cell && unmarked(other.kana) === unmarked(cell.kana))
    const neighbours = row.filter((other) => other !== cell)
    const sibling = partner ?? neighbours[Math.floor(random() * neighbours.length)]!
    const kind = index % 2 === 0 ? 'listen' : 'romaji'
    const pick = (entry: KanaCell) => (kind === 'listen' ? entry.kana : entry.romaji)
    const options = [pick(cell), pick(base), pick(sibling)]
    const shift = Math.floor(random() * 3)
    return {
      kind,
      kana: cell.kana,
      options: [...options.slice(shift), ...options.slice(0, shift)],
      answer: pick(cell),
    }
  })
}

export function allKanaGroupsPassed(progress?: KanaProgress): boolean {
  const { passed } = kanaProgress(progress)
  return KANA_GROUPS.every(({ id }) => passed?.[id] === true)
}

export function mergeKanaProgress(
  account: KanaProgress | undefined,
  guest: KanaProgress | undefined,
): KanaProgress | undefined {
  if (guest?.version !== KANA_STAGE_VERSION) return account
  if (account?.version !== KANA_STAGE_VERSION) return guest
  const attempts = { ...account.attempts }
  for (const { id } of KANA_GROUPS) {
    if (guest.attempts?.[id]) attempts[id] = Math.max(attempts[id] ?? 0, guest.attempts[id])
  }
  return {
    ...account,
    passed: { ...account.passed, ...guest.passed },
    attempts,
    choseStart: account.choseStart || guest.choseStart,
    ...(account.marksLesson || guest.marksLesson ? { marksLesson: true as const } : {}),
  }
}

export type KanaQuestion =
  | { group: KanaGroupId; kind: 'read'; answer: string; options: string[] }
  | {
      group: KanaGroupId
      kind: 'listen'
      answer: string
      options: string[]
      script: KanaScript
      meaning: readonly [string, string]
    }
  | {
      group: KanaGroupId
      kind: 'type'
      answer: string
      script: KanaScript
      meaning: readonly [string, string]
    }

export function kanaQuestions(
  groups: readonly KanaGroup[],
  progress?: KanaProgress,
): KanaQuestion[] {
  return groups.flatMap((group) => {
    const attempt = kanaProgress(progress).attempts?.[group.id] ?? 0
    const result: KanaQuestion[] = []
    for (const [slot, bank] of group.banks.entries()) {
      const read = bank[attempt % bank.length]![0]
      const [type, id, en] = bank[(attempt + 1) % bank.length]!
      const options = Array.from({ length: 2 }, (_, i) => bank[(attempt + 1 + i) % bank.length]![0])
      const position =
        (KANA_GROUPS.findIndex((entry) => entry.id === group.id) + attempt + slot + 1) % 3
      options.splice(position, 0, read)
      result.push({ group: group.id, kind: 'read', answer: read, options })
      // Pemula belum lancar keyboard katakana: hanya kata katakana sangat pendek yang diketik, sisanya dengar
      // lalu pilih tulisannya.
      if (group.script === 'kata' && [...type].length > KATA_TYPE_MAX) {
        const choices = Array.from(
          { length: 3 },
          (_, i) => bank[(attempt + 1 + i) % bank.length]![0],
        )
        const at = (position + 1) % 3
        const listen = [...choices.slice(1, 1 + at), type, ...choices.slice(1 + at)]
        result.push({
          group: group.id,
          kind: 'listen',
          answer: type,
          options: listen,
          script: group.script,
          meaning: [id, en],
        })
      } else
        result.push({
          group: group.id,
          kind: 'type',
          answer: type,
          script: group.script,
          meaning: [id, en],
        })
    }
    return result
  })
}

export function kanaAnswerCorrect(question: KanaQuestion, answer: string): boolean {
  if (question.kind !== 'type') return answer === question.answer
  return isTypedCorrect(
    {
      id: question.group,
      type: 'L07',
      prompt: { id: '' },
      script: question.script,
      accept: [question.answer],
      items: [],
    },
    answer,
    { preserveKana: true },
  )
}

export function gradeKanaAttempt(
  current: KanaProgress | undefined,
  groups: readonly KanaGroup[],
  answers: readonly string[],
  rendered?: readonly KanaQuestion[],
): { progress: KanaProgress; missed: KanaGroupId[] } {
  const progress = kanaProgress(current)
  const questions = rendered ?? kanaQuestions(groups, progress)
  if (!questions.length || questions.length !== answers.length)
    return { progress, missed: groups.map((group) => group.id) }
  const missed = Array.from(
    new Set(
      questions.flatMap((question, i) =>
        kanaAnswerCorrect(question, answers[i] ?? '') ? [] : [question.group],
      ),
    ),
  )
  const passed = { ...progress.passed }
  const attempts = { ...progress.attempts }
  for (const group of groups) {
    attempts[group.id] = (attempts[group.id] ?? 0) + 1
    if (!missed.includes(group.id)) passed[group.id] = true
  }
  return { progress: { ...progress, passed, attempts }, missed }
}
