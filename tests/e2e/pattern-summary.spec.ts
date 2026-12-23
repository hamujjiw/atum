import { expect, test } from './base.ts'
import { accountState, seedAccount } from './accounts.ts'
import { migrate } from '../../src/services/local/store.ts'

for (const viewport of [
  { width: 375, height: 660 },
  { width: 1280, height: 800 },
]) {
  test(`Rangkuman Pola di Tab Ulangan menampilkan pola dipelajari, pencarian, dan detail: ${viewport.width}`, async ({
    page,
  }) => {
    await page.setViewportSize(viewport)
    const state = migrate(accountState('new'))
    // Tandai Paw 1 (langkah one & two) dan Paw 2 (langkah one) selesai agar 3 pola tampil sebagai dipelajari.
    state.progress.lessons['paw-01:one'] = {
      completedAt: Date.now() - 5000,
      bestAccuracy: 1,
      timesCompleted: 1,
      sessionsDone: 1,
    }
    state.progress.lessons['paw-01:two'] = {
      completedAt: Date.now() - 4000,
      bestAccuracy: 1,
      timesCompleted: 1,
      sessionsDone: 1,
    }
    state.progress.lessons['paw-02:one'] = {
      completedAt: Date.now() - 3000,
      bestAccuracy: 1,
      timesCompleted: 1,
      sessionsDone: 1,
    }
    await seedAccount(page, state)
    await page.goto('/ulangan')

    await page
      .getByRole('radiogroup', { name: 'Ulangan atau ujian' })
      .getByRole('radio', { name: 'Pola', exact: true })
      .click()
    await expect(page.getByRole('radio', { name: 'Dipelajari 3', exact: true })).toBeChecked()
    await expect(page.getByRole('radio', { name: /^Semua \d+$/ })).toBeVisible()
    await expect(page.getByText('Buat bilang siapa atau apa itu')).toBeVisible()
    await expect(page.getByRole('button', { name: /N1 は N2 です/ })).toBeVisible()
    await expect(page.getByRole('button', { name: /〜ですか/ })).toBeVisible()

    // Cari pola tertentu.
    const search = page.getByRole('searchbox', { name: 'Cari pola tata bahasa' })
    await search.fill('ですか')
    await expect(page.getByRole('button', { name: /〜ですか/ })).toBeVisible()
    await expect(page.getByRole('button', { name: /N1 は N2 です/ })).toHaveCount(0)

    // Cari lewat arti, bukan hanya rumus.
    await search.fill('bilang siapa')
    await expect(page.getByRole('button', { name: /N1 は N2 です/ })).toBeVisible()
    await search.fill('ですか')

    // Buka lembar detail pola dan periksa contoh kalimat + tautan ke Paw.
    await page.getByRole('button', { name: /〜ですか/ }).click()
    const dialog = page.getByRole('dialog')
    await expect(dialog).toBeVisible()
    await expect(dialog.getByText('Contoh kalimat')).toBeVisible()
    await expect(dialog.getByRole('button', { name: 'Buka Paw 2' })).toBeVisible()

    // Tidak ada gulir horizontal.
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth),
    ).toBe(true)
  })
}
