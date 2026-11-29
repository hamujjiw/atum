import { expect, test, type Page } from './base.ts'
import { accountState, seedAccount, type Account } from './accounts'
import { addDays } from '../../src/domain/dates'
import { expectNoHorizontalScroll } from './helpers'

const NOW = Date.parse('2026-11-23T12:00:00Z')
const TODAY = '2026-11-23'
const sheet = (page: Page) => page.getByRole('dialog', { name: 'Streak', exact: true })
const flame = (page: Page) => sheet(page).getByRole('button', { name: 'Ulangi animasi api streak' })

test.use({ viewport: { width: 375, height: 660 }, timezoneId: 'UTC' })

for (const account of ['new', 'migrated'] satisfies Account[]) {
  for (const scenario of [
    { name: 'belum belajar', days: 0, ago: null, lessons: 0, studied: false },
    { name: 'streak kemarin masih aktif', days: 6, ago: 1, lessons: 0, studied: false },
    { name: 'target sebagian', days: 7, ago: 0, lessons: 1, studied: true },
    { name: 'target terlampaui', days: 7, ago: 0, lessons: 3, studied: true },
    { name: 'ulangan singkat menjaga streak', days: 7, ago: 0, lessons: 0, studied: true },
    { name: 'streak putus, rekor tetap', days: 0, ago: 2, lessons: 0, studied: false },
  ]) {
    test(`streak ${account}: ${scenario.name}`, async ({ page }) => {
      await page.clock.setFixedTime(NOW)
      await page.emulateMedia({ reducedMotion: 'reduce' })
      const state = accountState(account, NOW)
      Object.assign(state.user!.stats, {
        streakCurrent: scenario.ago === null ? 0 : scenario.ago === 2 ? 6 : scenario.days,
        streakLongest: 9,
        lastGoalDate: scenario.ago === null ? null : addDays(TODAY, -scenario.ago),
      })
      state.user!.history = {
        [addDays(TODAY, -2)]: { xp: 10, lessons: 1, reviews: 0 },
        ...(scenario.studied && {
          [TODAY]: { xp: 3, lessons: scenario.lessons, reviews: 3 },
        }),
      }
      await seedAccount(page, state)
      await page.goto('/belajar')
      await page
        .getByRole('banner')
        .getByRole('button', { name: `Streak ${scenario.days} hari` })
        .click()
      await expect(sheet(page).getByRole('img')).toHaveAttribute(
        'aria-label',
        scenario.days ? `${scenario.days} hari berturut-turut` : 'Belum ada streak',
      )
      await expect(sheet(page).getByRole('listitem')).toHaveCount(7)
      await expect(
        sheet(page)
          .getByRole('listitem')
          .filter({ has: page.locator('[aria-hidden]') })
          .last(),
      ).toHaveAttribute('aria-label', `Hari ini: ${scenario.studied ? 'sudah belajar' : 'belum'}`)
      await expect(sheet(page).getByText('Rekor terpanjang 9 hari')).toBeVisible()
      await expect(sheet(page).getByText('Nyalakan apimu dengan satu kegiatan.')).toHaveCount(
        scenario.studied ? 0 : 1,
      )
      await expect(sheet(page).getByRole('progressbar')).toHaveAttribute(
        'aria-valuenow',
        String(Math.min(100, scenario.lessons * 50)),
      )
      await expect(sheet(page).getByRole('progressbar')).toHaveAttribute(
        'aria-label',
        `Target hari ini: ${scenario.lessons} dari 2 pelajaran`,
      )
      await expect(
        sheet(page).getByText(`${scenario.lessons} dari 2 pelajaran`, { exact: true }),
      ).toBeVisible()
      await expect(sheet(page).getByText('Target tercapai', { exact: true })).toHaveCount(
        scenario.lessons >= 2 ? 1 : 0,
      )
      await expect(flame(page).locator('animate')).toHaveCount(0)
      for (const theme of ['light', 'dark']) {
        await page.evaluate((theme) => {
          document.documentElement.dataset.theme = theme
        }, theme)
        for (const [width, height] of [
          [375, 660],
          [360, 640],
        ]) {
          await page.setViewportSize({ width: width!, height: height! })
          await expectNoHorizontalScroll(page)
          const overflow = await sheet(page).evaluate((dialog) =>
            [...dialog.querySelectorAll<HTMLElement>('*')].some(
              (el) =>
                getComputedStyle(el).overflowY === 'auto' && el.scrollHeight > el.clientHeight + 1,
            ),
          )
          expect(overflow).toBe(false)
          await expect(sheet(page).getByRole('button', { name: 'Lanjut belajar' })).toBeInViewport()
        }
      }
      await sheet(page).getByRole('button', { name: 'Tutup', exact: true }).click()
      await expect(sheet(page)).not.toBeVisible()
    })
  }
}

test('streak: api hidup dan target bergerak tanpa mengubah progres; semua pintu masuk memakai lembar yang sama', async ({
  page,
}) => {
  await page.clock.setFixedTime(NOW)
  await page.emulateMedia({ reducedMotion: 'no-preference' })
  const state = accountState('new', NOW)
  Object.assign(state.user!.stats, { streakCurrent: 3, streakLongest: 5, lastGoalDate: TODAY })
  state.user!.history[TODAY] = { xp: 10, lessons: 1, reviews: 0 }
  await seedAccount(page, state)
  await page.goto('/belajar')
  await page.getByRole('banner').getByRole('button', { name: 'Streak 3 hari' }).click()
  const saved = await page.evaluate(() => JSON.parse(localStorage.getItem('atum:v1')!))
  await expect(sheet(page).getByRole('progressbar')).toHaveAttribute('aria-valuenow', '50')
  const shape = flame(page).locator('path').first()
  const height = await shape.evaluate((path) => (path as SVGPathElement).getBBox().height)
  await expect
    .poll(() => shape.evaluate((path) => (path as SVGPathElement).getBBox().height))
    .not.toBe(height)
  await flame(page).click()
  await expect(sheet(page).getByRole('img')).toHaveAttribute('aria-label', '3 hari berturut-turut')
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await expect(flame(page)).toBeDisabled()
  await expect(flame(page).locator('animate')).toHaveCount(0)
  expect(await page.evaluate(() => JSON.parse(localStorage.getItem('atum:v1')!))).toEqual(saved)
  await page.keyboard.press('Escape')
  await expect(sheet(page)).not.toBeVisible()
  await page.goto('/profil')
  await page.getByRole('button', { name: '3 Hari streak', exact: true }).click()
  await expect(sheet(page)).toBeVisible()
  await sheet(page).getByRole('button', { name: 'Lanjut belajar' }).click()
  await expect(page).toHaveURL(/\/belajar$/)
  await page.setViewportSize({ width: 1280, height: 900 })
  // Bar statistik kini berada di atas tab juga di desktop (permintaan pemilik, 29 November 2026).
  await page.getByRole('banner').getByRole('button', { name: 'Streak 3 hari' }).click()
  await expect(sheet(page)).toBeVisible()
  await expect(sheet(page).getByRole('progressbar')).toHaveAttribute('aria-valuenow', '50')
  await page.setViewportSize({ width: 375, height: 660 })
  await expect(sheet(page)).toBeVisible()
  await sheet(page).getByRole('button', { name: 'Lanjut belajar' }).click()
  await expect(sheet(page)).not.toBeVisible()
  await expect(
    page.getByRole('banner').getByRole('button', { name: 'Streak 3 hari' }),
  ).toBeEnabled()
})
