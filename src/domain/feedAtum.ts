import { citiesOf, cityStages, HIDDEN_CITIES } from './city'
import type { Course } from './content'
import { kanaPassed, kanaProgress, KANA_GROUPS } from './kanaGate'
import { pawEvidence } from './paw01'
import { isPawMapCity, pawCityExamId } from './pawMap'
import type { AppState } from '@/services/types'

export const SAWERIA_URL = 'https://saweria.co/atumpet'
export const FEED_COOLDOWN = 7 * 24 * 60 * 60 * 1000
const PENDING_LIFETIME = 24 * 60 * 60 * 1000

export interface FeedPromptState {
  handled: string[]
  firstLessonDone?: true
  lastShownAt?: number
  pendingAt?: number
}

function promptState(value?: FeedPromptState): FeedPromptState {
  const timestamp = (value: unknown) =>
    typeof value === 'number' && Number.isFinite(value) && value > 0 ? value : undefined
  return {
    handled: Array.isArray(value?.handled)
      ? value.handled.filter((id): id is string => typeof id === 'string')
      : [],
    firstLessonDone: value?.firstLessonDone === true ? true : undefined,
    lastShownAt: timestamp(value?.lastShownAt),
    pendingAt: timestamp(value?.pendingAt),
  }
}

export function feedMilestones(state: AppState, course: Course): string[] {
  const { user, progress, auth } = state
  if (!user) return []
  const milestones: string[] = []
  // A played lesson has explicit evidence; goal credits and placement/replay records are ambiguous.
  const studiedLesson =
    user.settings.feedPrompt?.firstLessonDone === true || Boolean(user.badges['langkah-pertama'])
  if (auth.status === 'linked' && studiedLesson) milestones.push('first-lesson')
  if (kanaPassed(progress.kana)) milestones.push('kana-passed')
  else if (
    KANA_GROUPS.filter(({ id }) => kanaProgress(progress.kana).passed?.[id] === true).length >= 3
  )
    milestones.push('kana-three')
  if (pawEvidence(progress, 'palm', 'paw-05')) milestones.push('paw-five')
  for (const city of citiesOf(course)) {
    if (HIDDEN_CITIES.includes(city.id)) continue
    const stages = cityStages(course, city.id)
    const complete = isPawMapCity(city.id)
      ? progress.units[pawCityExamId(city.id)]?.status === 'completed'
      : stages.length > 0 &&
        stages.every((stage) => stage.exam && progress.units[stage.exam.id]?.status === 'completed')
    if (complete) milestones.push(`city:${city.id}`)
  }
  if (user.stats.streakLongest >= 7) milestones.push('streak-seven')
  return milestones
}

/** Only new achievements queue a prompt. Signing in never replays an old account's milestones. */
export function recordFeedMilestones(
  previous: AppState,
  next: AppState,
  course: Course,
  now: number,
): AppState {
  if (!previous.user || !next.user || next.auth.status !== 'linked') return next
  if (
    previous.auth.status === 'signedOut' ||
    previous.user.createdAt !== next.user.createdAt ||
    (previous.auth.status === 'linked' && previous.auth.uid !== next.auth.uid)
  )
    return next
  const before = new Set(feedMilestones(previous, course))
  const saved = promptState(next.user.settings.feedPrompt)
  const reached = feedMilestones(next, course).filter(
    (id) => !before.has(id) && !saved.handled.includes(id),
  )
  if (!reached.length) return next
  return {
    ...next,
    user: {
      ...next.user,
      settings: {
        ...next.user.settings,
        feedPrompt: {
          ...saved,
          handled: [...saved.handled, ...reached],
          // Milestones inside the cooldown are skipped, not queued as a later advertisement.
          pendingAt:
            saved.lastShownAt === undefined || now - saved.lastShownAt >= FEED_COOLDOWN
              ? now
              : undefined,
        },
      },
    },
  }
}

export function feedPromptDue(value: FeedPromptState | undefined, now: number): boolean {
  const saved = promptState(value)
  return (
    saved.pendingAt !== undefined &&
    now >= saved.pendingAt &&
    now - saved.pendingAt < PENDING_LIFETIME &&
    (saved.lastShownAt === undefined || now - saved.lastShownAt >= FEED_COOLDOWN)
  )
}

export function shownFeedPrompt(value: FeedPromptState | undefined, now: number): FeedPromptState {
  return { ...promptState(value), lastShownAt: now, pendingAt: undefined }
}

export function completedFeedLesson(value?: FeedPromptState): FeedPromptState {
  return { ...promptState(value), firstLessonDone: true }
}
