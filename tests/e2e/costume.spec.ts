import { readFileSync } from 'node:fs'
import { expect, test, type Page } from '@playwright/test'
import { applyPreset, playUntil } from './helpers.ts'

const button = (page: Page, name: string) => page.getByRole('button', { name, exact: true })

const savedCostume = (page: Page) =>
  page.evaluate(
    () =>
      (
        JSON.parse(localStorage.getItem('atum:v1') ?? '{}') as {
          user?: { costume?: string | null }
        }
      ).user?.costume ?? null,
  )

test('sesi pelajaran memberi satu keping puzzle kostum unit', async ({ page }) => {
  await applyPreset(page, /^Mulai kanji/)
  await button(page, 'Panduan unit 6').click()
  await expect(page.getByText('Kostum unit')).toBeVisible()
  await expect(page.getByText('0 dari 12 keping')).toBeVisible()
  await page.goto('/pelajaran/u6-l1')
  await playUntil(page, /Pelajaran selesai|Nilai sempurna/)
  // Popup keping muncul, kepingnya mendarat, lalu popup menutup sendiri.
  const pop = page.getByRole('status').filter({ hasText: 'Dapat 1 keping puzzle' })
  await expect(pop).toBeVisible()
  await expect(pop).toContainText('Puzzle kostum, 1 dari 12 keping terpasang')
  await expect(pop).toBeHidden({ timeout: 8000 })
  await expect(page.getByText('Dapat 1 keping puzzle')).toBeVisible()
  await expect(page.getByText('1/12')).toBeVisible()
  await expect(
    page.getByRole('img', { name: 'Puzzle kostum, 1 dari 12 keping terpasang' }),
  ).toBeVisible()
})

test('lulus unit membuka kostum yang bisa langsung dipakai', async ({ page }) => {
  // Soal ulangan diganti soal satu pilihan supaya tes lompat pasti lulus.
  const unit = JSON.parse(readFileSync('content/units/u6.json', 'utf8')) as {
    test: { questions: { id: string; items: string[] }[] }
  }
  unit.test.questions = unit.test.questions.map((question) => ({
    id: question.id,
    items: question.items,
    type: 'L09',
    prompt: { before: 'これは', after: 'です' },
    choices: ['ほん'],
    answer: 'ほん',
  }))
  await page.route('**/content/units/u6.json*', (route) =>
    route.fulfill({
      contentType: 'application/javascript',
      body: `export default ${JSON.stringify(unit)}`,
    }),
  )
  await applyPreset(page, /^Mulai kanji/)
  await page.goto('/ulangan-unit/u6?lompat=1')
  await playUntil(page, /Unit 6 selesai/)
  await expect(page.getByText('Kostum baru!')).toBeVisible()
  await expect(page.getByText('Gurita')).toBeVisible()
  await button(page, 'Pakai sekarang').click()
  await expect(button(page, 'Dipakai')).toBeDisabled()
  expect(await savedCostume(page)).toBe('gurita')
})

test('lemari: pakai dan lepas kostum', async ({ page }) => {
  await applyPreset(page, /^Siap ujian tahap/)
  await page.getByRole('navigation').getByRole('link', { name: 'Profil' }).first().click()
  await page.getByRole('button', { name: /Lemari kostum/ }).click()
  await expect(page).toHaveURL(/\/lemari/)
  await expect(page.getByText('5 dari 6')).toBeVisible()
  await expect(page.getByRole('img', { name: /Kostum rahasia/ }).first()).toBeVisible()
  await button(page, 'Pakai kostum Onigiri').click()
  await expect(button(page, 'Kostum Onigiri, sedang dipakai')).toHaveAttribute(
    'aria-pressed',
    'true',
  )
  expect(await savedCostume(page)).toBe('onigiri')
  await expect(page.getByText('Dipakai: Onigiri')).toBeVisible()
  await button(page, 'Lepas kostum').click()
  expect(await savedCostume(page)).toBeNull()
  await expect(page.getByText('Tanpa kostum')).toBeVisible()
})
