import { expect, test, type Page } from './base.ts'
import { accountState, seedAccount, type Account } from './accounts.ts'
import stages from '../../content/stages.json' with { type: 'json' }
import type { Course } from '../../src/domain/content.ts'
import { focusFor, focusUnlocked } from '../../src/domain/focus.ts'
import { levelExamOf } from '../../src/domain/levelExam.ts'
import { buildPawMap, mapPaws } from '../../src/domain/pawMap.ts'
import { initialState } from '../../src/services/local/store.ts'

const labels = { paw: () => '', step: () => '', stage: Array.from({ length: 9 }, () => '') }
const toes = (page: Page) => page.locator('button[data-toe]')

async function openMap(page: Page, account: Account, lessons = {}) {
  const state = accountState(account)
  Object.assign(state.progress.lessons, lessons)
  await seedAccount(page, state)
  await page.goto('/belajar')
  await page.keyboard.press('Escape')
  await expect(page.locator('dialog[open]')).toHaveCount(0)
}

async function start(page: Page, title: string) {
  await toes(page).and(page.locator('[data-current]')).click()
  await expect(page.locator('#judul-pelajaran')).toHaveText(title)
  await page.getByRole('button', { name: /Mulai|Ulangi/ }).click()
  await expect(page).toHaveURL(/\/pelajaran\/paw-01\?langkah=/)
}

test('peta Fukuoka: tiap unit adalah Paw kurikulum baru, terbuka berurutan', () => {
  const units = buildPawMap(initialState().progress, labels).flatMap((stage) => stage.units)
  expect(units.map((unit) => unit.meta.id)).toEqual(
    Array.from({ length: 18 }, (_, i) => `paw-${String(i + 1).padStart(2, '0')}`),
  )
  expect(units[0]!.lessons.map((lesson) => lesson.meta.id)).toEqual([
    'paw-01:one',
    'paw-01:two',
    'paw-01:three',
    'paw-01:four',
  ])
  expect(units.map((unit) => unit.status)).toEqual(['current', ...Array(17).fill('locked')])
})

test('akun baru: Paw 1 di peta membuka Kenalkan diri', async ({ page }) => {
  await openMap(page, 'new')
  await expect(page.locator('[data-unit="paw-01"]')).toContainText('Kenalkan diri')
  await start(page, 'Sebutkan peranmu')
  await expect(page).toHaveURL(/\/pelajaran\/paw-01\?langkah=one$/)
  await expect(page.getByRole('heading', { name: 'Kata baru', exact: true })).toBeVisible()
  const next = page.getByRole('button', { name: 'Lanjut', exact: true })
  const question = page.getByRole('heading', { name: 'Apa artinya?' })
  while (!(await question.isVisible())) await next.click()
  for (const answer of ['Saya adalah mahasiswa.', 'Saya adalah guru.']) {
    await page.getByRole('button', { name: answer, exact: true }).click()
    await page.getByRole('button', { name: 'Periksa', exact: true }).click()
    await next.click()
  }
  await expect(page.getByText('Total XP', { exact: true })).toBeVisible()
  for (let i = 0; i < 5 && !page.url().endsWith('/belajar'); i++)
    await next.click({ timeout: 3000 }).catch(() => {})
  await expect(page).toHaveURL(/\/belajar$/)
  await expect(toes(page).and(page.locator('[data-current]'))).toHaveAccessibleName(
    /Sangkal sebuah peran/,
  )
})

test('akun migrasi: progres lama tetap, Paw 1 lanjut dari langkah berikutnya', async ({ page }) => {
  const evidence = { completedAt: Date.now(), bestAccuracy: 1, timesCompleted: 1, sessionsDone: 1 }
  await openMap(page, 'migrated', { 'paw-01:one': evidence })
  await expect(toes(page).first()).toHaveAccessibleName(/Sebutkan peranmu.*selesai/i)
  await expect(page.locator('[data-toe-index="1"]')).toHaveText('Paw 1 · Sangkal sebuah peran')
  await start(page, 'Sangkal sebuah peran')
  await expect(page).toHaveURL(/\/pelajaran\/paw-01\?langkah=two$/)
  await expect(page.getByRole('heading', { name: '〜じゃないです', exact: true })).toBeVisible()
  const saved = await page.evaluate(() => JSON.parse(localStorage.getItem('atum:v1')!))
  expect(saved.progress.lessons['k1-u1-l1']).toMatchObject({ sessionsDone: 3 })
  expect(saved.progress.units['k1-u1']).toEqual({ status: 'completed' })
  expect(saved.progress.lessons['paw-01:one']).toMatchObject({ sessionsDone: 1 })
})

