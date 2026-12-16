import { expect, test } from './base.ts'
import { HIDDEN_CITIES } from '../../src/domain/city'
import { applyPreset } from './helpers'

// Kobe disembunyikan sampai siap (HIDDEN_CITIES); tesnya otomatis aktif lagi begitu penanda dikosongkan.
const kobeHidden = HIDDEN_CITIES.includes('kobe')

const button = (page: import('@playwright/test').Page, name: string | RegExp) =>
  page.getByRole('button', { name, exact: typeof name === 'string' })

for (const reduced of [false, true]) {
  test(`kota: skyline reveals only on city change${reduced ? ', reduced motion' : ''}`, async ({
    page,
  }) => {
    await page.emulateMedia({ reducedMotion: reduced ? 'reduce' : 'no-preference' })
    await page.addInitScript(() => {
      document.addEventListener('animationstart', (event) => {
        const target = event.target as Element
        const sign = target.parentElement
        if (sign?.getAttribute('role') !== 'img') return
        if (!sign.getAttribute('aria-label')?.startsWith('Papan stasiun')) return
        const root = document.documentElement
        root.dataset.stationReveals = String(Number(root.dataset.stationReveals ?? 0) + 1)
      })
    })
    await applyPreset(page, /^Mulai Hiroshima/)
    const sign = page.getByRole('img', { name: /Papan stasiun Hiroshima/ })
    const skyline = sign.locator(':scope > [aria-hidden="true"]')
    await expect(sign).toBeVisible()
    await expect(skyline).toHaveCSS(
      reduced ? 'animation-name' : 'animation-duration',
      reduced ? 'none' : '0.25s',
    )
    const reveals = () =>
      page.evaluate(() => Number(document.documentElement.dataset.stationReveals ?? 0))
    await expect.poll(reveals).toBe(reduced ? 0 : 1)
    const later = button(page, 'Lain kali')
    if (await later.isVisible()) await later.click()

    await button(page, 'Ganti kota').click()
    await button(page, 'Kembali').click()
    await expect(skyline).toHaveCSS('animation-name', 'none')
    const nav = page.getByRole('navigation', { name: 'Navigasi utama' })
    await nav.getByRole('link', { name: /^Ulangan/ }).click()
    await nav.getByRole('link', { name: 'Belajar', exact: true }).click()
    await expect(skyline).toHaveCSS('animation-name', 'none')

    await button(page, 'Ganti kota').click()
    await button(page, /Papan stasiun Fukuoka/).click()
    await button(page, 'Masuk ke Fukuoka').click()
    const changed = page.getByRole('img', { name: /Papan stasiun Fukuoka/ })
    await expect(changed).toBeVisible()
    await expect(changed.locator(':scope > [aria-hidden="true"]')).toHaveCSS(
      reduced ? 'animation-name' : 'animation-duration',
      reduced ? 'none' : '0.25s',
    )
    await expect.poll(reveals).toBe(reduced ? 0 : 2)
  })
}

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
      state.srs.items[`kanji:${char}`] = { lvl: 4, due: 1, last: 1, ok: 4, ng: 0 }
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
  await page.getByRole('radio', { name: 'N4', exact: true }).click()
  const kobe = page.getByRole('button', { name: /Papan stasiun Kobe/ })
  await expect(kobe).toBeVisible()
  await kobe.click()
  await expect(page.getByText(/Tamatkan semua unit Okayama, atau lulus tes tiket/)).toBeVisible()
})

test('kota: tamat Fukuoka, peta Hiroshima langsung terbuka', async ({ page }) => {
  await applyPreset(page, /^Mulai Hiroshima/)
  await expect(page).toHaveURL(/\/belajar/)
  await expect(page.getByRole('img', { name: /Papan stasiun Hiroshima/ })).toBeVisible()
  // Peta Hiroshima kini peta Paw 24 unit: unit pertamanya Paw 25.
  await expect(page.getByRole('button', { name: 'Panduan unit 25', exact: true })).toBeVisible()
})

test('kota: tamat Okayama, peta Kobe sampai Tahap 8 terbuka', async ({ page }) => {
  test.skip(kobeHidden, 'Kobe disembunyikan sementara')
  await applyPreset(page, /^Mulai Kobe/)
  await expect(page).toHaveURL(/\/belajar/)
  await expect(page.getByRole('img', { name: /Papan stasiun Kobe/ })).toBeVisible()
  await expect(page.getByText('Sampai Jumpa, Kobe').first()).toBeAttached()
})

// Okayama disembunyikan sampai Paw 37-52 masuk (PR #77): kurikulum lama k2 tidak boleh terjangkau.
test('kota: tamat Hiroshima (Paw 36) tidak melihat Okayama maupun unit k2 lama', async ({
  page,
}) => {
  test.skip(!HIDDEN_CITIES.includes('okayama'), 'Okayama sudah dibuka')
  await applyPreset(page, /^Tamat Hiroshima/)
  await expect(page.getByRole('img', { name: /Papan stasiun Hiroshima/ })).toBeVisible()
  await expect(page.getByRole('img', { name: /Papan stasiun Okayama/ })).toHaveCount(0)
  await expect(page.locator('a[href*="k2-u"]')).toHaveCount(0)
  await expect(page.getByText('Jalan-jalan di Kota', { exact: true })).toHaveCount(0)
  await page.goto('/kota')
  await expect(page.getByRole('img', { name: /Papan stasiun Hiroshima/ })).toBeVisible()
  await expect(page.getByRole('button', { name: /Papan stasiun Okayama/ })).toHaveCount(0)
  await expect(page.getByText(/Okayama/)).toHaveCount(0)
})
