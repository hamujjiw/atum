import { expect, test } from './base'
import { accountState, seedAccount } from './accounts'

for (const theme of ['light', 'dark'] as const) {
  test(`bar tab ikon tanpa label terlihat dan tetap aktif di HP, ${theme}`, async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 660 })
    await page.emulateMedia({ colorScheme: theme, reducedMotion: 'reduce' })
    await seedAccount(page, accountState('new'))
    await page.goto('/belajar')
    const nav = page.getByRole('navigation', { name: 'Navigasi utama' })
    const labels = ['Belajar', 'Ulangan', 'Huruf', 'Kata', 'Profil']
    for (const label of labels) {
      const link = nav.getByRole('link', { name: new RegExp(label) })
      await expect(link.getByText(label, { exact: true })).toHaveCSS(
        'clip',
        'rect(0px, 0px, 0px, 0px)',
      )
      const icon = link.locator('svg')
      await expect(icon).toBeVisible()
      const box = await link.boundingBox()
      expect(box?.width).toBeGreaterThanOrEqual(44)
      expect(box?.height).toBeGreaterThanOrEqual(44)
      await link.click()
      await expect(link).toHaveAttribute('aria-current', 'page')
      await expect(nav.locator('[aria-current="page"]')).toHaveCount(1)
      await expect(icon.locator('..')).not.toHaveCSS('background-color', 'rgba(0, 0, 0, 0)')
    }
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true)
  })
}
