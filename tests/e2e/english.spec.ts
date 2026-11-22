import { expect, test, type Page } from './base.ts'
import { seedVerifiedKana } from './accounts.ts'
import {
  applyPreset,
  expectNoHorizontalScroll,
  freshStart,
  LABELS,
  playUntil,
  summaryNext,
} from './helpers.ts'

const NEW_WORD = /New (word|character)/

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

  await expect(page.getByRole('heading', { name: 'Kana first' })).toBeVisible()
  await seedVerifiedKana(page)
  await button(page, 'Start with N5 basics').click()
  await expect(page).toHaveURL(/\/pelajaran\/paw-01$/)
  await page.goto('/pelajaran/f-u1-l1')
  await expect(page).toHaveURL(/\/pelajaran\/f-u1-l1/)
  // Sesi pertama dibuka dengan soal huruf baru yang ikut berbahasa Inggris.
  await expect(page.getByText(NEW_WORD).first()).toBeVisible()
  await expectNoHorizontalScroll(page)
  const choices = page.locator('[role="group"][aria-label="Your answer"] button')
  for (let card = 0; card < 4 && !(await choices.count()); card += 1) {
    await page
      .getByRole('button')
      .filter({ hasText: /Got it|Continue/ })
      .first()
      .click()
    await page.waitForTimeout(300)
  }
  // Pilihan arti diterjemahkan.
  await expect(choices.first()).toBeVisible()
  expect((await choices.allInnerTexts()).join(' ')).toMatch(/[a-z]/)
  await expectNoHorizontalScroll(page)

  await playUntil(page, /Ready to go without hints/, undefined, LABELS.en)
  await button(page, 'Continue').click()
  await expect(page.getByText('No hints')).toBeVisible()
  await playUntil(page, /Lesson complete|Perfect score/, undefined, LABELS.en)
  await summaryNext(page, 'Continue')
  await button(page, 'Continue').click()
  await expect(page.getByRole('heading', { name: 'Save your progress' })).toBeVisible()
  await button(page, 'Maybe later').click()
  await expect(page).toHaveURL(/\/belajar/)
  await expect(
    page.getByRole('button', { name: /^Lesson 1, Greet people, continue/ }),
  ).toBeVisible()
})

test('bahasa bisa diganti di pengaturan dan progres tetap ada', async ({ page }) => {
  await applyPreset(page, /^Pelajar aktif/)
  const progress = await page.evaluate(() => JSON.parse(localStorage.getItem('atum:v1')!).progress)
  await page.goto('/pengaturan')
  await page.getByRole('radio', { name: 'English' }).click()
  await expect(page.getByRole('heading', { name: 'Settings', level: 1 })).toBeVisible()
  await expect(page.getByRole('radio', { name: 'English' })).toBeChecked()

  await page.goto('/belajar')
  await expect(page.getByRole('button', { name: 'Stage 1 exam, locked' })).toBeVisible()
  await expect(page.getByText('My Days', { exact: true })).toBeVisible()
  const englishUnit = page.getByRole('region', { name: '1 · What Time Is It?' })
  await expect(englishUnit.getByRole('button', { name: /Lesson 1,.*done/ })).toBeVisible()
  expect(await page.evaluate(() => JSON.parse(localStorage.getItem('atum:v1')!).progress)).toEqual(
    progress,
  )

  await page.goto('/pengaturan')
  await page.getByRole('radio', { name: 'Bahasa Indonesia' }).click()
  await expect(page.getByRole('heading', { name: 'Pengaturan', level: 1 })).toBeVisible()
  await page.goto('/belajar')
  await expect(page.getByText('Hari-hariku', { exact: true })).toBeVisible()
  const indonesianUnit = page.getByRole('region', { name: '1 · Jam Berapa?' })
  await expect(indonesianUnit.getByRole('button', { name: /Pelajaran 1,.*selesai/ })).toBeVisible()
  expect(await page.evaluate(() => JSON.parse(localStorage.getItem('atum:v1')!).progress)).toEqual(
    progress,
  )
})
