import { citiesOf, cityStages, HIDDEN_CITIES } from './city'
import type { Course } from './content'
import { kanaPassed } from './kanaGate'
import { pawEvidence } from './paw01'
import { isPawMapCity, pawCityExamId, pawsOfCity } from './pawMap'
import type { AppState } from '@/services/types'
import kanaJson from '../../content/kana.json' with { type: 'json' }

export const SAWERIA_URL = 'https://saweria.co/atumpet'
export const FEED_COOLDOWN = 7 * 24 * 60 * 60 * 1000
const SIMULATION_MILESTONE_LEVELS = ['n5', 'n4', 'n3', 'n2'] as const
const PENDING_LIFETIME = 24 * 60 * 60 * 1000
const KANA_ROWS = [kanaJson.hira, kanaJson.kata].flatMap((table) =>
  [...table.gojuon, ...table.dakuten, ...table.yoon].map((row) =>
    row.filter((cell) => cell !== null),
  ),
)

function learnedKanaRows(state: AppState) {
  return KANA_ROWS.filter(
    (row) => row.length > 0 && row.every((cell) => (state.srs.items[cell.id]?.lvl ?? 0) > 0),
  )
}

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
  if (auth.status !== 'signedOut' && studiedLesson) milestones.push('first-lesson')
  if (kanaPassed(progress.kana)) milestones.push('kana-passed')
  else if (learnedKanaRows(state).length >= 3) milestones.push('kana-three')
  if (pawEvidence(progress, 'palm', 'paw-05')) milestones.push('paw-five')
  for (const city of citiesOf(course)) {
    if (HIDDEN_CITIES.includes(city.id)) continue
    if (isPawMapCity(city.id)) {
      const midpoint = [...pawsOfCity(city.id)].sort(
        (a, b) => Number(a.id.slice('paw-'.length)) - Number(b.id.slice('paw-'.length)),
      )[11]
      if (midpoint && pawEvidence(progress, 'palm', midpoint.id)) {
        milestones.push(`half-city:${city.id}`)
      }
    }
    const stages = cityStages(course, city.id)
    const complete = isPawMapCity(city.id)
      ? progress.units[pawCityExamId(city.id)]?.status === 'completed'
      : stages.length > 0 &&
        stages.every((stage) => stage.exam && progress.units[stage.exam.id]?.status === 'completed')
    if (complete) milestones.push(`city:${city.id}`)
  }
  for (const level of SIMULATION_MILESTONE_LEVELS) {
    if (progress.units[`jlpt-${level}`]?.status === 'completed') {
      milestones.push(`sim:${level}`)
    }
  }
  if (user.stats.streakLongest >= 7) milestones.push('streak-seven')
  if (user.stats.streakLongest >= 14) milestones.push('streak-fourteen')
  if (user.stats.streakLongest >= 30) milestones.push('streak-thirty')
  return milestones
}

/** Only new achievements queue a prompt. Signing in never replays an old account's milestones. */
export function recordFeedMilestones(
  previous: AppState,
  next: AppState,
  course: Course,
  now: number,
): AppState {
  if (!previous.user || !next.user || next.auth.status === 'signedOut') return next
  if (
    previous.auth.status === 'signedOut' ||
    previous.user.createdAt !== next.user.createdAt ||
    (previous.auth.status === 'linked' && previous.auth.uid !== next.auth.uid)
  )
    return next
  const before = new Set(feedMilestones(previous, course))
  const saved = promptState(next.user.settings.feedPrompt)
  const linkedFromGuest = previous.auth.status === 'guest' && next.auth.status === 'linked'
  const reached = feedMilestones(next, course).filter(
    (id) =>
      !saved.handled.includes(id) &&
      (!before.has(id) || (linkedFromGuest && id === 'first-lesson')),
  )
  return queueMilestones(next, reached, now)
}

function queueMilestones(next: AppState, reached: string[], now: number): AppState {
  if (!next.user || !reached.length) return next
  const saved = promptState(next.user.settings.feedPrompt)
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
              ? feedPromptDue(saved, now)
                ? saved.pendingAt
                : now
              : undefined,
        },
      },
    },
  }
}

/** Recover the reported guest's missed invitation, without replaying remote account history. */
export function recoverGuestKanaPrompt(state: AppState, now: number): AppState {
  if (
    state.auth.status !== 'guest' ||
    !state.user ||
    kanaPassed(state.progress.kana) ||
    promptState(state.user.settings.feedPrompt).handled.includes('kana-three')
  )
    return state
  const reachedAt = learnedKanaRows(state)
    .map((row) => {
      // Only untouched items retain their first-study time. Unknown rows count as old,
      // rather than disappearing and letting a later review revive this milestone.
      const untouched = row
        .map((cell) => state.srs.items[cell.id]!)
        .filter((item) => item.lvl === 1 && item.ok === 0 && item.ng === 0)
      return Math.max(0, ...untouched.map((item) => item.last))
    })
    .sort((a, b) => a - b)[2]
  // Use the study time, not page-open time, so an old guest's achievement still expires.
  if (
    reachedAt === undefined ||
    !Number.isFinite(reachedAt) ||
    reachedAt <= 0 ||
    reachedAt > now ||
    now - reachedAt >= PENDING_LIFETIME
  )
    return state
  return queueMilestones(state, ['kana-three'], reachedAt)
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
