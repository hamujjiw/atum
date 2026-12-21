import { expect, test, type Page } from './base.ts'
import { accountState, passedKana, seedAccount } from './accounts.ts'
import { playUntil, summaryNext } from './helpers.ts'
import kanaJson from '../../content/kana.json' with { type: 'json' }
import { PRICES } from '../../src/domain/closet.ts'
import { newSrsItem } from '../../src/domain/srs.ts'
import type { AppState } from '../../src/services/types.ts'

const promptTitle = 'Mau atum ada di HP kamu?'
const profileEntry = 'Feed Atum Bantu atum jadi aplikasi mobile'

function kanaGuest(rows: number) {
  const state = accountState('new')
  state.progress.kana = { version: 1, passed: {} }
  for (const cell of kanaJson.hira.gojuon.slice(0, rows).flat()) {
    if (cell) state.srs.items[cell.id] = newSrsItem(Date.now())
  }
  return state
}

async function watchRewardAndPrompt(page: Page, selector: string) {
  await page.evaluate((selector) => {
    const frames: string[] = []
    let clearedAt = 0
    Reflect.set(window, 'feedRewardFrames', frames)
    const sample = () => {
      const reward = [...document.querySelectorAll(selector)].some(
        (node) =>
          node.getClientRects().length > 0 && getComputedStyle(node).visibility === 'visible',
      )
      const prompt = !!document.querySelector('dialog[open] [data-feed-art]')
      const frame = reward && prompt ? 'overlap' : reward ? 'reward' : prompt ? 'prompt' : 'clear'
      if (frames.at(-1) !== frame) {
        if (frame === 'clear' && frames.at(-1) === 'reward') clearedAt = performance.now()
        if (frame === 'prompt' && clearedAt)
          Reflect.set(window, 'feedRewardGap', performance.now() - clearedAt)
        frames.push(frame)
      }
    }
    const observer = new MutationObserver(sample)
    observer.observe(document.body, { subtree: true, childList: true, attributes: true })
    sample()
  }, selector)
  return () => page.evaluate(() => Reflect.get(window, 'feedRewardFrames') as string[])
}

for (const reducedMotion of ['no-preference', 'reduce'] as const) {
  test(`Feed artwork: Atum and eight hearts in the popup and page with ${reducedMotion}`, async ({
    page,
  }) => {
    await page.emulateMedia({ reducedMotion })
    await seedAccount(page, kanaGuest(3))
    await page.goto('/kana')
    const dialog = page.getByRole('dialog', { name: promptTitle })
    await expect(dialog).toBeVisible()

    const checkArtwork = async (art: ReturnType<typeof page.locator>) => {
      await expect(art).toBeVisible()
      await expect(art).toHaveAttribute('aria-hidden', 'true')
      await expect(art.locator('[data-feed-hearts] svg')).toHaveCount(8)
      for (const parts of [
        art.locator(':scope > span'),
        art.locator('[data-feed-hearts] > span'),
      ]) {
        const animations = await parts.evaluateAll((nodes) =>
          nodes.map((node) => getComputedStyle(node).animationName),
        )
        expect(animations.length).toBeGreaterThan(0)
        for (const name of animations) {
          if (reducedMotion === 'reduce') expect(name).toBe('none')
          else expect(name).not.toBe('none')
        }
      }
    }

    await checkArtwork(dialog.locator('[data-feed-art]'))
    await dialog.getByRole('button', { name: 'Feed Atum', exact: true }).click()
    await expect(page).toHaveURL('/feed-atum')
    await checkArtwork(page.locator('main [data-feed-art]'))
  })
}

test('Guest kana: third learned row queues the popup only after returning from the lesson', async ({
  page,
}) => {
  await seedAccount(page, kanaGuest(2))
  await page.goto('/kana')
  await expect(page.getByText('10 / 142', { exact: false })).toBeVisible()
  await page.waitForTimeout(1200)
  await expect(page.getByRole('dialog', { name: promptTitle })).toHaveCount(0)
  await page.goto('/pelajari-kana/hira')
  await page.evaluate(
    async (ids) => {
      const path = '/src/services/index.ts'
      const { progressService } = await import(/* @vite-ignore */ path)
      await progressService.completeKanaSession({ newItemIds: ids, answers: [], perfect: true })
    },
    kanaJson.hira.gojuon[2]!.flatMap((cell) => (cell ? [cell.id] : [])),
  )
  await expect(page.getByRole('dialog', { name: promptTitle })).toHaveCount(0)
  await page.goto('/kana')
  await expect(page.getByRole('dialog', { name: promptTitle })).toBeVisible()
  expect(await page.evaluate(() => JSON.parse(localStorage.getItem('atum:v1')!).auth.status)).toBe(
    'guest',
  )
})

