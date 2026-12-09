import { expect, test, type Page } from './base.ts'
import { applyPreset, expectNoHorizontalScroll } from './helpers.ts'

async function seedAllCities(page: Page, admin: boolean) {
  await applyPreset(page, /^Tamat Okayama/)
  await page.evaluate((isAdmin) => {
    const state = JSON.parse(localStorage.getItem('atum:v1')!)
    const doneLesson = state.progress.lessons['paw-60:palm'] ?? {
      completedAt: Date.now(),
      score: 100,
    }
    for (let i = 1; i <= 156; i++) {
      const id = `paw-${String(i).padStart(2, '0')}`
      state.progress.lessons[`${id}:palm`] = { ...doneLesson }
    }
    state.demo.admin = isAdmin
    state.user.settings.city = isAdmin ? 'osaka' : 'okayama'
    state.user.settings.arrivals = [
      'fukuoka',
      'hiroshima',
      'okayama',
      'kobe',
      'osaka',
      'kyoto',
      'nagoya',
    ]
    localStorage.setItem('atum:v1', JSON.stringify(state))
  }, admin)
}

test('7 kota (admin): 6 layar dikelompokkan per level JLPT tanpa menumpuk di HP & desktop', async ({
  page,
}) => {
  for (const viewport of [
    { width: 375, height: 660 },
    { width: 1280, height: 800 },
  ]) {
    await page.setViewportSize(viewport)
    await seedAllCities(page, true)

    // 1. Buku Paw: pemilih level (N5 / N4 / N3) lalu kota di level tersebut.
    await page.goto('/buku-paw')
    await expect(page.getByRole('radio', { name: 'N5', exact: true })).toBeVisible()
    await expect(page.getByRole('radio', { name: 'N4', exact: true })).toBeVisible()
    await expect(page.getByRole('radio', { name: 'N3', exact: true })).toBeVisible()
    await expect(page.getByRole('radio', { name: 'Osaka', exact: true })).toBeVisible()
    await expect(page.getByRole('radio', { name: 'Kyoto', exact: true })).toBeVisible()
    await expect(page.getByRole('radio', { name: 'Nagoya', exact: true })).toBeVisible()
    await expect(page.getByRole('radio', { name: 'Fukuoka', exact: true })).toHaveCount(0)
    await expectNoHorizontalScroll(page)

    // 2. Aktivitas / Daftar Cerita: pemilih level + kota di dalam lembar bawah.
    await page.goto('/belajar')
    await page.getByRole('button', { name: 'Kafe & cerita', exact: true }).click()
    const activities = page.getByRole('dialog', { name: 'Kafe & cerita' })
    await expect(activities.getByRole('radio', { name: 'N5', exact: true })).toBeVisible()
    await expect(activities.getByRole('radio', { name: 'N4', exact: true })).toBeVisible()
    await expect(activities.getByRole('radio', { name: 'N3', exact: true })).toBeVisible()
    await expect(activities.getByRole('radio', { name: 'Osaka', exact: true })).toBeVisible()
    await expectNoHorizontalScroll(page)

    // 3. Surat di Profil: kartu Profil maksimal 6 amplop, Lihat semua pakai pemilih level + kota.
    await page.goto('/profil')
    const lettersCard = page.getByRole('region', { name: 'Surat' })
    const envelopes = lettersCard.locator('ul li')
    await expect(envelopes).toHaveCount(6)
    await lettersCard.getByRole('button', { name: 'Lihat semua surat' }).click()
    const lettersSheet = page.getByRole('dialog', { name: /Surat/ })
    await expect(lettersSheet.getByRole('radio', { name: 'N5', exact: true })).toBeVisible()
    await expect(lettersSheet.getByRole('radio', { name: 'N3', exact: true })).toBeVisible()
    await expect(lettersSheet.getByRole('radio', { name: 'Osaka', exact: true })).toBeVisible()
    await expectNoHorizontalScroll(page)

    // 4. Pilih Kota: tab level N5 / N4 / N3.
    await page.goto('/kota')
    await expect(page.getByRole('radio', { name: 'N5', exact: true })).toBeVisible()
    await expect(page.getByRole('radio', { name: 'N4', exact: true })).toBeVisible()
    await expect(page.getByRole('radio', { name: 'N3', exact: true })).toBeVisible()
    await expect(page.getByRole('button', { name: /Papan stasiun Osaka/ })).toBeVisible()
    await expect(page.getByRole('button', { name: /Papan stasiun Fukuoka/ })).toHaveCount(0)
    await expectNoHorizontalScroll(page)

    // 5. Latihan Ujian Tahap: tab level N5 / N4 / N3 di kartu latihan.
    await page.goto('/ulangan')
    await page.getByRole('radio', { name: 'Ujian', exact: true }).click()
    const practiceCard = page.getByRole('region', { name: 'Latihan ujian tahap' })
    await expect(practiceCard.getByRole('radio', { name: 'N5', exact: true })).toBeVisible()
    await expect(practiceCard.getByRole('radio', { name: 'N4', exact: true })).toBeVisible()
    await expect(practiceCard.getByRole('radio', { name: 'N3', exact: true })).toBeVisible()
    await expect(practiceCard.getByText(/^Osaka ·/)).toBeVisible()
    await expect(practiceCard.getByText(/^Fukuoka ·/)).toHaveCount(0)
    await expectNoHorizontalScroll(page)
  }
})

test('pengguna biasa: HIDDEN_CITIES tetap tersembunyi di semua layar yang dirapikan', async ({
  page,
}) => {
  await page.setViewportSize({ width: 375, height: 660 })
  await seedAllCities(page, false)

  // Buku Paw: hanya Fukuoka yang siap, tidak ada pemilih kota atau N3.
  await page.goto('/buku-paw')
  await expect(page.getByRole('radio', { name: 'N3', exact: true })).toHaveCount(0)
  await expect(page.getByRole('radio', { name: 'Osaka', exact: true })).toHaveCount(0)

  // Pilih Kota: N3 tetap Segera hadir (bukan tombol stasiun aktif).
  await page.goto('/kota')
  await page.getByRole('radio', { name: 'N3', exact: true }).click()
  await expect(page.getByRole('button', { name: /Papan stasiun Osaka/ })).toHaveCount(0)
  await expect(page.getByText('Segera hadir').first()).toBeVisible()

  // Latihan Ujian Tahap: hanya N5 dan N4 (tanpa N3).
  await page.goto('/ulangan')
  await page.getByRole('radio', { name: 'Ujian', exact: true }).click()
  const practiceCard = page.getByRole('region', { name: 'Latihan ujian tahap' })
  await expect(practiceCard.getByRole('radio', { name: 'N5', exact: true })).toBeVisible()
  await expect(practiceCard.getByRole('radio', { name: 'N4', exact: true })).toBeVisible()
  await expect(practiceCard.getByRole('radio', { name: 'N3', exact: true })).toHaveCount(0)

  // Rute Onboarding: 5 kartu (Kana, N5, N4, N3 segera hadir, N2 segera hadir) muat tanpa gulir.
  await page.goto('/onboarding')
  await page.getByRole('radio', { name: /Budaya/ }).click()
  const next = page.getByRole('button', { name: 'Lanjut', exact: true })
  await next.click()
  await next.click()
  await page.getByRole('radio', { name: /Belum sama sekali/ }).click()
  await next.click()
  const route = page.getByRole('list', { name: 'Rute belajarmu' })
  await expect(route.getByRole('listitem')).toHaveCount(5)
  await expect(route.getByRole('listitem').filter({ hasText: 'Segera hadir' })).toHaveCount(2)
  await expectNoHorizontalScroll(page)
})
