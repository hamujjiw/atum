import { expect, test } from './base.ts'
import { applyPreset } from './helpers.ts'

/**
 * Tingkat layar besar (Keputusan bagian 6, Desktop): mulai 1800 x 1000 halaman diperbesar 1,25 kali dan mulai
 * 2400 x 1300 1,333 kali. Satuan tinggi layar dibagi zoom, jadi layar satu langkah tetap muat tanpa gulir, dan
 * pembuka Sambutan tetap mulai dari tengah layar.
 */
const TIERS = [
  { width: 1440, height: 900, zoom: 1 },
  { width: 2560, height: 960, zoom: 1 },
  { width: 2560, height: 1080, zoom: 1.25 },
  { width: 1920, height: 1080, zoom: 1.25 },
  { width: 2560, height: 1440, zoom: 1.333 },
]

const zoomOf = (page: import('@playwright/test').Page) =>
  page.evaluate(() => parseFloat(getComputedStyle(document.documentElement).zoom) || 1)

const fits = async (page: import('@playwright/test').Page) => {
  const { scroll, client } = await page.evaluate(() => ({
    scroll: document.documentElement.scrollHeight,
    client: document.documentElement.clientHeight,
  }))
  expect(scroll).toBeLessThanOrEqual(client + 1)
}

for (const tier of TIERS)
  test(`layar besar ${tier.width}x${tier.height}: zoom ${tier.zoom}, layar satu langkah muat`, async ({
    page,
  }) => {
    await page.setViewportSize(tier)
    await page.emulateMedia({ reducedMotion: 'reduce' })
    await page.goto('/mulai')
    await expect(page.getByRole('button', { name: 'Coba mode demo' })).toBeVisible()
    expect(await zoomOf(page)).toBeCloseTo(tier.zoom, 3)
    await fits(page)

    await applyPreset(page, /Pelajar aktif/)
    await page.goto('/ulangan')
    await page.getByRole('radio', { name: 'Ujian' }).click()
    await page.getByRole('button', { name: 'Pilih level' }).click()
    await page.getByRole('button', { name: 'Coba contoh soal' }).click()
    await page.getByRole('button', { name: 'Mulai', exact: true }).click()
    await expect(page.getByRole('timer').or(page.getByRole('group')).first()).toBeVisible()
    await fits(page)
  })

test('layar besar 2560x1440: pembuka Sambutan mulai dari tengah layar', async ({ page }) => {
  await page.addInitScript(() =>
    Object.defineProperty(Navigator.prototype, 'webdriver', { get: () => false }),
  )
  await page.setViewportSize({ width: 2560, height: 1440 })
  await page.goto('/mulai')
  const logo = page.getByRole('heading', { level: 1 })
  await logo.waitFor()
  const center = await logo.evaluate((element) => {
    const box = element.getBoundingClientRect()
    return { x: box.left + box.width / 2, y: box.top + box.height / 2 }
  })
  expect(Math.abs(center.x - 1280)).toBeLessThan(4)
  expect(Math.abs(center.y - 720)).toBeLessThan(4)
})
