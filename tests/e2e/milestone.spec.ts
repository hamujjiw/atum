import { expect, test, type Page } from './base'
import { accountState, passedKana, seedAccount } from './accounts'
import { paw01 } from '../../src/domain/paw01'
import { play01 } from './paw01Play'

const next = (page: Page) => page.getByRole('button', { name: 'Lanjut', exact: true })
const guide = (page: Page) => page.locator('[data-milestone-step="next"]')
const fixture = (kind: string) =>
  ['unit', 'stage', 'city'].includes(kind)
    ? `/_hasil-tes?mode=${kind}&score=100`
    : `/_ringkasan?mode=milestone&kind=${kind}`

// Owner request (30 Nov): celebrate like lesson finish, then Atum + the user's cat
// guide the next action on a separate screen; keep results and earned rewards.
for (const viewport of [
  { width: 360, height: 640 },
  { width: 375, height: 660 },
  { width: 1280, height: 800 },
]) {
  for (const kind of ['skip', 'ticket', 'kana', 'placement', 'paw', 'unit', 'stage', 'city']) {
    test(`${kind}: result precedes two-cat guidance at ${viewport.width}`, async ({ page }) => {
      await page.setViewportSize(viewport)
      await page.emulateMedia({ reducedMotion: 'reduce' })
      const state = accountState('new')
      if (state.user) state.user.mascot = 'miko'
      await seedAccount(page, state)
      await page.goto(fixture(kind))
      await expect(page.locator('[data-summary-step="praise"]')).toHaveCount(0)
      await expect(page.getByRole('heading', { level: 1 })).toBeVisible()
      await expect(page.locator('[data-cat-ribbon]')).toBeVisible()
      await expect(page.locator('[class*="bannerBand"] h1')).toBeVisible()
      await expect(page.locator('[data-milestone-trophy]')).toHaveCount(0)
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
        // Owner review (30 Nov): retain achievement and daily koban on the result itself.
        const receipt = page.locator('[data-koban-receipt]')
        await expect(receipt).toHaveText('Pencapaian: +30 koban · 8/15 koban hari ini')
        expect(await receipt.evaluate((el) => el.scrollHeight)).toBeLessThan(30)
      }
      let sawRewards = false
      let sawUnlock = false
      for (let step = 0; step < 8 && !(await guide(page).count()); step++) {
        sawUnlock ||= (await page.locator('[data-milestone-step="unlock"]').count()) > 0
        sawRewards ||= (await page.getByText(/^\+\d+ koban$/).count()) > 0
        await next(page).click()
        await fits(page)
      }
      await expect(guide(page)).toBeVisible()
      await expect(guide(page).locator('[data-cat]')).toHaveCount(2)
      await expect(guide(page).locator('[data-cat="atum"]')).toHaveCount(1)
      await expect(guide(page).locator('[data-cat="miko"]')).toHaveAttribute('data-mood', 'happy')
      if (kind === 'skip') {
        const heading = guide(page).getByRole('heading')
        await expect(heading).toHaveText('Yuk, lanjut ke 3 Kenalan!')
        // Owner review (30 Nov): the next step's number and name stay together on mobile.
        expect(
          await heading.evaluate((element) => {
            const node = element.firstChild!
            const text = node.textContent!
            const range = document.createRange()
            range.setStart(node, text.indexOf('3'))
            range.setEnd(node, text.indexOf('Kenalan') + 'Kenalan!'.length)
            return range.getClientRects().length
          }),
        ).toBe(1)
      }
      const cat = (await guide(page).locator('[data-cat="miko"]').boundingBox())!
      if (viewport.width >= 1024) expect(cat.width).toBeGreaterThan(480)
      else {
        // Owner correction (30 Nov): smaller mobile cats need a clear gap, not touching heads.
        const userHead = (await guide(page)
          .locator('[data-cat="miko"] .head')
          .first()
          .boundingBox())!
        const atumHead = (await guide(page)
          .locator('[data-cat="atum"] .head')
          .first()
          .boundingBox())!
        expect(atumHead.x - userHead.x - userHead.width).toBeGreaterThanOrEqual(16)
        expect(userHead.x).toBeGreaterThanOrEqual(0)
        expect(atumHead.x + atumHead.width).toBeLessThanOrEqual(viewport.width)
      }
      await expect(guide(page).getByRole('button').first()).toBeVisible()
      if (kind === 'ticket' || kind === 'skip') expect(sawRewards).toBe(true)
      if (kind === 'kana') {
        expect(sawUnlock).toBe(true)
        await expect(guide(page).getByRole('heading')).toHaveText(
          'Aku Atum, temanmu dari Fukuoka ke kota berikutnya.',
        )
        const headingSize = await page.evaluate(() =>
          getComputedStyle(document.documentElement).getPropertyValue('--type-heading').trim(),
        )
        await expect(guide(page).getByRole('heading')).toHaveCSS('font-size', headingSize)
        await expect(
          page.getByRole('button', { name: 'Mulai dari dasar N5', exact: true }),
        ).toBeVisible()
        await expect(page.getByRole('button', { name: 'Cari levelmu', exact: true })).toHaveCount(0)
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
  await expect(page.locator('[data-milestone-trophy]')).toHaveCount(0)
  const ribbon = page.locator('[data-cat-ribbon]')
  await expect(ribbon.locator('[data-cat]')).toHaveAttribute('data-cat', 'miko')
  await expect(ribbon.locator('.set-head')).toHaveCount(1)
  const stats = page.locator('[data-summary-stat]')
  await expect(stats).toHaveCount(3)
  for (const stat of await stats.all()) {
    expect(await stat.evaluate((el) => getComputedStyle(el).transform)).toBe('none')
  }
  await next(page).click()
  // Tes yang lulus setelah kegiatan lain hari itu menampilkan layar target harian (pemilik, 30 November 2026).
  await expect(page.locator('[data-summary-step="goal"]')).toBeVisible()
  await next(page).click()
  await next(page).click()
  await expect(guide(page).locator('[data-cat="miko"] .set-head')).toHaveCount(1)
  await expect(guide(page).locator('[data-cat="atum"]')).toHaveCount(1)
  await page.clock.runFor(900)
  await expect(guide(page).locator('[data-cat="miko"]')).toHaveAttribute('data-reaction', 'correct')
  await expect(guide(page).locator('[data-cat]').last()).toHaveAttribute('data-cat', 'atum')
  await expect(guide(page).locator('[data-cat]').last()).toHaveAttribute('data-talking', 'true')
})

test('only the city exam has a centered trophy moment', async ({ page }) => {
  await seedAccount(page, accountState('new'))
  await page.setViewportSize({ width: 375, height: 660 })
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto(fixture('city'))
  const trophy = page.locator('[data-milestone-trophy]')
  await expect(trophy).toBeVisible()
  const hero = (await trophy.boundingBox())!
  expect(hero.width).toBeGreaterThan(200)
  expect(Math.abs(hero.x + hero.width / 2 - 375 / 2)).toBeLessThan(2)
  await expect(page.locator('[data-cat-ribbon]')).toBeVisible()
})

test('kana unlock animation finishes in place and introduces Atum before choosing a path', async ({
  page,
}) => {
  await seedAccount(page, accountState('new'))
  await page.setViewportSize({ width: 375, height: 660 })
  await page.emulateMedia({ reducedMotion: 'no-preference' })
  await page.goto(fixture('kana'))
  await expect(page.locator('[data-cat-ribbon]')).toBeVisible()
  await next(page).click()
  const unlock = page.locator('[data-milestone-step="unlock"]')
  await expect(unlock.getByRole('heading')).toHaveText('Paw terbuka!')
  await expect
    .poll(() =>
      unlock.locator('span[class^="_lock_"]').evaluate((el) => getComputedStyle(el).opacity),
    )
    .toBe('0')
  await expect(unlock).toBeVisible()
  await next(page).click()
  await expect(guide(page).getByRole('heading')).toContainText('Aku Atum')
  await expect(guide(page).locator('[data-cat]').last()).toHaveAttribute('data-cat', 'atum')
  await expect(guide(page).locator('[data-cat]').last()).toHaveAttribute('data-talking', 'true')
  await fits(page)
})

test('replaying a completed palm after next-day review keeps evidence without first-completion guidance', async ({
  page,
}) => {
  const state = accountState('new')
  state.auth = { status: 'linked', provider: 'email' }
  state.progress.kana = passedKana()
  const completedAt = Date.now() - 2 * 24 * 60 * 60 * 1000
  for (const step of paw01.steps) {
    state.progress.lessons[`paw-01:${step.key}`] = {
      sessionsDone: step.sessions!.length,
      bestAccuracy: 0.9,
      timesCompleted: 1,
      completedAt: completedAt + (step.key === 'review' ? 24 * 60 * 60 * 1000 : 0),
    }
  }
  await seedAccount(page, state)
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto('/pelajaran/paw-01?langkah=palm')
  await play01(page, 'palm', 0)
  await expect(page.locator('[data-summary-step="score"]')).toBeVisible()
  await expect(page.getByRole('heading', { name: 'Paw 1 selesai!', exact: true })).toHaveCount(0)
  await expect
    .poll(() =>
      page.evaluate(
        () => JSON.parse(localStorage.getItem('atum:v1')!).progress.lessons['paw-01:palm'],
      ),
    )
    .toMatchObject({ completedAt, sessionsDone: 1, timesCompleted: 2 })
  for (let step = 0; step < 8 && !page.url().endsWith('/belajar'); step++) {
    await expect(guide(page)).toHaveCount(0)
    await next(page).click()
  }
  await expect(page).toHaveURL(/\/belajar$/)
})

test('finishing the actual Paw palm celebrates only after saving its final evidence', async ({
  page,
}) => {
  const state = accountState('new')
  state.auth = { status: 'linked', provider: 'email' }
  state.progress.kana = passedKana()
  for (const step of paw01.steps.filter(({ key }) => key !== 'palm' && key !== 'review')) {
    state.progress.lessons[`paw-01:${step.key}`] = {
      sessionsDone: step.sessions!.length,
      bestAccuracy: 1,
      timesCompleted: 1,
      completedAt: Date.now(),
    }
  }
  await seedAccount(page, state)
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto('/pelajaran/paw-01?langkah=palm')
  await play01(page, 'palm', 0)
  await expect(page.getByRole('heading', { name: 'Paw 1 selesai!', exact: true })).toBeVisible()
  await expect(page.locator('[data-milestone-trophy]')).toHaveCount(0)
  await expect
    .poll(() =>
      page.evaluate(
        () =>
          JSON.parse(localStorage.getItem('atum:v1')!).progress.lessons['paw-01:palm'].sessionsDone,
      ),
    )
    .toBe(1)
  for (let step = 0; step < 8 && !(await guide(page).count()); step++) await next(page).click()
  await expect(guide(page)).toBeVisible()
  await next(page).click()
  await expect(page).toHaveURL(/\/belajar$/)
})

async function fits(page: Page) {
  const overflow = await page.evaluate(() => ({
    x: document.documentElement.scrollWidth - innerWidth,
    y: document.documentElement.scrollHeight - innerHeight,
  }))
  expect(overflow.x).toBeLessThanOrEqual(1)
  expect(overflow.y).toBeLessThanOrEqual(1)
}

// Tes lompat yang jadi kegiatan pertama hari itu tetap menampilkan layar streak sekali (pemilik, 30 November 2026).
test('skip: streak yang naik mendapat layar streak, sisanya layar target harian', async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto('/_ringkasan?mode=milestone&kind=skip&streak=1')
  await next(page).click()
  await expect(page.locator('[data-summary-step="streak"]')).toBeVisible()
  await expect(page.getByText('hari beruntun', { exact: true })).toBeVisible()
  await next(page).click()
  await expect(page.locator('[data-milestone-step="rewards"]')).toBeVisible()
  await page.goto('/_ringkasan?mode=milestone&kind=skip')
  await next(page).click()
  await expect(page.locator('[data-summary-step="streak"]')).toHaveCount(0)
  await expect(page.getByRole('heading', { name: '2/3 Target harian' })).toBeVisible()
  await next(page).click()
  await expect(page.locator('[data-milestone-step="rewards"]')).toBeVisible()
})