test('Guest kana: the third Hiragana row Koban presentation ends before Feed opens', async ({
  page,
}, testInfo) => {
  await page.setViewportSize({ width: 375, height: 660 })
  await page.emulateMedia({ reducedMotion: 'no-preference' })
  const state = kanaGuest(2)
  state.auth = { status: 'linked', provider: 'email' }
  state.user!.closet!.bonus = PRICES.biasa - 2
  await seedAccount(page, state)
  await page.goto('/kana')
  await page.getByRole('button', { name: /^Pelajari huruf/ }).click()
  const frames = await watchRewardAndPrompt(
    page,
    '[data-koban-anim], [data-koban-receipt], [data-shop-hop]',
  )
  const popup = page.getByRole('dialog', { name: promptTitle })
  const receipt = page.getByText('+2 koban', { exact: true })
  await playUntil(page, /Huruf baru dipelajari|Nilai sempurna/)
  await summaryNext(page)
  await expect(receipt).toBeVisible()
  await expect(receipt).toHaveCSS('opacity', '1')
  await expect(popup).toBeHidden()
  await page.screenshot({ path: testInfo.outputPath('delay-01-kana-reward.png'), scale: 'css' })

  await page.getByRole('button', { name: 'Lanjut', exact: true }).click()
  await expect(page).toHaveURL('/kana')
  await expect(page.getByText('15 / 142', { exact: false })).toBeVisible()
  await expect(receipt).toBeHidden()
  await expect(page.locator('[data-shop-hop]:visible')).toHaveCount(1)
  await expect(popup).toBeHidden()
  await page.screenshot({ path: testInfo.outputPath('delay-02-shop-hop.png'), scale: 'css' })
  await expect(page.locator('[data-shop-hop]:visible')).toHaveCount(0)
  await page.screenshot({ path: testInfo.outputPath('delay-03-characters.png'), scale: 'css' })

  await expect(popup).toBeVisible()
  const seen = await frames()
  expect(seen.slice(-3)).toEqual(['reward', 'clear', 'prompt'])
  expect(seen).not.toContain('overlap')
  await expectRewardGap(page)
  await expect(popup).toHaveCSS('opacity', '1')
  await page.screenshot({ path: testInfo.outputPath('delay-04-feed-popup.png'), scale: 'css' })
})

test('Feed popup waits for the flying Koban and its landing pop on the map', async ({ page }) => {
  const state = accountState('new')
  state.user!.settings.feedPrompt = { handled: ['first-lesson'], pendingAt: Date.now() }
  await seedAccount(page, state)
  await page.emulateMedia({ reducedMotion: 'no-preference' })
  await page.addInitScript(() => {
    history.replaceState({ usr: { rewards: [{ kind: 'koban', amount: 2 }] } }, '')
  })
  await page.goto('/belajar')
  const frames = await watchRewardAndPrompt(page, '[data-reward-fly]')
  const popup = page.getByRole('dialog', { name: promptTitle })
  const reward = page.locator('[data-reward-fly]')
  await expect(reward.locator('[data-kind="koban"][data-flying]')).toBeAttached()
  await expect(reward.getByText('+2 koban', { exact: true })).toBeVisible()
  await expect(popup).toBeHidden()
  await expect(reward).toBeHidden()
  await expect(popup).toBeVisible()
  const seen = await frames()
  expect(seen.slice(-3)).toEqual(['reward', 'clear', 'prompt'])
  expect(seen).not.toContain('overlap')
  await expectRewardGap(page)
})

async function expectRewardGap(page: Page) {
  const gap = await page.evaluate(() => Reflect.get(window, 'feedRewardGap') as number)
  // Memastikan ajakan memakai jeda cepat pasca-hadiah (75 ms), bukan jeda tenang biasa (1000 ms),
  // sambil memberi ruang jitter React/dialog di runner CI 2 vCPU pada mode Vite dev.
  expect(gap).toBeLessThanOrEqual(650)
}

const completion = { completedAt: 1, bestAccuracy: 1, sessionsDone: 1, timesCompleted: 1 }

