import { readFileSync } from 'node:fs'
import { expect, test, type Page } from '@playwright/test'
import { applyPreset, playUntil, summaryNext } from './helpers.ts'

const button = (page: Page, name: string) => page.getByRole('button', { name, exact: true })

const savedWear = (page: Page) =>
  page.evaluate(
    () =>
      (
        JSON.parse(localStorage.getItem('atum:v1') ?? '{}') as {
          user?: { closet?: { wear?: Record<string, string> } }
        }
      ).user?.closet?.wear ?? {},
  )

// Aksesori tiga tempat (PRD Kostum v2 langkah A2): Lemari, Toko, dan migrasi.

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
  expect(await savedWear(page)).toEqual({})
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
  await page.getByRole('button', { name: /Lemari aksesori/ }).click()
  await expect(page).toHaveURL(/\/lemari/)
}

const tab = (page: Page, name: string) => page.getByRole('radio', { name, exact: true })

const slot = (page: Page, name: string) => button(page, name)

const OWN = `
  const own = (id) => (user.closet.owned[id] = { at: 1, price: 150, from: 'shop' })
  own('topi-koki'); own('beanie'); own('celemek'); own('cangkir'); own('uchiwa')
`

test('lemari: kepala, badan, dan tangan dipakai bersama dan dilepas satu per satu', async ({
  page,
}) => {
  await applyPreset(page, /^Siap ujian tahap/)
  await setUser(page, OWN)
  await page.reload()
  await openWardrobe(page)
  const cat = page.locator('main [data-cat]').first()

  await button(page, 'Pakai Topi koki').click()
  await expect(button(page, 'Topi koki, sedang dipakai')).toHaveAttribute('aria-pressed', 'true')
  expect(await savedWear(page)).toEqual({ head: 'topi-koki' })
  await slot(page, 'Badan').click()
  await button(page, 'Pakai Celemek kafe').click()
  await slot(page, 'Tangan').click()
  await button(page, 'Pakai Cangkir hangat').click()
  expect(await savedWear(page)).toEqual({
    head: 'topi-koki',
    body: 'celemek',
    hand: 'cangkir',
  })
  await expect(page.getByText('Dipakai: Topi koki, Celemek kafe, Cangkir hangat')).toBeVisible()
  // Ketiganya tergambar di kucing.
  await expect(cat.locator('.acc-head')).toHaveCount(1)
  await expect(cat.locator('.acc-body')).toHaveCount(1)
  await expect(cat.locator('.acc-hand')).toHaveCount(1)

  // Mengganti di satu tempat tidak mengubah tempat lain.
  await button(page, 'Pakai Kipas uchiwa').click()
  expect(await savedWear(page)).toMatchObject({ body: 'celemek', hand: 'uchiwa' })

  // Petak "Tanpa" melepas satu tempat saja.
  await button(page, 'Lepas aksesori Tangan').click()
  expect(await savedWear(page)).toEqual({ head: 'topi-koki', body: 'celemek' })
  await slot(page, 'Kepala').click()
  await button(page, 'Lepas aksesori Kepala').click()
  expect(await savedWear(page)).toEqual({ body: 'celemek' })
  await expect(cat.locator('.acc-head')).toHaveCount(0)
})

test('lemari: tempat tanpa barang menawarkan Toko', async ({ page }) => {
  await applyPreset(page, /^Siap ujian tahap/)
  await setUser(page, 'user.closet.owned = {}; user.closet.wear = {}')
  await page.reload()
  await openWardrobe(page)
  await expect(page.getByText('Kamu belum punya aksesori untuk tempat ini.')).toBeVisible()
  await button(page, 'Lihat Toko').click()
  await expect(button(page, 'Lihat Topi jerami')).toBeVisible()
})

