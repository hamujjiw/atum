import { expect, test } from './base.ts'
import { accountState, seedAccount } from './accounts.ts'
import { expectNoHorizontalScroll } from './helpers.ts'
import { isUpcomingLevel, UPCOMING_LEVELS } from '../../src/domain/city.ts'

// Sejak N2 rilis (Yokohama & Tokyo), N1 menjadi slot terkunci "Segera hadir" yang diisi ajakan
// Feed Atum (komponen FeedSoon), menggantikan N2 yang sebelumnya terkunci di Pilih Kota, JLPT, Latsol, dan koleksi.
const COPY = {
  id: {
    soon: 'Segera hadir',
    invite: 'Mau ini cepat hadir? Yuk, bantu atum.',
    simulation: 'Simulasi N1 segera hadir.',
    latsol: 'Latihan soal N1 segera hadir.',
    collection: 'Materi N1 segera hadir.',
    examTab: 'Ujian',
    patternsTab: 'Pola',
    back: 'Kembali',
  },
  en: {
    soon: 'Coming soon',
    invite: 'Want this sooner? Help atum out.',
    simulation: 'N1 simulation is coming soon.',
    latsol: 'N1 practice sets are coming soon.',
    collection: 'N1 content is coming soon.',
    examTab: 'Exam',
    patternsTab: 'Patterns',
    back: 'Back',
  },
} as const

test('domain: N1 satu-satunya tingkat yang kotanya belum dibuat', () => {
  expect([...UPCOMING_LEVELS]).toEqual(['N1'])
  expect(isUpcomingLevel('N1')).toBe(true)
  for (const level of ['N5', 'N4', 'N3', 'N2']) expect(isUpcomingLevel(level)).toBe(false)
})

