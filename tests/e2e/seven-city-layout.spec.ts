import { N2_RELEASED } from '../../src/domain/city.ts'
import { expect, test, type Page } from './base.ts'
import { applyPreset, expectNoHorizontalScroll } from './helpers.ts'
import { letterKey } from '../../src/domain/letters.ts'
import lettersJson from '../../content/letters.json' with { type: 'json' }

const ALL_LETTER_KEYS = lettersJson.letters.map((letter) => letterKey(letter.id))

async function seedAllCities(page: Page, admin: boolean) {
  await applyPreset(page, /^Tamat Okayama/)
  await page.evaluate(
    ([isAdmin, letterKeys]) => {
      const state = JSON.parse(localStorage.getItem('atum:v1')!)
      const doneLesson = state.progress.lessons['paw-72:palm'] ?? {
        completedAt: Date.now(),
        score: 100,
      }
      for (let i = 1; i <= 264; i++) {
        const id = `paw-${String(i).padStart(2, '0')}`
        state.progress.lessons[`${id}:palm`] = { ...doneLesson }
      }
      // Tandai surat sudah pernah dibuka supaya popup tawaran surat tidak menutupi tombol Kafe & cerita di /belajar.
      for (const key of letterKeys) {
        state.progress.lessons[key] = {
          ...(state.progress.lessons[key] ?? {
            completedAt: null,
            bestAccuracy: 0,
            sessionsDone: 0,
            timesCompleted: 0,
          }),
          openedAt: doneLesson.completedAt,
        }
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
        'shizuoka',
        'yokohama',
        'tokyo',
        'sendai',
      ]
      localStorage.setItem('atum:v1', JSON.stringify(state))
    },
    [admin, ALL_LETTER_KEYS] as const,
  )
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

    // 2. Aktivitas / Daftar Cerita: hanya cerita kota aktif (Osaka), tanpa pemilih level/kota.
    await page.goto('/belajar')
    await page.getByRole('button', { name: 'Kafe & cerita', exact: true }).click()
    const activities = page.getByRole('dialog', { name: 'Kafe & cerita' })
    await expect(activities.getByRole('radio')).toHaveCount(0)
    await expect(activities.getByRole('button', { name: 'Takoyaki pertama' })).toBeVisible()
    await expect(activities.getByRole('button', { name: 'Berkenalan di ramen' })).toHaveCount(0)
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

    // 5. Latihan Ujian Tahap: tab level N5 / N4 / N3 di kartu latihan (bawaannya level tertinggi yang terbuka, N3).
    await page.goto('/ulangan')
    await page.getByRole('radio', { name: 'Ujian', exact: true }).click()
    const practiceCard = page.getByRole('region', { name: 'Latihan ujian tahap' })
    await expect(practiceCard.getByRole('radio', { name: 'N5', exact: true })).toBeVisible()
    await expect(practiceCard.getByRole('radio', { name: 'N4', exact: true })).toBeVisible()
    await expect(practiceCard.getByRole('radio', { name: 'N3', exact: true })).toBeVisible()
    await expect(practiceCard.getByRole('radio', { name: 'N2', exact: true })).toHaveCount(
      N2_RELEASED ? 1 : 0,
    )
    if (N2_RELEASED) await practiceCard.getByRole('radio', { name: 'N3', exact: true }).click()
    await expect(practiceCard.getByText(/^Osaka,/)).toBeVisible()
    await expect(practiceCard.getByText(/^Fukuoka,/)).toHaveCount(0)
    await expectNoHorizontalScroll(page)
  }
})

test('pengguna biasa: kota N3 terbuka di semua layar yang dirapikan sejak N3 rilis', async ({
  page,
}) => {
  await page.setViewportSize({ width: 375, height: 660 })
  await seedAllCities(page, false)

  // Buku Paw: seluruh 7 kota (N5, N4, N3) kini PDF-nya siap, sehingga pengguna biasa melihat pemilih N3 dan Osaka.
  await page.goto('/buku-paw')
  await expect(page.getByRole('radio', { name: 'N3', exact: true })).toBeVisible()
  await page.getByRole('radio', { name: 'N3', exact: true }).click()
  await expect(page.getByRole('radio', { name: 'Osaka', exact: true })).toBeVisible()

  // Pilih Kota: tab N3 berisi papan stasiun Osaka, bukan kartu Segera hadir.
  await page.goto('/kota')
  await page.getByRole('radio', { name: 'N3', exact: true }).click()
  await expect(page.getByRole('button', { name: /Papan stasiun Osaka/ })).toBeVisible()
  await expectNoHorizontalScroll(page)

  // Latihan Ujian Tahap: N5, N4, dan N3.
  await page.goto('/ulangan')
  await page.getByRole('radio', { name: 'Ujian', exact: true }).click()
  const practiceCard = page.getByRole('region', { name: 'Latihan ujian tahap' })
  await expect(practiceCard.getByRole('radio', { name: 'N5', exact: true })).toBeVisible()
  await expect(practiceCard.getByRole('radio', { name: 'N4', exact: true })).toBeVisible()
  await expect(practiceCard.getByRole('radio', { name: 'N3', exact: true })).toBeVisible()

  // Rute Onboarding: 5 label (Kana, N5, N4, N3, N2 segera hadir) muat tanpa gulir.
  await page.goto('/onboarding')
  await page.getByRole('radio', { name: /Budaya/ }).click()
  const next = page.getByRole('button', { name: 'Lanjut', exact: true })
  await next.click()
  await next.click()
  await page.getByRole('radio', { name: /Belum sama sekali/ }).click()
  await next.click()
  const route = page.getByRole('list', { name: 'Rute belajarmu' })
  await expect(route.getByRole('listitem')).toHaveCount(5)
  await expect(route.getByRole('listitem').filter({ hasText: 'segera hadir' })).toHaveCount(
    N2_RELEASED ? 0 : 1,
  )
  await expect(route.getByRole('listitem').filter({ hasText: 'N2' })).toHaveCount(1)
  await expectNoHorizontalScroll(page)
})
