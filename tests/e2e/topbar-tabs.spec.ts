import { expect, test } from './base.ts'
import { accountState, seedAccount, type Account } from './accounts'
import { expectNoHorizontalScroll } from './helpers'

const NOW = Date.parse('2026-11-29T12:00:00Z')

test.use({ timezoneId: 'UTC' })

for (const account of ['new', 'migrated'] satisfies Account[]) {
  for (const size of [
    { width: 375, height: 660 },
    { width: 1440, height: 900 },
  ]) {
    test(`bar tab ${account}: ${size.width}, kecuali Profil`, async ({ page }) => {
      await page.setViewportSize(size)
      await page.clock.setFixedTime(NOW)
      await page.emulateMedia({ reducedMotion: 'reduce' })
      const state = accountState(account, NOW)
      Object.assign(state.user!.stats, {
        xpTotal: 155,
        streakCurrent: 3,
        streakLongest: 3,
        lastGoalDate: '2026-11-29',
      })
      state.user!.closet!.earned = 24
      await seedAccount(page, state)
      await page.goto('/belajar')

      for (const tab of ['learn', 'review', 'kana', 'words']) {
        if (tab !== 'learn') await page.locator(`a[data-tab="${tab}"]:visible`).click()
        const header = page.getByRole('banner')
        await expect(header).toBeVisible()
        const streak = header.getByRole('button', { name: '3 hari beruntun', exact: true })
        await expect(streak).toBeVisible()
        await expect(header.getByLabel('155 XP', { exact: true })).toHaveText('155')
        await expect(
          header.getByRole('link', { name: 'Toko, 24 koban', exact: true }),
        ).toBeVisible()
        await expect(page.locator('[data-reward-target="xp"]:visible')).toHaveCount(1)
        await expect(page.locator('[data-reward-target="streak"]:visible')).toHaveCount(1)
        await expectNoHorizontalScroll(page)

        await streak.click()
        const sheet = page.getByRole('dialog', { name: 'Hari belajar', exact: true })
        await expect(sheet).toBeVisible()
        await sheet.getByRole('button', { name: 'Tutup', exact: true }).click()
        await expect(sheet).not.toBeVisible()
        await expect(streak).toBeFocused()

        if (tab === 'words') {
          await header.getByRole('link', { name: 'Toko, 24 koban', exact: true }).click()
          await expect(page).toHaveURL(/\/lemari\?tab=toko$/)
          await page.goBack()
          await expect(header).toBeVisible()
          await header.getByRole('link', { name: /^Profil, / }).click()
        }
      }

      await expect(page).toHaveURL(/\/profil$/)
      // Profil sengaja tidak menampilkan bar atas; kartu Total XP di dalam <main> menjadi target RewardFly (acec244).
      await expect(
        page.getByRole('banner').locator('[data-reward-target="xp"]:visible'),
      ).toHaveCount(0)
      await expect(
        page.getByRole('complementary').locator('[data-reward-target="xp"]:visible'),
      ).toHaveCount(0)
      await expect(page.getByRole('button', { name: '3 hari beruntun', exact: true })).toHaveCount(
        0,
      )
      await expect(page.getByLabel('155 Total XP', { exact: true })).toBeVisible()
      await expect(page.getByRole('button', { name: '3 Hari beruntun', exact: true })).toBeVisible()
      await expectNoHorizontalScroll(page)
    })
  }
}

for (const admin of [false, true]) {
  test(`panduan peta tidak tertutup bar desktop${admin ? ', admin' : ''}`, async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 })
    await page.emulateMedia({ reducedMotion: 'reduce' })
    const state = accountState('new')
    if (admin) state.demo.admin = true
    await seedAccount(page, state)
    await page.goto('/belajar')
    await page.keyboard.press('Escape')
    await expect(page.locator('[data-current]')).toBeInViewport()
    // Tunggu pemulihan posisi peta sesudah 400 ms (MAP_SETTLE_MS di Home).
    await page.waitForTimeout(450)
    const guide = page.getByRole('button', { name: /^Buka panduan unit/ })
    await page.locator('[data-unit="paw-01"]').evaluate((unit) => {
      window.scrollTo(0, scrollY + unit.getBoundingClientRect().top + 100)
    })
    await expect(guide).toBeVisible()
    await expect
      .poll(async () => {
        const button = await guide.boundingBox()
        const header = await page.getByRole('banner').boundingBox()
        return button !== null && header !== null && button.y >= header.y + header.height
      })
      .toBe(true)
    await guide.click()
    await expect(page.getByRole('dialog')).toBeVisible()
  })
}

for (const size of [
  { width: 375, height: 660 },
  { width: 1440, height: 900 },
]) {
  test(`bar tab tetap konsisten pada variasi URL: ${size.width}`, async ({ page }) => {
    await page.setViewportSize(size)
    await seedAccount(page, accountState('new'))
    for (const path of ['/belajar/', '/ulangan/', '/kana/', '/kata/', '/ULANGAN/']) {
      await page.goto(path)
      await expect(page.getByRole('banner')).toBeVisible()
      await expect(page.locator('[data-reward-target="xp"]:visible')).toHaveCount(1)
    }
    await page.goto('/profil/')
    await expect(page.getByRole('banner')).toHaveCount(0)
    await expect(page.locator('[data-reward-target="xp"]:visible')).toHaveCount(0)
    await expect(page.getByLabel('0 Total XP', { exact: true })).toBeVisible()
  })
}