for (const milestone of [
  'first-lesson',
  'kana-passed',
  'paw-five',
  'city:fukuoka',
  'city:hiroshima',
  'city:okayama',
  'streak-seven',
] as const) {
  for (const withRewards of [false, true]) {
    test(`Feed timing: ${milestone} opens once ${withRewards ? 'after' : 'without'} rewards`, async ({
      page,
    }) => {
      const state = accountState('new')
      if (milestone === 'kana-passed') state.progress.kana = { version: 1, passed: {} }
      if (milestone === 'streak-seven') state.user!.stats.streakLongest = 6
      await seedAccount(page, state)
      await page.goto('/pengaturan')
      const queued = await page.evaluate(
        async ({ milestone, kana, completion }) => {
          const path = '/src/services/local/store.ts'
          const { store } = await import(/* @vite-ignore */ path)
          store.setState((state: AppState) => {
            const next = structuredClone(state)
            const user = next.user!
            if (milestone === 'first-lesson') {
              next.auth = { status: 'linked', provider: 'email' }
              user.settings.feedPrompt = { handled: [], firstLessonDone: true }
            } else if (milestone === 'kana-passed') next.progress.kana = kana
            else if (milestone === 'paw-five') next.progress.lessons['paw-05:palm'] = completion
            else if (milestone === 'streak-seven') user.stats.streakLongest = 7
            else next.progress.units[`paw-${milestone.slice(5)}-ujian`] = { status: 'completed' }
            return next
          })
          return store.getState().user?.settings.feedPrompt?.handled
        },
        { milestone, kana: passedKana(), completion },
      )
      expect(queued).toEqual([milestone])
      await page.addInitScript((withRewards) => {
        if (location.pathname === '/belajar')
          history.replaceState(
            { usr: withRewards ? { rewards: [{ kind: 'koban', amount: 2 }] } : null },
            '',
          )
      }, withRewards)
      await page.goto('/belajar')
      const frames = await watchRewardAndPrompt(page, '[data-reward-fly]')
      const popup = page.getByRole('dialog', { name: promptTitle })
      const reward = page.locator('[data-reward-fly]')
      if (withRewards) await expect(reward).toBeVisible()
      const letter = page.getByRole('dialog', { name: /Surat dari/ })
      const cityUnlocksLetter = milestone === 'city:hiroshima' || milestone === 'city:okayama'
      let letterDeferred = withRewards && cityUnlocksLetter
      if (!withRewards && cityUnlocksLetter) {
        // LetterOffer menunggu impor asinkron `letters.json` sebelum jeda 600 ms, sedangkan FeedPrompt
        // langsung memulai jeda 1000 ms di AppShell. Di Vite dev yang lambat FeedPrompt bisa terbuka lebih dulu;
        // yang dijamin adalah keduanya tidak pernah bertumpuk dan tetap muncul bergantian.
        await expect(letter.or(popup)).toBeVisible()
        if (await letter.isVisible()) {
          await expect(popup).toBeHidden()
          await letter.getByRole('button', { name: 'Nanti saja', exact: true }).click()
        } else {
          letterDeferred = true
        }
      }
      await expect(popup).toBeVisible()
      const seen = await frames()
      expect(seen.includes('reward')).toBe(withRewards)
      expect(seen).not.toContain('overlap')
      if (withRewards) await expectRewardGap(page)
      if (letterDeferred) {
        await page.waitForTimeout(700)
        await expect(letter).toBeHidden()
      }
      await popup.getByRole('button', { name: 'Nanti aja' }).click()
      await expect(popup).toBeHidden()
      if (letterDeferred) await expect(letter).toBeVisible()
      const saved = () =>
        page.evaluate(() => JSON.parse(localStorage.getItem('atum:v1')!).user.settings.feedPrompt)
      const shown = await saved()
      expect(shown.lastShownAt).toBeGreaterThan(0)
      expect(shown.pendingAt).toBeUndefined()
      await page.goto('/profil')
      await page.waitForTimeout(1100)
      await expect(popup).toBeHidden()
      expect(await saved()).toEqual(shown)
    })
  }
}

