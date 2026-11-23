import { isTypedCorrect } from './answers'
import { findUnit } from './courseView'
import { HOUR } from './dates'
import type { Course } from './content'
import type { ProgressDoc } from './progressModel'
import { pawMapDone } from './pawMap'

export const CAFE_UNIT = 'f-u5'
export const CAFE_LESSON = 'f-u5-l4'
export const CAFE_PATH = '/ngobrol/kafe'
export const CAFE_CHECK_PATH = `${CAFE_PATH}?cek=1`
export const CAFE_DELAY = 7 * 24 * HOUR
export type CafeAttempt = 'practice' | 'delayed'

export const cafeKey = (attempt: CafeAttempt) => `kafe-${CAFE_UNIT}-${attempt}`

export const cafeReplaySession = (lessonId: string, total: number) =>
  lessonId === CAFE_LESSON ? total - 1 : 0

export function cafeAvailable(course: Course, progress: ProgressDoc) {
  if (pawMapDone(progress)) return true
  const lesson = findUnit(course, CAFE_UNIT)?.lessons.at(-1)
  if (!lesson) return false
  const done = progress.lessons[lesson.id]
  return done?.cafePrepared === true && done.sessionsDone >= lesson.sessions
}

export function cafeDueAt(progress: ProgressDoc): number | null {
  const practicedAt = progress.lessons[cafeKey('practice')]?.completedAt
  return practicedAt == null ? null : practicedAt + CAFE_DELAY
}

export function cafeCheckReady(progress: ProgressDoc, now: number) {
  const dueAt = cafeDueAt(progress)
  return dueAt !== null && now >= dueAt && !progress.lessons[cafeKey('delayed')]
}

const drinkInputSpellings: Partial<Record<string, string[]>> = {
  おちゃ: ['お茶'],
  みず: ['おみず', 'お水'],
}

export function isDrinkOrder(typed: string, drink: { jp: string; kana?: string; kanji?: string }) {
  const accept = [drink.jp, drink.kana, drink.kanji, ...(drinkInputSpellings[drink.jp] ?? [])]
    .filter((name) => name !== undefined)
    .flatMap((name) =>
      ['', 'すみません'].flatMap((prefix) =>
        [
          'をください',
          'ください',
          'おねがいします',
          'をおねがいします',
          'お願いします',
          'をお願いします',
        ].map((ending) => `${prefix}${name}${ending}`),
      ),
    )
  return isTypedCorrect(
    {
      id: 'drink-order',
      type: 'L07',
      prompt: { id: '' },
      accept,
      items: [],
      scriptInsensitive: true,
    },
    typed.replace(/[,、，]/gu, ''),
  )
}
