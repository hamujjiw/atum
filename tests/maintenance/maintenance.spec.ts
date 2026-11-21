import { expect, test } from '@playwright/test'

for (const locale of ['id', 'en', 'blocked'] as const) {
  test(`production lock: ${locale}`, async ({ page }) => {
    const requests: string[] = []
    const errors: string[] = []
    page.on('request', (request) => requests.push(request.url()))
    page.on('pageerror', (error) => errors.push(error.message))
    await page.addInitScript((locale) => {
      if (locale === 'blocked') {
        Object.defineProperty(window, 'localStorage', {
          get() {
            throw new Error('Storage blocked')
          },
        })
      } else {
        localStorage.setItem('atum:lang', locale)
      }
    }, locale)
    await page.goto('http://localhost:5200/pelajaran/f-u1?demo=1')
    await expect(page.getByRole('heading', { level: 1 })).toHaveText(
      locale === 'id' ? 'Atum lagi di perbaiki...' : "Atum's getting fixed...",
    )
    await expect(page.locator('main p')).toHaveText(
      locale === 'id'
        ? 'Ada perbaikan dan pembaruan nih, sabar sebentar yaa, atum akan kembali secepatnya :>'
        : "We're doing some fixes and updates, hang tight, atum will be back soon :>",
    )
    await expect(page.locator('button, a, nav')).toHaveCount(0)
    const mascot = page.getByRole('img', { name: 'Atum', exact: true })
    await expect(mascot).toBeVisible()
    expect(await mascot.evaluate((img: HTMLImageElement) => img.naturalWidth)).toBeGreaterThan(0)
    expect(requests.filter((url) => /supabase|NormalApp|_vercel/.test(url))).toEqual([])
    expect(errors).toEqual([])
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(375)
    await expect(page.locator('body')).toHaveCSS('font-family', /Plus Jakarta Sans/)
    expect(await page.evaluate(() => document.documentElement.scrollHeight)).toBe(660)
    if (locale === 'id') await page.screenshot({ path: '/home/ubuntu/lock2.png' })
    await page.setViewportSize({ width: 360, height: 640 })
    await expect(mascot).toBeVisible()
    expect(
      await page.evaluate(() => [
        document.documentElement.scrollWidth,
        document.documentElement.scrollHeight,
      ]),
    ).toEqual([360, 640])
  })
}

test('preview is unlocked for a new visitor', async ({ page }) => {
  await page.goto('http://localhost:5201/')
  await expect(page.getByRole('button', { name: 'Start learning', exact: true })).toBeVisible()
  await expect(page).toHaveURL(/\/mulai$/)
  await expect(page.getByRole('heading', { name: "Atum's getting fixed..." })).toHaveCount(0)
})
