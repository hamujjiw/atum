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

// Puzzle dihapus (PRD Kostum langkah 3). Toko, beli, dan migrasi ditulis ulang di langkah 4 dan 7.

test('sesi pelajaran tidak lagi memberi keping puzzle dan lembar unit tanpa kartu kostum', async ({
  page,
}) => {
  await applyPreset(page, /^Mulai kanji/)
  await button(page, 'Panduan unit 1').click()
  await expect(page.getByText('Kostum tahap ini')).toHaveCount(0)
  await expect(page.getByText(/keping/)).toHaveCount(0)

  await page.goto('/pelajaran/u3-l1')
  await playUntil(page, /Pelajaran selesai|Nilai sempurna/)
  await page.waitForTimeout(3000)
  await expect(page.getByText(/keping puzzle/)).toHaveCount(0)
  await summaryNext(page)
  await expect(page.getByText(/keping puzzle/)).toHaveCount(0)
  await expect(page.getByRole('img', { name: /Puzzle kostum/ })).toHaveCount(0)
})

test('tes lompat yang lulus tidak lagi membuka kostum', async ({ page }) => {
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
  await applyPreset(page, /^Pelajar aktif/)
  await page.goto('/ulangan-unit/u3b?lompat=1')
  await playUntil(page, /Unit 2 selesai/)
  await expect(page.getByText('Kostum baru!')).toHaveCount(0)
  await expect(button(page, 'Pakai sekarang')).toHaveCount(0)
  expect(await savedCostume(page)).toBeNull()
})

// Preset demo belum punya kostum (preset baru menyusul di langkah 4), jadi kostum dimasukkan langsung ke lemari.
const addToCloset = (page: Page, ids: string[]) =>
  page.evaluate((list) => {
    const state = JSON.parse(localStorage.getItem('atum:v1') ?? '{}') as {
      user: { closet: { owned: Record<string, unknown> } }
    }
    for (const id of list) state.user.closet.owned[id] = { at: 1, price: 150, from: 'shop' }
    localStorage.setItem('atum:v1', JSON.stringify(state))
  }, ids)

// Sementara sampai Toko ada (langkah 4): Lemari hanya menampilkan kostum yang sudah dimiliki.
test('lemari: pakai dan lepas kostum yang dimiliki', async ({ page }) => {
  await applyPreset(page, /^Siap ujian tahap/)
  await addToCloset(page, ['onigiri', 'katak'])
  await page.reload()
  await page.getByRole('navigation').getByRole('link', { name: 'Profil' }).first().click()
  await page.getByRole('button', { name: /Lemari kostum/ }).click()
  await expect(page).toHaveURL(/\/lemari/)
  await expect(page.getByRole('img', { name: /Kostum rahasia/ })).toHaveCount(0)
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
