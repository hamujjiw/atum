import { expect, test } from './base.ts'
import { accountState } from './accounts.ts'
import type { Course } from '../../src/domain/content.ts'
import {
  FEED_COOLDOWN,
  completedFeedLesson,
  feedMilestones,
  feedPromptDue,
  learnedKanaRowCount,
  recordFeedMilestones,
  recoverGuestKanaPrompt,
  scheduleRecurringFeedPrompt,
  shownFeedPrompt,
} from '../../src/domain/feedAtum.ts'
import { KANA_GROUPS, PAW_KANA_GROUPS } from '../../src/domain/kanaGate.ts'
import { initialState } from '../../src/services/local/store.ts'
import courseJson from '../../content/stages.json' with { type: 'json' }
import kanaJson from '../../content/kana.json' with { type: 'json' }
import { applyAnswers, newSrsItem } from '../../src/domain/srs.ts'

const course = courseJson as Course
const now = 1_796_000_000_000
const hour = 60 * 60 * 1000
const day = 24 * hour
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
    lastShownAt: now - 6 * hour,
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
  guest.user!.settings.feedPrompt = shownFeedPrompt({ handled: [] }, now - day / 2 - 60_000)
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

test('Feed schedule: twelve full hours between prompts, no backlog, no lifetime opt-out', () => {
  expect(FEED_COOLDOWN).toBe(12 * hour)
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

test('Feed schedule: streak-three, kana-six, and quarter-city checkpoints fire only when newly earned', () => {
  const before = learner()

  // Streak 3 hari terpisah dari 7 hari.
  const s2 = structuredClone(before)
  s2.user!.stats.streakLongest = 2
  expect(feedMilestones(s2, course)).not.toContain('streak-three')
  const s3 = structuredClone(s2)
  s3.user!.stats.streakLongest = 3
  const queuedStreak = recordFeedMilestones(s2, s3, course, now)
  expect(queuedStreak.user!.settings.feedPrompt?.handled).toEqual(['streak-three'])
  expect(feedPromptDue(queuedStreak.user!.settings.feedPrompt, now)).toBe(true)

  // Enam baris kana saat Paw masih terkunci, untuk tamu maupun akun.
  const sixthRowCell = kanaJson.hira.gojuon[5]!.find((cell) => cell !== null)!
  for (const status of ['guest', 'linked'] as const) {
    const five = learnedRows(5)
    const six = learnedRows(6)
    five.auth = six.auth = { status, provider: null }
    expect(feedMilestones(five, course)).toContain('kana-three')
    expect(feedMilestones(five, course)).not.toContain('kana-six')
    const partial = structuredClone(six)
    delete partial.srs.items[sixthRowCell.id]
    expect(feedMilestones(partial, course)).not.toContain('kana-six')
    const unlearned = structuredClone(six)
    unlearned.srs.items[sixthRowCell.id]!.lvl = 0
    expect(feedMilestones(unlearned, course)).not.toContain('kana-six')
    const queuedKana = recordFeedMilestones(five, six, course, now)
    expect(queuedKana.user!.settings.feedPrompt?.handled).toEqual(['kana-six'])
    expect(feedPromptDue(queuedKana.user!.settings.feedPrompt, now)).toBe(true)
  }
  const passedWithSix = learnedRows(6)
  passedWithSix.progress.kana!.passed = Object.fromEntries(
    PAW_KANA_GROUPS.map(({ id }) => [id, true]),
  )
  expect(feedMilestones(passedWithSix, course)).toContain('kana-passed')
  expect(feedMilestones(passedWithSix, course)).not.toContain('kana-three')
  expect(feedMilestones(passedWithSix, course)).not.toContain('kana-six')

  // Seperempat dan tiga perempat kota aktif (Paw ke-6 dan ke-18): butuh bukti palm.
  for (const [city, q1PawId, q3PawId] of [
    ['fukuoka', 'paw-06', 'paw-18'],
    ['hiroshima', 'paw-30', 'paw-42'],
    ['okayama', 'paw-54', 'paw-66'],
    ['kobe', 'paw-78', 'paw-90'],
    ['osaka', 'paw-102', 'paw-114'],
    ['kyoto', 'paw-126', 'paw-138'],
    ['nagoya', 'paw-150', 'paw-162'],
  ] as const) {
    for (const [quarter, pawId] of [
      [1, q1PawId],
      [3, q3PawId],
    ] as const) {
      const id = `quarter-city:${city}:${quarter}`
      const partial = structuredClone(before)
      partial.progress.lessons[`${pawId}:one`] = completed
      expect(feedMilestones(partial, course)).not.toContain(id)

      const done = structuredClone(partial)
      done.progress.lessons[`${pawId}:palm`] = completed
      const queuedQuarter = recordFeedMilestones(partial, done, course, now)
      expect(queuedQuarter.user!.settings.feedPrompt?.handled).toEqual([id])
    }
  }

  // Kota tersembunyi tidak memicu checkpoint kota.
  const hidden = structuredClone(before)
  hidden.progress.lessons['paw-174:palm'] = completed
  hidden.progress.lessons['paw-186:palm'] = completed
  expect(feedMilestones(hidden, course)).not.toContain('quarter-city:shizuoka:1')
  expect(feedMilestones(hidden, course)).not.toContain('quarter-city:shizuoka:3')

  // Akun lama yang sudah melewati semua titik baru tidak dijadwalkan ulang.
  const existing = learnedRows(6)
  existing.user!.stats.streakLongest = 3
  existing.progress.lessons['paw-06:palm'] = completed
  existing.progress.lessons['paw-18:palm'] = completed
  expect(recordFeedMilestones(existing, existing, course, now)).toBe(existing)
  expect(recordFeedMilestones(initialState(), existing, course, now)).toBe(existing)
  const existingNext = structuredClone(existing)
  existingNext.progress.units['jlpt-n5'] = { status: 'completed' }
  const onlyNew = recordFeedMilestones(existing, existingNext, course, now)
  expect(onlyNew.user!.settings.feedPrompt?.handled).toEqual(['sim:n5'])
})

test('Feed schedule: recurring played-lesson trigger obeys 12h cooldown without backlog or login burst', () => {
  const shownAt = now
  const afterFirst = shownFeedPrompt({ handled: ['first-lesson'], firstLessonDone: true }, shownAt)

  // Selesai pelajaran saat jeda 12 jam belum habis: dilewati, tidak ditumpuk.
  const tooSoon = completedFeedLesson(afterFirst, shownAt + FEED_COOLDOWN - 1)
  expect(tooSoon.pendingAt).toBeUndefined()
  expect(feedPromptDue(tooSoon, shownAt + FEED_COOLDOWN)).toBe(false)

  // Selesai pelajaran tepat setelah 12 jam: dijadwalkan lagi tanpa perlu tonggak baru.
  const dueAgain = completedFeedLesson(tooSoon, shownAt + FEED_COOLDOWN)
  expect(dueAgain.pendingAt).toBe(shownAt + FEED_COOLDOWN)
  expect(feedPromptDue(dueAgain, shownAt + FEED_COOLDOWN)).toBe(true)

  // Selesai pelajaran kedua saat ajakan masih menunggu: stempel waktu awal dipertahankan.
  const stillPending = completedFeedLesson(dueAgain, shownAt + FEED_COOLDOWN + hour)
  expect(stillPending.pendingAt).toBe(shownAt + FEED_COOLDOWN)

  // Setelah tampil, jeda 12 jam dimulai ulang.
  const shownAgain = shownFeedPrompt(dueAgain, shownAt + FEED_COOLDOWN)
  expect(feedPromptDue(shownAgain, shownAt + 2 * FEED_COOLDOWN)).toBe(false)

  // Ajakan tertunda yang kedaluwarsa (>= 24 jam) dapat diganti saat pelajaran baru selesai.
  const expired = {
    handled: ['first-lesson'],
    firstLessonDone: true as const,
    pendingAt: now - day,
  }
  expect(feedPromptDue(expired, now)).toBe(false)
  const refreshed = completedFeedLesson(expired, now)
  expect(refreshed.pendingAt).toBe(now)
  expect(feedPromptDue(refreshed, now)).toBe(true)

  // Akun lama tanpa lastShownAt tidak meledak saat login; baru dijadwalkan setelah selesai 1 pelajaran.
  const restored = learner()
  restored.user!.settings.feedPrompt = { handled: ['first-lesson'], firstLessonDone: true }
  expect(feedPromptDue(restored.user!.settings.feedPrompt, now)).toBe(false)
  expect(recordFeedMilestones(initialState(), restored, course, now)).toBe(restored)
  const afterLesson = structuredClone(restored)
  afterLesson.user!.settings.feedPrompt = completedFeedLesson(
    restored.user!.settings.feedPrompt,
    now,
  )
  const queued = recordFeedMilestones(restored, afterLesson, course, now)
  expect(queued.user!.settings.feedPrompt?.pendingAt).toBe(now)
  expect(feedPromptDue(queued.user!.settings.feedPrompt, now)).toBe(true)
})

test('Feed schedule: recurring Kana trigger obeys 12h cooldown without marking first-lesson', () => {
  expect(learnedKanaRowCount(learnedRows(0))).toBe(0)
  expect(learnedKanaRowCount(learnedRows(2))).toBe(2)
  expect(learnedKanaRowCount(learnedRows(3))).toBe(3)
  expect(learnedKanaRowCount(learnedRows(6))).toBe(6)

  const shownAt = now
  const afterKanaThree = shownFeedPrompt({ handled: ['kana-three'] }, shownAt)

  // Sesi Kana di dalam jeda 12 jam: dilewati, tanpa backlog, tanpa menyetel firstLessonDone.
  const tooSoon = scheduleRecurringFeedPrompt(afterKanaThree, shownAt + FEED_COOLDOWN - 1)
  expect(tooSoon.firstLessonDone).toBeUndefined()
  expect(tooSoon.pendingAt).toBeUndefined()
  expect(feedPromptDue(tooSoon, shownAt + FEED_COOLDOWN)).toBe(false)

  // Sesi Kana sesudah 12 jam penuh: dijadwalkan lagi tanpa menunggu lulus semua Kana.
  const dueAgain = scheduleRecurringFeedPrompt(tooSoon, shownAt + FEED_COOLDOWN)
  expect(dueAgain.firstLessonDone).toBeUndefined()
  expect(dueAgain.pendingAt).toBe(shownAt + FEED_COOLDOWN)
  expect(feedPromptDue(dueAgain, shownAt + FEED_COOLDOWN)).toBe(true)

  // Tidak mengganggu tonggak first-lesson saat nanti masuk pelajaran Paw pertama.
  const kanaUser = learnedRows(6)
  kanaUser.user!.settings.feedPrompt = dueAgain
  expect(feedMilestones(kanaUser, course)).not.toContain('first-lesson')
})
