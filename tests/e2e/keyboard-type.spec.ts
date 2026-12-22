import { expect, test, type Page } from '@playwright/test'

// Keyboard HP (dengan bar aksesori iOS) menutup sekitar 345 px bagian bawah layar, tapi iOS tidak mengecilkan
// halaman, hanya visualViewport. Soal ketik membaca tinggi itu (useKeyboardInset) dan naik ke area di atas
// keyboard, supaya iOS tidak menggeser seluruh halaman lalu kembali (layar "loncat"). Keyboard ditiru dengan
// memendekkan visualViewport.
const KEYBOARD = 345

const setKeyboard = (page: Page, open: boolean) =>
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

    const keyboard = (open: boolean) => setKeyboard(page, open)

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

// Judul soal ketik Paw adalah soalnya sendiri, jadi tidak boleh ikut hilang saat keyboard terbuka.
for (const [name, task, speaker] of [
  ['pendek', 'Tanya apakah dia mahasiswa.', ''],
  ['balasan', 'Balas: “Saya adalah mahasiswa.”', 'わたしはせんせいです。あなたは？'],
  [
    'terpanjang',
    'Katakan: dilihat dari lokasinya, Balai Kota Tokyo dekat dari Stasiun Shinjuku sehingga praktis.',
    '',
  ],
] as const) {
  test(`soal ketik Paw (${name}): soalnya tetap terlihat di atas keyboard`, async ({
    browser,
  }, testInfo) => {
    for (const [width, height] of [
      [360, 640],
      [375, 660],
      [390, 844],
    ] as const) {
      const context = await browser.newContext({
        viewport: { width, height },
        hasTouch: true,
        isMobile: true,
      })
      const page = await context.newPage()
      const params = new URLSearchParams({
        type: 'L07',
        say: 'がくせいですか',
        instruction: task,
        romaji: '0',
        ...(speaker && { speaker }),
      })
      await page.goto(`/_soal?${params}`)
      const input = page.locator('input[lang="ja"]')
      await expect(input).toBeVisible()
      await setKeyboard(page, true)
      await expect(page.locator('[data-keyboard="task"]')).toHaveCount(1)
      const title = (await page.getByRole('heading', { name: task }).boundingBox())!
      const top = (await page.getByRole('progressbar').boundingBox())!
      const field = (await input.boundingBox())!
      const button = (await page.getByRole('button', { name: /^(Periksa|Check)$/ }).boundingBox())!
      await page.screenshot({ path: testInfo.outputPath(`${name}-${width}.png`) })
      expect(title.width).toBeGreaterThan(100)
      expect(title.y).toBeGreaterThanOrEqual(top.y + top.height)
      expect(title.y + title.height).toBeLessThanOrEqual(field.y)
      expect(field.y + field.height).toBeLessThanOrEqual(button.y)
      expect(button.y + button.height).toBeLessThanOrEqual(height - KEYBOARD)
      await context.close()
    }
  })
}
