import { expect, test } from './base.ts'
import { accountState, seedAccount } from './accounts.ts'
import kanaJson from '../../content/kana.json' with { type: 'json' }
import { newSrsItem } from '../../src/domain/srs.ts'
import type { AppState } from '../../src/services/types.ts'

const profileEntry = 'Feed Atum Bantu atum jadi aplikasi mobile'

for (const reducedMotion of ['no-preference', 'reduce'] as const) {
  test(`Feed artwork: Atum and eight hearts on the page with ${reducedMotion}`, async ({
    page,
  }) => {
    await page.emulateMedia({ reducedMotion })
    await seedAccount(page, accountState('new'))
    await page.goto('/feed-atum')
    const art = page.locator('main [data-feed-art]')
    await expect(art).toBeVisible()
    await expect(art).toHaveAttribute('aria-hidden', 'true')
    await expect(art.locator('[data-feed-hearts] svg')).toHaveCount(8)
    for (const parts of [art.locator(':scope > span'), art.locator('[data-feed-hearts] > span')]) {
      const animations = await parts.evaluateAll((nodes) =>
        nodes.map((node) => getComputedStyle(node).animationName),
      )
      expect(animations.length).toBeGreaterThan(0)
      for (const name of animations) {
        if (reducedMotion === 'reduce') expect(name).toBe('none')
        else expect(name).not.toBe('none')
      }
    }
  })
}

// Popup ajakan Feed Atum dihapus (keputusan pemilik, 23 Desember 2026), juga untuk ajakan lama yang masih tertunda.
for (const status of ['guest', 'linked'] as const) {
  test(`Feed popup is gone, even with an old pending invitation: ${status}`, async ({ page }) => {
    const state = accountState('new')
    if (status === 'linked') state.auth = { status: 'linked', provider: 'email' }
    state.progress.kana = { version: 1, passed: {} }
    for (const cell of kanaJson.hira.gojuon.slice(0, 6).flat())
      if (cell) state.srs.items[cell.id] = newSrsItem(Date.now())
    Object.assign(state.user!.settings, {
      feedPrompt: { handled: ['first-lesson'], pendingAt: Date.now() - 5000 },
    })
    await seedAccount(page, state)
    for (const path of ['/kana', '/profil']) {
      await page.goto(path)
      await expect(page.locator('main')).toBeVisible()
      await page.waitForTimeout(2500)
      await expect(page.locator('dialog[open] [data-feed-art]')).toHaveCount(0)
      await expect(page.locator('dialog[open]')).toHaveCount(0)
    }
  })
}

for (const viewport of [
  { width: 360, height: 640 },
  { width: 375, height: 660 },
  { width: 1440, height: 900 },
]) {
  for (const lang of ['id', 'en'] as const) {
    test(`Feed page: Profile entry, copy and Saweria link fit ${viewport.width}, ${lang}`, async ({
      page,
    }) => {
      await page.setViewportSize(viewport)
      const state = accountState('new')
      await seedAccount(page, state)
      await page.addInitScript((lang) => localStorage.setItem('atum:lang', lang), lang)
      await page.goto('/profil')
      await page
        .getByRole('button', {
          name: lang === 'id' ? profileEntry : 'Feed Atum Help atum go mobile',
        })
        .click()
      await expect(page).toHaveURL('/feed-atum')
      const action = page.getByRole('button', {
        name: lang === 'id' ? 'Feed lewat Saweria' : 'Feed via Saweria',
      })
      await expect(action).toBeVisible()
      await expect(page.locator('[data-feed-purpose]')).toHaveCount(0)
      await expect(
        page.getByRole('heading', {
          name: lang === 'id' ? 'Temani atum tumbuh' : 'Help atum grow',
          exact: true,
        }),
      ).toBeVisible()
      await expect(
        page.getByText(
          lang === 'id'
            ? 'Dukunganmu bantu hadirkan materi baru.'
            : 'Your support helps bring new lessons.',
          { exact: true },
        ),
      ).toBeVisible()
      await expect(
        page.getByText(
          lang === 'id' ? 'Sukarela, seikhlasnya aja.' : 'Optional, any amount helps.',
        ),
      ).toBeVisible()
      const size = await page.evaluate(() => ({
        width: document.documentElement.scrollWidth,
        height: document.documentElement.scrollHeight,
      }))
      expect(size.width).toBeLessThanOrEqual(viewport.width)
      expect(size.height).toBeLessThanOrEqual(viewport.height)
      // Intercept navigation: verify the exact destination without contacting Saweria or making a payment.
      await page.route('https://saweria.co/atumpet', (route) =>
        route.fulfill({ body: '<title>Saweria test</title>' }),
      )
      await action.click()
      await expect(page).toHaveURL('https://saweria.co/atumpet')
      await page.goBack()
      await expect(page).toHaveURL('/feed-atum')
      await page
        .getByRole('button', { name: lang === 'id' ? 'Kembali' : 'Back', exact: true })
        .click()
      await expect(page).toHaveURL('/profil')
    })
  }
}

