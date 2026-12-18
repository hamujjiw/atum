import { expect, test, type Page } from './base.ts'
import { parseSupportMilestone, type SupportMilestone } from '../../src/domain/supportMilestone.ts'

type FetchEntry = SupportMilestone | null | { __reject: string }

interface MockOptions {
  defaultValue?: FetchEntry
  queue?: FetchEntry[]
  throwOnSubscribe?: boolean
}

interface MockStats {
  fetchCount: number
  subscribeCount: number
  unsubscribeCount: number
  activeSubscribers: number
}

const makeMilestone = (
  percent: number,
  supportCount: number,
  reached: { android: boolean; iphone: boolean },
): SupportMilestone => ({
  slug: 'mobile',
  percent,
  supportCount,
  steps: [
    { key: 'android', positionPct: 21, reached: reached.android },
    { key: 'iphone', positionPct: 100, reached: reached.iphone },
  ],
})

async function installMilestoneMock(page: Page, options: MockOptions) {
  await page.addInitScript((opts) => {
    const listeners = new Set<(milestone: unknown) => void>()
    const queue = [...(opts.queue ?? [])]
    const mock = {
      fetchCount: 0,
      subscribeCount: 0,
      unsubscribeCount: 0,
      throwOnSubscribe: Boolean(opts.throwOnSubscribe),
      get activeSubscribers() {
        return listeners.size
      },
      enqueue(entry: unknown) {
        queue.push(entry as never)
      },
      nextFetch() {
        mock.fetchCount += 1
        const item = queue.length > 0 ? queue.shift() : opts.defaultValue
        if (item && typeof item === 'object' && '__reject' in item) {
          return Promise.reject(new Error(String((item as { __reject: unknown }).__reject)))
        }
        return Promise.resolve(item ?? null)
      },
      subscribe(onUpdate: (milestone: unknown) => void) {
        mock.subscribeCount += 1
        if (mock.throwOnSubscribe) throw new Error('realtime unavailable')
        listeners.add(onUpdate)
        let closed = false
        return () => {
          if (closed) return
          closed = true
          listeners.delete(onUpdate)
          mock.unsubscribeCount += 1
        }
      },
      emit(milestone: unknown) {
        for (const listener of [...listeners]) listener(milestone)
      },
    }
    Reflect.set(window, '__milestoneMock', mock)
  }, options)

  await page.route('**/src/services/supabase/milestoneService.ts*', (route) =>
    route.fulfill({
      contentType: 'application/javascript',
      body: [
        'export function fetchSupportMilestone() { return window.__milestoneMock.nextFetch() }',
        'export function subscribeSupportMilestone(_slug, onUpdate) { return window.__milestoneMock.subscribe(onUpdate) }',
      ].join('\n'),
    }),
  )
}

async function mockStats(page: Page): Promise<MockStats> {
  return page.evaluate(() => {
    const mock = Reflect.get(window, '__milestoneMock') as MockStats
    return {
      fetchCount: mock.fetchCount,
      subscribeCount: mock.subscribeCount,
      unsubscribeCount: mock.unsubscribeCount,
      activeSubscribers: mock.activeSubscribers,
    }
  })
}

async function setVisibility(page: Page, state: 'hidden' | 'visible') {
  await page.evaluate((next) => {
    Object.defineProperty(document, 'visibilityState', { configurable: true, value: next })
    document.dispatchEvent(new Event('visibilitychange'))
  }, state)
}

function trackPageErrors(page: Page) {
  const errors: string[] = []
  page.on('pageerror', (error) => errors.push(error.message))
  return errors
}

test('parseSupportMilestone validates and sanitizes public payloads', () => {
  expect(
    parseSupportMilestone({
      slug: 'mobile',
      percent: 28,
      support_count: 42,
      steps: [
        { key: 'android', position_pct: 21, reached: false },
        { key: 'iphone', position_pct: 100, reached: false },
      ],
    }),
  ).toEqual(makeMilestone(28, 42, { android: false, iphone: false }))

  expect(
    parseSupportMilestone({
      slug: 'mobile',
      percent: 99.9,
      supportCount: 12,
      steps: [{ key: 'android', positionPct: 120, reached: true }],
    }),
  ).toEqual({
    slug: 'mobile',
    percent: 99,
    supportCount: 12,
    steps: [{ key: 'android', positionPct: 100, reached: true }],
  })

  expect(parseSupportMilestone(null)).toBeNull()
  expect(parseSupportMilestone({})).toBeNull()
  expect(
    parseSupportMilestone({ slug: 'mobile', percent: 10, support_count: 1, steps: [] }),
  ).toBeNull()
  expect(
    parseSupportMilestone({
      slug: 'mobile',
      percent: 10,
      support_count: 1,
      steps: [{ key: 'unknown', position_pct: 50, reached: false }],
    }),
  ).toBeNull()
})