test('jari selesai diputar ulang: langkahnya sendiri, bukti lulus tetap, lalu kembali ke peta', async ({
  page,
}) => {
  const evidence = { completedAt: 1, bestAccuracy: 1, timesCompleted: 1, sessionsDone: 1 }
  await openMap(page, 'migrated', { 'paw-01:one': evidence })
  await toes(page).first().click()
  await page.getByRole('button', { name: /^Ulangi/ }).click()
  await expect(page).toHaveURL(/\/pelajaran\/paw-01\?langkah=one$/)
  await expect(page.getByRole('heading', { name: 'Kata baru', exact: true })).toBeVisible()
  const next = page.getByRole('button', { name: 'Lanjut', exact: true })
  const question = page.getByRole('heading', { name: 'Apa artinya?' })
  while (!(await question.isVisible())) await next.click()
  for (const answer of ['Saya adalah mahasiswa.', 'Saya adalah guru.']) {
    await page.getByRole('button', { name: answer, exact: true }).click()
    await page.getByRole('button', { name: 'Periksa', exact: true }).click()
    await next.click()
  }
  await expect(page.getByText('Total XP', { exact: true })).toBeVisible()
  for (let i = 0; i < 5 && !page.url().endsWith('/belajar'); i++)
    await next.click({ timeout: 3000 }).catch(() => {})
  await expect(page).toHaveURL(/\/belajar$/)
  await expect(toes(page).and(page.locator('[data-current]'))).toHaveAccessibleName(
    /Sangkal sebuah peran/,
  )
  const saved = await page.evaluate(() => JSON.parse(localStorage.getItem('atum:v1')!))
  expect(saved.progress.lessons['paw-01:one']).toMatchObject({
    completedAt: 1,
    sessionsDone: 1,
    timesCompleted: 2,
  })
})

test('semua Paw lulus membuka paket fokus dan ujian tingkat yang dulu menunggu unit lama Fukuoka', () => {
  const course = stages as unknown as Course
  const { progress } = initialState()
  const focus = focusFor(course, 'kerja')!
  for (const stage of course.stages.filter(
    (stage) => stage.level === 'N5' && stage.city !== 'fukuoka',
  ))
    for (const unit of stage.units) progress.units[unit.id] = { status: 'completed' }
  expect(focusUnlocked(course, progress, focus)).toBe(false)
  expect(levelExamOf(course, progress, 'N5')?.unlocked).toBe(false)
  progress.lessons[`${mapPaws.at(-1)!.id}:palm`] = {
    completedAt: Date.now(),
    bestAccuracy: 1,
    timesCompleted: 1,
    sessionsDone: 1,
  }
  expect(focusUnlocked(course, progress, focus)).toBe(true)
  expect(levelExamOf(course, progress, 'N5')?.unlocked).toBe(true)
  const fukuokaExams = course.stages
    .filter((stage) => stage.city === 'fukuoka')
    .map((stage) => stage.exam!.id)
  expect(levelExamOf(course, progress, 'N5')!.examIds.some((id) => fukuokaExams.includes(id))).toBe(
    false,
  )
})

test('telapak lulus: bantalan menjadi langkah ulang yang terbuka esok hari', () => {
  const { progress } = initialState()
  const done = (completedAt: number) => ({
    completedAt,
    bestAccuracy: 1,
    timesCompleted: 1,
    sessionsDone: 1,
  })
  for (const key of ['one', 'two', 'three', 'four'])
    progress.lessons[`paw-01:${key}`] = done(Date.now())
  progress.lessons['paw-01:palm'] = done(Date.now())
  const paw = () => buildPawMap(progress, labels)[0]!.units[0]!
  expect(paw().meta.test.id).toBe('paw-01:review')
  expect(paw().test.status).toBe('locked')
  progress.lessons['paw-01:palm'] = done(Date.now() - 2 * 86_400_000)
  expect(paw().test.status).toBe('current')
  progress.lessons['paw-01:review'] = done(Date.now())
  expect(paw().meta.test.id).toBe('paw-01:palm')
  expect(paw().test.status).toBe('done')
})

test('jari bersesi banyak: tetap jari sekarang sampai semua sesinya selesai, bukti lama tetap selesai', () => {
  const step = mapPaws[0]!.steps[1]!
  const original = step.sessions
  step.sessions = [{}, {}, {}]
  try {
    const { progress } = initialState()
    const toe = () => buildPawMap(progress, labels)[0]!.units[0]!.lessons[1]!
    progress.lessons['paw-01:one'] = {
      completedAt: Date.now(),
      bestAccuracy: 1,
      timesCompleted: 1,
      sessionsDone: 1,
    }
    expect(toe()).toMatchObject({ status: 'current', sessionsDone: 0, meta: { sessions: 3 } })
    const partial = { completedAt: null, bestAccuracy: 1, timesCompleted: 0, sessionsDone: 1 }
    progress.lessons['paw-01:two'] = partial
    expect(toe()).toMatchObject({ status: 'current', sessionsDone: 1 })
    progress.lessons['paw-01:two'] = { ...partial, sessionsDone: 3 }
    expect(toe()).toMatchObject({ status: 'done', sessionsDone: 3 })
    expect(buildPawMap(progress, labels)[0]!.units[0]!.lessons[2]!.status).toBe('current')
    progress.lessons['paw-01:two'] = { ...partial, sessionsDone: 1, completedAt: Date.now() }
    expect(toe()).toMatchObject({ status: 'done', sessionsDone: 3 })
  } finally {
    step.sessions = original
  }
})
