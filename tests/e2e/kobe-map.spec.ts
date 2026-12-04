import { expect, test, type Page } from './base.ts'
import { applyPreset, expectNoHorizontalScroll } from './helpers.ts'

const SHOTS = process.env.KOBE_SHOTS

async function asAdmin(page: Page) {
  await page.evaluate(() => {
    const state = JSON.parse(localStorage.getItem('atum:v1')!)
    state.demo.admin = true
    localStorage.setItem('atum:v1', JSON.stringify(state))
  })
}

async function dismiss(page: Page) {
  for (const name of ['Lain kali', 'Nanti saja']) {
    const button = page.getByRole('button', { name, exact: true })
    if (await button.isVisible({ timeout: 1500 }).catch(() => false)) await button.click()
  }
}

test('Kobe: admin yang tamat Okayama melihat peta 12 tahap Paw 61–84 dan bisa mulai Paw 61', async ({
  page,
}) => {
  await applyPreset(page, /^Tamat Okayama/)
  await asAdmin(page)
  await page.goto('/kota')
  await page.getByRole('button', { name: /Papan stasiun Kobe/ }).click()
  await page.getByRole('button', { name: 'Masuk ke Kobe' }).click()
  await page.getByRole('button', { name: 'Jelajahi Kobe' }).click()
  await expect(page).toHaveURL(/\/belajar/)
  await expect(page.getByRole('img', { name: /Papan stasiun Kobe/ })).toBeVisible()
  await dismiss(page)
  await expect(page.getByRole('button', { name: 'Panduan unit 61' })).toBeVisible()
  await expect(page.getByText('Pamit dari Kobe').first()).toBeAttached()
  await expectNoHorizontalScroll(page)
  if (SHOTS) await page.screenshot({ path: `${SHOTS}/kobe-peta.png` })

  await page.goto('/pelajaran/paw-61?langkah=one')
  await expect(page.getByRole('button', { name: 'Keluar dari pelajaran' })).toBeVisible()
  await expectNoHorizontalScroll(page)
  if (SHOTS) {
    await page.waitForTimeout(600)
    await page.screenshot({ path: `${SHOTS}/kobe-paw-61.png` })
  }
})

test('Kobe: pengguna biasa yang tamat Okayama tetap tidak melihat Kobe', async ({ page }) => {
  await applyPreset(page, /^Tamat Okayama/)
  await page.goto('/kota')
  await expect(page.getByRole('button', { name: /Papan stasiun Kobe/ })).toHaveCount(0)
  await expect(page.getByText('Mulai tinggal di Kobe')).toHaveCount(0)
})

test('Kobe: Paw 60 tidak berlanjut ke Paw 61 dan Paw 61 tertutup untuk pengguna biasa', async ({
  page,
}) => {
  await applyPreset(page, /^Tamat Okayama/)
  await page.goto('/pelajaran/paw-60')
  await expect(page.getByText('Paw 60 selesai!')).toBeVisible()
  await expect(page.getByRole('button', { name: 'Mulai tinggal di Kobe' })).toHaveCount(0)

  await page.goto('/pelajaran/paw-61?langkah=one')
  await expect(page.getByText('Paw ini belum rilis.')).toBeVisible()
  await expect(page.getByRole('button', { name: 'Keluar dari pelajaran' })).toHaveCount(0)

  // Paw 62 sesudahnya: tombolnya kembali ke peta, bukan ke Paw Kobe lain yang juga belum rilis.
  await page.goto('/pelajaran/paw-62?langkah=one')
  await expect(page.getByText('Paw ini belum rilis.')).toBeVisible()
  await page.getByRole('button', { name: 'Kembali ke peta' }).click()
  await expect(page).toHaveURL(/\/belajar/)
})

test('Kobe: demo Siap Paw terbaru tidak menandai Paw Kobe selesai', async ({ page }) => {
  await applyPreset(page, /^Siap Paw terbaru/)
  const done = await page.evaluate(() => {
    const state = JSON.parse(localStorage.getItem('atum:v1')!)
    return Object.keys(state.progress.lessons).filter((key) => Number(key.slice(4, 6)) >= 60)
  })
  expect(done).toEqual([])
})