for (const viewport of [
  { width: 360, height: 640 },
  { width: 375, height: 660 },
  { width: 1280, height: 800 },
]) {
  for (const lang of ['id', 'en'] as const) {
    for (const admin of [false, true]) {
      // Admin sama dengan pengguna biasa di N1 (tidak ada isi untuk dipratinjau), jadi cukup satu ukuran.
      if (admin && viewport.width !== 375) continue
      test(`N1 terkunci berisi Feed Atum di Pilih Kota dan JLPT: ${admin ? 'admin' : 'pengguna biasa'}, ${viewport.width}, ${lang}`, async ({
        page,
      }) => {
        const copy = COPY[lang]
        await page.setViewportSize(viewport)
        await page.addInitScript((value) => localStorage.setItem('atum:lang', value), lang)
        const state = accountState('new')
        if (admin) state.auth = { status: 'linked', provider: 'email', admin: true }
        await seedAccount(page, state)

        // Pilih Kota: tab N1 terkunci, isinya kartu Segera hadir dan ajakan Feed Atum, tanpa tombol masuk kota.
        await page.goto('/kota')
        const cityTab = page.getByRole('radio', { name: 'N1', exact: true })
        await expect(cityTab).toHaveAccessibleDescription(copy.soon)
        await expect(
          page.getByRole('radio', { name: 'N2', exact: true }),
        ).not.toHaveAccessibleDescription(copy.soon)
        await cityTab.click()
        await expect(cityTab).toHaveAttribute('aria-checked', 'true')
        await expect(page.getByText(copy.soon, { exact: true })).toBeVisible()
        await expect(page.getByText('JLPT N1', { exact: true })).toBeVisible()
        await expect(page.getByText(copy.invite, { exact: true })).toBeVisible()
        await expect(page.getByRole('main').getByRole('button')).toHaveCount(1)
        await expectNoHorizontalScroll(page)
        if (viewport.width < 1024) {
          expect(
            await page.evaluate(() => document.documentElement.scrollHeight),
          ).toBeLessThanOrEqual(viewport.height)
        }
        await page.getByRole('button', { name: 'Feed Atum', exact: true }).click()
        await expect(page).toHaveURL('/feed-atum')
        await page.getByRole('button', { name: copy.back, exact: true }).click()
        await expect(page).toHaveURL('/kota')

        // JLPT: N1 menampilkan atum tidur, keterangan segera hadir, dan ajakan Feed Atum, tanpa simulasi atau latihan.
        await page.goto('/ujian/jlpt')
        await expect(
          page.getByRole('radio', { name: 'N1', exact: true }),
        ).toHaveAccessibleDescription(copy.soon)
        await page.getByRole('radio', { name: 'N1', exact: true }).click()
        await expect(page.getByText(copy.simulation, { exact: true })).toBeVisible()
        await expect(page.getByText(copy.invite, { exact: true })).toBeVisible()
        await expect(page.getByRole('main').getByRole('button')).toHaveCount(1)
        await expect(page.getByRole('main').getByRole('heading', { level: 2 })).toHaveCount(0)
        await expectNoHorizontalScroll(page)
        if (viewport.width < 1024) {
          expect(
            await page.evaluate(() => document.documentElement.scrollHeight),
          ).toBeLessThanOrEqual(viewport.height)
        }
        await page.getByRole('button', { name: 'Feed Atum', exact: true }).click()
        await expect(page).toHaveURL('/feed-atum')
        await page.getByRole('button', { name: copy.back, exact: true }).click()
        await expect(page).toHaveURL('/ujian/jlpt')

        // N2 sudah terbuka: tidak lagi berisi keterangan segera hadir.
        await page.goto('/ujian/jlpt')
        await page.getByRole('radio', { name: 'N2', exact: true }).click()
        await expect(page.getByText(copy.invite, { exact: true })).toHaveCount(0)
        await expect(
          page.getByRole('main').getByRole('heading', { level: 2 }).first(),
        ).toBeVisible()

        // Latihan soal JLPT di tab Ulangan -> Ujian: N1 menampilkan Feed Atum.
        await page.goto('/ulangan')
        await page.getByRole('radio', { name: copy.examTab, exact: true }).click()
        const hubN1 = page.getByRole('radio', { name: 'N1', exact: true })
        await expect(hubN1).toHaveAccessibleDescription(copy.soon)
        await hubN1.click()
        await expect(page.getByText(copy.latsol, { exact: true })).toBeVisible()
        await expect(page.getByText(copy.invite, { exact: true })).toBeVisible()
        await expectNoHorizontalScroll(page)
        await page.getByRole('button', { name: 'Feed Atum', exact: true }).click()
        await expect(page).toHaveURL('/feed-atum')
        await page.getByRole('button', { name: copy.back, exact: true }).click()
        await expect(page).toHaveURL('/ulangan')

        // Tab Kata, Kanji, dan Pola: N1 menampilkan Feed Atum melalui CollectionPicker.
        await page.goto('/kata')
        const wordN1 = page.getByRole('radio', { name: 'N1', exact: true })
        await expect(wordN1).toHaveAccessibleDescription(copy.soon)
        await wordN1.click()
        await expect(page.getByText(copy.collection, { exact: true })).toBeVisible()
        await expect(page.getByText(copy.invite, { exact: true })).toBeVisible()
        await expectNoHorizontalScroll(page)
        await page.getByRole('button', { name: 'Feed Atum', exact: true }).click()
        await expect(page).toHaveURL('/feed-atum')
        await page.getByRole('button', { name: copy.back, exact: true }).click()
        await expect(page).toHaveURL('/kata')

        await page.goto('/kana')
        await page.getByRole('radio', { name: 'Kanji', exact: true }).click()
        const kanjiN1 = page.getByRole('radio', { name: 'N1', exact: true })
        await expect(kanjiN1).toHaveAccessibleDescription(copy.soon)
        await kanjiN1.click()
        await expect(page.getByText(copy.collection, { exact: true })).toBeVisible()
        await expect(page.getByText(copy.invite, { exact: true })).toBeVisible()
        await expectNoHorizontalScroll(page)

        await page.goto('/ulangan')
        await page.getByRole('radio', { name: copy.patternsTab, exact: true }).click()
        const patternN1 = page.getByRole('radio', { name: 'N1', exact: true })
        await expect(patternN1).toHaveAccessibleDescription(copy.soon)
        await patternN1.click()
        await expect(page.getByText(copy.collection, { exact: true })).toBeVisible()
        await expect(page.getByText(copy.invite, { exact: true })).toBeVisible()
        await expectNoHorizontalScroll(page)
      })
    }
  }
}
