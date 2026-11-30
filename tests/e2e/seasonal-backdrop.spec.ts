import { expect, test } from './base.ts'
import { accountState, seedAccount } from './accounts.ts'
import { japanSeason, seasonOverride } from '../../src/domain/japanSeason.ts'

test.use({ defaultLang: 'en' })

test('Japan calendar changes at Tokyo month boundaries, not the device timezone', () => {
  for (const [date, season] of [
    ['2026-02-28T14:59:59Z', 'winter'],
    ['2026-02-28T15:00:00Z', 'hanami'],
    ['2026-05-31T14:59:59Z', 'hanami'],
    ['2026-05-31T15:00:00Z', 'summer'],
    ['2026-08-31T14:59:59Z', 'summer'],
    ['2026-08-31T15:00:00Z', 'autumn'],
    ['2026-11-30T14:59:59Z', 'autumn'],
    ['2026-11-30T15:00:00Z', 'winter'],
  ])
    expect(japanSeason(new Date(date!))).toBe(season)
  expect(seasonOverride('?season=invalid')).toBeNull()
})

test('Welcome automatically pairs the scenery and stamp with the month in Japan', async ({
  page,
}) => {
  await page.clock.install({ time: new Date('2026-11-30T15:00:00Z') })
  await page.goto('/mulai')
  await expect(page.locator('[data-season="winter"][aria-hidden="true"]').first()).toBeVisible()
  const stamp = page.getByRole('button', { name: 'Season in Japan', exact: true })
  await expect(stamp).toContainText('冬')
  await stamp.click()
  await expect(page.getByRole('tooltip')).toHaveText('Winter in Japan.')
})

for (const locale of ['en', 'id'] as const) {
  for (const route of ['/mulai', '/profil']) {
    test(`Season stamp uses ${locale} and supports keyboard and dismissal on ${route}`, async ({
      page,
    }) => {
      if (route === '/profil') await seedAccount(page, accountState('new'))
      await page.addInitScript((lang) => localStorage.setItem('atum:lang', lang), locale)
      await page.emulateMedia({ reducedMotion: 'reduce' })
      await page.goto(`${route}?season=summer`)
      const stamp = page.getByRole('button', {
        name: locale === 'en' ? 'Season in Japan' : 'Musim di Jepang',
        exact: true,
      })
      await expect(stamp).toContainText('夏')
      await expect(stamp.locator('rt')).toHaveText('なつ')
      const box = await stamp.boundingBox()
      expect(box!.width).toBeGreaterThanOrEqual(44)
      expect(box!.height).toBeGreaterThanOrEqual(44)
      await stamp.focus()
      await page.keyboard.press('Enter')
      const info = page.getByRole('tooltip')
      await expect(info).toHaveText(locale === 'en' ? 'Summer in Japan.' : 'Musim panas di Jepang.')
      await expect(stamp).toHaveAttribute('aria-expanded', 'true')
      await page.keyboard.press('Escape')
      await expect(info).toHaveCount(0)
      await stamp.click()
      await expect(info).toBeVisible()
      await page.mouse.click(1, 350)
      await expect(info).toHaveCount(0)
      expect(
        await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth),
      ).toBe(true)
    })
  }
}

test('Season stamp hides furigana only for a kanji already learned', async ({ page }) => {
  const state = accountState('new')
  state.srs.items['kanji:夏'] = { lvl: 1, due: Date.now(), ok: 1, ng: 0, last: Date.now() }
  await seedAccount(page, state)
  await page.goto('/profil?season=summer')
  const stamp = page.getByRole('button', { name: 'Season in Japan', exact: true })
  await expect(stamp).toContainText('夏')
  await expect(stamp.locator('rt')).toHaveCount(0)
})

test('Only admins get the season preview tools, and previewing preserves their account', async ({
  page,
}) => {
  const state = accountState('new')
  state.auth.admin = true
  state.auth.status = 'linked'
  state.auth.provider = 'email'
  await seedAccount(page, state)
  await page.goto('/pengaturan')
  const seasons = page.getByRole('radiogroup', { name: 'Season preview', exact: true })
  await seasons.getByRole('radio', { name: 'Spring', exact: true }).click()
  await page.getByRole('button', { name: 'Welcome', exact: true }).click()
  await expect(page).toHaveURL(/\/mulai\?season=hanami$/)
  await expect(page.getByRole('button', { name: 'Season in Japan', exact: true })).toContainText(
    '春',
  )
  const savedAccount = () =>
    page.evaluate(() => {
      const { user, auth } = JSON.parse(localStorage.getItem('atum:v1')!)
      return {
        look: user.look,
        mascot: user.mascot,
        catName: user.catName,
        onboarding: user.onboarding,
        auth,
      }
    })
  const beforeStart = await savedAccount()
  await page.getByRole('button', { name: 'Start learning', exact: true }).click()
  await expect(page).toHaveURL(/\/belajar$/)
  expect(await savedAccount()).toEqual(beforeStart)
  await page.goto('/pengaturan')
  await seasons.getByRole('radio', { name: 'Autumn', exact: true }).click()
  await page.getByRole('button', { name: 'Profile', exact: true }).click()
  await expect(page).toHaveURL(/\/profil\?season=autumn$/)
  await expect(page.getByRole('heading', { name: 'Rina', exact: true })).toBeVisible()
  await expect(page.getByRole('button', { name: 'Season in Japan', exact: true })).toContainText(
    '秋',
  )
  await page.goto('/profil')
  const automatic = japanSeason()
  await expect(page.locator(`[data-season="${automatic}"][aria-hidden="true"]`)).toBeVisible()
  await page.goto('/mulai')
  await expect(page).toHaveURL(/\/belajar$/)
})

test('Regular accounts do not see admin season tools or bypass the signed-in welcome guard', async ({
  page,
}) => {
  await seedAccount(page, accountState('new'))
  await page.goto('/pengaturan')
  await expect(page.getByRole('radiogroup', { name: 'Season preview', exact: true })).toHaveCount(0)
  await page.goto('/mulai?season=summer')
  await expect(page).toHaveURL(/\/belajar$/)
})

test('Seasonal motion pauses offscreen and stops for reduced motion', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' })
  await page.goto('/mulai?season=hanami')
  const backdrop = page.locator('[data-season][aria-hidden="true"]:not([data-stage])')
  await expect(backdrop).toHaveAttribute('data-paused', 'false')
  expect(
    await backdrop.evaluate((element) => element.getAnimations({ subtree: true }).length),
  ).toBeGreaterThan(0)
  await backdrop.evaluate((element) => {
    ;(element as HTMLElement).style.transform = 'translateY(200vh)'
  })
  await expect(backdrop).toHaveAttribute('data-paused', 'true')
  await backdrop.evaluate((element) => {
    ;(element as HTMLElement).style.transform = ''
  })
  await expect(backdrop).toHaveAttribute('data-paused', 'false')
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await expect
    .poll(() => backdrop.evaluate((element) => element.getAnimations({ subtree: true }).length))
    .toBe(0)
})
