import { expect, test } from './base.ts'
import { HIDDEN_CITIES } from '../../src/domain/city'
import { applyPreset } from './helpers'

// Kobe disembunyikan sampai siap (HIDDEN_CITIES); tesnya otomatis aktif lagi begitu penanda dikosongkan.
const kobeHidden = HIDDEN_CITIES.includes('kobe')

const button = (page: import('@playwright/test').Page, name: string | RegExp) =>
  page.getByRole('button', { name, exact: typeof name === 'string' })

test('kota: the station sign shows only the conditional kana reading', async ({ page }) => {
  await applyPreset(page, /^Siap tes tiket/)
  await page.evaluate(() => {
    const state = JSON.parse(localStorage.getItem('atum:v1')!)
    delete state.srs.items['kanji:福']
    delete state.srs.items['kanji:岡']
    localStorage.setItem('atum:v1', JSON.stringify(state))
  })
  await page.goto('/kota')
  const sign = page.getByRole('img', { name: /Papan stasiun Fukuoka/ })
  await expect(sign.locator('rt')).toHaveText('ふくおか')
  await expect(sign).not.toContainText(/ふくおか.*ふくおか/s)
  await page.evaluate(() => {
    const state = JSON.parse(localStorage.getItem('atum:v1')!)
    for (const char of ['福', '岡'])
      state.srs.items[`kanji:${char}`] = { lvl: 1, due: 1, last: 1, ok: 1, ng: 0 }
    localStorage.setItem('atum:v1', JSON.stringify(state))
  })
  await page.reload()
  await expect(sign).toContainText('福岡')
  await expect(sign).not.toContainText('ふくおか')
})

test('kota: gerbang Shinkansen membuka tes tiket ke Hiroshima', async ({ page }) => {
  await applyPreset(page, /^Siap tes tiket/)
  await expect(page.getByRole('img', { name: /Papan stasiun Fukuoka/ })).toBeVisible()
  const later = button(page, 'Lain kali')
  if (await later.isVisible({ timeout: 4000 }).catch(() => false)) await later.click()
  await button(page, 'Ambil tes tiket').click()
  await expect(page.getByRole('dialog', { name: 'Tes tiket ke Hiroshima' })).toBeVisible()
  await button(page, 'Mulai tes').click()
  await expect(page).toHaveURL(/\/tiket\/hiroshima/)
  await expect(page.getByText('Tes tiket ke Hiroshima')).toBeVisible()
})

test('kota: layar pilih kota menampilkan Fukuoka dan Hiroshima yang masih terkunci', async ({
  page,
}) => {
  await applyPreset(page, /^Siap tes tiket/)
  await page.goto('/kota')
  await expect(page.getByRole('img', { name: /Papan stasiun Fukuoka/ })).toBeVisible()
  await expect(page.getByRole('img', { name: /Papan stasiun Hiroshima/ })).toBeVisible()
  await expect(page.getByText('Terkunci').first()).toBeVisible()
  // Tampilan awal hanya plang; kota sekarang terbuka, kota terkunci terbuka lewat plangnya.
  const fukuoka = page.getByRole('button', { name: /Papan stasiun Fukuoka/ })
  const hiroshima = page.getByRole('button', { name: /Papan stasiun Hiroshima/ })
  await expect(fukuoka).toHaveAttribute('aria-expanded', 'true')
  await expect(hiroshima).toHaveAttribute('aria-expanded', 'false')
  await expect(page.getByText(/Tamatkan semua unit Fukuoka, atau lulus tes tiket/)).toBeHidden()
  await hiroshima.click()
  await expect(page.getByText(/Tamatkan semua unit Fukuoka, atau lulus tes tiket/)).toBeVisible()
  await expect(fukuoka).toHaveAttribute('aria-expanded', 'false')
})

test('kota: Kobe tampil terkunci di daftar kota dan membuka tes tiket dari Okayama', async ({
  page,
}) => {
  test.skip(kobeHidden, 'Kobe disembunyikan sementara')
  await applyPreset(page, /^Siap tes tiket/)
  await page.goto('/kota')
  const kobe = page.getByRole('button', { name: /Papan stasiun Kobe/ })
  await expect(kobe).toBeVisible()
  await kobe.click()
  await expect(page.getByText(/Tamatkan semua unit Okayama, atau lulus tes tiket/)).toBeVisible()
})

test('kota: tamat Fukuoka, kucing tiba di Hiroshima lalu peta Hiroshima terbuka', async ({
  page,
}) => {
  await applyPreset(page, /^Mulai Hiroshima/)
  await expect(page).toHaveURL(/\/tiba\?kota=hiroshima/)
  await button(page, 'Lewati').click()
  await expect(page.getByRole('heading', { name: 'Selamat datang di Hiroshima!' })).toBeVisible()
  await expect(page.getByRole('img', { name: /Cap stasiun didapat/ })).toBeVisible()
  await button(page, 'Mulai belajar').click()
  await expect(page).toHaveURL(/\/belajar/)
  await expect(page.getByRole('img', { name: /Papan stasiun Hiroshima/ })).toBeVisible()
  await expect(page.getByRole('button', { name: 'Panduan unit 1', exact: true })).toBeVisible()
  // Animasinya hanya sekali: membuka Belajar lagi tidak kembali ke layar tiba.
  await page.goto('/belajar')
  await expect(page).toHaveURL(/\/belajar/)
})

test('kota: tamat Okayama, kucing tiba di Kobe lalu peta Kobe sampai Tahap 8 terbuka', async ({
  page,
}) => {
  test.skip(kobeHidden, 'Kobe disembunyikan sementara')
  await applyPreset(page, /^Mulai Kobe/)
  await expect(page).toHaveURL(/\/tiba\?kota=kobe/)
  await button(page, 'Lewati').click()
  await expect(page.getByRole('heading', { name: 'Selamat datang di Kobe!' })).toBeVisible()
  await button(page, 'Mulai belajar').click()
  await expect(page).toHaveURL(/\/belajar/)
  await expect(page.getByRole('img', { name: /Papan stasiun Kobe/ })).toBeVisible()
  await expect(page.getByText('Sampai Jumpa, Kobe').first()).toBeAttached()
})
