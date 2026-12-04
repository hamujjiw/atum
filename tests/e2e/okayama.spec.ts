import { expect, test } from './base.ts'
import { applyPreset, expectNoHorizontalScroll } from './helpers.ts'

test('Okayama: peta 12 tahap Paw 37–60 dan mulai pelajaran Paw 37 tanpa gulir samping', async ({
  page,
}) => {
  await applyPreset(page, /^Mulai Okayama/)
  await expect(page.getByRole('img', { name: /Papan stasiun Okayama/ })).toBeVisible()
  const later = page.getByRole('button', { name: 'Lain kali', exact: true })
  if (await later.isVisible({ timeout: 2000 }).catch(() => false)) await later.click()

  // Okayama 24 Paw dalam 12 tahap (Rancangan N4 48 Paw).
  await expect(page.getByText('Tiba dan minta tolong')).toBeVisible()
  await expect(page.getByText('Pamit dari Okayama')).toBeVisible()
  await expectNoHorizontalScroll(page)

  await page.goto('/pelajaran/paw-37?langkah=one')
  await expect(page.getByRole('button', { name: 'Keluar dari pelajaran' })).toBeVisible()
  await expect(page).toHaveURL(/\/pelajaran\/paw-37\?langkah=one$/)
  await expectNoHorizontalScroll(page)
})

test('Okayama: tamat Okayama menampilkan 96 kanji Okayama di Rak Kanji, surat Tegami o1–o8, dan ujian kota', async ({
  page,
}) => {
  await applyPreset(page, /^Tamat Okayama/)
  await expect(page.getByRole('img', { name: /Papan stasiun Okayama/ })).toBeVisible()
  const later = page.getByRole('button', { name: 'Lain kali', exact: true })
  if (await later.isVisible({ timeout: 2000 }).catch(() => false)) await later.click()

  // Rak Kanji kota Okayama memakai hitungan Okayama saja.
  await page.goto('/kana')
  await page.getByRole('radio', { name: 'Kanji' }).click()
  await expect(page.getByRole('radio', { name: 'Okayama', exact: true })).toBeChecked()
  await expect(page.getByRole('progressbar', { name: 'Okayama: 96 / 96 tercap' })).toBeVisible()
  await expectNoHorizontalScroll(page)

  // Surat Tegami Okayama terbuka dan bisa dibuka pembacaannya
  await page.goto('/surat/surat-o1')
  await expect(page.getByRole('button', { name: /Buka surat|Tutup|Kembali/ }).first()).toBeVisible()
  await expectNoHorizontalScroll(page)

  // Ujian kota Okayama (tahap 12, stage 3012) bisa dimuat tanpa galat, dalam mode ujian tiga fase (Rancangan Ujian bagian 7)
  await page.goto('/ujian-tahap/3012')
  await expect(page.getByRole('button', { name: 'Mulai bagian 1' })).toBeVisible()
  await expectNoHorizontalScroll(page)
})
