import { expect, test } from './base.ts'
import { accountState } from './accounts.ts'
import type { Course } from '../../src/domain/content.ts'
import {
  FEED_COOLDOWN,
  completedFeedLesson,
  feedMilestones,
  feedPromptDue,
  recordFeedMilestones,
  recoverGuestKanaPrompt,
  shownFeedPrompt,
} from '../../src/domain/feedAtum.ts'
import { KANA_GROUPS, PAW_KANA_GROUPS } from '../../src/domain/kanaGate.ts'
import { initialState } from '../../src/services/local/store.ts'
import courseJson from '../../content/stages.json' with { type: 'json' }
import kanaJson from '../../content/kana.json' with { type: 'json' }
import { applyAnswers, newSrsItem } from '../../src/domain/srs.ts'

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

function learnedRows(count: number, at = now) {
  const state = learner()
  for (const cell of kanaJson.hira.gojuon.slice(0, count).flat()) {
    if (cell) state.srs.items[cell.id] = newSrsItem(at)
  }
  return state
}

test('Feed schedule: first lesson fires once for guests and accounts; old accounts are not replayed', () => {
  const before = learner()
  const completedLesson = structuredClone(before)
  completedLesson.user!.stats.lessonsCompleted = 1
  completedLesson.user!.settings.feedPrompt = completedFeedLesson()
  const queued = recordFeedMilestones(before, completedLesson, course, now)
  expect(queued.user!.settings.feedPrompt?.handled).toEqual(['first-lesson'])
  expect(feedPromptDue(queued.user!.settings.feedPrompt, now)).toBe(true)

  const guestBefore = structuredClone(before)
  guestBefore.auth = { status: 'guest', provider: null }
  const guestDone = structuredClone(completedLesson)
  guestDone.auth = { status: 'guest', provider: null }
  const guestQueued = recordFeedMilestones(guestBefore, guestDone, course, now)
  expect(guestQueued.user!.settings.feedPrompt?.handled).toEqual(['first-lesson'])
  expect(feedPromptDue(guestQueued.user!.settings.feedPrompt, now)).toBe(true)

  // Linking to a new account after first-lesson was already handled does not re-queue it.
  const guestShown = structuredClone(guestQueued)
  guestShown.user!.settings.feedPrompt = shownFeedPrompt(guestShown.user!.settings.feedPrompt, now)
  const linked = structuredClone(guestShown)
  linked.auth = { status: 'linked', provider: 'email', uid: 'learner' }
  expect(recordFeedMilestones(guestShown, linked, course, now)).toBe(linked)

  // A guest who finished a lesson before this release (no handled entry yet) gets queued once on signup.
  const legacyGuest = structuredClone(guestDone)
  const legacyLinked = structuredClone(completedLesson)
  const legacyQueued = recordFeedMilestones(legacyGuest, legacyLinked, course, now)
  expect(legacyQueued.user!.settings.feedPrompt?.handled).toEqual(['first-lesson'])
  expect(feedPromptDue(legacyQueued.user!.settings.feedPrompt, now)).toBe(true)

  // The same pre-release transition still obeys cooldown and keeps an already-pending timestamp intact.
  const legacyCooldownGuest = structuredClone(legacyGuest)
  legacyCooldownGuest.user!.settings.feedPrompt = {
    handled: ['kana-three'],
    firstLessonDone: true,
    lastShownAt: now - day,
  }
  const legacyCooldownLinked = structuredClone(legacyCooldownGuest)
  legacyCooldownLinked.auth = { status: 'linked', provider: 'email', uid: 'learner' }
  const suppressed = recordFeedMilestones(legacyCooldownGuest, legacyCooldownLinked, course, now)
  expect(suppressed.user!.settings.feedPrompt?.handled).toEqual(['kana-three', 'first-lesson'])
  expect(suppressed.user!.settings.feedPrompt?.pendingAt).toBeUndefined()

  const legacyPendingGuest = structuredClone(legacyGuest)
  const pendingAt = now - 60_000
  legacyPendingGuest.user!.settings.feedPrompt = {
    handled: ['kana-three'],
    firstLessonDone: true,
    pendingAt,
  }
  const legacyPendingLinked = structuredClone(legacyPendingGuest)
  legacyPendingLinked.auth = { status: 'linked', provider: 'email', uid: 'learner' }
  const preserved = recordFeedMilestones(legacyPendingGuest, legacyPendingLinked, course, now)
  expect(preserved.user!.settings.feedPrompt?.handled).toEqual(['kana-three', 'first-lesson'])
  expect(preserved.user!.settings.feedPrompt?.pendingAt).toBe(pendingAt)

  expect(recordFeedMilestones(initialState(), completedLesson, course, now)).toBe(completedLesson)
  const oldAccount = structuredClone(completedLesson)
  oldAccount.user!.createdAt -= day
  expect(recordFeedMilestones(guestBefore, oldAccount, course, now)).toBe(oldAccount)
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

test('Feed schedule: three learned kana rows while locked, for guests and accounts', () => {
  for (const status of ['guest', 'linked'] as const) {
    const two = learnedRows(2)
    const three = learnedRows(3)
    two.auth = three.auth = { status, provider: null }
    expect(feedMilestones(two, course)).not.toContain('kana-three')
    const partial = structuredClone(three)
    delete partial.srs.items['kana:hira:so']
    expect(feedMilestones(partial, course)).not.toContain('kana-three')
    const unlearned = structuredClone(three)
    unlearned.srs.items['kana:hira:so']!.lvl = 0
    expect(feedMilestones(unlearned, course)).not.toContain('kana-three')
    const queued = recordFeedMilestones(two, three, course, now)
    expect(queued.user!.settings.feedPrompt?.handled).toEqual(['kana-three'])
    expect(feedPromptDue(queued.user!.settings.feedPrompt, now)).toBe(true)
  }
})

test('Feed schedule: kana exams are separate from learned rows; failed attempts never count', () => {
  const before = learner()
  const threeExams = structuredClone(before)
  threeExams.progress.kana!.passed = Object.fromEntries(
    KANA_GROUPS.slice(0, 3).map(({ id }) => [id, true]),
  )
  expect(feedMilestones(threeExams, course)).not.toContain('kana-three')
  const passed = structuredClone(before)
  passed.progress.kana!.passed = Object.fromEntries(PAW_KANA_GROUPS.map(({ id }) => [id, true]))
  expect(
    recordFeedMilestones(before, passed, course, now).user!.settings.feedPrompt?.handled,
  ).toEqual(['kana-passed'])
  const failed = structuredClone(before)
  failed.progress.kana!.attempts = { 'hira-basic': 10 }
  expect(recordFeedMilestones(before, failed, course, now)).toBe(failed)
  const legacy = structuredClone(before)
  legacy.progress.kana = { version: 1 } as typeof legacy.progress.kana
  expect(feedMilestones(legacy, course)).not.toContain('kana-three')
  expect(recordFeedMilestones(legacy, before, course, now)).toBe(before)
})

test('Feed schedule: recover the recent missed guest rows once, never old or remote history', () => {
  const guest = learnedRows(3, now - day / 2)
  guest.auth = { status: 'guest', provider: null }
  const recovered = recoverGuestKanaPrompt(guest, now)
  expect(recovered.user!.settings.feedPrompt?.pendingAt).toBe(now - day / 2)
  expect(recovered.user!.settings.feedPrompt?.handled).toEqual(['kana-three'])
  expect(recoverGuestKanaPrompt(recovered, now)).toBe(recovered)
  expect(recoverGuestKanaPrompt(guest, now + day)).toBe(guest)
  const account = structuredClone(guest)
  account.auth = { status: 'linked', provider: 'email' }
  expect(recoverGuestKanaPrompt(account, now)).toBe(account)
  guest.user!.settings.feedPrompt = shownFeedPrompt({ handled: [] }, now - day)
  const suppressed = recoverGuestKanaPrompt(guest, now)
  expect(suppressed.user!.settings.feedPrompt?.handled).toEqual(['kana-three'])
  expect(suppressed.user!.settings.feedPrompt?.pendingAt).toBeUndefined()
  expect(recoverGuestKanaPrompt(suppressed, now + FEED_COOLDOWN)).toBe(suppressed)
})

test('Feed schedule: reviewing old kana cannot renew the expired guest invitation', () => {
  for (const correct of [true, false]) {
    const guest = learnedRows(3, now - 2 * day)
    guest.auth = { status: 'guest', provider: null }
    // One refreshed character per old row used to make the entire milestone seem new.
    const answers = kanaJson.hira.gojuon.slice(0, 3).map((row) => ({
      itemIds: [row[0]!.id],
      correct,
    }))
    guest.srs.items = applyAnswers(guest.srs.items, answers, now).items
    expect(recoverGuestKanaPrompt(guest, now)).toBe(guest)
    guest.srs.items = applyAnswers(
      guest.srs.items,
      Object.keys(guest.srs.items).map((id) => ({
        itemIds: [id],
        correct,
      })),
      now,
    ).items
    expect(recoverGuestKanaPrompt(guest, now)).toBe(guest)
  }
  const recent = learnedRows(3, now - day / 2)
  recent.auth = { status: 'guest', provider: null }
  recent.srs.items = applyAnswers(
    recent.srs.items,
    [{ itemIds: ['kana:hira:a'], correct: true }],
    now,
  ).items
  expect(recoverGuestKanaPrompt(recent, now).user!.settings.feedPrompt?.pendingAt).toBe(
    now - day / 2,
  )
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

test('Feed schedule: streak 14 & 30, half-city midpoint Paws, and JLPT simulations trigger milestones', () => {
  const before = learner()

  // Streak 14 dan 30 hari terpisah dari streak 7 hari.
  const s14 = structuredClone(before)
  s14.user!.stats.streakLongest = 14
  expect(feedMilestones(s14, course)).toEqual(
    expect.arrayContaining(['streak-seven', 'streak-fourteen']),
  )
  expect(feedMilestones(s14, course)).not.toContain('streak-thirty')

  const s30 = structuredClone(s14)
  s30.user!.stats.streakLongest = 30
  const queued30 = recordFeedMilestones(s14, s30, course, now)
  expect(queued30.user!.settings.feedPrompt?.handled).toEqual(['streak-thirty'])
  expect(feedPromptDue(queued30.user!.settings.feedPrompt, now)).toBe(true)

  // Pertengahan kota (Paw ke-12 tiap kota Paw): butuh bukti palm, bukan sekadar step one.
  for (const [city, pawId] of [
    ['fukuoka', 'paw-12'],
    ['hiroshima', 'paw-36'],
    ['okayama', 'paw-60'],
    ['kobe', 'paw-84'],
    ['osaka', 'paw-108'],
    ['kyoto', 'paw-132'],
    ['nagoya', 'paw-156'],
  ] as const) {
    const partial = structuredClone(before)
    partial.progress.lessons[`${pawId}:one`] = completed
    expect(feedMilestones(partial, course)).not.toContain(`half-city:${city}`)

    const halfDone = structuredClone(partial)
    halfDone.progress.lessons[`${pawId}:palm`] = completed
    const queuedHalf = recordFeedMilestones(partial, halfDone, course, now)
    expect(queuedHalf.user!.settings.feedPrompt?.handled).toEqual([`half-city:${city}`])
  }

  // Kelulusan simulasi JLPT N5-N2: hanya status completed yang memicu sim:<level>.
  for (const level of ['n5', 'n4', 'n3', 'n2'] as const) {
    const inProgress = structuredClone(before)
    inProgress.progress.units[`jlpt-${level}`] = { status: 'inProgress' }
    expect(feedMilestones(inProgress, course)).not.toContain(`sim:${level}`)

    const passed = structuredClone(inProgress)
    passed.progress.units[`jlpt-${level}`] = { status: 'completed' }
    const queuedSim = recordFeedMilestones(inProgress, passed, course, now)
    expect(queuedSim.user!.settings.feedPrompt?.handled).toEqual([`sim:${level}`])
  }
})
