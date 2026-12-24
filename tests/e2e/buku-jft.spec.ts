import { existsSync } from 'node:fs'
import { expect, test } from './base.ts'
import { accountState, seedAccount } from './accounts.ts'
import { expectNoHorizontalScroll } from './helpers.ts'
import manifest from '../../src/domain/bukuJftManifest.json' with { type: 'json' }

// Buku JFT (docs/Rancangan_JFT_atum.md bagian 5): 16 bab PDF, daftar di /buku-jft, dan halaman dengar dari kode QR.

test('daftar 16 bab: tamu bisa mendengar, unduhan perlu akun', async ({ page }) => {
  for (const { id } of manifest) expect(existsSync(`public/buku-jft/${id}.pdf`)).toBe(true)
  await page.setViewportSize({ width: 360, height: 640 })
  await page.goto('/buku-jft')
  await expect(page.getByRole('radio', { name: 'JFT', exact: true })).toBeChecked()
  await expect(page.getByRole('listitem')).toHaveCount(16)
  await expectNoHorizontalScroll(page)
  await page.getByRole('button', { name: 'Unduh PDF, Belanja' }).click()
  await expect(page).toHaveURL(/\/masuk/)
  await page.goto('/buku-jft')
  await page.getByRole('button', { name: 'Dengar, Hari pertama kerja' }).click()
  await expect(page).toHaveURL(/\/dengar\/jft-01$/)
  await expect(page.getByRole('heading', { name: 'Audio Buku JFT bab 1' })).toBeVisible()
  await expectNoHorizontalScroll(page)
})

test('pengguna dengan akun mengunduh PDF bertanda namanya', async ({ page }) => {
  const linked = accountState('new')
  linked.auth = { status: 'linked', provider: 'email', uid: 'user-buku-jft' }
  linked.user!.displayName = 'Rina'
  await seedAccount(page, linked)
  await page.goto('/buku-jft')
  const download = page.waitForEvent('download')
  await page.getByRole('button', { name: 'Unduh PDF, Belanja' }).click()
  expect((await download).suggestedFilename()).toBe('atum-jft-08.pdf')
  await expect(page.getByRole('button', { name: 'Unduh lagi, Belanja' })).toBeVisible()
})

test('halaman dengar: semua kata, percakapan berurutan, dan soal tanpa naskah', async ({
  page,
}) => {
  const chapter = manifest[1]!
  await page.goto('/dengar/jft-02#soal')
  for (const word of chapter.groups.flatMap((group) => group.words))
    await expect(
      page.getByRole('button', { name: `Putar ${word.kana}`, exact: true }).first(),
    ).toBeAttached()
  const exam = page.locator('#soal')
  await expect(exam.getByRole('listitem')).toHaveCount(chapter.listening.length)
  await expect(exam).not.toContainText(chapter.listening[0]!.lines[0]!.kana.split(' ')[0]!)
  await page.getByRole('button', { name: 'Putar percakapan' }).click()
  await expect(page.getByRole('button', { name: 'Berhenti' })).toBeVisible()
  await page.getByRole('button', { name: 'Berhenti' }).click()
  await expect(page.getByRole('button', { name: 'Putar percakapan' })).toBeVisible()
})

test('kartu JFT di tab Ujian membuka daftar buku', async ({ page }) => {
  await seedAccount(page, accountState('new'))
  await page.goto('/ulangan')
  await page.getByRole('radio', { name: 'Ujian', exact: true }).click()
  await page.getByRole('button', { name: 'Buku JFT' }).click()
  await expect(page).toHaveURL(/\/buku-jft$/)
  await page.getByRole('button', { name: 'Kembali' }).click()
  await expect(page).toHaveURL(/\/ulangan/)
})

test('satu halaman, dua rak: pindah JLPT dan JFT, lalu Kembali ke layar asal', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 660 })
  await seedAccount(page, accountState('new'))
  await page.goto('/ulangan')
  await page.getByRole('radio', { name: 'Ujian', exact: true }).click()
  await page.getByRole('button', { name: 'Buku JFT' }).click()
  await expect(page.getByRole('heading', { name: 'Buku Paw', exact: true })).toBeVisible()
  await page.getByRole('radio', { name: 'JLPT', exact: true }).click()
  await expect(page).toHaveURL(/\/buku-paw$/)
  await expect(page.getByRole('heading', { name: 'Tahap 12', exact: true })).toBeAttached()
  await expect(page.getByRole('button', { name: /^Dengar, / })).toHaveCount(24)
  await expectNoHorizontalScroll(page)
  await page.getByRole('radio', { name: 'JFT', exact: true }).click()
  await expect(page.getByRole('button', { name: /^Dengar, / })).toHaveCount(16)
  await page.getByRole('button', { name: 'Kembali' }).click()
  await expect(page).toHaveURL(/\/ulangan/)
})
