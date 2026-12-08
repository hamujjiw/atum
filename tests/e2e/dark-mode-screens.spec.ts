import { expect, test } from './base.ts'
import { accountState, seedAccount } from './accounts.ts'
import { expectNoHorizontalScroll } from './helpers.ts'

test('mode gelap: Huruf bertitik, Ulangan segmen Ujian, dan layar pembuka Simulasi N5 memakai tema gelap tanpa gulir samping', async ({
  page,
}) => {
  const state = accountState('new')
  state.user!.settings.theme = 'dark'
  await seedAccount(page, state)
  await page.setViewportSize({ width: 375, height: 660 })

  await page.goto('/persiapan-kana/bertitik')
  expect(await page.evaluate(() => document.documentElement.dataset.theme)).toBe('dark')
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible()
  await expectNoHorizontalScroll(page)

  await page.goto('/ulangan')
  await page.getByRole('radio', { name: 'Ujian' }).click()
  await expect(page.getByText('JLPT', { exact: true })).toBeVisible()
  await expectNoHorizontalScroll(page)

  await page.goto('/ujian/contoh')
  await expect(page.getByRole('button', { name: 'Mulai', exact: true })).toBeVisible()
  await expectNoHorizontalScroll(page)
})
