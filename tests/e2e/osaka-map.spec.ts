import { expect, test, type Page } from './base.ts'
import { applyPreset, expectNoHorizontalScroll } from './helpers.ts'

const SHOTS = process.env.OSAKA_SHOTS

/** Tamat Okayama ditambah telapak Paw 84 (akhir Kobe), jadi Paw 85 siap dibuka kalau Osaka sudah rilis. */
async function kobeDone(page: Page, admin: boolean) {
  await applyPreset(page, /^Tamat Okayama/)
  await page.evaluate((admin) => {
    const state = JSON.parse(localStorage.getItem('atum:v1')!)
    state.progress.lessons['paw-84:palm'] = { ...state.progress.lessons['paw-60:palm'] }
    if (admin) state.demo.admin = true
    localStorage.setItem('atum:v1', JSON.stringify(state))
  }, admin)
}

test('Osaka: admin yang tamat Kobe bisa membuka Paw 85', async ({ page }) => {
  await kobeDone(page, true)
  await page.goto('/pelajaran/paw-85?langkah=one')
  await expect(page.getByText('Paw ini belum rilis.')).toHaveCount(0)
  await expect(page.getByRole('button', { name: 'Keluar dari pelajaran' })).toBeVisible()
  await expectNoHorizontalScroll(page)
  if (SHOTS) {
    await page.waitForTimeout(600)
    await page.screenshot({ path: `${SHOTS}/osaka-paw-85.png` })
  }
  await page.goto('/pelajaran/paw-108?langkah=one')
  await expect(page.getByText('Paw ini belum rilis.')).toHaveCount(0)
})

test('Osaka: pengguna biasa yang tamat Kobe belum bisa membuka Paw 85', async ({ page }) => {
  await kobeDone(page, false)
  await page.goto('/pelajaran/paw-85?langkah=one')
  await expect(page.getByText('Paw ini belum rilis.')).toBeVisible()
  await expect(page.getByRole('button', { name: 'Keluar dari pelajaran' })).toHaveCount(0)
})

test('Osaka: papan kota tersembunyi dari pengguna biasa dan berlabel belum rilis untuk admin', async ({
  page,
}) => {
  await kobeDone(page, false)
  await page.goto('/kota')
  await expect(page.getByRole('button', { name: /Papan stasiun Osaka/ })).toHaveCount(0)
  await kobeDone(page, true)
  await page.goto('/kota')
  await expect(page.getByRole('button', { name: /Papan stasiun Osaka/ })).toBeVisible()
  if (SHOTS) await page.screenshot({ path: `${SHOTS}/osaka-kota.png`, fullPage: true })
})
