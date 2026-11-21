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
    await expect(page.locator('a, nav')).toHaveCount(0)
    await expect(page.getByRole('button')).toHaveCount(1)
    const mascot = page.getByRole('button', { name: /Atum/ })
    await expect(mascot).toBeVisible()
    const rig = mascot.locator('[data-cat="atum"]')
    await expect(rig.locator('svg .whole')).toBeVisible()
    await expect(rig).toHaveAttribute('data-mood', 'idle')
    await mascot.click()
    await expect(rig).toHaveAttribute('data-mood', 'happy')
    await expect(rig).toHaveAttribute('data-mood', 'idle')
    expect(requests.filter((url) => /supabase|NormalApp|_vercel/.test(url))).toEqual([])
    expect(errors).toEqual([])
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(375)
    await expect(page.locator('body')).toHaveCSS('font-family', /Plus Jakarta Sans/)
    expect(await page.evaluate(() => document.documentElement.scrollHeight)).toBe(660)
    if (locale === 'id') await page.screenshot({ path: '/home/ubuntu/lock3.png', scale: 'css' })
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

test('mascot idle animation and tap recording', async ({ browser }) => {
  const context = await browser.newContext({
    viewport: { width: 375, height: 660 },
    recordVideo: { dir: '/home/ubuntu/lock-recordings', size: { width: 375, height: 660 } },
  })
  await context.addInitScript(() => localStorage.setItem('atum:lang', 'id'))
  const page = await context.newPage()
  await page.goto('http://localhost:5200/')
  const rig = page.locator('[data-cat="atum"]')
  await expect(rig).toHaveAttribute('data-mood', 'idle')
  expect(await rig.locator('.whole').evaluate((el) => getComputedStyle(el).animationName)).not.toBe(
    'none',
  )
  await page.waitForTimeout(6500)
  await page.getByRole('button', { name: /Atum/ }).click()
  await expect(rig).toHaveAttribute('data-mood', 'happy')
  await expect(rig).toHaveAttribute('data-mood', 'idle')
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await expect(rig.locator('.whole')).toHaveCSS('animation-name', 'none')
  const video = page.video()!
  await context.close()
  await video.saveAs('/home/ubuntu/lock3.webm')
})
