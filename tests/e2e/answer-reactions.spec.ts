import { expect, test } from './base.ts'
import { accountState, seedAccount } from './accounts.ts'

test.use({ viewport: { width: 375, height: 660 } })

for (const mascot of ['atum', 'miko'] as const) {
  for (const result of ['right', 'wrong'] as const) {
    test(`${mascot}: ${result} feedback settles, replays and keeps the correction readable`, async ({
      page,
    }) => {
      const state = accountState('new')
      state.user!.mascot = mascot
      state.user!.closet = {
        ...state.user!.closet!,
        owned: { kerja: { at: Date.now(), price: 150, from: 'shop' } },
        wear: 'kerja',
      }
      await seedAccount(page, state)
      await page.goto(`/_soal?type=L01&state=${result}&romaji=0`)
      const replay = page.getByRole('button', { name: 'Ulangi reaksi kucing' })
      const rig = replay.locator('[data-reaction]')
      await expect(rig).toHaveAttribute('data-cat', mascot)
      await expect(rig.locator('.set-head')).toHaveCount(1)
      await expect(page.getByRole('button', { name: 'Lanjut', exact: true })).toBeFocused()
      await expect
        .poll(() =>
          rig.evaluate(
            (el) =>
              el
                .getAnimations({ subtree: true })
                .filter((animation) => animation.playState === 'running').length,
          ),
        )
        .toBe(0)
      const firstNode = await rig.elementHandle()
      await replay.click()
      expect(await firstNode!.evaluate((el) => el.isConnected)).toBe(false)
      await expect(rig).toHaveAttribute('data-reaction', result === 'right' ? 'correct' : 'wrong')
      await expect
        .poll(() =>
          rig.evaluate(
            (el) =>
              el
                .getAnimations({ subtree: true })
                .filter((animation) => animation.playState === 'running').length,
          ),
        )
        .toBe(0)
      if (result === 'wrong') {
        await expect(page.getByText('Jawaban yang benar:')).toBeVisible()
        await expect(rig.locator('.streams').first()).toHaveCSS('opacity', '0')
      }
      expect(
        await replay.evaluate((el) => {
          const rect = el.getBoundingClientRect()
          return rect.width >= 44 && rect.height >= 44 && rect.left >= 0 && rect.right <= innerWidth
        }),
      ).toBe(true)
      expect(
        await page.evaluate(
          () =>
            document.documentElement.scrollWidth <= innerWidth &&
            document.documentElement.scrollHeight <= innerHeight,
        ),
      ).toBe(true)
      // Replaying never advances the question or removes its feedback.
      await expect(page.getByRole('button', { name: 'Lanjut', exact: true })).toBeVisible()
    })
  }
}

test('reduced motion retains result poses without animation, including replay', async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  for (const result of ['right', 'wrong']) {
    await page.goto(`/_soal?type=L01&state=${result}&romaji=0`)
    const replay = page.getByRole('button', { name: 'Ulangi reaksi kucing' })
    await replay.click()
    const rig = replay.locator('[data-reaction]')
    expect(await rig.evaluate((el) => el.getAnimations({ subtree: true }).length)).toBe(0)
    await expect(page.getByRole('button', { name: 'Lanjut', exact: true })).toBeVisible()
  }
})
