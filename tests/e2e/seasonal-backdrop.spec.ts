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

test('Welcome uses the automatic Tokyo season without a stamp or caption', async ({ page }) => {
  await page.clock.install({ time: new Date('2026-11-30T15:00:00Z') })
  await page.goto('/mulai')
  await expect(page.locator('[data-season="winter"][aria-hidden="true"]').first()).toBeVisible()
  await expect(page.getByRole('button', { name: 'Season in Japan', exact: true })).toHaveCount(0)
  await expect(page.getByText("It's winter in Japan.", { exact: true })).toHaveCount(0)
})

for (const locale of ['en', 'id'] as const) {
  test(
    'Atum greets the learner with the season in ' + locale + ' without a separate stamp',
    async ({ page }) => {
      const state = accountState('new')
      state.auth.status = 'linked'
      state.auth.provider = 'email'
      await seedAccount(page, state)
      await page.addInitScript((lang) => localStorage.setItem('atum:lang', lang), locale)
      await page.goto('/profil?season=summer')
      const sentence = locale === 'en' ? "It's summer in Japan." : 'Musim panas di Jepang.'
      const season = page.getByText(sentence, { exact: true })
      await expect(season).toBeVisible()
      const bubble = page.locator('[class*="bubbleSlot"]')
      await expect(bubble).toContainText('Rina')
      await expect(bubble).toContainText(sentence)
      await expect(
        page.getByRole('button', { name: /Season in Japan|Musim di Jepang/ }),
      ).toHaveCount(0)
      await page.setViewportSize({ width: 360, height: 640 })
      expect((await bubble.boundingBox())!.y).toBeGreaterThanOrEqual(0)
      expect(await season.evaluate((element) => element.scrollWidth <= element.clientWidth)).toBe(
        true,
      )
      expect(
        await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth),
      ).toBe(true)
      await page
        .getByRole('button', { name: locale === 'en' ? /Tap to pet/ : /Ketuk untuk mengelus/ })
        .click()
      await expect(season).toHaveCount(0)
      await expect(season).toBeVisible()
    },
  )
}

for (const theme of ['light', 'dark', 'system'] as const) {
  test('Season greeting stays readable in ' + theme + ' theme', async ({ page }) => {
    const state = accountState('new')
    state.user!.settings.theme = theme
    await seedAccount(page, state)
    await page.emulateMedia({ colorScheme: 'dark', reducedMotion: 'reduce' })
    for (const season of ['winter', 'hanami', 'summer', 'autumn']) {
      await page.goto('/profil?season=' + season)
      const sentence =
        season === 'hanami' ? "It's spring in Japan." : "It's " + season + ' in Japan.'
      const text = page.getByText(sentence, { exact: true })
      await expect(text).toBeVisible()
      await expect(page.locator('html')).toHaveCSS(
        'color-scheme',
        theme === 'light' ? 'light' : 'dark',
      )
      const ratio = await text.evaluate((element) => {
        const luminance = (css: string) =>
          css
            .match(/[\d.]+/g)!
            .slice(0, 3)
            .map(Number)
            .map((value) => {
              const channel = value / 255
              return channel <= 0.04045 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4
            })
            .reduce((sum, value, i) => sum + value * [0.2126, 0.7152, 0.0722][i]!, 0)
        const foreground = luminance(getComputedStyle(element).color)
        const background = luminance(getComputedStyle(element.parentElement!).backgroundColor)
        return (Math.max(foreground, background) + 0.05) / (Math.min(foreground, background) + 0.05)
      })
      expect(ratio, theme + ' ' + season).toBeGreaterThanOrEqual(4.5)
    }
  })
}

test('Admin previews preserve their account, and Start learning never restarts onboarding', async ({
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
  await expect(page.locator('[data-season="hanami"][aria-hidden="true"]').first()).toBeVisible()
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
  await expect(page.getByText("It's autumn in Japan.", { exact: true })).toBeVisible()
  await page.goto('/profil')
  await expect(
    page.locator('[data-season="' + japanSeason() + '"][aria-hidden="true"]'),
  ).toBeVisible()
  await page.goto('/mulai')
  await expect(page).toHaveURL(/\/belajar$/)
})

test('Regular accounts have no admin season tools and cannot bypass the signed-in welcome guard', async ({
  page,
}) => {
  await seedAccount(page, accountState('new'))
  await page.goto('/pengaturan')
  await expect(page.getByRole('radiogroup', { name: 'Season preview', exact: true })).toHaveCount(0)
  await page.goto('/mulai?season=summer')
  await expect(page).toHaveURL(/\/belajar$/)
})

test('Desktop sign-up uses seasonal art while mobile keeps the original form only', async ({
  page,
}) => {
  await page.setViewportSize({ width: 1440, height: 900 })
  for (const season of ['winter', 'hanami', 'summer', 'autumn']) {
    await page.goto('/masuk?season=' + season)
    await expect(page.locator('aside [data-season="' + season + '"]')).toBeVisible()
    await page.getByRole('button', { name: 'Use email instead', exact: true }).click()
    await expect(page.getByLabel('Name', { exact: true })).toBeVisible()
    await expect(page.getByRole('button', { name: 'Create account', exact: true })).toBeVisible()
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth),
    ).toBe(true)
  }
  await page.setViewportSize({ width: 375, height: 660 })
  await expect(page.locator('aside')).toBeHidden()
  await expect(page.getByLabel('Name', { exact: true })).toBeVisible()
  await expect(page.getByRole('button', { name: 'Create account', exact: true })).toBeVisible()
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(
    true,
  )
})

