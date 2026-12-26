import { canBrowsePaw, type AccessCheck } from './access'
import { paw01, pawEvidence, pawLearned, pawLine, pawWords } from './paw01'
import { paw02 } from './paw02'
import { ADDED_PATTERNS } from './pawAdded'
import { pawCourse } from './pawCourse'
import { loadCoursePaw } from './pawCourseLoad'
import { pawCityOf, type PawMapCity } from './pawMap'
import { pawTeaching } from './pawSteps'
import type { PracticeCheck } from './patternPractice'
import type { SrsDoc } from '@/services/types'
import type { ProgressDoc } from './progressModel'

type Text = { id: string; en: string }

export interface PawPattern {
  /** Kunci unik lintas semua Paw, misalnya `paw-03:this`. */
  id: string
  key: string
  pawId: string
  pawNumber: number
  city: PawMapCity
  stepKey: string
  title: string
  reason: Text
}

export interface PawPatternSection {
  pawId: string
  number: number
  city: PawMapCity
  title?: Text
  patterns: PawPattern[]
}

export interface PawPatternExample {
  jp: string
  meaning: Text
}

export interface PawPatternDetail {
  body: Text
  examples: PawPatternExample[]
}

const PAW01_META: Record<'identity' | 'deny', { title: string; reason: Text; stepKey: string }> = {
  identity: {
    title: 'N1 は N2 です',
    reason: {
      id: 'Menyatakan identitas atau sifat (は dibaca わ).',
      en: 'State identity or description (は is read as わ).',
    },
    stepKey: 'one',
  },
  deny: {
    title: 'N1 は N2 じゃないです',
    reason: {
      id: 'Menyatakan bentuk negatif (bukan ...).',
      en: 'Negative form (is not ...).',
    },
    stepKey: 'two',
  },
}

const paw01Section: PawPatternSection = {
  pawId: paw01.id,
  number: 1,
  city: 'fukuoka',
  patterns: (['identity', 'deny'] as const).map((key) => ({
    id: `${paw01.id}:${key}`,
    key,
    pawId: paw01.id,
    pawNumber: 1,
    city: 'fukuoka',
    stepKey: PAW01_META[key].stepKey,
    title: PAW01_META[key].title,
    reason: PAW01_META[key].reason,
  })),
}

const paw02Section: PawPatternSection = {
  pawId: paw02.id,
  number: 2,
  city: 'fukuoka',
  title: paw02.title,
  patterns: paw02.steps.flatMap((step) =>
    step.cards.flatMap((card) =>
      'pattern' in card
        ? [
            {
              id: `${paw02.id}:${card.pattern}`,
              key: card.pattern,
              pawId: paw02.id,
              pawNumber: 2,
              city: 'fukuoka',
              stepKey: step.key,
              title: card.title,
              reason: card.body,
            } satisfies PawPattern,
          ]
        : [],
    ),
  ),
}

function stepOfPattern(
  steps: { key: string; cards: ({ pattern: string } | Record<string, unknown>)[] }[],
  key: string,
): string {
  for (const step of steps) {
    if (step.cards.some((card) => 'pattern' in card && card.pattern === key)) return step.key
  }
  return 'palm'
}

const courseSections: PawPatternSection[] = pawCourse.flatMap((paw) => {
  const entries = Object.entries(paw.patterns ?? {})
  if (entries.length === 0) return []
  const number = Number(paw.id.slice('paw-'.length))
  const city = pawCityOf(paw.id) ?? 'fukuoka'
  return [
    {
      pawId: paw.id,
      number,
      city,
      title: paw.title,
      patterns: entries.map(([key, info]) => ({
        id: `${paw.id}:${key}`,
        key,
        pawId: paw.id,
        pawNumber: number,
        city,
        stepKey: stepOfPattern(paw.steps, key),
        title: info.title,
        reason: info.reason,
      })),
    },
  ]
})

/** Seluruh pola tata bahasa Paw 1 sampai 168 (plus N2 169–264 yang terkunci), urut sesuai peta. */
export const pawPatternSections: PawPatternSection[] = [
  paw01Section,
  paw02Section,
  ...courseSections,
]

/** Pola dianggap sudah dipelajari bila langkah pengenalannya atau telapak Paw-nya sudah tuntas (atau mode admin). */
export function isPatternLearned(
  progress: ProgressDoc,
  pattern: PawPattern,
  allLearned = false,
): boolean {
  if (allLearned) return true
  return Boolean(
    pawEvidence(progress, pattern.stepKey, pattern.pawId) ||
    pawEvidence(progress, 'palm', pattern.pawId),
  )
}

