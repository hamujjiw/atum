import { expect, test, type Page } from './base'
import { accountState, seedAccount } from './accounts'

const next = (page: Page) => page.getByRole('button', { name: 'Lanjut', exact: true })
const guide = (page: Page) => page.locator('[data-milestone-step="next"]')

// Owner request (30 Nov): celebrate like lesson finish, then Atum + the user's cat
// guide the next action on a separate screen; keep results and earned rewards.
for (const viewport of [
  { width: 360, height: 640 },
  { width: 375, height: 660 },
  { width: 1280, height: 800 },
]) {
  for (const kind of ['skip', 'ticket', 'kana', 'placement']) {
    test(`${kind}: result precedes two-cat guidance at ${viewport.width}`, async ({ page }) => {
      await page.setViewportSize(viewport)
      await page.emulateMedia({ reducedMotion: 'reduce' })
      const state = accountState('new')
      if (state.user) state.user.mascot = 'miko'
      await seedAccount(page, state)
      await page.goto(`/_ringkasan?mode=milestone&kind=${kind}`)
      await expect(page.locator('[data-summary-step="praise"]')).toHaveCount(0)
      await expect(page.getByRole('heading', { level: 1 })).toBeVisible()
      await expect(page.locator('[data-cat-ribbon]')).toBeVisible()
      await expect(guide(page)).toHaveCount(0)
      await fits(page)
      for (const tail of await page.locator('[class*="bannerTail"]').all()) {
        const box = (await tail.boundingBox())!
        expect(box.x).toBeGreaterThanOrEqual(0)
        expect(box.x + box.width).toBeLessThanOrEqual(viewport.width)
      }
      if (kind === 'skip') {
        await expect(page.getByText('+50', { exact: true })).toBeVisible()
        await expect(page.getByText('100%', { exact: true })).toBeVisible()
      }
      let sawRewards = false
      for (let step = 0; step < 5 && !(await guide(page).count()); step++) {
        sawRewards ||= (await page.getByText(/^\+\d+ koban$/).count()) > 0
        await next(page).click()
        await fits(page)
      }
      await expect(guide(page)).toBeVisible()
      await expect(guide(page).locator('[data-cat]')).toHaveCount(2)
      await expect(guide(page).locator('[data-cat="atum"]')).toHaveCount(1)
      const cat = (await guide(page).locator('[data-cat="miko"]').boundingBox())!
      expect(cat.width).toBeGreaterThan(viewport.width >= 1024 ? 480 : 300)
      await expect(guide(page).getByRole('button').first()).toBeVisible()
      if (kind === 'ticket' || kind === 'skip') expect(sawRewards).toBe(true)
      if (kind === 'kana') {
        await expect(
          page.getByRole('button', { name: 'Mulai dari dasar N5', exact: true }),
        ).toBeVisible()
        await expect(page.getByRole('button', { name: 'Cari levelmu', exact: true })).toBeVisible()
      }
    })
  }
}

test('milestone close-up keeps the adopted cat and costume, then settles above a still result', async ({
  page,
}) => {
  const state = accountState('new')
  if (!state.user?.closet) throw new Error('Akun uji belum ada')
  state.user.mascot = 'miko'
  state.user.closet.owned.kondektur = { at: 1, price: 150, from: 'shop' }
  state.user.closet.wear = 'kondektur'
  await seedAccount(page, state)
  await page.setViewportSize({ width: 375, height: 660 })
  await page.emulateMedia({ reducedMotion: 'no-preference' })
  const now = new Date('2026-11-29T12:00:00Z')
  await page.clock.install({ time: now })
  await page.clock.pauseAt(new Date(now.getTime() + 1000))
  await page.goto('/_ringkasan?mode=milestone&kind=skip')
  const greeting = page.locator('[data-cat-greeting]')
  await expect(greeting.locator('[data-cat]')).toHaveAttribute('data-cat', 'miko')
  await expect(greeting.locator('.set-head')).toHaveCount(1)
  await expect(page.getByRole('button')).toHaveCount(0)
  await page.clock.runFor(3000)
  await expect(page.locator('[data-summary-step="praise"]')).toHaveAttribute(
    'data-summary-phase',
    'hide',
  )
  await page.clock.runFor(400)
  const trophy = page.locator('[data-milestone-trophy]')
  await expect(trophy).toBeVisible()
  const hero = (await trophy.boundingBox())!
  expect(hero.width).toBeGreaterThan(200)
  expect(Math.abs(hero.x + hero.width / 2 - 375 / 2)).toBeLessThan(2)
  await page.clock.runFor(2300)
  const ribbon = page.locator('[data-cat-ribbon]')
  await expect(ribbon.locator('[data-cat]')).toHaveAttribute('data-cat', 'miko')
  await expect(ribbon.locator('.set-head')).toHaveCount(1)
  const stats = page.locator('[data-summary-stat]')
  await expect(stats).toHaveCount(3)
  for (const stat of await stats.all()) {
    expect(await stat.evaluate((el) => getComputedStyle(el).transform)).toBe('none')
  }
  await next(page).click()
  await next(page).click()
  await expect(guide(page).locator('[data-cat="miko"] .set-head')).toHaveCount(1)
  await expect(guide(page).locator('[data-cat="atum"]')).toHaveCount(1)
  await page.clock.runFor(900)
  await expect(guide(page).locator('[data-cat="miko"]')).toHaveAttribute('data-reaction', 'correct')
  await expect(guide(page).locator('[data-cat="atum"]')).toHaveAttribute('data-talking', 'true')
})

async function fits(page: Page) {
  const overflow = await page.evaluate(() => ({
    x: document.documentElement.scrollWidth - innerWidth,
    y: document.documentElement.scrollHeight - innerHeight,
  }))
  expect(overflow.x).toBeLessThanOrEqual(1)
  expect(overflow.y).toBeLessThanOrEqual(1)
}
