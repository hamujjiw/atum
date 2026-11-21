import { expect, test } from './base'
import { applyPreset } from './helpers'

for (const theme of ['light', 'dark'] as const) {
  test(`bar tab berlabel dan aktif di HP, ${theme}`, async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 812 })
    await page.emulateMedia({ colorScheme: theme, reducedMotion: 'reduce' })
    await applyPreset(page, /^Pelajar aktif/)
    await page.getByRole('dialog').waitFor({ state: 'visible' })
    await page.keyboard.press('Escape')
    const nav = page.getByRole('navigation').last()
    const labels = ['Belajar', 'Ulangan', 'Huruf', 'Kata', 'Profil']
    for (const label of labels) {
      const link = nav.getByRole('link', { name: new RegExp(label) })
      await expect(
        link
          .locator('span')
          .filter({ hasText: new RegExp(`^${label}$`) })
          .last(),
      ).toBeVisible()
      const box = await link.boundingBox()
      expect(box?.width).toBeGreaterThanOrEqual(44)
      expect(box?.height).toBeGreaterThanOrEqual(44)
      await link.click()
      await expect(link).toHaveAttribute('aria-current', 'page')
      await expect(nav.locator('[aria-current="page"]')).toHaveCount(1)
    }
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true)
  })
}
