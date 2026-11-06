import { readFileSync } from 'node:fs'
import { expect, test, type Page } from '@playwright/test'
import { applyPreset, playUntil, summaryNext } from './helpers.ts'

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

test('sesi pertama tahap memberi satu keping, sesi lain paling banyak satu', async ({ page }) => {
  await applyPreset(page, /^Mulai kanji/)
  await button(page, 'Panduan unit 1').click()
  await expect(page.getByText('Kostum tahap ini')).toBeVisible()
  await expect(page.getByText('0 dari 6 keping')).toBeVisible()

  await page.goto('/pelajaran/u3-l1')
  await playUntil(page, /Pelajaran selesai|Nilai sempurna/)
  // Popup keping muncul, kepingnya mendarat, lalu popup menutup sendiri.
  const pop = page.getByRole('status').filter({ hasText: 'Dapat 1 keping puzzle' })
  await expect(pop).toBeVisible()
  await expect(pop).toContainText('Puzzle kostum, 1 dari 6 keping terpasang')
  await expect(pop).toBeHidden({ timeout: 9000 })
  // Kartu keping ada di layar kedua ringkasan.
  await summaryNext(page)
  await expect(page.getByText('Dapat 1 keping puzzle')).toBeVisible()
  await expect(page.getByText('1/6')).toBeVisible()
  await expect(
    page.getByRole('img', { name: 'Puzzle kostum, 1 dari 6 keping terpasang' }),
  ).toBeVisible()

  // Tahap 2 punya 24 sesi untuk 18 keping: sesi berikutnya memberi satu keping atau tidak sama sekali.
  await page.goto('/pelajaran/u3-l1')
  await playUntil(page, /Pelajaran selesai|Nilai sempurna/)
  await page.waitForTimeout(3000)
  await expect(page.getByRole('status').filter({ hasText: 'Dapat 1 keping puzzle' })).toBeHidden({
    timeout: 9000,
  })
  await summaryNext(page)
  await expect(page.getByText(/^Dapat 2 keping puzzle$/)).toHaveCount(0)
  if (await page.getByText('Dapat 1 keping puzzle').count())
    await expect(page.getByText('2/6')).toBeVisible()
})

test('tes lompat yang melengkapi keping membuka kostum yang bisa langsung dipakai', async ({
  page,
}) => {
  // Soal ulangan diganti soal satu pilihan supaya tes lompat pasti lulus.
  const unit = JSON.parse(readFileSync('content/units/u3b.json', 'utf8')) as {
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
  await page.route('**/content/units/u3b.json*', (route) =>
    route.fulfill({
      contentType: 'application/javascript',
      body: `export default ${JSON.stringify(unit)}`,
    }),
  )
  // Pelajar aktif sudah menyelesaikan 4 dari 24 sesi Hiroshima Tahap 1 (belum ada kostum lengkap).
  await applyPreset(page, /^Pelajar aktif/)
  // Lulus tes lompat Hiroshima Unit 2 menghitung 12 sesi lagi: kostum tahap itu jadi lengkap.
  await page.goto('/ulangan-unit/u3b?lompat=1')
  await playUntil(page, /Unit 2 selesai/)
  await expect(page.getByText('Kostum baru!')).toBeVisible()
  await button(page, 'Pakai sekarang').click()
  await expect(button(page, 'Dipakai')).toBeDisabled()
  expect(['jam-weker', 'bebek', 'daruma']).toContain(await savedCostume(page))
})

test('lemari: pakai dan lepas kostum', async ({ page }) => {
  await applyPreset(page, /^Siap ujian tahap/)
  await page.getByRole('navigation').getByRole('link', { name: 'Profil' }).first().click()
  await page.getByRole('button', { name: /Lemari kostum/ }).click()
  await expect(page).toHaveURL(/\/lemari/)
  await expect(
    page.getByRole('region', { name: 'Tahap 1 · Hari Pertama' }).getByText('3 dari 3'),
  ).toBeVisible()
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
