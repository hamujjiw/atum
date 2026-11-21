import { accountState, seedAccount } from './accounts.ts'
import { expect, test } from './base.ts'

for (const account of ['new', 'migrated'] as const) {
  for (const [width, height] of [
    [375, 660],
    [390, 844],
  ]) {
    test(`kartu Kata menampilkan satu muka, ${account} ${width}x${height}`, async ({ page }) => {
      await page.setViewportSize({ width, height })
      await seedAccount(page, accountState(account))
      await page.goto('/pelajari-kata')

      const front = page.getByText('Kata baru', { exact: true })
      const back = page
        .getByText('Amerika', { exact: true })
        .and(page.locator('[aria-hidden] > span'))
      const flip = page.getByRole('button', { name: 'Balik kartu', pressed: false })
      const flipBack = page.getByRole('button', { name: 'Lihat depan', pressed: true })

      await expect(front).toBeVisible()
      await expect(back).toBeHidden()
      await flip.click()
      await expect(back).toBeVisible()
      await expect(front).toBeHidden()
      await flipBack.click()
      await expect(front).toBeVisible()
      await expect(back).toBeHidden()
    })
  }
}
