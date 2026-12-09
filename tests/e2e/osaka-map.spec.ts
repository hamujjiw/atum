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
  await page.getByRole('radio', { name: 'N3', exact: true }).click()
  await expect(page.getByRole('button', { name: /Papan stasiun Osaka/ })).toHaveCount(0)
  await kobeDone(page, true)
  await page.goto('/kota')
  await page.getByRole('radio', { name: 'N3', exact: true }).click()
  await expect(page.getByRole('button', { name: /Papan stasiun Osaka/ })).toBeVisible()
  if (SHOTS) await page.screenshot({ path: `${SHOTS}/osaka-kota.png`, fullPage: true })
})

test('Osaka: obrolan, cerita, surat, dan tiket yang tersambung ke tahap Paw terbuka untuk admin', async ({
  page,
}) => {
  await kobeDone(page, true)
  await page.goto('/ngobrol?unit=paw-87')
  await expect(page.getByText('Kamu baru saja pindah minggu lalu.')).toBeVisible()
  await page.goto('/cerita/paw-88')
  await expect(page).toHaveURL(/\/cerita\/paw-88$/)
  await expect(page.getByText(/Atum menjemputmu di Stasiun Umeda/)).toBeVisible()
  await expectNoHorizontalScroll(page)
  await page.goto('/surat/surat-os1')
  await expect(page).toHaveURL(/\/surat\/surat-os1$/)
  await page.goto('/tiket/osaka')
  await expect(page.getByText('Tes tiket ke Osaka')).toBeVisible()
  await expect(page.getByText('Konten pelajaran ini sedang disiapkan')).toHaveCount(0)
})

test('Osaka: kegiatan tetap tertutup untuk pengguna biasa', async ({ page }) => {
  await kobeDone(page, false)
  await page.goto('/cerita/paw-88')
  await expect(page).toHaveURL(/\/belajar$/)
  await page.goto('/tiket/osaka')
  await expect(page.getByText('Tes tiket ke Osaka')).toHaveCount(0)
})

test('Osaka: cerita Paw terbuka begitu telapak Paw pemicunya lulus', async ({ page }) => {
  await kobeDone(page, false)
  await page.goto('/cerita/paw-88')
  await expect(page).toHaveURL(/\/belajar$/)
  await page.evaluate(() => {
    const state = JSON.parse(localStorage.getItem('atum:v1')!)
    state.progress.lessons['paw-88:palm'] = { ...state.progress.lessons['paw-84:palm'] }
    localStorage.setItem('atum:v1', JSON.stringify(state))
  })
  await page.goto('/cerita/paw-88')
  await expect(page).toHaveURL(/\/cerita\/paw-88$/)
  await expect(page.getByText(/Atum menjemputmu di Stasiun Umeda/)).toBeVisible()
})

// Surat Osaka dulu memakai id surat-o1..o8 yang sama dengan Okayama, jadi /surat/surat-o1 selalu membuka surat Okayama
// dan surat Osaka tidak pernah terbuka. Tiap surat dikenali dari kota pengirim di kertasnya.
test('Osaka: surat Osaka dan surat Okayama masing-masing terbuka dengan id sendiri', async ({
  page,
}) => {
  await kobeDone(page, true)
  const letters = [
    ['surat-o1', 'Fukuoka'],
    ['surat-o8', 'Fukuoka'],
    ['surat-os1', 'Kobe'],
    ['surat-os3', 'Hiroshima'],
    ['surat-os4', 'Okayama'],
    ['surat-os8', 'Kobe'],
  ]
  for (const [id, place] of letters) {
    await page.goto(`/surat/${id}`)
    await expect(page).toHaveURL(new RegExp(`/surat/${id}$`))
    await expect(
      page.locator('[data-letter-paper]').getByText(place, { exact: true }),
    ).toBeVisible()
  }
})
