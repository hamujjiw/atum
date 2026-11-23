import { expect, test } from './base.ts'
import { accountState, seedAccount } from './accounts.ts'
import { cityLevelProgressOf, journeyOf } from '../../src/domain/journey.ts'
import type { Course } from '../../src/domain/content.ts'
import courseJson from '../../content/stages.json' with { type: 'json' }

const course = courseJson as Course

for (const account of ['new', 'migrated'] as const) {
  test(`Profile counts completed Paws, not partial steps or retired IDs: ${account}`, async ({
    page,
  }) => {
    await page.setViewportSize({ width: 375, height: 660 })
    const state = accountState(account)
    const completed = {
      sessionsDone: 1,
      completedAt: Date.now(),
      bestAccuracy: 1,
      timesCompleted: 1,
    }
    state.progress.lessons['paw-01:palm'] = completed
    state.progress.lessons['paw-02:palm'] = completed
    state.progress.lessons['paw-03:words'] = completed
    state.progress.lessons['paw-99:palm'] = completed
    await seedAccount(page, state)
    await page.goto('/profil')
    const learned = page.locator('dl', { hasText: 'Paw selesai' })
    await expect(
      learned
        .locator('div')
        .filter({ has: page.getByText('Paw selesai', { exact: true }) })
        .locator('dd'),
    ).toHaveText('2')
    await expect(learned.getByText('Kata', { exact: true })).toBeInViewport()
    await expect(learned.getByText('Kanji', { exact: true })).toBeInViewport()
    const journey = page.getByRole('region', { name: 'Perjalanan belajar' })
    await expect(journey.getByRole('progressbar', { name: /^N5:/ })).toBeInViewport()
    await expect(journey.getByRole('progressbar')).toHaveCount(1)
    await expect(journey.getByRole('progressbar', { name: /^N4:/ })).toHaveCount(0)
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(375)
    await page.getByRole('button', { name: 'Pengaturan', exact: true }).first().click()
    await expect(page).toHaveURL(/\/pengaturan$/)
    await page.goto('/profil')
    await page.getByRole('button', { name: 'Lemari', exact: true }).first().click()
    await expect(page).toHaveURL(/\/lemari$/)
  })
}

for (const city of ['hiroshima', 'okayama']) {
  test(`Profile follows the active city level after direct entry: ${city}`, async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 660 })
    const state = accountState('new')
    state.user!.settings.city = city
    state.progress.units[`tiket-${city}`] = { status: 'completed' }
    const level = city === 'hiroshima' ? 'N5' : 'N4'
    const units = course.stages
      .filter((stage) => stage.city === city)
      .flatMap((stage) => stage.units)
    for (const unit of units.slice(0, 4)) state.progress.units[unit.id] = { status: 'completed' }
    await seedAccount(page, state)
    await page.goto('/profil')
    const journey = page.getByRole('region', { name: 'Perjalanan belajar' })
    await expect(journey).toContainText(city === 'hiroshima' ? 'Hiroshima' : 'Okayama')
    await expect(journey.getByRole('progressbar')).toHaveCount(1)
    await expect(
      journey.getByRole('progressbar', {
        name: `${level}: 4 dari ${level === 'N5' ? 34 : 16} unit selesai`,
      }),
    ).toHaveAttribute('aria-valuenow', level === 'N5' ? '12' : '25')
    await expect(
      journey.getByRole('heading', { name: `${level} · ${level === 'N5' ? 12 : 25}%` }),
    ).toBeVisible()
    const saved = await page.evaluate(() => JSON.parse(localStorage.getItem('atum:v1')!))
    expect(saved.progress.units['f-u1']).toBeUndefined()
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(375)
  })
}

test('Profile ignores a locked city selection rather than showing a future level', async ({
  page,
}) => {
  const state = accountState('new')
  state.user!.settings.city = 'okayama'
  await seedAccount(page, state)
  await page.goto('/profil')
  const journey = page.getByRole('region', { name: 'Perjalanan belajar' })
  await expect(journey).toContainText('Fukuoka')
  await expect(journey.getByRole('heading', { name: 'N5 · 0%' })).toBeVisible()
  await expect(journey.getByRole('progressbar')).toHaveCount(1)
})

for (const level of ['N3', 'N2']) {
  test(`Profile level selection supports future direct ${level} entry without lower-level completion`, () => {
    const state = accountState('new')
    const stage = course.stages[0]!
    const unit = stage.units[0]!
    const future = {
      ...course,
      cities: [
        ...course.cities!,
        { ...course.cities![0]!, id: 'osaka', name: 'Osaka', jlptLevel: level, stages: [900] },
        { ...course.cities![0]!, id: 'kyoto', name: 'Kyoto', jlptLevel: level, stages: [901] },
      ],
      stages: [
        ...course.stages,
        { ...stage, id: 900, city: 'osaka', level, units: [{ ...unit, id: 'osaka-1' }] },
        { ...stage, id: 901, city: 'kyoto', level, units: [{ ...unit, id: 'kyoto-1' }] },
      ],
    }
    state.progress.units['osaka-1'] = { status: 'completed' }
    expect(cityLevelProgressOf(future, state.progress, 'osaka')).toEqual({
      level,
      done: 1,
      total: 2,
      percent: 50,
    })
    expect(journeyOf(future, state.progress, 2, '2026-11-23', 'osaka').city).toBe('Osaka')
    expect(cityLevelProgressOf(future, state.progress, 'missing')).toBeNull()
    expect(state.progress.units['f-u1']).toBeUndefined()
  })
}
