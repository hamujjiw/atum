import { expect, test, type Page } from '@playwright/test'
import { freshStart, settled } from './helpers'

/**
 * Layar satu langkah harus muat tanpa gulir di setiap ukuran HP yang didukung, dan tidak pernah bergulir ke
 * samping. 320 x 568 tidak termasuk: di ukuran itu boleh bergulir sedikit.
 */
const SIZES: [number, number][] = [
  [360, 640],
  [375, 660],
  [375, 667],
  [390, 844],
  [412, 915],
  [430, 932],
]

const button = (page: Page, name: string | RegExp) =>
  page.getByRole('button', typeof name === 'string' ? { name, exact: true } : { name })

async function expectFits(page: Page, screen: string, wait = 600) {
  await page.waitForTimeout(wait)
  const [height, width, innerHeight, innerWidth] = await page.evaluate(() => [
    document.documentElement.scrollHeight,
    document.documentElement.scrollWidth,
    window.innerHeight,
    window.innerWidth,
  ])
  expect(width, `${screen}: gulir ke samping`).toBeLessThanOrEqual(innerWidth)
  expect(height, `${screen}: gulir ke bawah`).toBeLessThanOrEqual(innerHeight)
}

for (const [width, height] of SIZES) {
  test(`layar satu langkah muat di ${width} x ${height}`, async ({ page }) => {
    await page.setViewportSize({ width, height })
    await freshStart(page)
    await expect(page).toHaveURL(/\/mulai/)
    // Rangkaian pembuka sambutan selesai sekitar 5 detik.
    await expectFits(page, 'sambutan', 5500)
    await button(page, 'Mulai belajar').click()
    await expectFits(page, 'sapaan')
    await button(page, 'Lanjut').click()
    await expectFits(page, 'pilih bahasa')
    await button(page, 'Lanjut').click()
    await expectFits(page, 'cerita')
    await button(page, 'Lewati').click()
    await expectFits(page, 'buat kucing')
    await page.getByRole('tab', { name: 'Bentuk' }).click()
    await expectFits(page, 'buat kucing: bentuk')
    await button(page, /^Adopsi /).click()
    await expectFits(page, 'alasan belajar')
    await page.getByRole('radio', { name: /Budaya/ }).click()
    await button(page, 'Lanjut').click()
    await expectFits(page, 'target harian')
    await page.getByRole('radio', { name: /Normal/ }).click()
    await button(page, 'Lanjut').click()
    await expectFits(page, 'huruf')
    await page.getByRole('radio', { name: /Belum sama sekali/ }).click()
    await button(page, 'Lanjut').click()
    await expect(page).toHaveURL(/\/tiba/)
    await expectFits(page, 'tiba')
    await button(page, 'Lewati').click()
    await button(page, 'Mulai belajar').click()
    await expect(page).toHaveURL(/\/pelajaran\//)
    await settled(page)
    // Pemula: sesi pertama dibuka dengan kartu huruf baru.
    await expectFits(page, 'kartu huruf')
    await button(page, 'Oke, sudah kenal').click()
    await settled(page)
    await expectFits(page, 'soal pertama')
  })
}
