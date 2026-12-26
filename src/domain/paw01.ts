import type { PawDrill, PawSession } from './pawDrill'
import data from '../../content/paw-01.json' with { type: 'json' }
import { localDate } from './dates'
import type { ProgressDoc } from './progressModel'
import { katakanaToHiragana, toKana } from './romaji'

type Text = { id: string; en: string }
type Pattern = 'identity' | 'deny'
type Line = { pattern: Pattern; topic: string; predicate: string }
type Card = { words: string[] } | { pattern: Pattern; body: Text; examples: Line[] }

export type Write = {
  key: string
  kind: 'write'
  target: 'introduce' | 'topic' | 'deny'
  prompt: Text
  role?: string
  /** Kata yang diucapkan kucing sebelum dibalas. Bukan kalimat sepola: itu terbaca sebagai contoh untuk disalin. */
  npc?: string
}

export type Exercise =
  | Write
  | { key: string; kind: 'match'; words: string[] }
  | { key: string; kind: 'read' | 'listen'; lines: Line[]; choices: Line[][]; answer: number }
  | PawDrill

export type PawStep = {
  key: string
  title: Text
  cards: Card[]
  exercises: Exercise[]
  sessions?: PawSession<Card>[]
}

export const paw01 = data as {
  id: string
  words: { key: string; jp: string; meaning: Text }[]
  patterns: Record<Pattern, { topic: string; ending: string }>
  steps: PawStep[]
}
export const pawWords = Object.fromEntries(paw01.words.map((word) => [word.key, word]))
export const pawStepId = (key: string, id = paw01.id) => `${id}:${key}`
export const pawWordId = (key: string) => `vocab:${paw01.id}:${key}`

export const pawStepWordIds = (step: PawStep) =>
  step.cards.flatMap((card) => ('words' in card ? card.words.map(pawWordId) : []))

export function pawLine({ pattern, topic, predicate }: Line): string {
  const { topic: particle, ending } = paw01.patterns[pattern]
  return `${pawWords[topic]?.jp}${particle}${pawWords[predicate]?.jp}${ending}`
}

/** Bukti langkah Paw selesai: waktu selesai baru diisi setelah sesi terakhirnya. */
export function pawEvidence(progress: ProgressDoc, step: string, id = paw01.id) {
  const evidence = progress.lessons[pawStepId(step, id)]
  return evidence?.completedAt != null ? evidence : undefined
}

/**
 * Paw yang telapaknya benar-benar dikerjakan, bukan hanya ditandai selesai oleh tes. Langkah yang dimainkan selalu
 * mencatat `xpEarned`; mengulang telapak Paw yang ditandai menambah `timesCompleted`.
 */
export function pawLearned(progress: ProgressDoc, id: string): boolean {
  const palm = pawEvidence(progress, 'palm', id)
  return palm !== undefined && (palm.xpEarned !== undefined || palm.timesCompleted > 1)
}

/** Jumlah sesi langkah Paw yang sudah dimainkan; langkah yang selesai dihitung semua sesinya. */
export function pawSessionsDone(progress: ProgressDoc, step: string, id = paw01.id) {
  const evidence = progress.lessons[pawStepId(step, id)]
  return evidence?.completedAt != null ? Infinity : (evidence?.sessionsDone ?? 0)
}

export function pawReviewReady(progress: ProgressDoc, today = localDate(), id = paw01.id): boolean {
  const palm = pawEvidence(progress, 'palm', id)
  return palm?.completedAt != null && today > localDate(palm.completedAt)
}

export type PawGrade =
  | { status: 'correct' }
  | {
      status: 'retry'
      reason: 'particle' | 'negative' | 'affirmative' | 'topic' | 'role' | 'ending'
      fragment?: string
    }
  | { status: 'retry'; reason: 'wrongTopic'; fragment: string }
  | { status: 'clarify'; reason: 'clarify' }

const self = /^(?:わたし|わたくし|あたし|ぼく|おれ|私|僕|俺)/
const secondPerson = /^(?:あなた|貴方|貴女|貴男|きみ|君|おまえ|お前)(?=は)/
const japanese = /^[\p{Script=Hiragana}\p{Script=Katakana}\p{Script=Han}々ー・]+$/u
const pawKana = /^[\p{Script=Hiragana}\p{Script=Katakana}ー・]+$/u
const roles: Record<string, readonly string[]> = {
  student: ['がくせい', '学生', 'だいがくせい', '大学生'],
  teacher: ['せんせい', '先生', 'きょうし', '教師'],
  pupil: ['せいと', '生徒'],
  exchange: ['りゅうがくせい', '留学生'],
  japanese: ['にほんじん', '日本人'],
  indonesian: ['いんどねしあじん', 'いんどねしあ人'],
}

