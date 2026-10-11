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

test('sesi pertama tahap selalu memberi keping, sesi berikutnya belum tentu', async ({ page }) => {
  await applyPreset(page, /^Mulai kanji/)
  await button(page, 'Panduan unit 6').click()
  await expect(page.getByText('Kostum tahap ini')).toBeVisible()
  await expect(page.getByText('0 dari 9 keping')).toBeVisible()

  await page.goto('/pelajaran/u6-l1')
  await playUntil(page, /Pelajaran selesai|Nilai sempurna/)
  // Popup keping muncul, kepingnya mendarat, lalu popup menutup sendiri.
  const pop = page.getByRole('status').filter({ hasText: 'Dapat 1 keping puzzle' })
  await expect(pop).toBeVisible()
  await expect(pop).toContainText('Puzzle kostum, 1 dari 9 keping terpasang')
  await expect(pop).toBeHidden({ timeout: 9000 })
  await expect(page.getByText('Dapat 1 keping puzzle')).toBeVisible()
  await expect(page.getByText('1/9')).toBeVisible()
  await expect(
    page.getByRole('img', { name: 'Puzzle kostum, 1 dari 9 keping terpasang' }),
  ).toBeVisible()

  // Tahap 2 punya 84 sesi untuk 27 keping: keping kedua paling cepat di sesi keempat.
  await page.goto('/pelajaran/u6-l1')
  await playUntil(page, /Pelajaran selesai|Nilai sempurna/)
  await page.waitForTimeout(3000)
  await expect(page.getByText('Dapat 1 keping puzzle')).toHaveCount(0)
})

test('tes lompat yang melengkapi keping membuka kostum yang bisa langsung dipakai', async ({
  page,
}) => {
  // Soal ulangan diganti soal satu pilihan supaya tes lompat pasti lulus.
  const unit = JSON.parse(readFileSync('content/units/u4.json', 'utf8')) as {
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
  await page.route('**/content/units/u4.json*', (route) =>
    route.fulfill({
      contentType: 'application/javascript',
      body: `export default ${JSON.stringify(unit)}`,
    }),
  )
  // Unit 1 sampai 3 selesai: 36 dari 60 sesi Tahap 1, sekitar 16 dari 27 keping, jadi kostum pertama sudah lengkap.
  await applyPreset(page, /^Pelajar aktif/)
  await page.evaluate(() => {
    const state = JSON.parse(localStorage.getItem('atum:v1') ?? '{}')
    for (const id of ['u1', 'u2', 'u3'])
      state.progress.units[id] = { status: 'completed', testScore: 0.9 }
    localStorage.setItem('atum:v1', JSON.stringify(state))
  })
  // Lulus tes lompat Unit 4 menghitung 12 sesi lagi (sekitar 22 keping): kostum kedua jadi lengkap.
  await page.goto('/ulangan-unit/u4?lompat=1')
  await playUntil(page, /Unit 4 selesai/)
  await expect(page.getByText('Kostum baru!')).toBeVisible()
  await button(page, 'Pakai sekarang').click()
  await expect(button(page, 'Dipakai')).toBeDisabled()
  expect(['onigiri', 'katak', 'maneki']).toContain(await savedCostume(page))
})

test('lemari: pakai dan lepas kostum', async ({ page }) => {
  await applyPreset(page, /^Siap ujian tahap/)
  await page.getByRole('navigation').getByRole('link', { name: 'Profil' }).first().click()
  await page.getByRole('button', { name: /Lemari kostum/ }).click()
  await expect(page).toHaveURL(/\/lemari/)
  await expect(page.getByText('3 dari 3')).toBeVisible()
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

test('pop kombo tampil sebentar lalu tertutup sendiri atau dengan ketukan', async ({ page }) => {
  await applyPreset(page, /Mulai kanji/)
  await page.goto('/gerak-kucing')
  await page.getByRole('radio', { name: 'Katak', exact: true }).click()
  await page.getByRole('button', { name: 'Putar kombo x10' }).click()
  const pop = page.getByRole('status').filter({ hasText: 'Kombo x10!' })
  await expect(pop).toBeAttached()
  await expect(pop).toHaveCount(0, { timeout: 4000 })
  await page.getByRole('button', { name: 'Putar kombo x5' }).click()
  await expect(page.getByRole('status').filter({ hasText: 'Kombo x5!' })).toBeAttached()
  await page.mouse.click(200, 400)
  await expect(page.getByRole('status').filter({ hasText: 'Kombo x5!' })).toHaveCount(0)
})
