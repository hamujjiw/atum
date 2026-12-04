import { expect, test, type Page } from './base.ts'
import { seedVerifiedKana } from './accounts.ts'
import { applyPreset, expectNoHorizontalScroll, freshStart } from './helpers.ts'

const button = (page: Page, name: string | RegExp) =>
  page.getByRole('button', { name, exact: typeof name === 'string' })

test('bahasa Inggris: dipilih setelah sapaan, pelajaran pertama ikut berbahasa Inggris', async ({
  page,
}) => {
  await page.setViewportSize({ width: 360, height: 760 })
  await freshStart(page)
  await expect(button(page, 'English')).toHaveCount(0)
  await button(page, 'Mulai belajar').click()
  await expect(page.getByRole('heading', { name: 'Halo, ini atum!' })).toBeVisible()
  await button(page, 'Lanjut').click()
  await expect(page.getByText('Which language do you want to learn in?')).toBeVisible()
  await page.getByRole('radio', { name: /English/ }).click()
  await button(page, 'Lanjut').click()

  // Halaman dimuat ulang dalam bahasa Inggris dan perkenalan berlanjut ke bagian berikutnya.
  await expect(page.getByRole('heading', { name: 'A little, every day' })).toBeVisible()
  await expect(page.locator('html')).toHaveAttribute('lang', 'en')
  await button(page, 'Back').click()
  await expect(page.getByRole('radio', { name: /English/ })).toBeChecked()
  await button(page, 'Next').click()
  await button(page, 'Skip').click()
  await expect(page.getByRole('heading', { name: 'Make your cat' })).toBeVisible()
  await button(page, /^Adopt /).click()
  await page.getByRole('radio', { name: /Culture/ }).click()
  await button(page, 'Continue').click()
  await page.getByRole('radio', { name: /Regular/ }).click()
  await button(page, 'Continue').click()
  await page.getByRole('radio', { name: 'None yet', exact: true }).click()
  await button(page, 'Continue').click()
  await expect(page.getByRole('heading', { name: 'Your learning route' })).toBeVisible()
  await button(page, 'Continue').click()

  await expect(page).toHaveURL(/\/kana$/)
  await seedVerifiedKana(page)
  await button(page, 'Start with N5 basics').click()
  await expect(page).toHaveURL(/\/pelajaran\/paw-01$/)
  // Pelajaran unit lama (f-u1-l1) tidak lagi dibuka dari peta; yang diperiksa pelajaran Paw 01 dari onboarding.
  await expectNoHorizontalScroll(page)
  const choices = page.locator('[role="group"][aria-label="Your answer"] button')
  for (let card = 0; card < 6 && !(await choices.count()); card += 1) {
    await page
      .getByRole('button')
      .filter({ hasText: /Got it|Continue|Next/ })
      .first()
      .click()
    await page.waitForTimeout(300)
  }
  // Pilihan arti diterjemahkan.
  await expect(choices.first()).toBeVisible()
  expect((await choices.allInnerTexts()).join(' ')).toMatch(/[a-z]/)
  await expectNoHorizontalScroll(page)
})

test('bahasa bisa diganti di pengaturan dan progres tetap ada', async ({ page }) => {
  await applyPreset(page, /^Pelajar aktif/)
  const progress = await page.evaluate(() => JSON.parse(localStorage.getItem('atum:v1')!).progress)
  await page.goto('/pengaturan')
  await page.getByRole('radio', { name: 'English' }).click()
  await expect(page.getByRole('heading', { name: 'Settings', level: 1 })).toBeVisible()
  await expect(page.getByRole('radio', { name: 'English' })).toBeChecked()

  // Peta Paw: nama jari mengikuti bahasa, progres tidak berubah.
  const toe = page.locator('section:has(button[data-current]) button[data-toe]').first()
  await page.goto('/belajar')
  await expect(toe).toHaveAttribute('aria-label', /^Lesson 1, .+, done$/)
  const english = (await toe.getAttribute('aria-label'))!.replace(/^Lesson 1, |, done$/g, '')
  expect(await page.evaluate(() => JSON.parse(localStorage.getItem('atum:v1')!).progress)).toEqual(
    progress,
  )

  await page.goto('/pengaturan')
  await page.getByRole('radio', { name: 'Indonesia', exact: true }).click()
  await expect(page.getByRole('heading', { name: 'Pengaturan', level: 1 })).toBeVisible()
  await page.goto('/belajar')
  await expect(toe).toHaveAttribute('aria-label', /^Pelajaran 1, .+, selesai$/)
  expect(
    (await toe.getAttribute('aria-label'))!.replace(/^Pelajaran 1, |, selesai$/g, ''),
  ).not.toBe(english)
  expect(await page.evaluate(() => JSON.parse(localStorage.getItem('atum:v1')!).progress)).toEqual(
    progress,
  )
})