const knownRole = (noun: string) =>
  Object.keys(roles).find((role) => roles[role]?.includes(katakanaToHiragana(noun)))

/** Kata Paw dari peran yang diketik pengguna, untuk menjelaskan kenapa bukan itu yang diminta. */
export const pawRoleWord = (noun: string) => pawWords[knownRole(noun) ?? '']

const isPredicate = (text: string) =>
  japanese.test(text) && !/(?:です|じゃない|ます|から|でした|せん)$/.test(text)

function splitSentence(text: string) {
  const end = text.match(/(じゃないです|です)$/)?.[0]
  if (!end) return null
  const noun = text.slice(0, -end.length)
  const other = katakanaToHiragana(noun).match(secondPerson)?.[0]
  const otherTopic = other && noun.slice(0, other.length)
  const topic = otherTopic ?? noun.match(self)?.[0]
  const particle = topic ? noun[topic.length] : undefined
  const predicate = topic ? noun.slice(topic.length + 1) : noun
  return { end, topic, otherTopic, particle, predicate }
}

function pawClauses(value: string) {
  return toKana(value.normalize('NFKC'), { final: true })
    .replace(/[\s、,]/g, '')
    .split(/[。.!?？！]+/)
    .filter((part) => part && part !== 'こんにちは' && part !== 'はじめまして')
}

export function pawCorrection(question: Write, value: string) {
  const parsed = splitSentence(pawClauses(value)[0] ?? '')
  const givenRole = parsed && knownRole(parsed.predicate)
  const role = question.role ?? givenRole
  const word = role ? pawWords[role] : undefined
  if (!word && !(parsed?.otherTopic && isPredicate(parsed.predicate))) return undefined

  const pattern: Pattern = question.target === 'deny' ? 'deny' : 'identity'
  const predicate = word?.jp ?? parsed?.predicate
  if (!predicate) return undefined
  if (!pawKana.test(predicate)) return undefined
  const topic = parsed?.topic || question.target === 'topic' ? pawWords.self!.jp : undefined
  const { topic: particle, ending } = paw01.patterns[pattern]
  const jp = `${topic ? topic + particle : ''}${predicate}${ending}`
  return { jp, pattern, roleMeaning: word ? word.meaning : undefined }
}

export function gradePawWrite(question: Write, value: string): PawGrade {
  const clauses = pawClauses(value)
  const parsed = splitSentence(clauses[0] ?? '')
  if (!parsed) return { status: 'retry', reason: 'ending' }
  const { end, topic, otherTopic, particle, predicate } = parsed
  if (topic && particle === 'わ') return { status: 'retry', reason: 'particle', fragment: 'わ' }
  if (question.target === 'deny' && end !== 'じゃないです')
    return { status: 'retry', reason: 'negative', fragment: end }
  if (question.target !== 'deny' && end !== 'です')
    return { status: 'retry', reason: 'affirmative', fragment: end }
  if (question.target === 'topic' && !topic)
    return japanese.test(predicate) && !/[はがもの]/.test(predicate)
      ? { status: 'retry', reason: 'topic' }
      : { status: 'clarify', reason: 'clarify' }
  if (
    (topic && particle !== 'は') ||
    !isPredicate(predicate) ||
    (!topic && /.+は/.test(predicate) && knownRole(predicate.split('は').at(-1) ?? ''))
  )
    return { status: 'clarify', reason: 'clarify' }
  if (otherTopic) return { status: 'retry', reason: 'wrongTopic', fragment: otherTopic }

  const role = knownRole(predicate)
  if (question.role && question.role !== role)
    return role
      ? { status: 'retry', reason: 'role', fragment: predicate }
      : { status: 'clarify', reason: 'clarify' }

  for (const clause of clauses.slice(1)) {
    const extra = splitSentence(clause)
    if (
      extra &&
      !extra.otherTopic &&
      extra.end !== end &&
      (extra.predicate === predicate || (role !== undefined && knownRole(extra.predicate) === role))
    )
      return { status: 'clarify', reason: 'clarify' }
  }
  return { status: 'correct' }
}
