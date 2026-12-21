import { expect, test } from '@playwright/test'

// Keyboard HP (dengan bar aksesori iOS) menutup sekitar 345 px bagian bawah layar. Kalau kolom ketik ada di bawah
// batas itu, iOS menggeser seluruh halaman ke atas lalu kembali (layar "loncat"). Di layar sentuh soal ketik
// ditaruh di atas supaya kolomnya sudah terlihat di atas keyboard.
const KEYBOARD = 345

for (const [width, height] of [
  [360, 640],
  [375, 660],
  [390, 844],
]) {
  test(`soal ketik: kolom ketik di atas keyboard HP ${width} x ${height}`, async ({ browser }) => {
    const context = await browser.newContext({
      viewport: { width, height },
      hasTouch: true,
      isMobile: true,
    })
    const page = await context.newPage()
    await page.goto(`/_soal?type=L07&say=${encodeURIComponent('みち')}&prompt=Jalan&romaji=0`)
    const input = page.locator('input[lang="ja"]')
    await expect(input).toBeVisible()
    const box = await input.boundingBox()
    expect(box!.y + box!.height).toBeLessThanOrEqual(height - KEYBOARD)
    await context.close()
  })
}