for (const viewport of [
  { width: 360, height: 640 },
  { width: 375, height: 660 },
  { width: 1440, height: 900 },
]) {
  test(`Milestone card: normal state (28%, neither reached) hides rupiah and fits ${viewport.width}x${viewport.height}`, async ({
    page,
  }) => {
    const errors = trackPageErrors(page)
    await page.setViewportSize(viewport)
    await installMilestoneMock(page, {
      defaultValue: makeMilestone(28, 42, { android: false, iphone: false }),
    })

    await page.goto('/feed-atum')
    const card = page.locator('[data-support-milestone]')
    await expect(card).toBeVisible()
    await expect(card).toHaveAttribute('data-complete', 'false')
    await expect(card.getByRole('heading', { level: 3, name: 'atum goes mobile!' })).toBeVisible()
    await expect(card.getByText('28%', { exact: true })).toBeVisible()
    await expect(card.getByText('42 dukungan', { exact: true })).toBeVisible()

    const bar = card.getByRole('progressbar', { name: 'Progres atum goes mobile' })
    await expect(bar).toHaveAttribute('aria-valuemin', '0')
    await expect(bar).toHaveAttribute('aria-valuemax', '100')
    await expect(bar).toHaveAttribute('aria-valuenow', '28')

    const android = card.locator('[data-support-step="android"]')
    const iphone = card.locator('[data-support-step="iphone"]')
    await expect(android).toHaveAttribute('data-reached', 'false')
    await expect(android).toContainText('Android')
    await expect(android).toContainText('Belum tercapai')
    await expect(iphone).toHaveAttribute('data-reached', 'false')
    await expect(iphone).toContainText('iPhone')
    await expect(iphone).toContainText('Belum tercapai')

    const bodyText = (await page.locator('body').innerText()) ?? ''
    expect(bodyText).not.toMatch(/\brp(?:\b|\d)|750|3\.500|3,5|3500/i)

    const size = await page.evaluate(() => ({
      width: document.documentElement.scrollWidth,
      height: document.documentElement.scrollHeight,
    }))
    expect(size.width).toBeLessThanOrEqual(viewport.width)
    expect(size.height).toBeLessThanOrEqual(viewport.height)
    expect(errors).toEqual([])
  })
}

test('Milestone card: first milestone reached (45%) marks Android reached and iPhone upcoming', async ({
  page,
}) => {
  await page.setViewportSize({ width: 375, height: 660 })
  await installMilestoneMock(page, {
    defaultValue: makeMilestone(45, 77, { android: true, iphone: false }),
  })

  await page.goto('/feed-atum')
  const card = page.locator('[data-support-milestone]')
  await expect(card).toBeVisible()
  await expect(card).toHaveAttribute('data-complete', 'false')
  await expect(card.getByText('45%', { exact: true })).toBeVisible()
  await expect(card.getByText('77 dukungan', { exact: true })).toBeVisible()
  await expect(card.locator('[data-support-step="android"]')).toHaveAttribute(
    'data-reached',
    'true',
  )
  await expect(card.locator('[data-support-step="android"]')).toContainText('Tercapai')
  await expect(card.locator('[data-support-step="iphone"]')).toHaveAttribute(
    'data-reached',
    'false',
  )
  await expect(card.locator('[data-support-step="iphone"]')).toContainText('Belum tercapai')
})

