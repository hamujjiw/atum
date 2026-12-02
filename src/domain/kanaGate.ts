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

/**
 * Satu-satunya tempat syarat membuka Paw (keputusan pemilik 2 Desember 2026): huruf dasar (gojūon) Hiragana dan
 * Katakana, 46 + 46 = 92 huruf. Tenten/maru, gabungan, dan lainnya menyusul di tab Huruf. Dulu juga tenten/maru
 * (142 huruf, 2813a871).
 */
const PAW_GATE_FAMILIES: readonly Family[] = ['basic']

/** Bagian kana wajib untuk membuka Paw. */
export const PAW_KANA_GROUPS: readonly Group[] = KANA_GROUPS.filter((group) =>
  PAW_GATE_FAMILIES.includes(group.family),
)

/** Semua sel kana yang menjadi syarat membuka Paw (bilah "Menuju Paw" di tab Huruf). */
export function pawGateCells(table: KanaTable, script?: KanaScript): KanaCell[] {
  const scripts: KanaScript[] = script ? [script] : ['hira', 'kata']
  return scripts.flatMap((s) =>
    [
      ...(PAW_GATE_FAMILIES.includes('basic') ? table[s].gojuon : []),
      ...(PAW_GATE_FAMILIES.includes('marks') ? table[s].dakuten : []),
    ]
      .flat()
      .filter((cell): cell is KanaCell => cell !== null),
  )
}

export interface KanaProgress {
  version: typeof KANA_STAGE_VERSION
  passed: Partial<Record<KanaGroupId, true>>
  attempts?: Partial<Record<KanaGroupId, number>>
  choseStart?: true
}

export function kanaProgress(progress?: KanaProgress): KanaProgress {
  return progress?.version === KANA_STAGE_VERSION
    ? progress
    : { version: KANA_STAGE_VERSION, passed: {} }
}

export function kanaPassed(progress?: KanaProgress): boolean {
  const { passed } = kanaProgress(progress)
  return PAW_KANA_GROUPS.every(({ id }) => passed?.[id] === true)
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
): { progress: KanaProgress; missed: KanaGroupId[] } {
  const progress = kanaProgress(current)
  const questions = kanaQuestions(groups, progress)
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
