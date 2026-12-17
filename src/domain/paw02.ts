import type { PawDrill, PawSession } from './pawDrill'
import data from '../../content/paw-02.json' with { type: 'json' }
import { paw01, pawEvidence, pawWordId } from './paw01'
import type { ProgressDoc } from './progressModel'
import { katakanaToHiragana, toKana } from './romaji'

type Text = { id: string; en: string }
type Pattern = 'ask' | 'relation' | 'also'
type Word = (typeof paw01.words)[number]
type Line = { pattern: Pattern; words: string[]; jp: string; meaning: Text }
type Carrier = { char: string; word: string; jp: string; reading: string }
type Card =
  | { words: string[] }
  | { carrier: string }
  | { pattern: Pattern; title: string; body: Text; examples: Line[] }
export type Paw02Write = {
  key: string
  kind: 'write'
  target: Pattern
  subject: string | null
  predicate: string
  prompt: Text
  context?: Line
  cue?: Text
}
type Exercise =
  | Paw02Write
  | { key: string; kind: 'match'; words: string[] }
  | { key: string; kind: 'carrier'; target: string }
  | { key: string; kind: 'read' | 'listen'; lines: Line[]; choices: Line[][]; focus?: 'first' }
  | PawDrill
export type Paw02Step = {
  key: string
  title: Text
  cards: Card[]
  exercises: Exercise[]
  sessions?: PawSession<Card>[]
}

export const paw02 = data as {
  id: string
  title: Text
  carriers: Carrier[]
  words: Word[]
  steps: Paw02Step[]
}
export const paw02Words = Object.fromEntries(
  [...paw01.words, ...paw02.words].map((word) => [word.key, word]),
)
const newKeys = new Set(paw02.words.map(({ key }) => key))
export const paw02WordId = (key: string) =>
  newKeys.has(key) ? `vocab:${paw02.id}:${key}` : pawWordId(key)
export const paw02Carriers = Object.fromEntries(paw02.carriers.map((c) => [c.word, c]))
export const paw02Ready = (progress: ProgressDoc) => Boolean(pawEvidence(progress, 'palm'))
export const paw02StepItemIds = (step: Paw02Step) =>
  step.cards.flatMap((card) => {
    if ('words' in card) return card.words.map(paw02WordId)
    if ('carrier' in card) return [`kanji:${paw02Carriers[card.carrier]!.char}`]
    return []
  })

const japanese = /^[\p{Script=Hiragana}\p{Script=Katakana}\p{Script=Han}々ー・]+$/u
const normalize = (text: string) =>
  katakanaToHiragana(toKana(text.normalize('NFKC'), { final: true })).replace(/[\s、,]/g, '')
const spellings: Readonly<Record<string, readonly string[]>> = {
  self: ['私', '僕', '俺', 'わたくし', 'ぼく', 'おれ', 'あたし'],
  friend: ['友達', '友だち'],
  student: ['学生', '大学生', 'だいがくせい'],
  teacher: ['先生', '教師', 'きょうし'],
  'older-sister': ['姉'],
  'younger-sister': ['妹'],
  'younger-brother': ['弟'],
}

function isWord(value: string, key: string) {
  return [paw02Words[key]?.jp, ...(spellings[key] ?? [])].some((entry) => entry === value)
}

type Paw02Grade = 'correct' | 'ask' | 'relation' | 'also' | 'role' | 'clarify'

export function gradePaw02Write(question: Paw02Write, value: string): Paw02Grade {
  const [clause, ...extra] = normalize(value)
    .split(/[。.!！？?]+/u)
    .filter(Boolean)
  if (!clause || extra.length || !japanese.test(clause)) return 'clarify'
  const { target, subject, predicate } = question
  const ending = target === 'ask' ? 'ですか' : 'です'
  if (!clause.endsWith(ending)) return target
  const particle = target === 'also' ? 'も' : target === 'relation' ? 'の' : 'は'
  const body = clause.slice(0, -ending.length)
  // Explicit subjects are optional in an identity question; a name before は is optional
  // when introducing a relationship. The owner of a relationship still has to be present.
  const phrase = target === 'relation' ? body.replace(/^.+?は(?=.+の)/u, '') : body
  const at = phrase.lastIndexOf(particle)
  if (at === -1 && target !== 'ask') return target
  const noun = phrase.slice(at + 1)
  const owner = at === -1 ? '' : phrase.slice(0, at)
  const possessive = target === 'also' && subject === 'friend' ? owner.indexOf('の') : -1
  const subjectNoun =
    possessive > 0 && isWord(owner.slice(0, possessive), 'self')
      ? owner.slice(possessive + 1)
      : owner
  const matchingSubject = subject
    ? isWord(subjectNoun, subject)
    : owner !== 'わたし' && !isWord(owner, 'self')
  if (!matchingSubject) return target
  return isWord(noun, predicate) ? 'correct' : 'role'
}

export function paw02Example({ target, subject, predicate }: Paw02Write) {
  const prefix = subject ? paw02Words[subject]!.jp : ''
  const suffix = paw02Words[predicate]!.jp
  if (target === 'ask') return `${suffix}ですか`
  return `${prefix}${target === 'relation' ? 'の' : 'も'}${suffix}です`
}
