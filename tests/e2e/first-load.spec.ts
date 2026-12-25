import { expect, test } from './base.ts'
import { accountState } from './accounts.ts'

// Laporan pemilik 12 Desember 2026: atum.pet putih lama saat dibuka. Layar pembuka harus ada di HTML, dan layar
// pertama tidak boleh menunggu indeks suara (sekitar 1,7 MB). Batas ukuran muatan dijaga scripts/check-first-load.mjs.
test.use({ viewport: { width: 375, height: 660 } })

test('layar pembuka ada di HTML sebelum kode aplikasi berjalan', async ({ request }) => {
  const html = await (await request.get('/')).text()
  expect(html).toMatch(/<div id="root">\s*<div class="boot"/)
  expect(html).toContain('class="boot-word"')
})

test('peta tampil walau indeks suara belum datang, sesi menunggunya', async ({ page }) => {
  const state = accountState('migrated')
  state.auth = { status: 'linked', provider: 'email' }
  await page.addInitScript((state) => localStorage.setItem('atum:v1', JSON.stringify(state)), state)
  let release = () => {}
  const held = new Promise<void>((resolve) => (release = resolve))
  // Hanya pengambilan datanya; di server pengembangan URL yang sama juga dipakai modul ?url.
  await page.route(/assets\/voice\/index[^/]*\.json/, async (route) => {
    if (route.request().resourceType() === 'fetch') await held
    await route.continue()
  })

  await page.goto('/belajar')
  await expect(page.getByRole('link', { name: 'Belajar', exact: true })).toBeVisible()
  await expect(page.locator('#root > .boot')).toHaveCount(0)

  // Sesi menyusun soal dari ada tidaknya rekaman, jadi tetap di layar pembuka sampai indeksnya datang.
  await page.goto('/ulangan/sesi')
  await expect(page.locator('#root > .boot')).toBeVisible()
  release()
  await expect(page.locator('#root > .boot')).toHaveCount(0)
  await expect(page.locator('main').first()).toBeVisible()
})

test('Mulai belajar langsung ke kenalan walau indeks suara belum datang', async ({ page }) => {
  await page.route(/assets\/voice\/index[^/]*\.json/, async (route) => {
    if (route.request().resourceType() !== 'fetch') await route.continue()
  })
  await page.goto('/mulai')
  await page.getByRole('button', { name: 'Mulai belajar', exact: true }).click()
  await expect(page.getByRole('heading', { name: 'Pilih bahasa aplikasi' })).toBeVisible()
})
