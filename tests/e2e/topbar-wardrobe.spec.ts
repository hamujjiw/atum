import { expect, test } from './base.ts'
import { accountState, seedAccount } from './accounts'
import { CURRICULUM_VERSION } from '../../src/domain/progressModel'
import { expectNoHorizontalScroll } from './helpers'
import { SETS } from '../../src/domain/costume'
import { pawsOfCity } from '../../src/domain/pawMap'
import letters from '../../content/letters.json' with { type: 'json' }

const NOW = 1_800_000_000_000
const TODAY = new Date(NOW).toISOString().slice(0, 10)
const SIZES = [360, 375, 390, 412, 430]
const SHOTS = process.env.SHOTS

test.describe('Top bar and wardrobe', () => {
  test.use({ viewport: { width: 375, height: 660 }, timezoneId: 'UTC' })

  test('mobile stats share a centre line and the first paw bubble stays inside the map', async ({
    page,
  }, testInfo) => {
    const now = Date.now()
    const state = accountState('new', now)
    Object.assign(state.user!.stats, {
      xpTotal: 300,
      streakCurrent: 6,
      streakLongest: 6,
      lastGoalDate: new Date(now).toISOString().slice(0, 10),
    })
    state.user!.closet!.earned = 300
    await seedAccount(page, state)
    await page.goto('/belajar')
    const header = page.getByRole('banner')
    const streak = header.getByRole('button', { name: '6 hari beruntun' })
    const xp = header.locator('[data-reward-target="xp"]')
    const shop = header.getByRole('link', { name: /^Toko, 300 koban/ })
    await expect(shop).toBeVisible()
    await expect(shop.locator('[class*="hop"]')).toHaveCount(0)
    await page.evaluate(() => document.fonts.ready)
    for (const width of [375, 320]) {
      await page.setViewportSize({ width, height: 660 })
      const icons = [
        streak.locator('svg'),
        xp.locator('svg'),
        shop.locator('svg').nth(0),
        shop.locator('svg').nth(1),
      ]
      const centers = await Promise.all(
        icons.map(async (icon) => {
          const box = await icon.boundingBox()
          return box!.y + box!.height / 2
        }),
      )
      expect(Math.max(...centers) - Math.min(...centers)).toBeLessThan(1)
      const boxes = await Promise.all([streak, xp, shop].map((el) => el.boundingBox()))
      const gaps = boxes.slice(1).map((box, i) => box!.x - boxes[i]!.x - boxes[i]!.width)
      expect(Math.abs(gaps[0]! - gaps[1]!)).toBeLessThan(1)
      expect(await header.evaluate((el) => el.getBoundingClientRect().height)).toBe(64)
      const tip = page.locator('[data-toe-index="0"]').first()
      await expect(tip).toBeVisible()
      const tipBox = await tip.boundingBox()
      expect(tipBox!.x).toBeGreaterThanOrEqual(0)
      expect(tipBox!.x + tipBox!.width).toBeLessThanOrEqual(width)
      expect(
        await tip.evaluate((el) => {
          const range = document.createRange()
          range.selectNodeContents(el)
          return range.getClientRects().length
        }),
      ).toBe(1)
      // Atum duplikat (TabHost) disembunyikan saat unit aktif sudah menampilkan mapCat (PR 3A, Opsi A).
      // KanaLock tetap memasang TabHost Miko di DOM (tab huruf), jadi pastikan tidak ada gelembung Atum/terlihat.
      await expect(page.locator('[data-host-bubble]').filter({ hasText: 'Atum' })).toHaveCount(0)
      await expect(page.locator('[data-host-bubble]:visible')).toHaveCount(0)
      await expectNoHorizontalScroll(page)
      for (const theme of ['light', 'dark']) {
        await page.evaluate(
          (theme) => document.documentElement.setAttribute('data-theme', theme),
          theme,
        )
        if (SHOTS)
          await page.screenshot({
            path: `${SHOTS}/${testInfo.project.name}-mobile-xp-${width}-${theme}.png`,
          })
      }
    }
  })

  test('completed city footer host keeps berturut-turut intact on narrow screens', async ({
    page,
  }) => {
    const now = Date.now()
    const state = accountState('new', now)
    Object.assign(state.user!.stats, {
      xpTotal: 300,
      streakCurrent: 6,
      streakLongest: 6,
      lastGoalDate: new Date(now).toISOString().slice(0, 10),
    })
    state.user!.settings.city = 'fukuoka'
    for (const paw of pawsOfCity('fukuoka')) {
      state.progress.lessons[`${paw.id}:palm`] = {
        completedAt: now,
        bestAccuracy: 1,
        timesCompleted: 1,
        sessionsDone: 1,
      }
    }
    for (const letter of letters.letters) {
      state.progress.lessons[letter.id] = {
        openedAt: now,
        completedAt: null,
        bestAccuracy: 0,
        timesCompleted: 0,
        sessionsDone: 0,
      }
    }
    await seedAccount(page, state)
    await page.goto('/belajar')
    await page.evaluate(() => document.fonts.ready)
    const hostLine = page
      .locator('[data-host-bubble]')
      .getByText('Sudah 6 hari berturut\u2011turut. Lanjutkan!', { exact: true })
    await expect(hostLine).toBeVisible()
    for (const width of [375, 320]) {
      await page.setViewportSize({ width, height: 660 })
      expect(
        await hostLine.evaluate((el) => {
          const word = 'berturut\u2011turut'
          const start = el.textContent!.indexOf(word)
          const range = document.createRange()
          range.setStart(el.firstChild!, start)
          range.setEnd(el.firstChild!, start + word.length)
          return range.getClientRects().length
        }),
      ).toBe(1)
      await expectNoHorizontalScroll(page)
    }
  })

  for (const lang of ['id', 'en'] as const) {
    test.describe(lang, () => {
      test.use({ defaultLang: lang })
      test('large balances stay on one line with the exact amount available', async ({ page }) => {
        const now = Date.now()
        const state = accountState('migrated', now)
        Object.assign(state.user!.closet!, { earned: 987_654_321, legacy: 0, spent: 0, bonus: 0 })
        Object.assign(state.user!.stats, {
          streakCurrent: 123_456,
          streakLongest: 123_456,
          lastGoalDate: new Date(now).toISOString().slice(0, 10),
        })
        await seedAccount(page, state)
        await page.goto('/belajar')
        const full = lang === 'id' ? '987.654.321' : '987,654,321'
        const name = lang === 'id' ? 'Toko' : 'Shop'
        for (const width of [360, 1280]) {
          await page.setViewportSize({ width, height: 850 })
          // Bar atas dipakai di HP dan desktop (permintaan pemilik, 29 November 2026).
          const parent = page.getByRole('banner')
          const shop = parent.getByRole('link', { name: new RegExp(`^${name}, ${full} koban`) })
          const amount = shop.getByTitle(`${full} koban`)
          await expect(amount).toBeVisible()
          await expect(amount).toHaveText(lang === 'id' ? /987,7\s?jt/ : '987.7M')
          await expect(shop).toHaveText(lang === 'id' ? /\s*987,7\s?jt\s*/ : '987.7M')
          await expect(shop.getByText(name, { exact: true })).toHaveCount(0)
          const singleLine = await amount.locator('span').evaluate((element) => {
            const range = document.createRange()
            range.selectNodeContents(element)
            const rect = range.getBoundingClientRect()
            const box = element.getBoundingClientRect()
            return range.getClientRects().length === 1 && rect.width <= box.width + 1
          })
          expect(singleLine).toBe(true)
          await expectNoHorizontalScroll(page)
        }
      })
    })
  }

  for (const account of ['new', 'migrated'] as const) {
    test(`${account}: icon-only stat labels, profile stats, and readable daily koban`, async ({
      page,
    }) => {
      await page.clock.setFixedTime(NOW)
      const state = accountState(account, NOW)
      const user = state.user!
      const migrated = account === 'migrated'
      // Akun lama di tes sudah dibawa ke versi kurikulum sekarang (reset v12, c76f7a7).
      expect(user.contentVersion).toBe(CURRICULUM_VERSION)
      if (migrated) {
        Object.assign(user.stats, {
          xpTotal: 155,
          streakCurrent: 3,
          streakLongest: 3,
          lastGoalDate: TODAY,
        })
        user.history[TODAY] = { xp: 10, lessons: 1, reviews: 0 }
        Object.assign(user.closet!, { earned: 24, today: { d: TODAY, n: 8 } })
      }
      await seedAccount(page, state)
      await page.goto('/belajar')
      const header = page.locator('header')
      await expect(header.getByText('Profil', { exact: true })).toHaveCount(0)
      await expect(header.getByText('Total XP', { exact: true })).toHaveCount(0)
      const profile = header.getByRole('link', { name: /^Profil, / })
      await expect(profile.locator('svg')).toBeVisible()
      const xp = header.locator('[data-reward-target="xp"]')
      const xpAmount = migrated ? '155' : '0'
      await expect(xp).toHaveCount(1)
      await expect(xp).toHaveAttribute('aria-label', `${xpAmount} XP`)
      await expect(xp).toHaveText(xpAmount)
      await expect(xp.locator('svg')).toBeVisible()
      await expect(profile.locator('[data-reward-target="xp"]')).toHaveCount(0)
      const streak = header.getByRole('button', { name: `${migrated ? 3 : 0} hari beruntun` })
      const balance = migrated ? 24 : 0
      const shop = header.getByRole('link', { name: `Toko, ${balance} koban`, exact: true })
      await expect(streak).toHaveText(migrated ? '3' : '0')
      await expect(streak.getByText(migrated ? '3' : '0', { exact: true })).toBeVisible()
      await expect(streak.locator('svg')).toBeVisible()
      await expect(shop).toHaveText(String(balance))
      await expect(shop.getByText(String(balance), { exact: true })).toBeVisible()
      await expect(shop.locator('svg').first()).toBeVisible()
      await expect(shop.locator('svg').nth(1)).toBeVisible()
      for (const target of [profile, streak, shop]) {
        const box = await target.boundingBox()
        expect(box!.width).toBeGreaterThanOrEqual(44)
        expect(box!.height).toBeGreaterThanOrEqual(44)
      }
      for (const width of SIZES) {
        await page.setViewportSize({ width, height: 660 })
        await expect(xp).toBeVisible()
        const row = await Promise.all([profile, streak, xp, shop].map((el) => el.boundingBox()))
        expect(new Set(row.map((box) => box!.y)).size).toBe(1)
        await expectNoHorizontalScroll(page)
      }
      await streak.click()
      await expect(page.getByRole('dialog')).toBeVisible()
      await page.keyboard.press('Escape')
      await expect(page.getByRole('dialog')).not.toBeVisible()
      await profile.click()
      await expect(page).toHaveURL(/\/profil$/)
      // XP di Profil berupa angka berikon dengan label 'N Total XP' (1f4f001).
      await expect(page.getByLabel(/ Total XP$/)).toBeVisible()
      await expect(
        page.getByRole('progressbar', {
          name: `Target hari ini: ${migrated ? 1 : 0} dari 2 pelajaran`,
        }),
      ).toHaveAttribute('aria-valuenow', migrated ? '50' : '0')
      await page.goto('/belajar')
      await shop.click()
      await expect(page).toHaveURL(/\/lemari\?tab=toko$/)
      const daily = page.getByText(`Hari ini: ${migrated ? 8 : 0} dari 15 koban harian`, {
        exact: true,
      })
      for (const theme of ['light', 'dark']) {
        await page.evaluate(
          (theme) => document.documentElement.setAttribute('data-theme', theme),
          theme,
        )
        await expect(daily).toBeVisible()
        const contrast = await daily.evaluate((element) => {
          const style = getComputedStyle(element)
          const luminance = (color: string) => {
            const rgb = color.match(/[\d.]+/g)!.map(Number)
            const values = rgb.slice(0, 3).map((n) => {
              const c = n / 255
              return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4
            })
            return values[0]! * 0.2126 + values[1]! * 0.7152 + values[2]! * 0.0722
          }
          // An opaque backing avoids relying on which mizutama dot is under a letter.
          const bg = style.backgroundColor
          const a = bg.match(/[\d.]+/g)!
          const foreground = luminance(style.color)
          const background = luminance(bg)
          return {
            alpha: a.length === 4 ? Number(a[3]) : 1,
            ratio:
              (Math.max(foreground, background) + 0.05) / (Math.min(foreground, background) + 0.05),
            fontSize: parseFloat(style.fontSize),
          }
        })
        expect(contrast.alpha).toBe(1)
        expect(contrast.ratio).toBeGreaterThanOrEqual(4.5)
        expect(contrast.fontSize).toBeGreaterThanOrEqual(13)
        await expectNoHorizontalScroll(page)
      }
    })

    test(`${account}: XP lands at the visible lightning counter`, async ({ page }) => {
      await page.clock.setFixedTime(NOW)
      const state = accountState(account, NOW)
      state.user!.stats.xpTotal = 155
      await seedAccount(page, state)
      await page.goto('/profil')
      // XP di Profil berupa angka berikon dengan label 'N Total XP' (1f4f001).
      await expect(page.getByLabel(/ Total XP$/)).toBeVisible()
      await page.evaluate(async () => {
        const path = '/src/app/router.tsx'
        const { router } = await import(path)
        await router.navigate('/belajar', { state: { rewards: [{ kind: 'xp', amount: 10 }] } })
      })
      const header = page.locator('header')
      const xp = header.locator('[data-reward-target="xp"]')
      await expect(xp).toHaveAttribute('aria-label', '145 XP')
      await expect(xp).toHaveText('145')
      await expect(xp.locator('svg')).toBeVisible()
      const rewardStatus = page.getByRole('status').filter({ hasText: 'Dapat 10 XP' })
      await expect(rewardStatus).toBeAttached()
      await expect(xp).toHaveAttribute('aria-label', '155 XP', { timeout: 10_000 })
      await expect(xp).toHaveText('155')
      // The landing marker only appears when a visible target was actually reached.
      await expect(page.getByText('+10 XP', { exact: true })).toBeVisible()
      await expect(rewardStatus).toHaveCount(0, { timeout: 10_000 })
    })
  }

  test('owned sets keep their order and the page does not jump when a lower set is worn', async ({
    page,
  }) => {
    const state = accountState('new', Date.now())
    SETS.forEach((id, i) => {
      state.user!.closet!.owned[id] = { at: i + 1, price: 150, from: 'shop' }
    })
    await seedAccount(page, state)
    await page.goto('/lemari')
    const tiles = page.locator('main button[aria-pressed]')
    await expect(tiles).toHaveCount(SETS.length + 1)
    // Normalisasi spasi karena SVG 2.5D yang dimuat malas saat gulir menyisipkan indentasi ke textContent.
    const names = () =>
      tiles.evaluateAll((els) =>
        els.map((el) => (el.textContent ?? '').replace(/\s+/g, ' ').trim()),
      )
    const before = await names()
    for (const index of [SETS.length, SETS.length - 2]) {
      const tile = tiles.nth(index)
      await tile.scrollIntoViewIfNeeded()
      const scroll = await page.evaluate(() => window.scrollY)
      const box = (await tile.boundingBox())!
      await page.mouse.click(box.x + box.width / 2, box.y + box.height / 2)
      await expect(tile).toHaveAttribute('aria-pressed', 'true')
      await page.waitForTimeout(300)
      expect(await page.evaluate(() => window.scrollY)).toBe(scroll)
      expect((await tile.boundingBox())!.y).toBe(box.y)
      expect(await names()).toEqual(before)
    }
  })
})