for (const scenario of [
  'reduced motion',
  'navigate away',
  'hidden tab',
  'stuck flight',
  'repeated rewards',
] as const) {
  test(`Feed timing survives ${scenario}`, async ({ page }) => {
    const state = accountState('new')
    state.user!.settings.feedPrompt = { handled: ['first-lesson'], pendingAt: Date.now() }
    await seedAccount(page, state)
    await page.emulateMedia({
      reducedMotion: scenario === 'reduced motion' ? 'reduce' : 'no-preference',
    })
    await page.addInitScript((scenario) => {
      if (location.pathname !== '/belajar' || sessionStorage.getItem('feed-reward-seeded')) return
      sessionStorage.setItem('feed-reward-seeded', '1')
      const rewards = [{ kind: 'koban', amount: 2 }]
      if (scenario === 'repeated rewards') rewards.push({ kind: 'koban', amount: 4 })
      history.replaceState({ usr: { rewards } }, '')
      if (scenario === 'hidden tab') {
        Object.defineProperty(document, 'visibilityState', { configurable: true, value: 'hidden' })
      }
      if (scenario === 'stuck flight') {
        const animate = Element.prototype.animate
        Element.prototype.animate = function (...args) {
          const animation = animate.apply(this, args)
          if (this.closest('[data-reward-fly]')) animation.pause()
          return animation
        }
      }
    }, scenario)
    await page.goto('/belajar')
    const frames = await watchRewardAndPrompt(page, '[data-reward-fly]')
    const popup = page.getByRole('dialog', { name: promptTitle })
    const reward = page.locator('[data-reward-fly]')
    if (scenario === 'reduced motion') {
      await expect(reward).toHaveCount(0)
    } else {
      await expect(reward).toBeVisible()
      await expect(popup).toBeHidden()
    }
    if (scenario === 'navigate away') {
      await expect(reward.locator('[data-kind="koban"]')).toBeAttached()
      await page.getByRole('link', { name: 'Profil', exact: true }).dispatchEvent('click')
      await expect(page).toHaveURL('/profil')
      await expect(reward).toBeHidden()
    }
    if (scenario === 'hidden tab') {
      await expect(reward).toBeHidden()
      await expect(popup).toBeHidden()
      expect(
        await page.evaluate(
          () => JSON.parse(localStorage.getItem('atum:v1')!).user.settings.feedPrompt.pendingAt,
        ),
      ).toBeGreaterThan(0)
      await page.evaluate(() => {
        const foregroundedAt = performance.now()
        const observer = new MutationObserver(() => {
          if (!document.querySelector('dialog[open] [data-feed-art]')) return
          Reflect.set(window, 'feedForegroundGap', performance.now() - foregroundedAt)
          observer.disconnect()
        })
        observer.observe(document.body, { subtree: true, childList: true, attributes: true })
        Object.defineProperty(document, 'visibilityState', { value: 'visible' })
        document.dispatchEvent(new Event('visibilitychange'))
      })
      await expect(popup).toBeVisible()
      expect(
        await page.evaluate(() => Reflect.get(window, 'feedForegroundGap')),
      ).toBeLessThanOrEqual(300)
    }
    if (scenario === 'repeated rewards') {
      await expect(reward.getByText('+2 koban', { exact: true })).toBeVisible()
      await expect(reward.getByText('+4 koban', { exact: true })).toBeVisible()
    }
    await expect(popup).toBeVisible()
    await expect(reward).toBeHidden()
    expect(await frames()).not.toContain('overlap')
    if (scenario !== 'reduced motion' && scenario !== 'hidden tab') await expectRewardGap(page)
    await popup.getByRole('button', { name: 'Nanti aja' }).click()
    await expect(popup).toBeHidden()
    await page.reload()
    await expect(reward).toBeHidden()
    await page.waitForTimeout(1100)
    await expect(popup).toBeHidden()
  })
}

