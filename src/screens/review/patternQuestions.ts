import type { Question } from '@/domain/content'
import {
  particleEntries,
  parseSeen,
  pickParticles,
  pickPractice,
  PRACTICE_SIZE,
  practiceStep,
  restedGroups,
  type PracticeCheck,
  type PracticeEntry,
} from '@/domain/patternPractice'
import { paw01, pawLine } from '@/domain/paw01'
import { paw02, paw02Example } from '@/domain/paw02'
import { loadCoursePaw } from '@/domain/pawCourseLoad'
import type { PawDrill } from '@/domain/pawDrill'
import { canPractice, pawPatternSections } from '@/domain/pawPatterns'
import { localeService } from '@/services/local/localeService'
import { coursePawQuestions, paw01Questions, paw02Questions } from '../lesson/pawQuestions'
import {
  gradeCoursePawTyped,
  gradePaw01Typed,
  gradePaw02Typed,
  loadNearMiss,
  type TypedGrade,
} from '../lesson/typedGrade'
import { particleRows } from './particles'

export interface PracticeSet {
  questions: Question[]
  /** Dicatat di perangkat supaya sesi berikutnya memilih soal lain. */
  ids: string[]
  grade: (id: string, value: string) => TypedGrade
}

interface Entry extends PracticeEntry {
  question: Question
  grade?: (value: string) => TypedGrade
}

const drillSentence = ({ jp, tokens, before, after, choices, answer = 0 }: PawDrill): string => {
  if (jp) return jp
  if (tokens) return tokens.join('')
  const choice = choices?.[answer]
  return typeof choice === 'string' ? `${before ?? ''}${choice}${after ?? ''}` : ''
}

/** Pola yang dilatih satu soal; dialog yang mencampur pola tidak dipakai. */
const single = (patterns: (string | null)[]) =>
  new Set(patterns).size === 1 ? (patterns[0] ?? undefined) : undefined

async function entriesOf(pawId: string, check: PracticeCheck): Promise<Entry[]> {
  const make = (
    pattern: string | undefined,
    question: Question,
    sentence: string,
    grade?: Entry['grade'],
  ): Entry[] => {
    if (!pattern) return []
    const group = `${pawId}:${pattern}`
    const id = `${group}:${question.id}`
    return [{ id, group, type: question.type, sentence, question: { ...question, id }, grade }]
  }

  if (pawId === paw01.id)
    return paw01.steps
      .filter(({ key }) => practiceStep(pawId, key, check))
      .flatMap((step) => {
        const questions = paw01Questions(step)
        return step.exercises.flatMap((entry, at) => {
          const question = questions[at]!
          if (entry.kind === 'drill') return make(entry.trains, question, drillSentence(entry))
          if (entry.kind === 'write')
            return make(
              entry.target === 'deny' ? 'deny' : 'identity',
              question,
              entry.key,
              (value) => gradePaw01Typed(entry, value),
            )
          if (entry.kind === 'match') return []
          return make(
            single(entry.lines.map(({ pattern }) => pattern)),
            question,
            entry.lines.map(pawLine).join(''),
          )
        })
      })

  if (pawId === paw02.id)
    return paw02.steps
      .filter(({ key }) => practiceStep(pawId, key, check))
      .flatMap((step) => {
        const questions = paw02Questions(step)
        return step.exercises.flatMap((entry, at) => {
          const question = questions[at]!
          if (entry.kind === 'drill') return make(entry.trains, question, drillSentence(entry))
          if (entry.kind === 'write')
            return make(entry.target, question, paw02Example(entry), (value) =>
              gradePaw02Typed(entry, value),
            )
          if (entry.kind !== 'read' && entry.kind !== 'listen') return []
          return make(
            single(entry.lines.map(({ pattern }) => pattern)),
            question,
            entry.lines.map(({ jp }) => jp).join(''),
          )
        })
      })

  const paw = await loadCoursePaw(pawId)
  if (!paw) return []
  return paw.steps
    .filter(({ key }) => practiceStep(pawId, key, check))
    .flatMap((step) => {
      const questions = coursePawQuestions(paw, step)
      return step.exercises.flatMap((entry, at) => {
        const question = questions[at]!
        if (entry.kind === 'drill') return make(entry.trains, question, drillSentence(entry))
        if (entry.kind === 'write')
          return make(entry.target, question, entry.example, (value) =>
            gradeCoursePawTyped(paw, entry, value),
          )
        if (entry.kind !== 'read' && entry.kind !== 'listen') return []
        return make(
          single(entry.lines.map(({ pattern }) => pattern)),
          question,
          entry.lines.map(({ jp }) => jp).join(''),
        )
      })
    })
}

const WRONG: TypedGrade = { correct: false }

function setOf(entries: Entry[]): PracticeSet {
  const byId = new Map(entries.map((entry) => [entry.id, entry]))
  return {
    questions: entries.map(({ question }) => question),
    ids: entries.map(({ id }) => id),
    grade: (id, value) => byId.get(id)?.grade?.(value) ?? WRONG,
  }
}

/** Latihan pola satu Paw atau satu kota, hanya dari pola yang sudah dipelajari. */
export async function patternSet(
  where: { paw: string } | { city: string },
  check: PracticeCheck,
  seenValue: string,
): Promise<PracticeSet> {
  const seen = parseSeen(seenValue)
  const patterns = pawPatternSections
    .filter((section) =>
      'paw' in where ? section.pawId === where.paw : section.city === where.city,
    )
    .flatMap((section) => section.patterns)
    .filter((pattern) => canPractice(pattern, check))
  const groups = new Set(
    restedGroups(
      patterns.map(({ id }) => id),
      seen,
    ).slice(0, PRACTICE_SIZE),
  )
  const paws = [...new Set(patterns.filter(({ id }) => groups.has(id)).map(({ pawId }) => pawId))]
  const [entries] = await Promise.all([
    Promise.all(paws.map((pawId) => entriesOf(pawId, check))),
    loadNearMiss(),
  ])
  return setOf(
    pickPractice(
      entries.flat().filter(({ group }) => groups.has(group)),
      seen,
    ),
  )
}

/** Latihan partikel: satu partikel dengan pembandingnya, atau campuran (`null`). */
export function particleSet(
  target: string | null,
  check: PracticeCheck,
  seenValue: string,
): PracticeSet {
  const picked = pickParticles(particleEntries(particleRows, check), target, parseSeen(seenValue))
  return setOf(
    picked.map(({ row, ...entry }) => ({
      ...entry,
      question: {
        id: entry.id,
        items: [],
        type: 'L09',
        prompt: { before: row.before, after: row.after, id: row.meaning[localeService.locale] },
        choices: [row.particle, ...row.wrong],
        answer: row.particle,
      },
    })),
  )
}