test('Repeated Saweria visits do not award Koban or other rewards', async ({ page }) => {
  const state = accountState('new')
  state.progress.kana = { version: 1, passed: {} }
  const user = state.user!
  const rewards = () =>
    page.evaluate(() => {
      const { user } = JSON.parse(localStorage.getItem('atum:v1')!) as AppState
      return { closet: user?.closet, xp: user?.stats.xpTotal, badges: user?.badges }
    })
  const before = { closet: user.closet, xp: user.stats.xpTotal, badges: user.badges }
  await seedAccount(page, state)
  await page.route('https://saweria.co/atumpet', (route) =>
    route.fulfill({ body: '<title>Saweria test</title>' }),
  )
  await page.goto('/feed-atum')
  const feed = page.getByRole('button', { name: 'Feed lewat Saweria' })
  for (let attempt = 0; attempt < 3; attempt++) {
    await feed.click()
    await expect(page).toHaveURL('https://saweria.co/atumpet')
    await page.goBack()
    await expect(feed).toBeVisible()
    expect(await rewards()).toEqual(before)
  }
})

test('Feed entries: public /feed-atum works signed out, /profil sits above sign-out, /tentang and /pengaturan navigate cleanly', async ({
  page,
}) => {
  await page.setViewportSize({ width: 375, height: 660 })
  await page.goto('/feed-atum')
  const feedUrl = page.url()
  await expect(page).toHaveURL('/feed-atum')
  await expect(page.getByRole('button', { name: 'Feed lewat Saweria' })).toBeVisible()
  // Standalone signed-out visit replaces /feed-atum with /mulai so browser Back does not reopen it.
  await page.getByRole('button', { name: 'Kembali', exact: true }).click()
  await expect(page).toHaveURL('/mulai')
  await page.goBack()
  await expect(page).not.toHaveURL(/\/feed-atum$/)

  // Signed-out visit from an external bio link replaces /feed-atum with /mulai so Back never
  // traps the visitor on /feed-atum (same-tab) or becomes a dead button after returning from
  // Saweria in a new tab opened with a referrer (where history.length === 2 is forward-only).
  await page.route('http://contoh.test/bio', (route) =>
    route.fulfill({
      contentType: 'text/html',
      body: `<title>Bio test</title><a href="${feedUrl}">Bio</a><a href="${feedUrl}" target="_blank">BioNewTab</a>`,
    }),
  )
  await page.goto('http://contoh.test/bio')
  await page.getByRole('link', { name: 'Bio', exact: true }).click()
  await expect(page).toHaveURL('/feed-atum')
  await page.getByRole('button', { name: 'Kembali', exact: true }).click()
  await expect(page).toHaveURL('/mulai')
  await page.goBack()
  await expect(page).toHaveURL('http://contoh.test/bio')

  const [popup] = await Promise.all([
    page.context().waitForEvent('page'),
    page.getByRole('link', { name: 'BioNewTab', exact: true }).click(),
  ])
  await popup.setViewportSize({ width: 375, height: 660 })
  await expect(popup).toHaveURL('/feed-atum')
  expect(await popup.evaluate(() => document.referrer)).toBe('http://contoh.test/')
  await popup.route('https://saweria.co/atumpet', (route) =>
    route.fulfill({ body: '<title>Saweria test</title>' }),
  )
  await popup.getByRole('button', { name: 'Feed lewat Saweria' }).click()
  await expect(popup).toHaveURL('https://saweria.co/atumpet')
  await popup.goBack()
  await expect(popup).toHaveURL('/feed-atum')
  await popup.getByRole('button', { name: 'Kembali', exact: true }).click()
  await expect(popup).toHaveURL('/mulai')
  await popup.close()

  await page.goto('/tentang')
  const aboutNote = page.locator('[data-feed-note="about"]')
  await expect(aboutNote).toBeVisible()
  await aboutNote.getByRole('button', { name: 'Feed Atum', exact: true }).click()
  await expect(page).toHaveURL('/feed-atum')
  await page.getByRole('button', { name: 'Kembali', exact: true }).click()
  await expect(page).toHaveURL('/tentang')

  const state = accountState('new')
  await seedAccount(page, state)
  await page.goto('/profil')
  const entryBox = (await page.getByRole('button', { name: profileEntry }).boundingBox())!
  const signOutBox = (await page
    .getByRole('button', { name: 'Keluar', exact: true })
    .boundingBox())!
  expect(entryBox.y).toBeLessThan(signOutBox.y)

  await page.goto('/pengaturan')
  await page.getByRole('button', { name: profileEntry }).click()
  await expect(page).toHaveURL('/feed-atum')
  await page.getByRole('button', { name: 'Kembali', exact: true }).click()
  await expect(page).toHaveURL('/pengaturan')
})

