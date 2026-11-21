import { practiceUnits } from '@/domain/practice'
import { buildReviewQuestions } from '@/domain/reviewQuestions'
import { dueItemIds, type SrsItem } from '@/domain/srs'
import { audioService, contentService } from '@/services'
import { course, itemsById } from '@/services/local/contentService'
import { useAsync } from './useAsync'

const EMPTY: string[] = []

export function useDueReview(
  items: Record<string, SrsItem>,
  taught: readonly string[],
  now: number,
) {
  const result = useAsync(async () => {
    const ids = practiceUnits('due', items, itemsById, now, course)
    const units = await Promise.all(ids.map((id) => contentService.getUnit(id)))
    const pool = units.flatMap(
      (unit) =>
        unit?.lessons.flatMap((lesson) =>
          lesson.sessions.flatMap((session) => session.questions),
        ) ?? [],
    )
    const questions = buildReviewQuestions(
      dueItemIds(items, now),
      items,
      itemsById,
      audioService.hasVoice,
      pool,
      taught,
    )
    return { items, taught, now, due: questions.map((question) => question.id.slice(2)) }
  }, [items, taught, now])
  return result.data?.items === items && result.data.taught === taught && result.data.now === now
    ? result.data.due
    : EMPTY
}
