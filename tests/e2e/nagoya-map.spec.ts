import { expect, test, type Page } from './base.ts'
import { applyPreset, expectNoHorizontalScroll } from './helpers.ts'

const SHOTS = process.env.NAGOYA_SHOTS

/** Tamat Okayama ditambah telapak Paw 132 (akhir Kyoto), jadi Paw 133 siap dibuka kalau Nagoya sudah rilis. */
async function kyotoDone(page: Page, admin: boolean) {
  await applyPreset(page, /^Tamat Okayama/)
  await page.evaluate((admin) => {
    const state = JSON.parse(localStorage.getItem('atum:v1')!)
    state.progress.lessons['paw-132:palm'] = { ...state.progress.lessons['paw-60:palm'] }
    if (admin) state.demo.admin = true
    localStorage.setItem('atum:v1', JSON.stringify(state))
  }, admin)
}

test('Nagoya: admin yang tamat Kyoto bisa membuka Paw 133 dan Paw 156', async ({ page }) => {
  await kyotoDone(page, true)
  await page.goto('/pelajaran/paw-133?langkah=one')
  await expect(page.getByText('Paw ini belum rilis.')).toHaveCount(0)
  await expect(page.getByRole('button', { name: 'Keluar dari pelajaran' })).toBeVisible()
  await expectNoHorizontalScroll(page)
  if (SHOTS) {
    await page.waitForTimeout(600)
    await page.screenshot({ path: `${SHOTS}/nagoya-paw-133.png` })
  }
  await page.goto('/pelajaran/paw-156?langkah=one')
  await expect(page.getByText('Paw ini belum rilis.')).toHaveCount(0)
})

test('Nagoya: pengguna biasa yang tamat Kyoto bisa membuka Paw 133 dan Paw 134 masih terkunci', async ({
  page,
}) => {
  await kyotoDone(page, false)
  await page.goto('/pelajaran/paw-133?langkah=one')
  await expect(page.getByText('Paw ini belum rilis.')).toHaveCount(0)
  await expect(page.getByRole('button', { name: 'Keluar dari pelajaran' })).toBeVisible()
  await expectNoHorizontalScroll(page)

  // Paw 134 belum terbuka sebelum Paw 133 lulus.
  await page.goto('/pelajaran/paw-134?langkah=one')
  await expect(page.getByText('Paw ini belum rilis.')).toHaveCount(0)
  await expect(page.getByRole('button', { name: 'Keluar dari pelajaran' })).toHaveCount(0)
})

test('Nagoya: papan kota tampil untuk pengguna biasa dan admin tanpa label belum rilis', async ({
  page,
}) => {
  await kyotoDone(page, false)
  await page.goto('/kota')
  await page.getByRole('radio', { name: 'N3', exact: true }).click()
  await expect(page.getByText('Belum rilis')).toHaveCount(0)
  await expect(page.getByRole('button', { name: /Papan stasiun Nagoya/ })).toBeVisible()
  await kyotoDone(page, true)
  await page.goto('/kota')
  await page.getByRole('radio', { name: 'N3', exact: true }).click()
  await expect(page.getByText('Belum rilis')).toHaveCount(0)
  await expect(page.getByRole('button', { name: /Papan stasiun Nagoya/ })).toBeVisible()
  if (SHOTS) await page.screenshot({ path: `${SHOTS}/nagoya-kota.png`, fullPage: true })
})

test('Nagoya: obrolan, cerita, surat, dan tiket yang tersambung ke tahap Paw terbuka untuk admin', async ({
  page,
}) => {
  await kyotoDone(page, true)
  await page.goto('/ngobrol?unit=paw-135')
  await expect(page).toHaveURL(/\/ngobrol\?unit=paw-135$/)
  await page.goto('/cerita/paw-136')
  await expect(page).toHaveURL(/\/cerita\/paw-136$/)
  await expect(page.getByText(/Atum menjemput di Stasiun Nagoya/)).toBeVisible()
  await expectNoHorizontalScroll(page)
  await page.goto('/surat/surat-ng1')
  await expect(page).toHaveURL(/\/surat\/surat-ng1$/)
  await page.goto('/tiket/nagoya')
  await expect(page.getByText('Tes tiket ke Nagoya')).toBeVisible()
  await expect(page.getByText('Konten pelajaran ini sedang disiapkan')).toHaveCount(0)
})

test('Nagoya: cerita tetap terkunci sebelum Paw pemicunya lulus dan tiket terbuka sebelum Kyoto tamat', async ({
  page,
}) => {
  await kyotoDone(page, false)
  await page.goto('/cerita/paw-136')
  await expect(page).toHaveURL(/\/belajar$/)
  await applyPreset(page, /^Tamat Okayama/)
  await page.evaluate(() => {
    const state = JSON.parse(localStorage.getItem('atum:v1')!)
    for (const id of ['paw-84:palm', 'paw-108:palm'])
      state.progress.lessons[id] = {
        completedAt: 1,
        bestAccuracy: 1,
        timesCompleted: 1,
        sessionsDone: 1,
      }
    localStorage.setItem('atum:v1', JSON.stringify(state))
  })
  await page.goto('/tiket/nagoya')
  await expect(page.getByText('Tes tiket ke Nagoya')).toBeVisible()
})

test('Nagoya: cerita Paw terbuka begitu telapak Paw pemicunya lulus', async ({ page }) => {
  await kyotoDone(page, false)
  await page.goto('/cerita/paw-136')
  await expect(page).toHaveURL(/\/belajar$/)
  await page.evaluate(() => {
    const state = JSON.parse(localStorage.getItem('atum:v1')!)
    state.progress.lessons['paw-136:palm'] = { ...state.progress.lessons['paw-132:palm'] }
    localStorage.setItem('atum:v1', JSON.stringify(state))
  })
  await page.goto('/cerita/paw-136')
  await expect(page).toHaveURL(/\/cerita\/paw-136$/)
  await expect(page.getByText(/Atum menjemput di Stasiun Nagoya/)).toBeVisible()
})