test('Feed artwork: matte medallion, classic 2D Atum, and tap-to-pet respect reduced motion', async ({
  page,
}) => {
  await page.emulateMedia({ colorScheme: 'light', reducedMotion: 'no-preference' })
  const state = accountState('new')
  state.user!.settings.theme = 'system'
  await seedAccount(page, state)
  await page.goto('/feed-atum')

  const art = page.locator('main [data-feed-art]')
  await expect(art).toBeVisible()
  await expect(art.locator('[data-cat="atum"]')).toHaveAttribute('data-engine', '2d')
  await expect(art.locator('[data-cat="atum"]')).toHaveAttribute('data-expression', 'happy')
  await expect(art.locator('[data-feed-hearts] svg')).toHaveCount(8)
  await expect(art.locator('[data-feed-hearts] svg > path[fill="currentColor"]')).toHaveCount(8)
  await expect(
    art.locator(
      '[data-feed-hearts] linearGradient, [data-feed-hearts] radialGradient, [data-feed-hearts] filter',
    ),
  ).toHaveCount(0)

  const readSurface = () =>
    art.evaluate((node) => {
      const cs = getComputedStyle(node)
      return {
        boxShadow: cs.boxShadow,
        backgroundColor: cs.backgroundColor,
        backgroundImage: cs.backgroundImage,
      }
    })

  const lightStyle = await readSurface()
  expect(lightStyle.boxShadow).toBe('none')
  expect(lightStyle.backgroundImage).toContain('radial-gradient')

  await page.emulateMedia({ colorScheme: 'dark' })
  const systemDarkStyle = await readSurface()
  expect(systemDarkStyle.backgroundColor).toBe('rgb(35, 48, 59)')
  expect(systemDarkStyle.backgroundImage).toBe('none')

  await page.emulateMedia({ colorScheme: 'light' })
  await page.evaluate(() => document.documentElement.setAttribute('data-theme', 'dark'))
  const explicitDarkStyle = await readSurface()
  expect(explicitDarkStyle.backgroundColor).toBe('rgb(35, 48, 59)')
  expect(explicitDarkStyle.backgroundImage).toBe('none')

  await art.click()
  await expect(art).toHaveAttribute('data-pat', /^(a|b)$/)
  await expect(art.locator('[data-feed-pat-hearts] svg')).toHaveCount(3)
  await expect(art.locator('[data-feed-hearts] svg')).toHaveCount(8)
  await expect(art.locator('[data-feed-pat-hearts]')).toHaveCount(0, { timeout: 2500 })

  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.reload()
  await expect(art).toBeVisible()
  await art.click()
  await expect(art).not.toHaveAttribute('data-pat')
  await expect(art.locator('[data-feed-pat-hearts]')).toHaveCount(0)
})
