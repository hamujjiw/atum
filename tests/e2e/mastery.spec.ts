import { expect, test } from './base'

test('penguasaan: progres bertahap dan segel hanya setelah dikuasai', async ({ page }) => {
  await page.goto('/_komponen')
  for (const level of [1, 2, 3, 4, 5]) {
    const indicator = page.getByRole('img', { name: `Level ${level}`, exact: true })
    await expect(indicator.locator('[stroke-dasharray]')).toHaveAttribute(
      'stroke-dasharray',
      `${level} 6`,
    )
    await expect(indicator.locator('path')).toHaveCount(0)
  }
  const mastered = page.getByRole('img', { name: 'Dikuasai', exact: true })
  // Segel terisi dengan centang berlubang (satu bentuk evenodd), tanpa cincin progres.
  await expect(mastered.locator('path')).toHaveCount(1)
  await expect(mastered.locator('path')).toHaveAttribute('fill-rule', 'evenodd')
  await expect(mastered.locator('[stroke-dasharray]')).toHaveCount(0)
})
