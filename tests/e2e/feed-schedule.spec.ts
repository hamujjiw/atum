import { expect, test } from './base.ts'
import { accountState } from './accounts.ts'
import type { Course } from '../../src/domain/content.ts'
import {
  FEED_COOLDOWN,
  completedFeedLesson,
  feedMilestones,
  feedPromptDue,
  recordFeedMilestones,
  shownFeedPrompt,
} from '../../src/domain/feedAtum.ts'
import { KANA_GROUPS, PAW_KANA_GROUPS } from '../../src/domain/kanaGate.ts'
import { initialState } from '../../src/services/local/store.ts'
import courseJson from '../../content/stages.json' with { type: 'json' }

const course = courseJson as Course
const now = 1_796_000_000_000
const day = 24 * 60 * 60 * 1000
const completed = { completedAt: now, bestAccuracy: 1, sessionsDone: 1, timesCompleted: 1 }

function learner() {
  const state = accountState('new', now - day)
  state.auth = { status: 'linked', provider: 'email', uid: 'learner' }
  state.progress.kana = { version: 1, passed: {} }
  return state
}

test('Feed schedule: first lesson needs an account, in either order; old accounts are not replayed', () => {
  const before = learner()
  const completedLesson = structuredClone(before)
  completedLesson.user!.stats.lessonsCompleted = 1
  completedLesson.user!.settings.feedPrompt = completedFeedLesson()
  const queued = recordFeedMilestones(before, completedLesson, course, now)
  expect(feedPromptDue(queued.user!.settings.feedPrompt, now)).toBe(true)

  const guest = structuredClone(completedLesson)
  guest.auth = { status: 'guest', provider: null }
  expect(recordFeedMilestones(before, guest, course, now)).toBe(guest)
  const linked = recordFeedMilestones(guest, completedLesson, course, now)
  expect(linked.user!.settings.feedPrompt?.handled).toEqual(['first-lesson'])

  expect(recordFeedMilestones(initialState(), completedLesson, course, now)).toBe(completedLesson)
  const oldAccount = structuredClone(completedLesson)
  oldAccount.user!.createdAt -= day
  expect(recordFeedMilestones(guest, oldAccount, course, now)).toBe(oldAccount)
  expect(recordFeedMilestones(queued, queued, course, now + day)).toBe(queued)
})

test('Feed schedule: a daily-goal credit is not a lesson, but a played session is', () => {
  const failedTest = learner()
  failedTest.user!.stats.lessonsCompleted = 1
  expect(feedMilestones(failedTest, course)).not.toContain('first-lesson')
  const played = structuredClone(failedTest)
  played.progress.lessons['paw-01:one'] = {
    ...completed,
    completedAt: null,
    timesCompleted: 0,
    xpEarned: 15,
  }
  played.user!.settings.feedPrompt = completedFeedLesson()
  expect(
    recordFeedMilestones(failedTest, played, course, now).user!.settings.feedPrompt?.handled,
  ).toContain('first-lesson')
})

test('Feed schedule: three kana groups while locked, then kana pass, never failed attempts', () => {
  const before = learner()
  const two = structuredClone(before)
  two.progress.kana!.passed = Object.fromEntries(
    KANA_GROUPS.slice(0, 2).map(({ id }) => [id, true]),
  )
  expect(recordFeedMilestones(before, two, course, now)).toBe(two)
  const three = structuredClone(two)
  three.progress.kana!.passed[KANA_GROUPS[2]!.id] = true
  const queued = recordFeedMilestones(two, three, course, now)
  expect(queued.user!.settings.feedPrompt?.handled).toEqual(['kana-three'])
  expect(feedPromptDue(queued.user!.settings.feedPrompt, now)).toBe(true)

  const passed = structuredClone(queued)
  passed.progress.kana!.passed = Object.fromEntries(PAW_KANA_GROUPS.map(({ id }) => [id, true]))
  expect(
    recordFeedMilestones(queued, passed, course, now).user!.settings.feedPrompt?.handled,
  ).toContain('kana-passed')
  const failed = structuredClone(before)
  failed.progress.kana!.attempts = { 'hira-basic': 10 }
  expect(recordFeedMilestones(before, failed, course, now)).toBe(failed)
  const legacy = structuredClone(before)
  legacy.progress.kana = { version: 1 } as typeof legacy.progress.kana
  expect(feedMilestones(legacy, course)).not.toContain('kana-three')
  expect(recordFeedMilestones(legacy, before, course, now)).toBe(before)
})

test('Feed schedule: Paw 5, city exams and the first seven-day streak are separate achievements', () => {
  const before = learner()
  const partialPaw = structuredClone(before)
  partialPaw.progress.lessons['paw-05:one'] = completed
  expect(recordFeedMilestones(before, partialPaw, course, now)).toBe(partialPaw)
  const paw = structuredClone(partialPaw)
  paw.progress.lessons['paw-05:palm'] = completed
  expect(
    recordFeedMilestones(partialPaw, paw, course, now).user!.settings.feedPrompt?.handled,
  ).toEqual(['paw-five'])

  for (const city of ['fukuoka', 'hiroshima', 'okayama']) {
    const after = structuredClone(before)
    after.progress.units[`paw-${city}-ujian`] = { status: 'completed' }
    const queued = recordFeedMilestones(before, after, course, now)
    expect(queued.user!.settings.feedPrompt?.handled).toEqual([`city:${city}`])
  }
  const streak = structuredClone(before)
  streak.user!.stats.streakLongest = 7
  expect(feedMilestones(streak, course)).toContain('streak-seven')
  const queued = recordFeedMilestones(before, streak, course, now)
  const eight = structuredClone(queued)
  eight.user!.stats.streakLongest = 8
  expect(recordFeedMilestones(queued, eight, course, now + day)).toBe(eight)
})

test('Feed schedule: seven full days between prompts, no backlog, no lifetime opt-out', () => {
  const state = learner()
  state.user!.settings.feedPrompt = shownFeedPrompt({ handled: ['first-lesson'] }, now)
  const after = structuredClone(state)
  after.user!.stats.streakLongest = 7
  const suppressed = recordFeedMilestones(state, after, course, now + FEED_COOLDOWN - 1)
  expect(suppressed.user!.settings.feedPrompt?.handled).toContain('streak-seven')
  expect(feedPromptDue(suppressed.user!.settings.feedPrompt, now + FEED_COOLDOWN)).toBe(false)

  const nextCity = structuredClone(suppressed)
  nextCity.progress.units['paw-fukuoka-ujian'] = { status: 'completed' }
  const queued = recordFeedMilestones(suppressed, nextCity, course, now + FEED_COOLDOWN)
  expect(feedPromptDue(queued.user!.settings.feedPrompt, now + FEED_COOLDOWN)).toBe(true)
  const shown = shownFeedPrompt(queued.user!.settings.feedPrompt, now + FEED_COOLDOWN)
  expect(feedPromptDue(shown, now + 2 * FEED_COOLDOWN)).toBe(false)
  expect(feedPromptDue({ handled: [], pendingAt: now }, now + day)).toBe(false)
  expect(feedPromptDue({ handled: [], pendingAt: now + 1 }, now)).toBe(false)
})
