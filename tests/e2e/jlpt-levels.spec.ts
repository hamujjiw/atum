import { readFileSync } from 'node:fs'
import { accountState, seedAccount } from './accounts.ts'
import { expect, test } from './base.ts'
import type { Course, ExamContent } from '../../src/domain/content.ts'
import { HIDDEN_CITIES, N2_RELEASED } from '../../src/domain/city.ts'
import { levelProgressOf } from '../../src/domain/journey.ts'
import { levelExamOf, levelExamQuestions } from '../../src/domain/levelExam.ts'

const course = JSON.parse(readFileSync('content/stages.json', 'utf8')) as Course
const mapping: Record<string, string> = {
  fukuoka: 'N5',
  hiroshima: 'N5',
  okayama: 'N4',
  kobe: 'N4',
  osaka: 'N3',
  kyoto: 'N3',
  nagoya: 'N3',
  shizuoka: 'N2',
  yokohama: 'N2',
  tokyo: 'N2',
  sendai: 'N2',
}

test('JLPT: city levels and final exam names follow the agreed route', () => {
  for (const city of course.cities!) {
    expect(city.jlptLevel, city.id).toBe(mapping[city.id])
    const stages = course.stages.filter((stage) => stage.city === city.id)
    expect(stages.every((stage) => stage.level === mapping[city.id])).toBe(true)
    if (stages.at(-1)?.exam) {
      expect(stages.at(-1)!.exam!.title).toBe(`Ujian ${city.name}`)
      expect(stages[0]!.exam!.title).toBe('Ujian Tahap 1')
    }
  }
})

test('JLPT: N5 unlocks after the entire route, covers both cities, and keeps city exams separate', () => {
  const { progress } = accountState('new')
  expect(levelExamOf(course, progress, 'N5')!.unlocked).toBe(false)
  for (const stage of course.stages.filter((stage) => stage.city === 'fukuoka'))
    for (const unit of stage.units) progress.units[unit.id] = { status: 'completed' }
  expect(levelExamOf(course, progress, 'N5')!.unlocked).toBe(false)
  for (const stage of course.stages.filter((stage) => stage.level === 'N5'))
    for (const unit of stage.units) progress.units[unit.id] = { status: 'completed' }
  const exam = levelExamOf(course, progress, 'N5')!
  expect(exam).toMatchObject({ city: 'hiroshima', stageId: 21, unlocked: true, passed: false })
  const banks = exam.examIds.map(
    (id) => JSON.parse(readFileSync(`content/exams/${id}.json`, 'utf8')) as ExamContent,
  )
  const questions = levelExamQuestions(banks)
  expect(questions).toHaveLength(34)
  expect(new Set(questions.map((question) => question.id)).size).toBe(34)
  for (const bank of banks)
    expect(questions.filter((question) => question.id.startsWith(`${bank.id}:`))).toHaveLength(2)
  expect(questions.filter((question) => question.bare)).toHaveLength(17)
  progress.units['tahap-21-ujian'] = { status: 'completed' }
  expect(levelExamOf(course, progress, 'N5')!.passed).toBe(false)
  progress.units[exam.id] = { status: 'completed', testScore: 1 }
  delete progress.units['f-u1']
  expect(levelExamOf(course, progress, 'N5')).toMatchObject({ unlocked: true, passed: true })
  // Kobe sudah rilis: latihan N4 ada di akhir Kobe, tetapi masih terkunci selama Paw N4 belum tuntas.
  expect(levelExamOf(course, progress, 'N4')).toMatchObject({
    city: 'kobe',
    stageId: 29,
    unlocked: false,
    passed: false,
  })
})

