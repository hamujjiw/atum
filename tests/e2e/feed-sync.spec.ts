import { expect, test, type Page } from './base.ts'
import { accountState, seedAccount } from './accounts.ts'
import { fakeSupabase } from './fakeSupabase.ts'

test.use({ baseURL: 'http://localhost:5198' })

const RINA = {
  id: '11111111-1111-4111-8111-111111111111',
  email: 'rina@contoh.com',
  password: 'rahasia123',
  provider: 'email' as const,
  name: 'Rina',
}

async function connect(page: Page) {
  await page.evaluate(async ({ email, password }) => {
    const path = '/src/services/index.ts'
    const { authService } = await import(/* @vite-ignore */ path)
    const result = await authService.signInWithEmail(email, password)
    if (result.status !== 'ok') throw new Error('Fake account did not connect')
  }, RINA)
}

test('Feed sync: restored same-account milestones are not newly earned', async ({ page }) => {
  const server = await fakeSupabase(page, [RINA])
  const now = Date.now()
  const state = accountState('new', now - 30 * 24 * 60 * 60 * 1000)
  state.auth = { status: 'linked', provider: 'email', uid: RINA.id }
  const user = state.user!
  server.seed('profiles', {
    id: RINA.id,
    display_name: RINA.name,
    provider: RINA.provider,
    content_version: user.contentVersion,
    onboarding: user.onboarding,
    settings: user.settings,
    stats: { ...user.stats, lessonsCompleted: 10, streakLongest: 7 },
    badges: { 'langkah-pertama': now - 20 * 24 * 60 * 60 * 1000 },
    history: {},
    created_at: new Date(user.createdAt).toISOString(),
  })
  server.seed('progress', {
    user_id: RINA.id,
    lessons: {
      'paw-05:palm': {
        completedAt: now - 1000,
        bestAccuracy: 1,
        sessionsDone: 1,
        timesCompleted: 1,
      },
    },
    units: { 'paw-fukuoka-ujian': { status: 'completed' } },
    placement: { kana: state.progress.kana },
    guest_lesson_used: false,
  })
  server.seed('srs', { user_id: RINA.id, ...state.srs })
  await seedAccount(page, state)
  await page.goto('/profil')
  await connect(page)
  const restored = await page.evaluate(() => JSON.parse(localStorage.getItem('atum:v1')!))
  expect(restored.auth.uid).toBe(RINA.id)
  expect(restored.user.createdAt).toBe(user.createdAt)
  expect(restored.user.stats.streakLongest).toBe(7)
  expect(restored.progress.units['paw-fukuoka-ujian'].status).toBe('completed')
  expect(restored.user.settings.feedPrompt).toBeUndefined()
  await page.reload()
  await expect(page.getByRole('heading', { name: RINA.name, exact: true })).toBeVisible()
  await page.waitForTimeout(1300)
  expect(
    await page.evaluate(
      () => JSON.parse(localStorage.getItem('atum:v1')!).user.settings.feedPrompt,
    ),
  ).toBeUndefined()
  await expect(page.getByRole('dialog', { name: 'Suka belajar bareng atum?' })).toHaveCount(0)

  // A new local achievement still schedules normally after restoring the account.
  const queued = await page.evaluate(async () => {
    const path = '/src/services/index.ts'
    const { progressService } = await import(/* @vite-ignore */ path)
    await progressService.completeStageExam({
      examId: 'paw-okayama-ujian',
      badge: null,
      score: 1,
      passScore: 0.8,
      answers: [],
    })
    return JSON.parse(localStorage.getItem('atum:v1')!).user.settings.feedPrompt
  })
  expect(queued.handled).toEqual(['city:okayama'])
  expect(queued.pendingAt).toBeGreaterThan(0)
  await expect(page.getByRole('dialog', { name: 'Suka belajar bareng atum?' })).toBeVisible()
})

test('Feed sync: a new empty account keeps a pending guest first-lesson invitation', async ({
  page,
}) => {
  await fakeSupabase(page, [RINA])
  const now = Date.now()
  const state = accountState('new')
  state.auth = { status: 'guest', provider: null }
  state.user!.stats.lessonsCompleted = 1
  state.user!.badges['langkah-pertama'] = now
  state.user!.settings.feedPrompt = {
    handled: ['first-lesson'],
    firstLessonDone: true,
    pendingAt: now,
  }
  state.progress.lessons['f-u1-l1'] = {
    completedAt: now,
    bestAccuracy: 1,
    sessionsDone: 1,
    timesCompleted: 1,
    xpEarned: 15,
  }
  await seedAccount(page, state)
  await page.goto('/pengaturan')
  await connect(page)
  const queued = await page.evaluate(() => JSON.parse(localStorage.getItem('atum:v1')!))
  expect(queued.auth.uid).toBe(RINA.id)
  expect(queued.user.settings.feedPrompt.handled).toEqual(['first-lesson'])
  expect(queued.user.settings.feedPrompt.pendingAt).toBe(now)
  expect(queued.progress.lessons['f-u1-l1'].sessionsDone).toBe(1)
  await page.goto('/profil')
  await expect(page.getByRole('dialog', { name: 'Suka belajar bareng atum?' })).toBeVisible()
})

test('Feed sync: a pre-release guest with unhandled first-lesson evidence gets queued on signup', async ({
  page,
}) => {
  await fakeSupabase(page, [RINA])
  const now = Date.now()
  const state = accountState('new')
  state.auth = { status: 'guest', provider: null }
  state.user!.stats.lessonsCompleted = 1
  state.user!.badges['langkah-pertama'] = now - 60_000
  state.progress.lessons['f-u1-l1'] = {
    completedAt: now - 60_000,
    bestAccuracy: 1,
    sessionsDone: 1,
    timesCompleted: 1,
    xpEarned: 15,
  }
  await seedAccount(page, state)
  await page.goto('/pengaturan')
  await connect(page)
  const queued = await page.evaluate(() => JSON.parse(localStorage.getItem('atum:v1')!))
  expect(queued.auth.uid).toBe(RINA.id)
  expect(queued.user.settings.feedPrompt.handled).toEqual(['first-lesson'])
  expect(queued.user.settings.feedPrompt.pendingAt).toBeGreaterThanOrEqual(now)
  await page.goto('/profil')
  await expect(page.getByRole('dialog', { name: 'Suka belajar bareng atum?' })).toBeVisible()
})