/**
 * Sesi (mulai dari 1) yang mengenalkan sisa pola susulan ke pengguna yang sudah pernah memainkan langkahnya. Null
 * kalau pola ini bukan susulan, langkahnya belum pernah dimainkan, atau semua katanya sudah dikenalkan.
 */
export function addedPatternSession(
  progress: ProgressDoc,
  srs: SrsDoc,
  pattern: PawPattern,
): number | null {
  const words = ADDED_PATTERNS[pattern.id]
  if (!words || pawEvidence(progress, pattern.stepKey, pattern.pawId)?.xpEarned === undefined)
    return null
  const next = pawTeaching.find(
    ({ id, key, items }) =>
      id === pattern.pawId &&
      key === pattern.stepKey &&
      items.some((item) => words.includes(item) && !srs.items[item]),
  )
  return next ? next.session + 1 : null
}

/** Pola yang langkahnya dimainkan sendiri, bukan hanya ditandai selesai oleh tes. */
export function isPatternPlayed(progress: ProgressDoc, pattern: PawPattern): boolean {
  const step = pawEvidence(progress, pattern.stepKey, pattern.pawId)
  return (
    pawLearned(progress, pattern.pawId) ||
    (step !== undefined && (step.xpEarned !== undefined || step.timesCompleted > 1))
  )
}

/** Isi pola boleh dibuka dan dilatih: dipelajari sendiri, atau termasuk paketnya. */
export const ownsPattern = (pattern: PawPattern, check: AccessCheck): boolean =>
  isPatternPlayed(check.progress, pattern) || canBrowsePaw(pattern.pawId, check)

/** Pola yang bisa dilatih: sudah dipelajari, bukan pola susulan yang belum dikenalkan, dan tidak terkunci paket. */
export const canPractice = (pattern: PawPattern, check: PracticeCheck): boolean =>
  isPatternLearned(check.progress, pattern, check.allLearned) &&
  (check.allLearned || addedPatternSession(check.progress, check.srs, pattern) === null) &&
  ownsPattern(pattern, check)

/** Hitungan pola yang sudah dipelajari dan total pola di kota tertentu. */
export function pawPatternCount(
  city: PawMapCity,
  progress: ProgressDoc,
  allLearned = false,
): { learned: number; total: number } {
  const all = pawPatternSections
    .filter((section) => section.city === city)
    .flatMap((section) => section.patterns)
  return {
    learned: all.filter((entry) => isPatternLearned(progress, entry, allLearned)).length,
    total: all.length,
  }
}

/** Muat penjelasan lengkap dan contoh kalimat (dengan teks audio) untuk satu pola. */
export async function loadPatternDetail(pattern: PawPattern): Promise<PawPatternDetail | null> {
  if (pattern.pawId === paw01.id) {
    for (const step of paw01.steps) {
      for (const card of step.cards) {
        if ('pattern' in card && card.pattern === pattern.key) {
          return {
            body: card.body.id || card.body.en ? card.body : pattern.reason,
            // Contoh kartu Paw 1 selalu tentang diri sendiri (topiknya わたし).
            examples: card.examples.map((ex) => {
              const role = pawWords[ex.predicate]!.meaning
              const article = /^[aeiou]/i.test(role.en) ? 'an' : 'a'
              const [idVerb, enVerb] =
                ex.pattern === 'deny' ? ['bukan', 'am not'] : ['adalah', 'am']
              return {
                jp: pawLine(ex),
                meaning: {
                  id: `Saya ${idVerb} ${role.id}.`,
                  en: `I ${enVerb} ${article} ${role.en}.`,
                },
              }
            }),
          }
        }
      }
    }
    return { body: pattern.reason, examples: [] }
  }

  if (pattern.pawId === paw02.id) {
    for (const step of paw02.steps) {
      for (const card of step.cards) {
        if ('pattern' in card && card.pattern === pattern.key) {
          return {
            body: card.body,
            examples: card.examples.map((ex) => ({ jp: ex.jp, meaning: ex.meaning })),
          }
        }
      }
    }
    return { body: pattern.reason, examples: [] }
  }

  const full = await loadCoursePaw(pattern.pawId)
  if (!full) return { body: pattern.reason, examples: [] }
  for (const step of full.steps) {
    for (const card of step.cards) {
      if ('pattern' in card && card.pattern === pattern.key) {
        return {
          body: card.body,
          examples: card.examples.map((ex) => ({ jp: ex.jp, meaning: ex.meaning })),
        }
      }
    }
  }
  return { body: pattern.reason, examples: [] }
}
