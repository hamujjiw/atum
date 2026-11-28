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

/**
 * Posisi gulir peta saat tab Belajar dibuka. `saved` hanya terisi kalau pengguna sendiri menggulir peta sebelum
 * pindah tab; posisi itu dipulihkan selama tidak di dasar peta. Selain itu jari aktif ditaruh di tengah layar
 * kalau belum terlihat penuh (di bawah `top` atau di atas `bottom`), ke atas maupun ke bawah.
 */
export function mapScrollPlan({
  saved,
  max,
  target,
  top,
  bottom,
}: {
  saved: number | null
  max: number
  target: { top: number; bottom: number } | null
  top: number
  bottom: number
}): { restore: number } | 'center' | null {
  if (saved !== null && saved < max - BOTTOM_SLACK) return { restore: saved }
  if (!target) return null
  return target.top < top || target.bottom > bottom ? 'center' : null
}

/** Posisi yang dianggap dasar peta: tidak pernah dipulihkan, karena jari aktif tidak ada di sana. */
const BOTTOM_SLACK = 80