test('JLPT: Hiroshima shows city exam on left and Simulasi N5 on right, and Profile reopens Simulasi N5', async ({
  page,
}) => {
  const state = accountState('new')
  for (const stage of course.stages.filter((stage) => stage.level === 'N5'))
    for (const unit of stage.units) state.progress.units[unit.id] = { status: 'completed' }
  state.user!.settings.city = 'hiroshima'
  state.user!.settings.arrivals = ['fukuoka', 'hiroshima']
  state.progress.units['jlpt-n5'] = { status: 'completed', testScore: 1 }
  await seedAccount(page, state)
  await page.goto('/belajar')
  const cityNode = page.getByRole('button', { name: /^Ujian Hiroshima,/ })
  const simNode = page.getByRole('button', { name: /^Simulasi N5,/ })
  await expect(cityNode).toHaveCount(1)
  await expect(simNode).toHaveCount(1)
  const [cityBox, simBox] = await Promise.all([cityNode.boundingBox(), simNode.boundingBox()])
  expect(cityBox!.x).toBeLessThan(simBox!.x)
  await simNode.click()
  await expect(page).toHaveURL(/\/ujian-jlpt\/N5$/)
  await expect(page.getByText('Simulasi N5', { exact: true })).toBeVisible()
  await page.goto('/profil')
  await page.getByRole('button', { name: 'Simulasi N5', exact: true }).click()
  await expect(page).toHaveURL(/\/ujian-jlpt\/N5$/)
  await expect(page.getByText('Simulasi N5', { exact: true })).toBeVisible()
  const saved = await page.evaluate(() => JSON.parse(localStorage.getItem('atum:v1')!))
  expect(saved.progress.units['jlpt-n5'].testScore).toBe(1)
})

test('JLPT: locked levels have no shortcut and cannot be opened directly', async ({ page }) => {
  await seedAccount(page, accountState('new'))
  await page.goto('/profil')
  await expect(page.getByRole('button', { name: 'Simulasi N5', exact: true })).toHaveCount(0)
  for (const level of ['N5', 'N4']) {
    await page.goto(`/ujian-jlpt/${level}`)
    await expect(page.getByText(`Simulasi ${level}`, { exact: true })).toHaveCount(0)
    await expect(page.getByRole('button', { name: 'Kembali ke peta', exact: true })).toBeVisible()
  }
})

test('JLPT: retakes keep the best score and never award the passing XP twice', async ({ page }) => {
  await seedAccount(page, accountState('new'))
  await page.goto('/profil')
  const results = await page.evaluate(async () => {
    const modulePath = '/src/services/local/progressService.ts'
    const { progressService } = await import(modulePath)
    const result = { examId: 'jlpt-n5', badge: null, score: 1, passScore: 0.8, answers: [] }
    const first = await progressService.completeStageExam(result)
    const failed = await progressService.completeStageExam({ ...result, score: 0.2 })
    const repeat = await progressService.completeStageExam(result)
    return { first, failed, repeat, saved: JSON.parse(localStorage.getItem('atum:v1')!) }
  })
  expect(results.first.xpGained).toBeGreaterThan(0)
  expect(results.failed.xpGained).toBe(0)
  expect(results.repeat.xpGained).toBe(0)
  expect(results.saved.progress.units['jlpt-n5']).toMatchObject({
    status: 'completed',
    testScore: 1,
  })
  expect(results.saved.progress.units['tahap-21-ujian']).toBeUndefined()
})

