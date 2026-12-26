import type { ReactNode } from 'react'
import { FeedbackAnswer } from '@/components/player/FeedbackAnswer'
import { Jp } from '@/components/ui'
import { gradePawWrite, pawCorrection, type PawStep } from '@/domain/paw01'
import { gradePaw02Write, paw02Example, type Paw02Step } from '@/domain/paw02'
import {
  gradeCoursePawWrite,
  normalizePawAnswer,
  particleSlip,
  type CoursePaw,
  type CoursePawStep,
} from '@/domain/pawCourse'
import { katakanaToHiragana } from '@/domain/romaji'
import { kanaOf } from '@/services/local/contentService'
import { localeService } from '@/services/local/localeService'
import { t } from '@/strings'
import { pawRetryReason } from './pawQuestions'

const local = (text: { id: string; en: string }) => text[localeService.locale]

// Penilai hampir benar dan bentuk santai dimuat terpisah saat pelajaran Paw dibuka, jauh sebelum soal ketik pertama.
let nearMiss: typeof import('@/domain/nearMissWrite').isNearMissWrite | undefined
let casual: typeof import('@/domain/casualWrite') | undefined
export const loadNearMiss = async () => {
  const [near, plain] = await Promise.all([
    import('@/domain/nearMissWrite'),
    import('@/domain/casualWrite'),
  ])
  nearMiss = near.isNearMissWrite
  casual = plain
}

export interface TypedGrade {
  correct: boolean
  almost?: boolean
  fragment?: string
  detail?: ReactNode
}
type PawExercise = PawStep['exercises'][number]
type Paw02Exercise = Paw02Step['exercises'][number]
type CoursePawExercise = CoursePawStep['exercises'][number]

export function gradePaw01Typed(entry: PawExercise | undefined, value: string): TypedGrade {
  if (entry?.kind !== 'write') return { correct: false }
  const grade = gradePawWrite(entry, value)
  if (grade.status === 'correct') return { correct: true }
  const fragment =
    'fragment' in grade && /^(?:role|wrongTopic)$/.test(grade.reason) ? grade.fragment : undefined
  const reason = pawRetryReason(grade)
  const example = grade.status === 'retry' ? pawCorrection(entry, value) : undefined
  return {
    correct: false,
    fragment,
    detail: (
      <>
        {reason
          ?.split(/([\p{Script=Hiragana}\p{Script=Katakana}\p{Script=Han}ー]+)/u)
          .map((part, index) => (index % 2 ? <Jp key={index}>{part}</Jp> : part))}
        {example && (
          <>
            {reason && <br />}
            <FeedbackAnswer text={example.jp} />
            {example.roleMeaning && (
              <>
                <br />
                {t.paw01[example.pattern](local(example.roleMeaning))}
              </>
            )}
          </>
        )}
      </>
    ),
  }
}

export function gradePaw02Typed(entry: Paw02Exercise | undefined, value: string): TypedGrade {
  if (entry?.kind !== 'write') return { correct: false }
  const grade = gradePaw02Write(entry, value)
  if (grade === 'correct') return { correct: true }
  return {
    correct: false,
    detail: (
      <>
        {t.paw02.reasons[grade]}
        {grade !== 'clarify' && <FeedbackAnswer text={paw02Example(entry)} />}
      </>
    ),
  }
}

/** Penilaian soal ketik Paw 3 ke atas, sama di pelajaran dan latihan pola. */
export function gradeCoursePawTyped(
  paw: CoursePaw,
  entry: CoursePawExercise | undefined,
  value: string,
): TypedGrade {
  if (entry?.kind !== 'write') return { correct: false }
  const grade = gradeCoursePawWrite(entry, value)
  if (grade === 'correct') return { correct: true }
  if (grade === 'pattern') {
    if (
      casual &&
      Number(paw.id.replace('paw-', '')) >= casual.CASUAL_FROM_PAW &&
      casual.isCasualWrite(entry, value)
    )
      return {
        correct: true,
        detail: (
          <>
            {t.pawCourse.polite}
            <FeedbackAnswer text={entry.example} />
          </>
        ),
      }
    const readings = paw.words
      .filter(({ key }) => entry.words.includes(key))
      .flatMap(({ jp, spellings }) => [jp, ...(spellings ?? [])])
    const hiragana = (text: string) => katakanaToHiragana(kanaOf(text))
    if (nearMiss?.(entry.example, normalizePawAnswer(value), readings, hiragana))
      return {
        correct: true,
        almost: true,
        detail: (
          <>
            {t.pawCourse.almost}
            <FeedbackAnswer text={entry.example} />
          </>
        ),
      }
  }
  return {
    correct: false,
    detail: (
      <>
        {grade === 'clarify'
          ? t.pawCourse.clarify
          : grade === 'particle'
            ? t.pawCourse.particle(particleSlip(entry, value)!)
            : local(paw.patterns[entry.target]!.reason)}
        {grade !== 'clarify' && <FeedbackAnswer text={entry.example} />}
      </>
    ),
  }
}