for (const width of [375, 1440]) {
  test(`Guest kana: the reported 15 learned characters recover the missed popup once at ${width}`, async ({
    page,
  }) => {
    await page.setViewportSize({ width, height: width === 375 ? 660 : 900 })
    await seedAccount(page, kanaGuest(3))
    await page.goto('/kana')
    await expect(page.getByText('15 / 142', { exact: false })).toBeVisible()
    const dialog = page.getByRole('dialog', { name: promptTitle })
    await expect(dialog).toBeVisible()
    await dialog.getByRole('button', { name: 'Nanti aja', exact: true }).click()
    const saved = await page.evaluate(() => JSON.parse(localStorage.getItem('atum:v1')!))
    expect(saved.auth.status).toBe('guest')
    expect(saved.user.settings.feedPrompt.handled).toEqual(['kana-three'])
    expect(saved.user.settings.feedPrompt.lastShownAt).toBeGreaterThan(0)
    await page.reload()
    await page.waitForTimeout(1200)
    await expect(dialog).toHaveCount(0)
    await page.getByRole('link', { name: 'Profil', exact: true }).click()
    await page.getByRole('button', { name: profileEntry }).click()
    await expect(page).toHaveURL('/feed-atum')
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
          lang === 'id' ? 'Sukarela. Belajar tetap gratis.' : 'Optional. Learning stays free.',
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

test('Feed popup: completing a lesson queues it, no interruption until returning to a tab, persists after reload', async ({
  page,
}) => {
  await page.setViewportSize({ width: 375, height: 660 })
  const state = accountState('new')
  state.auth = { status: 'linked', provider: 'email' }
  await seedAccount(page, state)
  await page.goto('/pelajaran/paw-01')
  await expect(
    page.getByRole('button', { name: 'Keluar dari pelajaran', exact: true }),
  ).toBeVisible()
  // Exercise the real completion service while the learner is on a lesson route.
  await page.evaluate(async () => {
    // @ts-expect-error Served by the Vite test server.
    const { progressService } = await import('/src/services/index.ts')
    await progressService.completeLesson({
      unitId: 'f-u1',
      lessonId: 'f-u1-l1',
      sessionsTotal: 1,
      accuracy: 1,
      perfect: true,
      itemIds: [],
      answers: [],
      durationMs: 1000,
    })
  })
  await expect(page.getByRole('dialog', { name: promptTitle })).not.toBeVisible()
  expect(
    await page.evaluate(
      () => JSON.parse(localStorage.getItem('atum:v1')!).user.settings.feedPrompt.pendingAt,
    ),
  ).toBeGreaterThan(0)
  await page.goto('/profil')
  const dialog = page.getByRole('dialog', { name: promptTitle })
  await expect(dialog).toBeVisible()
  await expect(
    dialog.getByText('Yuk, bantu atum hadir di Play Store & App Store.', { exact: true }),
  ).toBeVisible()
  await expect(dialog.getByRole('button', { name: 'Tutup' })).toHaveCount(0)
  await expect(dialog.locator('[data-initial-focus]')).toBeFocused()
  await page.keyboard.press('Tab')
  await expect(dialog.getByRole('button', { name: 'Feed Atum', exact: true })).toBeFocused()
  const saved = await page.evaluate(() => JSON.parse(localStorage.getItem('atum:v1')!))
  expect(saved.user.settings.feedPrompt.lastShownAt).toBeGreaterThan(0)
  await dialog.getByRole('button', { name: 'Nanti aja' }).click()
  await expect(dialog).not.toBeVisible()
  await page.reload()
  await expect(dialog).not.toBeVisible()
  expect(
    await page.evaluate(
      () => JSON.parse(localStorage.getItem('atum:v1')!).user.settings.feedPrompt.lastShownAt,
    ),
  ).toBe(saved.user.settings.feedPrompt.lastShownAt)
})

test('Feed popup: recurring lesson triggers again after 12h cooldown, not inside it', async ({
  page,
}) => {
  const hour = 60 * 60 * 1000
  const state = accountState('new')
  state.auth = { status: 'linked', provider: 'email' }
  state.user!.settings.feedPrompt = {
    handled: ['first-lesson'],
    firstLessonDone: true,
    lastShownAt: Date.now() - 11 * hour,
  }
  await seedAccount(page, state)
  await page.goto('/pelajaran/paw-01')
  await page.evaluate(async () => {
    // @ts-expect-error Served by the Vite test server.
    const { progressService } = await import('/src/services/index.ts')
    await progressService.completeLesson({
      unitId: 'f-u1',
      lessonId: 'f-u1-l1',
      sessionsTotal: 2,
      accuracy: 1,
      perfect: true,
      itemIds: [],
      answers: [],
      durationMs: 1000,
    })
  })
  expect(
    await page.evaluate(
      () => JSON.parse(localStorage.getItem('atum:v1')!).user.settings.feedPrompt.pendingAt,
    ),
  ).toBeUndefined()

  const dueState = accountState('new')
  dueState.auth = { status: 'linked', provider: 'email' }
  dueState.user!.settings.feedPrompt = {
    handled: ['first-lesson'],
    firstLessonDone: true,
    lastShownAt: Date.now() - 12 * hour - 1000,
  }
  await page.evaluate((next) => localStorage.setItem('atum:v1', JSON.stringify(next)), dueState)
  await page.goto('/pelajaran/paw-01')
  await page.evaluate(async () => {
    // @ts-expect-error Served by the Vite test server.
    const { progressService } = await import('/src/services/index.ts')
    await progressService.completeLesson({
      unitId: 'f-u1',
      lessonId: 'f-u1-l1',
      sessionsTotal: 2,
      accuracy: 1,
      perfect: true,
      itemIds: [],
      answers: [],
      durationMs: 1000,
    })
  })
  await page.goto('/profil')
  await expect(page.getByRole('dialog', { name: promptTitle })).toBeVisible()
})

test('Failed tests do not consume the first-lesson invitation', async ({ page }) => {
  const state = accountState('new')
  state.auth = { status: 'linked', provider: 'email' }
  await seedAccount(page, state)
  await page.goto('/profil')
  const result = await page.evaluate(async () => {
    const path = '/src/services/index.ts'
    const { progressService } = await import(/* @vite-ignore */ path)
    await progressService.completeStageSkip({
      unitIds: ['paw-01'],
      examIds: [],
      badges: [],
      score: 0,
      passScore: 0.8,
      answers: [],
    })
    await progressService.completeStageExam({
      examId: 'paw-fukuoka-ujian',
      badge: null,
      score: 0,
      passScore: 0.8,
      answers: [],
    })
    const failed = JSON.parse(localStorage.getItem('atum:v1')!)
    await progressService.completeLesson({
      unitId: 'f-u1',
      lessonId: 'f-u1-l1',
      sessionsTotal: 1,
      accuracy: 1,
      perfect: true,
      itemIds: [],
      answers: [],
      durationMs: 1000,
    })
    return { failed, played: JSON.parse(localStorage.getItem('atum:v1')!) }
  })
  expect(result.failed.user.stats.lessonsCompleted).toBe(2)
  expect(result.failed.user.settings.feedPrompt).toBeUndefined()
  expect(result.played.user.settings.feedPrompt.handled).toContain('first-lesson')
  await expect(page.getByRole('dialog', { name: promptTitle })).toBeVisible()
})

test('First played lesson after placement counts even when replaying a skipped Paw', async ({
  page,
}) => {
  const state = accountState('new')
  state.auth = { status: 'linked', provider: 'email' }
  await seedAccount(page, state)
  await page.goto('/profil')
  const result = await page.evaluate(async () => {
    const servicePath = '/src/services/local/progressService.ts'
    const pawPath = '/src/domain/paw01.ts'
    const sessionPath = '/src/domain/pawDrill.ts'
    const { progressService, finishPawStep } = await import(/* @vite-ignore */ servicePath)
    const { paw01 } = await import(/* @vite-ignore */ pawPath)
    const { stepSessions } = await import(/* @vite-ignore */ sessionPath)
    await progressService.applyPlacement({
      startUnit: 'paw-02',
      skippedUnitIds: ['paw-01'],
      knownScripts: [],
      knownKanaIds: [],
    })
    const placed = JSON.parse(localStorage.getItem('atum:v1')!)
    const step = paw01.steps[0]
    const outcome = finishPawStep(
      paw01.id,
      step,
      { index: 0, total: stepSessions(step).length },
      [],
      {
        answers: step.exercises.map((question: { key: string }) => ({
          questionId: question.key,
          itemIds: [],
          correct: true,
        })),
        accuracy: 1,
        perfect: true,
      },
      true,
    )
    return { placed, outcome, played: JSON.parse(localStorage.getItem('atum:v1')!) }
  })
  expect(result.placed.user.settings.feedPrompt).toBeUndefined()
  expect(result.outcome.xpGained).toBeGreaterThan(0)
  expect(result.played.user.badges['langkah-pertama']).toBeUndefined()
  expect(result.played.user.settings.feedPrompt.firstLessonDone).toBe(true)
  expect(result.played.user.settings.feedPrompt.handled).toEqual(['first-lesson'])
  await expect(page.getByRole('dialog', { name: promptTitle })).toBeVisible()
  await page.getByRole('button', { name: 'Nanti aja', exact: true }).click()
  await page.reload()
  expect(
    await page.evaluate(
      () => JSON.parse(localStorage.getItem('atum:v1')!).user.settings.feedPrompt.firstLessonDone,
    ),
  ).toBe(true)
  await expect(page.getByRole('dialog', { name: promptTitle })).toHaveCount(0)
})

test('Feed popup waits for another dialog and opens its page without returning on Back', async ({
  page,
}) => {
  const state = accountState('new')
  state.auth = { status: 'linked', provider: 'email' }
  state.user!.settings.feedPrompt = { handled: ['first-lesson'], pendingAt: Date.now() }
  await seedAccount(page, state)
  await page.goto('/profil')
  await page.getByRole('button', { name: 'Keluar', exact: true }).click()
  const feed = page.getByRole('dialog', { name: promptTitle })
  await page.waitForTimeout(1200)
  await expect(feed).not.toBeVisible()
  await page.getByRole('alertdialog').getByRole('button', { name: 'Kembali', exact: true }).click()
  await expect(feed).toBeVisible()
  await feed.getByRole('button', { name: 'Feed Atum', exact: true }).click()
  await expect(page).toHaveURL('/feed-atum')
  await page.getByRole('button', { name: 'Kembali', exact: true }).click()
  await expect(feed).not.toBeVisible()
})

test('Feed popup and repeated Saweria visits do not award Koban or other rewards', async ({
  page,
}) => {
  const state = kanaGuest(3)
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

  await page.goto('/kana')
  const popup = page.getByRole('dialog', { name: promptTitle })
  await expect(popup).toBeVisible()
  expect(await rewards()).toEqual(before)
  await popup.getByRole('button', { name: 'Feed Atum', exact: true }).click()
  await expect(page).toHaveURL('/feed-atum')
  expect(await rewards()).toEqual(before)

  const feed = page.getByRole('button', { name: 'Feed lewat Saweria' })
  for (let attempt = 0; attempt < 3; attempt++) {
    await feed.click()
    await expect(page).toHaveURL('https://saweria.co/atumpet')
    await page.goBack()
    await expect(feed).toBeVisible()
    expect(await rewards()).toEqual(before)
  }
})

for (const dismiss of ['Escape', 'backdrop'] as const) {
  test(`Feed popup fits a short screen and dismisses with ${dismiss}`, async ({ page }) => {
    await page.setViewportSize({ width: 360, height: 640 })
    const state = accountState('new')
    state.auth = { status: 'linked', provider: 'email', admin: dismiss === 'Escape' }
    state.user!.settings.feedPrompt = { handled: ['first-lesson'], pendingAt: Date.now() }
    await seedAccount(page, state)
    await page.goto('/profil')
    const dialog = page.getByRole('dialog', { name: promptTitle })
    await expect(dialog).toBeVisible()
    const box = (await dialog.boundingBox())!
    expect(box.x).toBeGreaterThanOrEqual(0)
    expect(box.y).toBeGreaterThanOrEqual(0)
    expect(box.x + box.width).toBeLessThanOrEqual(360)
    expect(box.y + box.height).toBeLessThanOrEqual(640)
    if (dismiss === 'Escape') await page.keyboard.press('Escape')
    else await page.mouse.click(2, 2)
    await expect(dialog).not.toBeVisible()
    await page.reload()
    await expect(dialog).not.toBeVisible()
  })
}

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

test('Kana recurring: rows 1-2 stay quiet, row 3+ follows 12h recurring cadence on Kana sessions', async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  const row2Ids = kanaJson.hira.gojuon[1]!.flatMap((cell) => (cell ? [cell.id] : []))
  const row7Ids = kanaJson.hira.gojuon[6]!.flatMap((cell) => (cell ? [cell.id] : []))

  // Baris ke-2: masih di bawah 3 baris, tidak memicu jadwal berulang.
  await seedAccount(page, kanaGuest(1))
  await page.goto('/pelajari-kana/hira')
  await page.evaluate(async (ids) => {
    const path = '/src/services/index.ts'
    const { progressService } = await import(/* @vite-ignore */ path)
    await progressService.completeKanaSession({ newItemIds: ids, answers: [], perfect: true })
  }, row2Ids)
  await page.goto('/kana')
  await page.waitForTimeout(1200)
  await expect(page.getByRole('dialog', { name: promptTitle })).toHaveCount(0)
  expect(
    await page.evaluate(
      () => JSON.parse(localStorage.getItem('atum:v1')!).user.settings.feedPrompt,
    ),
  ).toBeUndefined()

  // Baris ke-7 dalam jeda 12 jam: dilewati.
  const withinCooldown = kanaGuest(6)
  withinCooldown.user!.settings.feedPrompt = {
    handled: ['kana-three', 'kana-six'],
    lastShownAt: Date.now() - 2 * 60 * 60 * 1000,
  }
  await page.evaluate((state) => {
    localStorage.setItem('atum:v1', JSON.stringify(state))
  }, withinCooldown)
  await page.goto('/pelajari-kana/hira')
  await page.evaluate(async (ids) => {
    const path = '/src/services/index.ts'
    const { progressService } = await import(/* @vite-ignore */ path)
    await progressService.completeKanaSession({ newItemIds: ids, answers: [], perfect: true })
  }, row7Ids)
  await page.goto('/kana')
  await page.waitForTimeout(1200)
  await expect(page.getByRole('dialog', { name: promptTitle })).toHaveCount(0)

  // Baris ke-7 sesudah 12 jam penuh: dijadwalkan lagi dan tampil saat kembali ke /kana.
  const pastCooldown = kanaGuest(6)
  pastCooldown.user!.settings.feedPrompt = {
    handled: ['kana-three', 'kana-six'],
    lastShownAt: Date.now() - 13 * 60 * 60 * 1000,
  }
  await page.evaluate((state) => {
    localStorage.setItem('atum:v1', JSON.stringify(state))
  }, pastCooldown)
  await page.goto('/pelajari-kana/hira')
  await page.evaluate(async (ids) => {
    const path = '/src/services/index.ts'
    const { progressService } = await import(/* @vite-ignore */ path)
    await progressService.completeKanaSession({ newItemIds: ids, answers: [], perfect: true })
  }, row7Ids)
  const savedAfter = await page.evaluate(
    () => JSON.parse(localStorage.getItem('atum:v1')!).user.settings.feedPrompt,
  )
  expect(savedAfter.pendingAt).toBeGreaterThan(0)
  expect(savedAfter.firstLessonDone).toBeUndefined()
  await page.goto('/kana')
  await expect(page.getByRole('dialog', { name: promptTitle })).toBeVisible()

  // Latihan Kanji sesudah lulus Kana tidak memicu jadwal berulang khusus Kana.
  const kanjiUser = accountState('new')
  kanjiUser.auth = { status: 'linked', provider: 'email' }
  kanjiUser.user!.settings.feedPrompt = {
    handled: ['kana-passed'],
    lastShownAt: Date.now() - 13 * 60 * 60 * 1000,
  }
  await page.evaluate((state) => {
    localStorage.setItem('atum:v1', JSON.stringify(state))
  }, kanjiUser)
  await page.goto('/pelajari-kana/kanji')
  await page.evaluate(async () => {
    const path = '/src/services/index.ts'
    const { progressService } = await import(/* @vite-ignore */ path)
    await progressService.completeKanaSession({
      script: 'kanji',
      newItemIds: [],
      answers: [{ itemIds: ['kanji:日'], correct: true }],
      perfect: true,
    })
  })
  const afterKanji = await page.evaluate(
    () => JSON.parse(localStorage.getItem('atum:v1')!).user.settings.feedPrompt,
  )
  expect(afterKanji.pendingAt).toBeUndefined()
  await page.goto('/kana')
  await page.waitForTimeout(1200)
  await expect(page.getByRole('dialog', { name: promptTitle })).toHaveCount(0)
})

test.describe('FeedPrompt dan ShareIntroPrompt tidak bertumpuk beruntun', () => {
  test.use({ shareIntroSeen: false })

  test('menutup FeedPrompt tidak langsung memunculkan pengumuman Bagikan 1 detik kemudian', async ({
    page,
  }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' })
    const now = Date.now()
    const state = accountState('new', now)
    state.auth = { status: 'linked', provider: 'email' }
    state.user!.settings.feedPrompt = { handled: ['first-lesson'], pendingAt: now - 5000 }
    await seedAccount(page, state)

    await page.goto('/profil')
    const feedDialog = page.getByRole('dialog', { name: promptTitle })
    await expect(feedDialog).toBeVisible()
    await feedDialog.getByRole('button', { name: 'Nanti aja', exact: true }).click()
    await expect(feedDialog).toBeHidden()

    await page.waitForTimeout(1500)
    await expect(page.getByRole('dialog', { name: 'Sekarang bisa bagikan!' })).toHaveCount(0)
    expect(await page.evaluate(() => localStorage.getItem('atum:prefs'))).toBeNull()
  })
})
