import data from '../../content/paw-02.json' with { type: 'json' }
import { paw01, pawEvidence, pawWordId } from './paw01'
import type { ProgressDoc } from './progressModel'
import { katakanaToHiragana } from './romaji'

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
export type Paw02Step = { key: string; title: Text; cards: Card[]; exercises: Exercise[] }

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
  katakanaToHiragana(text.normalize('NFKC')).replace(/[\s、,]/g, '')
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
  const clauses = normalize(value)
    .split(/[。.!！？?]+/u)
    .filter(Boolean)
  if (!clauses.length || clauses.some((clause) => !japanese.test(clause))) return 'clarify'
  const { target, subject, predicate } = question
  const ending = target === 'ask' ? 'ですか' : 'です'
  const particle = target === 'also' ? 'も' : target === 'relation' ? 'の' : 'は'
  const parsed = clauses.flatMap((clause) => {
    if (!clause.endsWith(ending)) return []
    const body = clause.slice(0, -ending.length)
    // Explicit subjects are optional in an identity question; a name before は is optional
    // when introducing a relationship. The owner of a relationship still has to be present.
    const phrase = target === 'relation' ? body.replace(/^.+?は(?=.+の)/u, '') : body
    const at = phrase.lastIndexOf(particle)
    if (at === -1) return target === 'ask' ? [{ noun: phrase, owner: '' }] : []
    return [{ noun: phrase.slice(at + 1), owner: phrase.slice(0, at) }]
  })
  const matchingSubject = parsed.filter(({ owner }) =>
    subject
      ? isWord(owner, subject) ||
        (target === 'also' &&
          owner.lastIndexOf('の') > 0 &&
          isWord(owner.slice(owner.lastIndexOf('の') + 1), subject))
      : owner !== 'わたし' && !isWord(owner, 'self'),
  )
  if (clauses.length > 1 && matchingSubject.length > 1) return 'clarify'
  if (matchingSubject.some(({ noun }) => isWord(noun, predicate))) return 'correct'
  if (matchingSubject.length) return 'role'
  return target
}

export function paw02Example({ target, subject, predicate }: Paw02Write) {
  const prefix = subject ? paw02Words[subject]!.jp : ''
  const suffix = paw02Words[predicate]!.jp
  if (target === 'ask') return `${suffix}ですか`
  return `${prefix}${target === 'relation' ? 'の' : 'も'}${suffix}です`
}
