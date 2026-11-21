import { cafeReplaySession } from '@/domain/cafe'
import type { LessonView } from '@/domain/courseView'

const TOE_POSITIONS = [
  { x: 82, y: 94 },
  { x: 141, y: 40 },
  { x: 217, y: 40 },
  { x: 276, y: 94 },
] as const

export const toePosition = (index: number) => TOE_POSITIONS[index] ?? TOE_POSITIONS[0]

export function nextSessionIndex(lesson: LessonView) {
  return lesson.sessionsDone >= lesson.meta.sessions
    ? cafeReplaySession(lesson.meta.id, lesson.meta.sessions)
    : lesson.sessionsDone
}