test('Milestone card: EN locale singular/plural counts and 100% reached state', async ({
  page,
}) => {
  await page.setViewportSize({ width: 375, height: 660 })
  await page.addInitScript(() => localStorage.setItem('atum:lang', 'en'))
  await installMilestoneMock(page, {
    defaultValue: makeMilestone(12, 1, { android: false, iphone: false }),
  })

  await page.goto('/feed-atum')
  const card = page.locator('[data-support-milestone]')
  await expect(card).toBeVisible()
  await expect(card.getByText('Backed 1 time', { exact: true })).toBeVisible()
  await expect(
    card.getByRole('progressbar', { name: 'atum goes mobile progress' }),
  ).toHaveAttribute('aria-valuenow', '12')

  await page.evaluate(
    (next) => {
      const mock = Reflect.get(window, '__milestoneMock') as { emit(value: unknown): void }
      mock.emit(next)
    },
    makeMilestone(0, 0, { android: false, iphone: false }),
  )
  await expect(card.getByText('Backed 0 times', { exact: true })).toBeVisible()

  await page.evaluate(
    (next) => {
      const mock = Reflect.get(window, '__milestoneMock') as { emit(value: unknown): void }
      mock.emit(next)
    },
    makeMilestone(100, 42, { android: true, iphone: true }),
  )
  await expect(card).toHaveAttribute('data-complete', 'true')
  await expect(card.getByText('100%', { exact: true })).toBeVisible()
  await expect(card.getByText('Backed 42 times', { exact: true })).toBeVisible()
  await expect(card.locator('[data-support-step="android"]')).toHaveAttribute(
    'data-reached',
    'true',
  )
  await expect(card.locator('[data-support-step="android"]')).toContainText('Reached')
  await expect(card.locator('[data-support-step="iphone"]')).toHaveAttribute('data-reached', 'true')
  await expect(card.locator('[data-support-step="iphone"]')).toContainText('Reached')
  expect((await card.innerText()) ?? '').not.toMatch(/\brp(?:\b|\d)|750|3\.500|3,5|3500/i)
})

test('Milestone card: live Realtime update, visibility scoping, unmount cleanup, and reduced motion', async ({
  page,
}) => {
  await page.setViewportSize({ width: 375, height: 660 })
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await installMilestoneMock(page, {
    defaultValue: makeMilestone(28, 42, { android: false, iphone: false }),
  })

  await page.goto('/feed-atum')
  const card = page.locator('[data-support-milestone]')
  await expect(card.getByText('28%', { exact: true })).toBeVisible()

  const fillTransition = await card
    .locator('[role="progressbar"] > div')
    .evaluate((el) => getComputedStyle(el).transitionDuration)
  expect(fillTransition).toBe('0s')

  const initialStats = await mockStats(page)
  expect(initialStats.activeSubscribers).toBe(1)

  await page.evaluate(
    (next) => {
      const mock = Reflect.get(window, '__milestoneMock') as { emit(value: unknown): void }
      mock.emit(next)
    },
    makeMilestone(35, 43, { android: true, iphone: false }),
  )
  await expect(card.getByText('35%', { exact: true })).toBeVisible()
  await expect(card.getByText('43 dukungan', { exact: true })).toBeVisible()
  await expect(card.getByRole('progressbar')).toHaveAttribute('aria-valuenow', '35')
  await expect(card.locator('[data-support-step="android"]')).toHaveAttribute(
    'data-reached',
    'true',
  )

  // Hiding the tab closes the Realtime channel; returning refreshes and re-subscribes.
  await setVisibility(page, 'hidden')
  await expect.poll(async () => (await mockStats(page)).activeSubscribers).toBe(0)

  const beforeReturn = await mockStats(page)
  await page.evaluate(
    (next) => {
      const mock = Reflect.get(window, '__milestoneMock') as { enqueue(value: unknown): void }
      mock.enqueue(next)
    },
    makeMilestone(40, 50, { android: true, iphone: false }),
  )
  await setVisibility(page, 'visible')
  await expect(card.getByText('40%', { exact: true })).toBeVisible()
  await expect(card.getByText('50 dukungan', { exact: true })).toBeVisible()
  const afterReturn = await mockStats(page)
  expect(afterReturn.activeSubscribers).toBe(1)
  expect(afterReturn.fetchCount).toBe(beforeReturn.fetchCount + 1)

  // Leaving /feed-atum releases the Realtime subscription.
  await page.getByRole('button', { name: 'Kembali', exact: true }).click()
  await expect(page).toHaveURL('/mulai')
  await expect.poll(async () => (await mockStats(page)).activeSubscribers).toBe(0)
})

test('Milestone card: hides when fetch returns null and keeps page intact', async ({ page }) => {
  const errors = trackPageErrors(page)
  await installMilestoneMock(page, { defaultValue: null })
  await page.goto('/feed-atum')
  await expect(page.getByRole('button', { name: 'Feed lewat Saweria' })).toBeVisible()
  await expect.poll(async () => (await mockStats(page)).fetchCount).toBeGreaterThanOrEqual(1)
  await expect(page.locator('[data-support-milestone]')).toHaveCount(0)
  expect(errors).toEqual([])
})

