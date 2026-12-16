import { expect, test, type Page } from './base'
import { accountState, seedAccount } from './accounts'
import { play01, teach01, session01 } from './paw01Play'
import { BADGE_IDS } from '../../src/domain/progressModel'

const next = (page: Page) => page.getByRole('button', { name: 'Lanjut', exact: true })

// Owner request (30 Nov): earning a badge is its own step, with its name and reason.
test('new badges are separate from koban, one per step, without changing saved rewards', async ({
  page,
}) => {
  const state = accountState('new')
  state.user!.mascot = 'miko'
  await seedAccount(page, state)
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto('/_ringkasan?mode=repeat&badges=langkah-pertama,streak-7')
  await expect(next(page)).toBeVisible()
  const saved = await page.evaluate(() => localStorage.getItem('atum:v1'))
  await next(page).click()
  await next(page).click()
  await next(page).click()
  for (const [id, name, reason] of [
    ['langkah-pertama', 'Langkah Pertama', 'Pelajaran pertamamu selesai!'],
    ['streak-7', 'Seminggu Penuh', 'Kamu belajar 7 hari berturut-turut!'],
  ]) {
    await expect(page.locator(`[data-badge-earned="${id}"]`)).toBeVisible()
    await expect(page.getByRole('heading', { name, exact: true })).toBeVisible()
    await expect(page.getByText(reason!, { exact: true })).toBeVisible()
    await expect(page.locator('[data-cat-ribbon] [data-cat="miko"]')).toBeVisible()
    await expect(page.locator('[data-cat="atum"]')).toBeVisible()
    await expect(page.locator('[data-milestone-trophy]')).toHaveCount(0)
    await expect(page.getByText('+27 koban', { exact: true })).toHaveCount(0)
    await next(page).click()
  }
  await expect(page.getByText('+27 koban', { exact: true })).toBeVisible()
  expect(await page.evaluate(() => localStorage.getItem('atum:v1'))).toBe(saved)
})

test('badge names and reasons fit mobile and desktop in both languages', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  for (const lang of ['id', 'en']) {
    await page.goto('/_ringkasan?mode=badges&all=1')
    await page.evaluate((lang) => localStorage.setItem('atum:lang', lang), lang)
    for (const viewport of [
      { width: 360, height: 640 },
      { width: 375, height: 660 },
      { width: 1440, height: 900 },
    ]) {
      await page.setViewportSize(viewport)
      await page.goto('/_ringkasan?mode=badges&all=1')
      for (const id of BADGE_IDS) {
        const badge = page.locator('[data-badge-earned]')
        await expect(badge).toHaveAttribute('data-badge-earned', id)
        await expect(badge.getByRole('heading', { level: 2 })).toBeVisible()
        await expect(badge.locator('p')).not.toBeEmpty()
        const size = await page.evaluate(() => ({
          width: document.documentElement.scrollWidth,
          height: document.documentElement.scrollHeight,
        }))
        expect(size.width).toBeLessThanOrEqual(viewport.width)
        expect(size.height).toBeLessThanOrEqual(viewport.height + 1)
        await expect(page.getByRole('button', { name: /^(Lanjut|Continue)$/ })).toBeInViewport({
          ratio: 1,
        })
        await page.getByRole('button', { name: /^(Lanjut|Continue)$/ }).click()
      }
    }
  }
})

for (const admin of [false, true]) {
  test(`first real lesson earns a badge once (${admin ? 'admin' : 'learner'})`, async ({
    page,
  }) => {
    const state = accountState('new')
    state.auth.admin = admin
    await seedAccount(page, state)
    await page.emulateMedia({ reducedMotion: 'reduce' })
    await page.goto('/pelajaran/paw-01?langkah=one')
    await teach01(page, 'one', 0)
    if (
      session01('one', 0).cards.some((card) => 'pattern' in card) &&
      (await next(page).isVisible())
    )
      await next(page).click()
    await play01(page, 'one', 0)
    for (let step = 0; step < 6 && !(await page.locator('[data-badge-earned]').count()); step++)
      await next(page).click()
    await expect(page.locator('[data-badge-earned="langkah-pertama"]')).toBeVisible()
    await expect(page.getByText('Pelajaran pertamamu selesai!')).toBeVisible()
    const earnedAt = await page.evaluate(
      () => JSON.parse(localStorage.getItem('atum:v1')!).user.badges['langkah-pertama'],
    )
    expect(earnedAt).toBeGreaterThan(0)
    await next(page).click()
    await expect(page.locator('[data-badge-earned]')).toHaveCount(0)
    await page.reload()
    expect(
      await page.evaluate(
        () => JSON.parse(localStorage.getItem('atum:v1')!).user.badges['langkah-pertama'],
      ),
    ).toBe(earnedAt)
    await expect(page.locator('[data-badge-earned]')).toHaveCount(0)
  })
}
