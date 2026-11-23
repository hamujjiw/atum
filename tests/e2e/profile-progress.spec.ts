import { expect, test } from './base.ts'
import { accountState, seedAccount } from './accounts.ts'

for (const account of ['new', 'migrated'] as const) {
  test(`Profile counts completed Paws, not partial steps or retired IDs: ${account}`, async ({
    page,
  }) => {
    await page.setViewportSize({ width: 375, height: 660 })
    const state = accountState(account)
    const completed = {
      sessionsDone: 1,
      completedAt: Date.now(),
      bestAccuracy: 1,
      timesCompleted: 1,
    }
    state.progress.lessons['paw-01:palm'] = completed
    state.progress.lessons['paw-02:palm'] = completed
    state.progress.lessons['paw-03:words'] = completed
    state.progress.lessons['paw-99:palm'] = completed
    await seedAccount(page, state)
    await page.goto('/profil')
    const learned = page.locator('dl', { hasText: 'Paw selesai' })
    await expect(
      learned
        .locator('div')
        .filter({ has: page.getByText('Paw selesai', { exact: true }) })
        .locator('dd'),
    ).toHaveText('2')
    await expect(learned.getByText('Kata', { exact: true })).toBeInViewport()
    await expect(learned.getByText('Kanji', { exact: true })).toBeInViewport()
    const journey = page.getByRole('region', { name: 'Perjalanan belajar' })
    await expect(journey.getByRole('progressbar', { name: /^N5:/ })).toBeInViewport()
    await expect(journey.getByRole('progressbar', { name: /^N4:/ })).toBeInViewport()
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(375)
    await page.getByRole('button', { name: 'Pengaturan', exact: true }).first().click()
    await expect(page).toHaveURL(/\/pengaturan$/)
    await page.goto('/profil')
    await page.getByRole('button', { name: 'Lemari', exact: true }).first().click()
    await expect(page).toHaveURL(/\/lemari$/)
  })
}
