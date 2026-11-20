import fukuokaMap from '../../content/migrations/fukuoka-v10.json'
import type { Question } from './content'
import type { LessonProgress } from './progressModel'

const LESSON_INTRO = fukuokaMap.newLessons as Record<string, string[]>

/**
 * Butir yang dikenalkan sesi ini dan harus dianggap baru walau sudah ada di hafalan (SRS), misalnya dari kurikulum
 * Fukuoka lama: butir kenalan pelajaran (tabel migrasi) yang muncul di sesi ini dan belum di sesi pelajaran
 * sebelumnya. Pelajaran yang sudah selesai dimainkan di kurikulum sekarang tidak mengenalkan apa pun lagi;
 * pelajaran yang hanya ditandai selesai oleh migrasi (`fromLegacy`) tetap dikenalkan.
 */
export function freshIntroItems(
  lessonId: string,
  progress: LessonProgress | undefined,
  sessions: readonly { questions: readonly Question[] }[],
  sessionIndex: number,
): ReadonlySet<string> {
  const intro = LESSON_INTRO[lessonId]
  if (!intro || (progress?.completedAt != null && progress.fromLegacy !== true)) return new Set()
  const earlier = new Set(
    sessions.slice(0, sessionIndex).flatMap((s) => s.questions.flatMap((q) => q.items)),
  )
  const here = new Set((sessions[sessionIndex]?.questions ?? []).flatMap((q) => q.items))
  return new Set(intro.filter((id) => here.has(id) && !earlier.has(id)))
}
