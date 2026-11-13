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

const setUser = (page: Page, patch: string) =>
  page.evaluate((code) => {
    const state = JSON.parse(localStorage.getItem('atum:v1') ?? '{}') as {
      user: Record<string, unknown>
    }
    new Function('user', code)(state.user)
    localStorage.setItem('atum:v1', JSON.stringify(state))
  }, patch)

const openWardrobe = async (page: Page) => {
  await page.getByRole('navigation').getByRole('link', { name: 'Profil' }).first().click()
  await page.getByRole('button', { name: /Lemari kostum/ }).click()
  await expect(page).toHaveURL(/\/lemari/)
}

const tab = (page: Page, name: string) => page.getByRole('radio', { name, exact: true })

test('lemari: pakai dan lepas kostum yang dimiliki', async ({ page }) => {
  await applyPreset(page, /^Siap ujian tahap/)
  await setUser(page, "user.closet.owned.onigiri = { at: 1, price: 150, from: 'shop' }")
  await page.reload()
  await openWardrobe(page)
  await button(page, 'Pakai kostum Onigiri').click()
  await expect(button(page, 'Kostum Onigiri, sedang dipakai')).toHaveAttribute(
    'aria-pressed',
    'true',
  )
  expect(await savedCostume(page)).toBe('onigiri')
  await expect(page.getByText('Dipakai: Onigiri')).toBeVisible()
  await button(page, 'Lepas kostum').first().click()
  expect(await savedCostume(page)).toBeNull()
  await expect(page.getByText('Tanpa kostum').first()).toBeVisible()
})

test('toko: beli dengan saldo cukup, saldo berkurang tapi XP tetap, lalu pakai', async ({
  page,
}) => {
  await applyPreset(page, /^Siap ujian tahap/)
  await openWardrobe(page)
  await expect(page.getByLabel('Saldo 360 koban')).toBeVisible()
  await tab(page, 'Toko').click()
  await button(page, 'Lihat kostum Onigiri').click()
  await expect(button(page, 'Kostum Onigiri, sedang dilihat')).toBeVisible()
  await button(page, 'Beli · 150').click()
  await expect(page.getByText('Saldo setelah beli: 210 koban')).toBeVisible()
  await button(page, 'Beli').click()
  await expect(page.getByRole('heading', { name: 'Kostum baru!' })).toBeVisible()
  await button(page, 'Pakai sekarang').click()
  expect(await savedCostume(page)).toBe('onigiri')
  await expect(page.getByLabel('Saldo 210 koban')).toBeVisible()
  const saved = await page.evaluate(
    () =>
      (
        JSON.parse(localStorage.getItem('atum:v1') ?? '{}') as {
          user: { stats: { xpTotal: number }; closet: { spent: number } }
        }
      ).user,
  )
  expect(saved.stats.xpTotal).toBe(360)
  expect(saved.closet.spent).toBe(150)
  await tab(page, 'Toko').click()
  await expect(button(page, 'Beli · 150')).toHaveCount(0)
})

test('toko: saldo kurang mematikan tombol beli', async ({ page }) => {
  await applyPreset(page, /^Siap ujian tahap/)
  await setUser(page, 'user.stats.xpTotal = 100')
  await page.reload()
  await openWardrobe(page)
  await tab(page, 'Toko').click()
  await button(page, 'Lihat kostum Onigiri').click()
  await expect(button(page, 'Kurang 50 koban')).toBeDisabled()
})

test('lemari: pengguna lama dimigrasi sekali dan kartu pemberitahuan bisa ditutup', async ({
  page,
}) => {
  await applyPreset(page, /^Siap ujian tahap/)
  // Tanpa lemari berarti belum dimigrasi; kostum yang dipakai sudah pensiun dari katalog.
  await setUser(page, "delete user.closet; user.costume = 'jam-weker'")
  await page.reload()
  await openWardrobe(page)
  await expect(page.getByText(/Kostum sekarang dibeli dengan koban/)).toBeVisible()
  await expect(page.getByText('Tanpa kostum').first()).toBeVisible()
  await button(page, 'Oke').click()
  await expect(page.getByText(/Kostum sekarang dibeli dengan koban/)).toHaveCount(0)
  await page.reload()
  await expect(page.getByText(/Kostum sekarang dibeli dengan koban/)).toHaveCount(0)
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
