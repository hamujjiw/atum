import { expect, test, type Page } from './base.ts'
import { applyPreset, expectNoHorizontalScroll } from './helpers.ts'

const SHOTS = process.env.KYOTO_SHOTS

/** Tamat Okayama ditambah telapak Paw 108 (akhir Osaka), jadi Paw 109 siap dibuka kalau Kyoto sudah rilis. */
async function osakaDone(page: Page, admin: boolean) {
  await applyPreset(page, /^Tamat Okayama/)
  await page.evaluate((admin) => {
    const state = JSON.parse(localStorage.getItem('atum:v1')!)
    state.progress.lessons['paw-108:palm'] = { ...state.progress.lessons['paw-60:palm'] }
    if (admin) state.demo.admin = true
    localStorage.setItem('atum:v1', JSON.stringify(state))
  }, admin)
}

test('Kyoto: admin yang tamat Osaka bisa membuka Paw 109 dan Paw 132', async ({ page }) => {
  await osakaDone(page, true)
  await page.goto('/pelajaran/paw-109?langkah=one')
  await expect(page.getByText('Paw ini belum rilis.')).toHaveCount(0)
  await expect(page.getByRole('button', { name: 'Keluar dari pelajaran' })).toBeVisible()
  await expectNoHorizontalScroll(page)
  if (SHOTS) {
    await page.waitForTimeout(600)
    await page.screenshot({ path: `${SHOTS}/kyoto-paw-109.png` })
  }
  await page.goto('/pelajaran/paw-132?langkah=one')
  await expect(page.getByText('Paw ini belum rilis.')).toHaveCount(0)
})

test('Kyoto: pengguna biasa yang tamat Osaka belum bisa membuka Paw 109', async ({ page }) => {
  await osakaDone(page, false)
  await page.goto('/pelajaran/paw-109?langkah=one')
  await expect(page.getByText('Paw ini belum rilis.')).toBeVisible()
  await expect(page.getByRole('button', { name: 'Keluar dari pelajaran' })).toHaveCount(0)
})

test('Kyoto: papan kota tersembunyi dari pengguna biasa dan tampil untuk admin', async ({
  page,
}) => {
  await osakaDone(page, false)
  await page.goto('/kota')
  await page.getByRole('radio', { name: 'N3', exact: true }).click()
  await expect(page.getByRole('button', { name: /Papan stasiun Kyoto/ })).toHaveCount(0)
  await osakaDone(page, true)
  await page.goto('/kota')
  await page.getByRole('radio', { name: 'N3', exact: true }).click()
  await expect(page.getByRole('button', { name: /Papan stasiun Kyoto/ })).toBeVisible()
  if (SHOTS) await page.screenshot({ path: `${SHOTS}/kyoto-kota.png`, fullPage: true })
})

test('Kyoto: obrolan, cerita, surat, dan tiket yang tersambung ke tahap Paw terbuka untuk admin', async ({
  page,
}) => {
  await osakaDone(page, true)
  await page.goto('/ngobrol?unit=paw-111')
  await expect(page).toHaveURL(/\/ngobrol\?unit=paw-111$/)
  await page.goto('/cerita/paw-112')
  await expect(page).toHaveURL(/\/cerita\/paw-112$/)
  await expect(page.getByText(/Pagi di rumah kayu/)).toBeVisible()
  await expectNoHorizontalScroll(page)
  await page.goto('/surat/surat-q1')
  await expect(page).toHaveURL(/\/surat\/surat-q1$/)
  await page.goto('/tiket/kyoto')
  await expect(page.getByText('Tes tiket ke Kyoto')).toBeVisible()
  await expect(page.getByText('Konten pelajaran ini sedang disiapkan')).toHaveCount(0)
})

test('Kyoto: kegiatan tetap tertutup untuk pengguna biasa', async ({ page }) => {
  await osakaDone(page, false)
  await page.goto('/cerita/paw-112')
  await expect(page).toHaveURL(/\/belajar$/)
  await page.goto('/tiket/kyoto')
  await expect(page.getByText('Tes tiket ke Kyoto')).toHaveCount(0)
})

test('Kyoto: cerita Paw terbuka begitu telapak Paw pemicunya lulus', async ({ page }) => {
  await osakaDone(page, false)
  await page.goto('/cerita/paw-112')
  await expect(page).toHaveURL(/\/belajar$/)
  await page.evaluate(() => {
    const state = JSON.parse(localStorage.getItem('atum:v1')!)
    state.progress.lessons['paw-112:palm'] = { ...state.progress.lessons['paw-108:palm'] }
    localStorage.setItem('atum:v1', JSON.stringify(state))
  })
  await page.goto('/cerita/paw-112')
  await expect(page).toHaveURL(/\/cerita\/paw-112$/)
  await expect(page.getByText(/Pagi di rumah kayu/)).toBeVisible()
})