test('Opening splash uses the same season and dismisses automatically or on tap', async ({
  page,
}) => {
  await seedAccount(page, accountState('new'))
  await page.addInitScript(() =>
    Object.defineProperty(navigator, 'webdriver', { get: () => false }),
  )
  await page.emulateMedia({ reducedMotion: 'no-preference' })
  const splash = page.locator('[class*="splash"][aria-hidden="true"]')
  await page.goto('/profil?season=hanami')
  await expect(splash).toBeVisible()
  await expect(splash.locator('[data-season="hanami"]')).toBeVisible()
  await expect(splash).toHaveCount(0, { timeout: 4000 })
  await page.reload()
  await expect(splash).toBeVisible()
  await splash.click({ position: { x: 5, y: 5 } })
  await expect(splash).toHaveCount(0)
})

test('Seasonal motion pauses offscreen and reduced motion also skips the opening splash', async ({
  page,
}) => {
  await seedAccount(page, accountState('new'))
  await page.addInitScript(() =>
    Object.defineProperty(navigator, 'webdriver', { get: () => false }),
  )
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto('/profil?season=hanami')
  await expect(page.locator('[class*="splash"][aria-hidden="true"]')).toHaveCount(0)
  const backdrop = page.locator('[data-season="hanami"][aria-hidden="true"]')
  await expect(backdrop).toBeVisible()
  expect(
    await backdrop.evaluate((element) => element.getAnimations({ subtree: true }).length),
  ).toBe(0)
  await page.emulateMedia({ reducedMotion: 'no-preference' })
  await expect(backdrop).toHaveAttribute('data-paused', 'false')
  await expect
    .poll(() =>
      backdrop.evaluate(
        (element) =>
          element.getAnimations({ subtree: true }).filter((a) => a.playState === 'running').length,
      ),
    )
    .toBeGreaterThan(0)
  await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight))
  await expect(backdrop).toHaveAttribute('data-paused', 'true')
  await page.evaluate(() => window.scrollTo(0, 0))
  await expect(backdrop).toHaveAttribute('data-paused', 'false')
})

test('Night scenery follows the evening clock and the dark theme', async ({ page }) => {
  const state = accountState('new')
  state.user!.settings.theme = 'light'
  await seedAccount(page, state)
  const backdrop = page.locator('[data-season="summer"][aria-hidden="true"]').first()
  await page.clock.setFixedTime(new Date(2026, 6, 10, 10, 0))
  await page.goto('/profil?season=summer')
  await expect(backdrop).toBeVisible()
  await expect(backdrop).not.toHaveAttribute('data-night')
  await page.evaluate(() => (document.documentElement.dataset.theme = 'dark'))
  await expect(backdrop).toHaveAttribute('data-night', 'true')
  await page.clock.setFixedTime(new Date(2026, 6, 10, 19, 0))
  await page.goto('/profil?season=summer')
  await expect(page.locator('html')).toHaveCSS('color-scheme', 'light')
  await expect(backdrop).toHaveAttribute('data-night', 'true')
})

test('Every season draws its scenery on Welcome and Profile without side scroll', async ({
  page,
}) => {
  await seedAccount(page, accountState('new'))
  for (const [season, extra] of [
    ['winter', 0],
    ['hanami', 0],
    ['summer', 0],
    ['autumn', 2],
  ] as const) {
    await page.clock.setFixedTime(new Date(2026, 6, 10, 10, 0))
    await page.goto('/profil?season=' + season)
    const land = page.locator('[data-variant="profile"] [class*="land"]')
    await expect(land).toHaveCount(1 + extra)
    for (const layer of await land.all())
      expect(await layer.locator('svg path').count()).toBeGreaterThan(1)
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth),
    ).toBe(true)
  }
})

test('Desktop Welcome keeps the scenery on the right side only', async ({ page }) => {
  await page.setViewportSize({ width: 1366, height: 768 })
  await page.goto('/mulai?season=autumn')
  const button = (await page
    .getByRole('button', { name: 'Start learning', exact: true })
    .boundingBox())!
  for (const part of ['hill', 'tree', 'treat', 'bough']) {
    const box = (await page.locator(`[class*="_${part}_"]`).first().boundingBox())!
    expect(box.x + (part === 'hill' ? box.width * 0.06 : 0), part).toBeGreaterThan(
      button.x + button.width,
    )
  }
})
