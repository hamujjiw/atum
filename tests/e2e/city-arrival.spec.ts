import { expect, test, type Page } from './base.ts'
import { applyPreset } from './helpers'

const arrivals = (page: Page) =>
  page.evaluate(() => JSON.parse(localStorage.getItem('atum:v1')!).user.settings.arrivals ?? [])

test('tiba: kota pertama tidak dicatat sebelum masuk, lalu tidak diulang', async ({ page }) => {
  await applyPreset(page, /^Tiba di Fukuoka/, true)
  await expect(page).toHaveURL(/\/tiba$/)
  await expect(page.getByRole('heading', { name: 'Sampai juga!' })).toBeVisible()
  expect(await arrivals(page)).not.toContain('fukuoka')
  await page.getByRole('button', { name: 'Jelajahi Fukuoka' }).click()
  await expect(page).toHaveURL(/\/belajar$/)
  expect(await arrivals(page)).toContain('fukuoka')
  await page.reload()
  await expect(page).toHaveURL(/\/belajar$/)
  await page.goto('/tiba')
  await expect(page).toHaveURL(/\/belajar$/)
})

test('tiba: Lewati langsung masuk dan tetap menyimpan cap kota berikutnya', async ({ page }) => {
  await applyPreset(page, /^Mulai Hiroshima/, true)
  await expect(page).toHaveURL(/\/tiba$/)
  await expect(page.getByRole('img', { name: /Papan stasiun Hiroshima/ })).toBeVisible()
  await page.getByRole('button', { name: 'Lewati', exact: true }).click()
  await expect(page).toHaveURL(/\/belajar$/)
  expect(await arrivals(page)).toContain('hiroshima')
  await page.goto('/kota')
  await page.getByRole('button', { name: /Papan stasiun Fukuoka/ }).click()
  await page.getByRole('button', { name: 'Masuk ke Fukuoka' }).click()
  await expect(page).toHaveURL(/\/belajar$/)
})

test('tiba: akun lama dengan cap tidak diinterupsi lagi', async ({ page }) => {
  await applyPreset(page, /^Pelajar aktif/)
  await expect(page).toHaveURL(/\/belajar$/)
  await page.goto('/tiba')
  await expect(page).toHaveURL(/\/belajar$/)
})

for (const reduced of [false, true]) {
  test(`tiba: tombol langsung aktif, ketuk kucing dan tata letak${reduced ? ', gerak terbatas' : ''}`, async ({
    page,
  }) => {
    await page.emulateMedia({ reducedMotion: reduced ? 'reduce' : 'no-preference' })
    await applyPreset(page, /^Tiba di Fukuoka/, true)
    await expect(page.getByRole('button', { name: 'Jelajahi Fukuoka' })).toBeEnabled()
    const cat = page.getByRole('button', { name: 'Sapa kucingmu' })
    await cat.click()
    await expect(cat.locator('[data-reaction]')).toHaveAttribute('data-reaction', 'correct')
    if (reduced) {
      expect(
        await page.locator('main').evaluate((main) => main.getAnimations({ subtree: true }).length),
      ).toBe(0)
    }
    for (const [width, height] of [
      [360, 640],
      [375, 660],
      [390, 844],
      [430, 932],
      [1280, 800],
    ]) {
      await page.setViewportSize({ width: width!, height: height! })
      await expect
        .poll(() =>
          page.evaluate(() => ({
            fits:
              document.documentElement.scrollWidth <= window.innerWidth &&
              document.documentElement.scrollHeight <= window.innerHeight,
          })),
        )
        .toEqual({ fits: true })
      await expect(cat).toBeInViewport()
      await expect(page.getByRole('button', { name: 'Jelajahi Fukuoka' })).toBeInViewport()
    }
  })
}
