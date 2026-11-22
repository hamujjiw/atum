import { readFileSync } from 'node:fs'
import { accountState, seedAccount } from './accounts.ts'
import { expect, test } from './base.ts'
import type { Course } from '../../src/domain/content.ts'
import { levelProgressOf } from '../../src/domain/journey.ts'

const course = JSON.parse(readFileSync('content/stages.json', 'utf8')) as Course
const mapping: Record<string, string> = {
  fukuoka: 'N5',
  hiroshima: 'N5',
  okayama: 'N4',
  kobe: 'N4',
}

test('JLPT: city levels and final exam names follow the agreed route', () => {
  for (const city of course.cities!) {
    expect(city.jlptLevel, city.id).toBe(mapping[city.id])
    const stages = course.stages.filter((stage) => stage.city === city.id)
    expect(stages.every((stage) => stage.level === mapping[city.id])).toBe(true)
    expect(stages.at(-1)!.exam!.title).toBe(`Ujian ${mapping[city.id]}`)
    expect(stages[0]!.exam!.title).toBe('Ujian Tahap 1')
  }
})

test('JLPT: progress counts completed units across cities, not exam readiness or hidden content', () => {
  const { progress } = accountState('new')
  const n5 = course.stages.filter((stage) => stage.level === 'N5').flatMap((stage) => stage.units)
  const n4 = course.stages
    .filter((stage) => stage.city === 'okayama')
    .flatMap((stage) => stage.units)
  for (const unit of [...n5.slice(0, 17), ...n4.slice(0, 8)])
    progress.units[unit.id] = { status: 'completed' }
  // Unpublished city and orphaned legacy IDs must not inflate completion.
  for (const unit of course.stages
    .filter((stage) => stage.city === 'kobe')
    .flatMap((stage) => stage.units))
    progress.units[unit.id] = { status: 'completed' }
  progress.units['removed-unit'] = { status: 'completed' }
  progress.lessons[n5[17]!.lessons[0]!.id] = {
    sessionsDone: 1,
    completedAt: Date.now(),
    bestAccuracy: 1,
    timesCompleted: 1,
  }
  expect(levelProgressOf(course, progress)).toEqual([
    { level: 'N5', done: 17, total: 34, percent: 50 },
    { level: 'N4', done: 8, total: 16, percent: 50 },
  ])
  for (const unit of n5) progress.units[unit.id] = { status: 'completed' }
  expect(levelProgressOf(course, progress)[0]!.percent).toBe(100)
  expect(levelProgressOf({ ...course, stages: [] }, progress)).toEqual([])
})

for (const account of ['new', 'migrated'] as const) {
  test(`JLPT: ${account} account sees accessible level progress and matching station badges`, async ({
    page,
  }) => {
    await page.setViewportSize({ width: 375, height: 660 })
    const state = accountState(account)
    await seedAccount(page, state)
    await page.goto('/kota')
    await page.getByRole('button', { name: 'Masuk ke Fukuoka', exact: true }).click()
    await page.goto('/profil')
    const journey = page.getByRole('region', { name: 'Perjalanan belajar' })
    await expect(
      journey.getByRole('progressbar', { name: /^N5: \d+ dari 34 unit selesai$/ }),
    ).toBeVisible()
    await expect(
      journey.getByRole('progressbar', { name: 'N4: 0 dari 16 unit selesai' }),
    ).toHaveAttribute('aria-valuenow', '0')
    await expect(journey.getByRole('heading', { name: /^N5 · \d+%$/ })).toBeVisible()
    await expect(journey.getByRole('heading', { name: 'N4 · 0%' })).toBeVisible()
    await expect(journey.getByText(/^\d+ \/ \d+$/)).toHaveCount(0)
    const saved = await page.evaluate(() => JSON.parse(localStorage.getItem('atum:v1')!))
    expect(saved.user.contentVersion).toBe(course.contentVersion)
    if (account === 'migrated') {
      expect(Object.keys(saved.progress.lessons).some((id) => id.startsWith('f-u'))).toBe(true)
      expect(saved.progress.units['k1-u1']).toBeUndefined()
    }
    await page.goto('/belajar')
    const sign = page.getByRole('img', { name: /Papan stasiun Fukuoka.*N5/ })
    await expect(sign).toBeVisible()
    await expect(sign.getByText('N5', { exact: true })).toBeVisible()
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(375)
  })
}

test('JLPT: onboarding keeps one short curriculum line and fits a small phone', async ({
  page,
}) => {
  const state = accountState('new')
  state.user!.onboarding = null
  await seedAccount(page, state)
  for (const width of [375, 360]) {
    await page.setViewportSize({ width, height: width === 375 ? 660 : 640 })
    await page.goto('/onboarding')
    await expect(
      page.getByText('Disusun mengikuti JLPT N5 sampai N2', { exact: true }),
    ).toBeVisible()
    await expect(page.getByRole('radio')).toHaveCount(4)
    await expect(page.getByRole('button', { name: 'Lanjut', exact: true })).toBeDisabled()
    expect(await page.evaluate(() => document.documentElement.scrollHeight)).toBeLessThanOrEqual(
      width === 375 ? 660 : 640,
    )
  }
})