test('JLPT: progress counts completed units across cities, not exam readiness or hidden content', () => {
  const { progress } = accountState('new')
  const n5 = course.stages.filter((stage) => stage.level === 'N5').flatMap((stage) => stage.units)
  const n4 = course.stages
    .filter((stage) => stage.city === 'okayama')
    .flatMap((stage) => stage.units)
  for (const unit of [...n5.slice(0, 17), ...n4.slice(0, 8)])
    progress.units[unit.id] = { status: 'completed' }
  // Kobe sudah rilis, jadi unit k4 lamanya ikut dihitung seperti unit k2 Okayama; id yatim tetap tidak dihitung.
  const kobe = course.stages
    .filter((stage) => stage.city === 'kobe')
    .flatMap((stage) => stage.units)
  for (const unit of kobe) progress.units[unit.id] = { status: 'completed' }
  progress.units['removed-unit'] = { status: 'completed' }
  progress.lessons[n5[17]!.lessons[0]!.id] = {
    sessionsDone: 1,
    completedAt: Date.now(),
    bestAccuracy: 1,
    timesCompleted: 1,
  }
  expect(levelProgressOf(course, progress)).toEqual([
    { level: 'N5', done: 17, total: 34, percent: 50 },
    {
      level: 'N4',
      done: 8 + kobe.length,
      total: n4.length + kobe.length,
      percent: Math.round(((8 + kobe.length) / (n4.length + kobe.length)) * 100),
    },
  ])
  // N3 (Osaka, Kyoto, Nagoya) sudah rilis; N2 disembunyikan sampai saklar `N2_RELEASED` menyala.
  expect(HIDDEN_CITIES).toEqual(N2_RELEASED ? [] : ['shizuoka', 'yokohama', 'tokyo', 'sendai'])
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
    await expect(journey.getByRole('progressbar', { name: /^N5: \d+%$/ })).toBeVisible()
    await expect(journey.getByRole('progressbar')).toHaveCount(1)
    await expect(journey.getByRole('heading', { name: 'N5', exact: true })).toBeVisible()
    await expect(journey.getByRole('heading', { name: 'N4: 0%' })).toHaveCount(0)
    await expect(journey.getByText(/^\d+ \/ \d+$/)).toHaveCount(0)
    const saved = await page.evaluate(() => JSON.parse(localStorage.getItem('atum:v1')!))
    expect(saved.user.contentVersion).toBe(course.contentVersion)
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
      page.getByText('Kurikulumnya ikut JLPT N5 sampai N3', { exact: true }),
    ).toBeVisible()
    await expect(page.getByRole('radio')).toHaveCount(4)
    await expect(page.getByRole('button', { name: 'Lanjut', exact: true })).toBeDisabled()
    expect(await page.evaluate(() => document.documentElement.scrollHeight)).toBeLessThanOrEqual(
      width === 375 ? 660 : 640,
    )
  }
})

test('JLPT: the full onboarding route fits small phones', async ({ page }) => {
  const state = accountState('new')
  state.user!.onboarding = null
  await seedAccount(page, state)
  const next = page.getByRole('button', { name: 'Lanjut', exact: true })
  for (const [width, height] of [
    [375, 660],
    [360, 640],
  ]) {
    await page.setViewportSize({ width, height })
    await page.goto('/onboarding')
    await page.getByRole('radio', { name: /Budaya/ }).click()
    await next.click()
    await next.click()
    await page.getByRole('radio', { name: /Belum sama sekali/ }).click()
    await next.click()
    const route = page.getByRole('list', { name: 'Rute belajarmu' })
    await expect(route.getByRole('listitem')).toHaveCount(5)
    await expect(route.getByRole('listitem').filter({ hasText: 'JLPT N5' })).toHaveCount(1)
    await expect(route.getByRole('listitem').filter({ hasText: 'JLPT N4' })).toHaveCount(1)
    await expect(route.getByRole('listitem').filter({ hasText: 'JLPT N3' })).toHaveCount(1)
    const comingSoon = route.getByRole('listitem').filter({ hasText: 'Segera hadir' })
    await expect(comingSoon).toHaveCount(N2_RELEASED ? 0 : 1)
    await expect(route.getByRole('listitem').last()).toContainText('N2')
    for (const stop of await comingSoon.all()) {
      const atum = stop.locator('[aria-hidden="true"] [data-cat="atum"][data-face]')
      await expect(atum).toBeVisible()
      await expect(atum.locator('.crown')).toBeVisible()
      const gaze = atum.locator('.eyes-open .eyes-look')
      await expect(gaze).toHaveCSS('transform', 'matrix(1, 0, 0, 1, -2.5, 0)')
      await expect(gaze.locator('.eye > ellipse')).toHaveCount(2)
      await expect(gaze.locator('.eye > circle:visible')).toHaveCount(6)
    }
    await expect(route.getByRole('listitem').last()).toBeInViewport({ ratio: 1 })
    await expect(next).toBeInViewport({ ratio: 1 })
    const size = await page.evaluate(() => [
      document.documentElement.scrollWidth,
      document.documentElement.scrollHeight,
    ])
    expect(size).toEqual([width, height])
  }
})
