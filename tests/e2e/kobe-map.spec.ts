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

test('Kobe: pengguna biasa yang tamat Okayama bisa masuk Kobe dan melihat petanya', async ({
  page,
}) => {
  await applyPreset(page, /^Tamat Okayama/)
  await page.goto('/kota')
  await expect(page.getByText('Belum rilis')).toHaveCount(0)
  await expect(page.getByText('Segera hadir')).toHaveCount(0)
  await page.getByRole('button', { name: /Papan stasiun Kobe/ }).click()
  await page.getByRole('button', { name: 'Masuk ke Kobe' }).click()
  await page.getByRole('button', { name: 'Jelajahi Kobe' }).click()
  await expect(page).toHaveURL(/\/belajar/)
  await dismiss(page)
  await expect(page.getByRole('button', { name: 'Panduan unit 61' })).toBeVisible()
  await expectNoHorizontalScroll(page)
})

test('Kobe: Paw 60 berlanjut ke Paw 61 dan Paw 61 terbuka setelah Okayama tamat', async ({
  page,
}) => {
  await applyPreset(page, /^Tamat Okayama/)
  await page.goto('/pelajaran/paw-60')
  await expect(page.getByText('Paw 60 selesai!')).toBeVisible()
  await expect(page.getByRole('button', { name: 'Mulai tinggal di Kobe' })).toBeVisible()

  await page.goto('/pelajaran/paw-61?langkah=one')
  await expect(page.getByText('Paw ini belum rilis.')).toHaveCount(0)
  await expect(page.getByRole('button', { name: 'Keluar dari pelajaran' })).toBeVisible()

  // Paw 62 belum terbuka sebelum Paw 61 lulus.
  await page.goto('/pelajaran/paw-62?langkah=one')
  await expect(page.getByText('Paw ini belum rilis.')).toHaveCount(0)
  await expect(page.getByRole('button', { name: 'Keluar dari pelajaran' })).toHaveCount(0)
})

test('Kobe: tidak terbuka lebih awal untuk pengguna yang belum tamat Okayama', async ({ page }) => {
  await applyPreset(page, /^Mulai Okayama/)
  await page.goto('/pelajaran/paw-61?langkah=one')
  await expect(page.getByText('Paw ini belum rilis.')).toHaveCount(0)
  await expect(page.getByRole('button', { name: 'Keluar dari pelajaran' })).toHaveCount(0)
  await page.goto('/kota')
  await page.getByRole('button', { name: /Papan stasiun Kobe/ }).click()
  await expect(page.getByRole('button', { name: 'Masuk ke Kobe' })).toHaveCount(0)
})

test('demo Siap Paw terbaru menyiapkan Paw 156 tanpa menandainya selesai', async ({ page }) => {
  await applyPreset(page, /^Siap Paw terbaru/)
  const done = await page.evaluate(() => {
    const state = JSON.parse(localStorage.getItem('atum:v1')!)
    return Object.keys(state.progress.lessons).map((key) => Number(key.split(':')[0]!.slice(4)))
  })
  expect(done).toContain(155)
  expect(done.filter((paw) => paw >= 156)).toEqual([])
})
