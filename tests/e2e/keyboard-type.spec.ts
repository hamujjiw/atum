import { expect, test } from '@playwright/test'

// Keyboard HP (dengan bar aksesori iOS) menutup sekitar 345 px bagian bawah layar, tapi iOS tidak mengecilkan
// halaman, hanya visualViewport. Soal ketik membaca tinggi itu (useKeyboardInset) dan naik ke area di atas
// keyboard, supaya iOS tidak menggeser seluruh halaman lalu kembali (layar "loncat"). Keyboard ditiru dengan
// memendekkan visualViewport.
const KEYBOARD = 345

for (const [width, height] of [
  [360, 640],
  [375, 660],
  [390, 844],
]) {
  test(`soal ketik: naik di atas keyboard lalu turun lagi, ${width} x ${height}`, async ({
    browser,
  }) => {
    const context = await browser.newContext({
      viewport: { width, height },
      hasTouch: true,
      isMobile: true,
    })
    const page = await context.newPage()
    await page.goto(`/_soal?type=L07&say=${encodeURIComponent('みち')}&prompt=Jalan&romaji=0`)
    const input = page.locator('input[lang="ja"]')
    const check = page.getByRole('button', { name: /^(Periksa|Check)$/ })
    await expect(input).toBeVisible()
    const centered = (await input.boundingBox())!

    const keyboard = (open: boolean) =>
      page.evaluate(
        ([open, size]) => {
          const viewport = window.visualViewport!
          Object.defineProperty(viewport, 'height', {
            configurable: true,
            get: () => window.innerHeight - (open ? size : 0),
          })
          viewport.dispatchEvent(new Event('resize'))
        },
        [open, KEYBOARD] as const,
      )

    await keyboard(true)
    await expect(page.locator('[data-keyboard]')).toHaveCount(1)
    const raised = (await input.boundingBox())!
    expect(raised.y + raised.height).toBeLessThanOrEqual(height - KEYBOARD)
    const button = (await check.boundingBox())!
    expect(button.y + button.height).toBeLessThanOrEqual(height - KEYBOARD)

    await keyboard(false)
    await expect(page.locator('[data-keyboard]')).toHaveCount(0)
    const back = (await input.boundingBox())!
    expect(Math.abs(back.y - centered.y)).toBeLessThan(2)
    await context.close()
  })
}