test('Milestone card: survives subscribe throw, preserves last valid state on failed refetch, and recovers on visibilitychange', async ({
  page,
}) => {
  const errors = trackPageErrors(page)
  await installMilestoneMock(page, {
    defaultValue: makeMilestone(28, 42, { android: false, iphone: false }),
    throwOnSubscribe: true,
  })
  await page.goto('/feed-atum')
  const card = page.locator('[data-support-milestone]')
  await expect(card.getByText('28%', { exact: true })).toBeVisible()
  await expect(card.getByText('42 dukungan', { exact: true })).toBeVisible()

  // Failed refetch returns null: keep last valid state instead of hiding or clearing the card.
  const beforeNull = await mockStats(page)
  await page.evaluate(() => {
    const mock = Reflect.get(window, '__milestoneMock') as { enqueue(value: unknown): void }
    mock.enqueue(null)
  })
  await setVisibility(page, 'hidden')
  await setVisibility(page, 'visible')
  await expect.poll(async () => (await mockStats(page)).fetchCount).toBe(beforeNull.fetchCount + 1)
  await expect(card.getByText('28%', { exact: true })).toBeVisible()
  await expect(card.getByText('42 dukungan', { exact: true })).toBeVisible()

  // Rejected refetch also preserves last valid state without uncaught errors.
  const beforeReject = await mockStats(page)
  await page.evaluate(() => {
    const mock = Reflect.get(window, '__milestoneMock') as { enqueue(value: unknown): void }
    mock.enqueue({ __reject: 'offline' })
  })
  await page.evaluate(() => window.dispatchEvent(new Event('online')))
  await expect
    .poll(async () => (await mockStats(page)).fetchCount)
    .toBe(beforeReject.fetchCount + 1)
  await expect(card.getByText('28%', { exact: true })).toBeVisible()

  // Subsequent successful refetch updates the card.
  await page.evaluate(
    (next) => {
      const mock = Reflect.get(window, '__milestoneMock') as { enqueue(value: unknown): void }
      mock.enqueue(next)
    },
    makeMilestone(52, 60, { android: true, iphone: false }),
  )
  await setVisibility(page, 'hidden')
  await setVisibility(page, 'visible')
  await expect(card.getByText('52%', { exact: true })).toBeVisible()
  await expect(card.getByText('60 dukungan', { exact: true })).toBeVisible()
  expect(errors).toEqual([])
})

test('Milestone card: default build without Supabase hides card cleanly', async ({ page }) => {
  const errors = trackPageErrors(page)
  await page.goto('/feed-atum')
  await expect(page.getByRole('button', { name: 'Feed lewat Saweria' })).toBeVisible()
  await page.waitForTimeout(300)
  await expect(page.locator('[data-support-milestone]')).toHaveCount(0)
  expect(errors).toEqual([])
})

test('Milestone card: closely spaced steps switch to wrapped row without overlap on 360px', async ({
  page,
}) => {
  await page.setViewportSize({ width: 360, height: 640 })
  await installMilestoneMock(page, {
    defaultValue: {
      slug: 'mobile',
      percent: 10,
      supportCount: 9,
      steps: [
        { key: 'android', positionPct: 3, reached: true },
        { key: 'iphone', positionPct: 14, reached: false },
      ],
    },
  })

  await page.goto('/feed-atum')
  const card = page.locator('[data-support-milestone]')
  await expect(card).toBeVisible()
  const cardBox = await card.boundingBox()
  const androidBox = await card.locator('[data-support-step="android"]').boundingBox()
  const iphoneBox = await card.locator('[data-support-step="iphone"]').boundingBox()
  expect(cardBox).not.toBeNull()
  expect(androidBox).not.toBeNull()
  expect(iphoneBox).not.toBeNull()
  if (!cardBox || !androidBox || !iphoneBox) return

  const overlapsHorizontally =
    androidBox.x < iphoneBox.x + iphoneBox.width && iphoneBox.x < androidBox.x + androidBox.width
  const overlapsVertically =
    androidBox.y < iphoneBox.y + iphoneBox.height && iphoneBox.y < androidBox.y + androidBox.height
  expect(overlapsHorizontally && overlapsVertically).toBe(false)
  expect(androidBox.x).toBeGreaterThanOrEqual(cardBox.x)
  expect(iphoneBox.x + iphoneBox.width).toBeLessThanOrEqual(cardBox.x + cardBox.width)
})
