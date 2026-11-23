import { expect, test } from './base.ts'
import { accountState, seedAccount } from './accounts.ts'
import { cityLevelProgressOf, journeyOf } from '../../src/domain/journey.ts'
import type { Course } from '../../src/domain/content.ts'
import courseJson from '../../content/stages.json' with { type: 'json' }

const course = courseJson as Course
const completed = {
  sessionsDone: 1,
  completedAt: Date.now(),
  bestAccuracy: 1,
  timesCompleted: 1,
}

for (const width of [360, 375]) {
  for (const lang of ['id', 'en'] as const) {
    test(`Profile long-name greeting leaves header artwork visible: ${width}, ${lang}`, async ({
      page,
    }) => {
      await page.setViewportSize({ width, height: width === 360 ? 640 : 660 })
      await page.emulateMedia({ reducedMotion: 'reduce' })
      await page.clock.install({ time: new Date('2026-11-23T12:00:00') })
      const state = accountState('new')
      const name = 'Muhammad Rizky Pratama Wijaya'
      state.auth = { status: 'linked', provider: 'email' }
      state.user!.displayName = name
      await seedAccount(page, state)
      await page.addInitScript((lang) => localStorage.setItem('atum:lang', lang), lang)
      await page.goto('/profil')
      await page.evaluate(() => document.fonts.ready)
      const text = `${lang === 'id' ? 'Selamat siang' : 'Good afternoon'}, ${name}!`
      const greeting = page.getByText(text, { exact: true })
      await expect(greeting).toBeVisible()
      const bubble = await greeting.locator('..').boundingBox()
      expect(bubble).not.toBeNull()
      expect(bubble!.y).toBeGreaterThanOrEqual(0)
      await expect(page.getByRole('heading', { name, exact: true })).toBeVisible()
      for (const [label, route] of [
        [lang === 'id' ? 'Pengaturan' : 'Settings', '/pengaturan'],
        [lang === 'id' ? 'Lemari' : 'Wardrobe', '/lemari'],
      ] as const) {
        const button = page.getByLabel(label, { exact: true })
        const artwork = await button.locator('svg').boundingBox()
        expect(artwork).not.toBeNull()
        expect(bubble!.x + bubble!.width).toBeLessThanOrEqual(artwork!.x)
        await button.click()
        await expect(page).toHaveURL(route)
        await page.goto('/profil')
      }
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(
        width,
      )
    })
  }
}

test('Profile N5 includes Paw-only progress across Fukuoka and Hiroshima', async ({ page }) => {
  const state = accountState('new')
  for (const id of ['paw-01', 'paw-02', 'paw-03']) {
    state.progress.lessons[`${id}:palm`] = completed
  }
  await seedAccount(page, state)
  await page.goto('/profil')
  const bar = page.getByRole('progressbar', { name: 'N5 · 8%' })
  await expect(bar).toHaveAttribute('aria-valuenow', '8')
  await expect(bar).toHaveAttribute(
    'aria-valuetext',
    'Fukuoka: 3 dari 18 Paw selesai; Hiroshima: 0 dari 18 unit selesai',
  )
  state.user!.settings.city = 'hiroshima'
  state.progress.units['tiket-hiroshima'] = { status: 'completed' }
  const units = course.stages
    .filter((stage) => stage.city === 'hiroshima')
    .flatMap((stage) => stage.units)
  for (const unit of units.slice(0, 4)) state.progress.units[unit.id] = { status: 'completed' }
  await page.evaluate((state) => localStorage.setItem('atum:v1', JSON.stringify(state)), state)
  await page.reload()
  await expect(page.getByRole('heading', { name: 'N5 · 19%' })).toBeVisible()
  await expect(page.getByRole('progressbar', { name: 'N5 · 19%' })).toHaveAttribute(
    'aria-valuetext',
    'Fukuoka: 3 dari 18 Paw selesai; Hiroshima: 4 dari 18 unit selesai',
  )
})

test('Profile retains the best city coverage, never adds overlapping Paw and legacy paths', () => {
  const state = accountState('new')
  const fukuoka = course.stages
    .filter((stage) => stage.city === 'fukuoka')
    .flatMap((stage) => stage.units)
  const hiroshima = course.stages
    .filter((stage) => stage.city === 'hiroshima')
    .flatMap((stage) => stage.units)
  for (const unit of fukuoka.slice(0, 8)) state.progress.units[unit.id] = { status: 'completed' }
  const before = cityLevelProgressOf(course, state.progress, 'fukuoka')!
  expect(before.percent).toBe(25)
  for (let id = 1; id <= 3; id++) {
    state.progress.lessons[`paw-${String(id).padStart(2, '0')}:palm`] = completed
  }
  expect(cityLevelProgressOf(course, state.progress, 'fukuoka')).toEqual(before)
  for (let id = 4; id <= 18; id++) {
    state.progress.lessons[`paw-${String(id).padStart(2, '0')}:palm`] = completed
  }
  const after = cityLevelProgressOf(course, state.progress, 'hiroshima')!
  expect(after.percent).toBe(50)
  expect(after.cities[0]).toMatchObject({ kind: 'paws', done: 18, total: 18 })
  for (const unit of hiroshima) state.progress.units[unit.id] = { status: 'completed' }
  expect(cityLevelProgressOf(course, state.progress, 'hiroshima')!.percent).toBe(100)
  expect(cityLevelProgressOf(course, state.progress, 'okayama')!.percent).toBe(0)
})

test('Profile ignores partial, invalid, retired Paw proofs and preserves fully completed legacy cities', () => {
  const state = accountState('new')
  state.progress.lessons['paw-01:words'] = completed
  state.progress.lessons['paw-02:palm'] = { ...completed, sessionsDone: 0 }
  state.progress.lessons['paw-99:palm'] = completed
  expect(cityLevelProgressOf(course, state.progress, 'fukuoka')!.percent).toBe(0)
  for (const stage of course.stages.filter((stage) => stage.level === 'N5')) {
    for (const unit of stage.units) state.progress.units[unit.id] = { status: 'completed' }
  }
  expect(cityLevelProgressOf(course, state.progress, 'fukuoka')!.percent).toBe(100)
})

for (const account of ['new', 'migrated'] as const) {
  test(`Profile counts completed Paws, not partial steps or retired IDs: ${account}`, async ({
    page,
  }) => {
    await page.setViewportSize({ width: 375, height: 660 })
    const state = accountState(account)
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
    await expect(journey.getByRole('progressbar', { name: /^N5 ·/ })).toBeInViewport()
    await expect(journey.getByRole('progressbar')).toHaveCount(1)
    await expect(journey.getByRole('progressbar', { name: /^N4 ·/ })).toHaveCount(0)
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
        name: `${level} · ${level === 'N5' ? 11 : 25}%`,
      }),
    ).toHaveAttribute('aria-valuenow', level === 'N5' ? '11' : '25')
    await expect(journey.getByRole('progressbar')).toHaveAttribute(
      'aria-valuetext',
      new RegExp(`${city === 'hiroshima' ? 'Hiroshima' : 'Okayama'}: 4 dari`),
    )
    await expect(
      journey.getByRole('heading', { name: `${level} · ${level === 'N5' ? 11 : 25}%` }),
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
    expect(cityLevelProgressOf(future, state.progress, 'osaka')).toMatchObject({
      level,
      percent: 50,
    })
    expect(journeyOf(future, state.progress, 2, '2026-11-23', 'osaka').city).toBe('Osaka')
    expect(cityLevelProgressOf(future, state.progress, 'missing')).toBeNull()
    expect(state.progress.units['f-u1']).toBeUndefined()
  })
}