test('toko: pratinjau dipadukan dengan barang lain, beli, saldo berkurang tapi XP tetap, lalu pakai', async ({
  page,
}) => {
  await applyPreset(page, /^Siap ujian tahap/)
  await setUser(
    page,
    "user.closet.owned.cangkir = { at: 1, price: 150, from: 'shop' }; user.closet.spent = 150; user.closet.wear = { hand: 'cangkir' }",
  )
  await page.reload()
  await openWardrobe(page)
  await expect(page.getByLabel('Saldo 210 koban')).toBeVisible()
  await tab(page, 'Toko').click()
  await button(page, 'Lihat Topi koki').click()
  await expect(button(page, 'Topi koki, sedang dilihat')).toBeVisible()
  // Pratinjau memakaikan topi tanpa melepas cangkir.
  await expect(page.getByText('Dipakai: Topi koki, Cangkir hangat')).toBeVisible()
  expect(await savedWear(page)).toEqual({ hand: 'cangkir' })
  await button(page, 'Beli · 150').click()
  await expect(page.getByText('Saldo setelah beli: 60 koban')).toBeVisible()
  await button(page, 'Beli').click()
  await expect(page.getByRole('heading', { name: 'Aksesori baru!' })).toBeVisible()
  await button(page, 'Pakai sekarang').click()
  expect(await savedWear(page)).toEqual({ head: 'topi-koki', hand: 'cangkir' })
  await expect(page.getByLabel('Saldo 60 koban')).toBeVisible()
  const saved = await page.evaluate(
    () =>
      (
        JSON.parse(localStorage.getItem('atum:v1') ?? '{}') as {
          user: { stats: { xpTotal: number }; closet: { spent: number } }
        }
      ).user,
  )
  expect(saved.stats.xpTotal).toBe(360)
  expect(saved.closet.spent).toBe(300)
  await expect(button(page, 'Beli · 150')).toHaveCount(0)
})

test('toko: tiap tempat punya barangnya sendiri dan yang eksklusif tidak dijual', async ({
  page,
}) => {
  await applyPreset(page, /^Siap ujian tahap/)
  await openWardrobe(page)
  await tab(page, 'Toko').click()
  await expect(button(page, 'Lihat Topi jerami')).toBeVisible()
  await expect(button(page, 'Lihat Kabuto samurai')).toHaveCount(0)
  await expect(button(page, 'Lihat Celemek kafe')).toHaveCount(0)
  await slot(page, 'Badan').click()
  await expect(button(page, 'Lihat Celemek kafe')).toBeVisible()
  await expect(button(page, 'Lihat Jubah kerajaan')).toBeVisible()
  await slot(page, 'Tangan').click()
  await expect(button(page, 'Lihat Tongkat bintang')).toBeVisible()
  await expect(button(page, 'Lihat Topi jerami')).toHaveCount(0)
})

test('toko: saldo kurang mematikan tombol beli', async ({ page }) => {
  await applyPreset(page, /^Siap ujian tahap/)
  await setUser(page, 'user.stats.xpTotal = 100')
  await page.reload()
  await openWardrobe(page)
  await tab(page, 'Toko').click()
  await button(page, 'Lihat Topi jerami').click()
  await expect(button(page, 'Kurang 50 koban')).toBeDisabled()
})

test('lemari: pengguna lama dimigrasi sekali dan kartu pemberitahuan bisa ditutup', async ({
  page,
}) => {
  await applyPreset(page, /^Siap ujian tahap/)
  // Lemari versi lama (kostum set) dan kolom costume lama: diulang dari progres, kostum lama dikembalikan.
  await setUser(
    page,
    "user.closet = { owned: { katak: { at: 1, price: 0, from: 'legacy' } }, spent: 0, bonus: 0, migrated: 1 }; user.costume = 'jam-weker'",
  )
  await page.reload()
  await openWardrobe(page)
  await expect(page.getByText(/Kostum lamamu sudah diganti/)).toBeVisible()
  await expect(page.getByText('Tanpa aksesori').first()).toBeVisible()
  expect(await savedWear(page)).toEqual({})
  await button(page, 'Oke').click()
  await expect(page.getByText(/Kostum lamamu sudah diganti/)).toHaveCount(0)
  await page.reload()
  await expect(page.getByText(/Kostum lamamu sudah diganti/)).toHaveCount(0)
})

test('pop kombo tampil sebentar lalu tertutup sendiri atau dengan ketukan', async ({ page }) => {
  await applyPreset(page, /Mulai kanji/)
  await page.goto('/gerak-kucing')
  await page.getByRole('radio', { name: 'Topi koki', exact: true }).click()
  await page.getByRole('button', { name: 'Putar kombo x10' }).click()
  const pop = page.getByRole('status').filter({ hasText: 'Kombo x10!' })
  await expect(pop).toBeAttached()
  await expect(pop).toHaveCount(0, { timeout: 4000 })
  await page.getByRole('button', { name: 'Putar kombo x5' }).click()
  await expect(page.getByRole('status').filter({ hasText: 'Kombo x5!' })).toBeAttached()
  await page.mouse.click(200, 400)
  await expect(page.getByRole('status').filter({ hasText: 'Kombo x5!' })).toHaveCount(0)
})
