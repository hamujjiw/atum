import { expect, test } from './base'
import { accountState, seedAccount } from './accounts'

test('menu desktop memakai label dengan tipografi yang seragam', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 })
  await seedAccount(page, accountState('new'))
  await page.goto('/belajar')
  const nav = page.getByRole('navigation', { name: 'Navigasi utama' }).filter({ visible: true })
  const labels = ['Belajar', 'Ulangan', 'Huruf', 'Kata', 'Toko', 'Profil', 'Pengaturan']
  const typography = []
  for (const label of labels) {
    const link = nav.getByRole('link', { name: new RegExp(`^${label}`) })
    await expect(link).toBeVisible()
    typography.push(
      await link.evaluate((element, label) => {
        const walker = document.createTreeWalker(element, NodeFilter.SHOW_TEXT)
        let node: Node | null
        while ((node = walker.nextNode())) {
          if (node.textContent?.trim() !== label) continue
          const style = getComputedStyle(node.parentElement!)
          const range = document.createRange()
          range.selectNodeContents(node)
          return {
            size: style.fontSize,
            weight: style.fontWeight,
            leading: style.lineHeight,
            width: range.getBoundingClientRect().width,
          }
        }
        throw new Error(`Label ${label} tidak ditemukan`)
      }, label),
    )
  }
  for (const { width, ...style } of typography) {
    expect(width).toBeGreaterThan(0)
    expect(style).toEqual({
      size: typography[0]!.size,
      weight: typography[0]!.weight,
      leading: typography[0]!.leading,
    })
  }
})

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
