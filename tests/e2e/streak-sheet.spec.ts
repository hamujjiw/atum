import { expect, test, type Page } from './base.ts'
import { accountState, seedAccount, type Account } from './accounts'
import { addDays } from '../../src/domain/dates'
import { expectNoHorizontalScroll, playUntil } from './helpers'

const NOW = Date.parse('2026-11-23T12:00:00Z')
const TODAY = '2026-11-23'
const DAY_MS = 24 * 3600 * 1000
const sheet = (page: Page) => page.getByRole('dialog', { name: 'Hari belajar', exact: true })
const pawStamp = (page: Page) => sheet(page).getByRole('button', { name: 'Ulangi animasi cap paw' })

test.use({ viewport: { width: 375, height: 660 }, timezoneId: 'UTC' })

async function finishQuickReview(page: Page, nowMs: number) {
  if (!page.url().startsWith('http')) await page.goto('/belajar')
  // 1 kata jatuh tempo + 3 kata lain sebagai pengecoh -> sesi ulangan tepat 1 soal.
  await page.evaluate((now) => {
    const state = JSON.parse(localStorage.getItem('atum:v1')!)
    const dueItem = { lvl: 1, due: now - 3600_000, ok: 1, ng: 0, last: now - 7200_000 }
    const later = { lvl: 2, due: now + 7 * 86_400_000, ok: 2, ng: 0, last: now - 7200_000 }
    const pool = {
      'vocab:hon': dueItem,
      'vocab:mizu': later,
      'vocab:inu': later,
      'vocab:neko': later,
    }
    state.srs.items = pool
    state.srs.words = pool
    localStorage.setItem('atum:v1', JSON.stringify(state))
  }, nowMs)
  await page.goto('/ulangan/sesi')
  await playUntil(page, /sempurna|ulangan selesai|latihan selesai|selesai/i)
  while (await page.locator('[data-summary-step]').count()) {
    const cont = page.getByRole('button', { name: /^(Lanjut|Kembali|Selesai)/ }).first()
    if (!(await cont.isVisible())) break
    await cont.click()
  }
}

for (const account of ['new', 'migrated'] satisfies Account[]) {
  for (const scenario of [
    { name: 'belum belajar', days: 0, ago: null, lessons: 0, studied: false },
    { name: 'hari belajar kemarin masih aktif', days: 6, ago: 1, lessons: 0, studied: false },
    { name: 'target sebagian', days: 7, ago: 0, lessons: 1, studied: true },
    { name: 'target terlampaui', days: 7, ago: 0, lessons: 3, studied: true },
    { name: 'ulangan singkat menjaga hari belajar', days: 7, ago: 0, lessons: 0, studied: true },
    {
      name: 'rangkaian putus tanpa saldo istirahat, rekor tetap',
      days: 0,
      ago: 2,
      lessons: 0,
      studied: false,
    },
  ]) {
    test(`hari belajar ${account}: ${scenario.name}`, async ({ page }) => {
      await page.clock.setFixedTime(NOW)
      await page.emulateMedia({ reducedMotion: 'reduce' })
      const state = accountState(account, NOW)
      Object.assign(state.user!.stats, {
        streakCurrent: scenario.ago === null ? 0 : scenario.ago === 2 ? 6 : scenario.days,
        streakLongest: 9,
        lastGoalDate: scenario.ago === null ? null : addDays(TODAY, -scenario.ago),
        restBank: 0,
        restEarn: 0,
        restDates: [],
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
        .getByRole('button', { name: `Hari belajar ${scenario.days} hari` })
        .click()
      await expect(sheet(page).getByRole('img')).toHaveAttribute(
        'aria-label',
        scenario.days ? `${scenario.days} hari beruntun` : 'Belum ada hari belajar',
      )
      await expect(sheet(page).getByRole('listitem')).toHaveCount(7)
      await expect(
        sheet(page)
          .getByRole('listitem')
          .filter({ has: page.locator('[aria-hidden]') })
          .last(),
      ).toHaveAttribute('aria-label', `Hari ini: ${scenario.studied ? 'sudah belajar' : 'belum'}`)
      await expect(
        sheet(page).getByText(
          'Hari istirahat tersisa: 0 dari 2 · Terisi lagi setelah 4 hari belajar',
        ),
      ).toBeVisible()
      await expect(sheet(page).getByText('Rekor terpanjang 9 hari')).toBeVisible()
      await expect(sheet(page).getByText('Mulai hari belajarmu dengan satu kegiatan.')).toHaveCount(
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
      await expect(pawStamp(page).locator('animate')).toHaveCount(0)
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

test('hari belajar: cap paw hidup dan target bergerak tanpa mengubah progres; semua pintu masuk memakai lembar yang sama', async ({
  page,
}) => {
  await page.clock.setFixedTime(NOW)
  await page.emulateMedia({ reducedMotion: 'no-preference' })
  const state = accountState('new', NOW)
  Object.assign(state.user!.stats, {
    streakCurrent: 3,
    streakLongest: 5,
    lastGoalDate: TODAY,
    restBank: 1,
    restEarn: 0,
    restDates: [],
  })
  state.user!.history[TODAY] = { xp: 10, lessons: 1, reviews: 0 }
  await seedAccount(page, state)
  await page.goto('/belajar')
  await page.getByRole('banner').getByRole('button', { name: 'Hari belajar 3 hari' }).click()
  const saved = await page.evaluate(() => JSON.parse(localStorage.getItem('atum:v1')!))
  await expect(sheet(page).getByRole('progressbar')).toHaveAttribute('aria-valuenow', '50')
  const shape = pawStamp(page).locator('path').first()
  const height = await shape.evaluate((path) => (path as SVGPathElement).getBBox().height)
  await expect
    .poll(() => shape.evaluate((path) => (path as SVGPathElement).getBBox().height))
    .not.toBe(height)
  await pawStamp(page).click()
  await expect(sheet(page).getByRole('img')).toHaveAttribute('aria-label', '3 hari beruntun')
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await expect(pawStamp(page)).toBeDisabled()
  await expect(pawStamp(page).locator('animate')).toHaveCount(0)
  expect(await page.evaluate(() => JSON.parse(localStorage.getItem('atum:v1')!))).toEqual(saved)
  await page.keyboard.press('Escape')
  await expect(sheet(page)).not.toBeVisible()
  await page.goto('/profil')
  await page.getByRole('button', { name: '3 Hari beruntun', exact: true }).click()
  await expect(sheet(page)).toBeVisible()
  await sheet(page).getByRole('button', { name: 'Lanjut belajar' }).click()
  await expect(page).toHaveURL(/\/belajar$/)
  await page.setViewportSize({ width: 1280, height: 900 })
  // Bar statistik kini berada di atas tab juga di desktop (permintaan pemilik, 29 November 2026).
  await page.getByRole('banner').getByRole('button', { name: 'Hari belajar 3 hari' }).click()
  await expect(sheet(page)).toBeVisible()
  await expect(sheet(page).getByRole('progressbar')).toHaveAttribute('aria-valuenow', '50')
  await page.setViewportSize({ width: 375, height: 660 })
  await expect(sheet(page)).toBeVisible()
  await sheet(page).getByRole('button', { name: 'Lanjut belajar' }).click()
  await expect(sheet(page)).not.toBeVisible()
  await expect(
    page.getByRole('banner').getByRole('button', { name: 'Hari belajar 3 hari' }),
  ).toBeEnabled()
})

test('hari istirahat (a): belajar 4 hari berturut-turut memberi 1 hari istirahat', async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  const day1 = Date.parse('2026-11-20T12:00:00Z')
  await page.clock.setFixedTime(day1)
  const state = accountState('new', day1)
  Object.assign(state.user!.stats, {
    streakCurrent: 0,
    streakLongest: 0,
    lastGoalDate: null,
    restBank: 0,
    restEarn: 0,
    restDates: [],
  })
  state.user!.history = {}
  await seedAccount(page, state)

  for (let offset = 0; offset < 4; offset += 1) {
    const current = day1 + offset * DAY_MS
    await page.clock.setFixedTime(current)
    await finishQuickReview(page, current)
  }

  await page.goto('/belajar')
  await page.getByRole('banner').getByRole('button', { name: 'Hari belajar 4 hari' }).click()
  await expect(sheet(page).getByRole('img')).toHaveAttribute('aria-label', '4 hari beruntun')
  await expect(
    sheet(page).getByText('Hari istirahat tersisa: 1 dari 2 · Terisi lagi setelah 4 hari belajar'),
  ).toBeVisible()
})

test('hari istirahat (b): bolong 1 hari dengan saldo 1 menjaga angka dan menandai kemarin tidur', async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.clock.setFixedTime(NOW)
  const state = accountState('new', NOW)
  Object.assign(state.user!.stats, {
    streakCurrent: 4,
    streakLongest: 4,
    lastGoalDate: addDays(TODAY, -2),
    restBank: 1,
    restEarn: 0,
    restDates: [],
  })
  state.user!.history = {
    [addDays(TODAY, -2)]: { xp: 10, lessons: 1, reviews: 0 },
  }
  await seedAccount(page, state)
  await page.goto('/belajar')
  await page.getByRole('banner').getByRole('button', { name: 'Hari belajar 4 hari' }).click()
  await expect(sheet(page).getByRole('img')).toHaveAttribute('aria-label', '4 hari beruntun')
  await expect(
    sheet(page).getByText('Kemarin kamu istirahat, kucingmu ikut tidur siang. Harimu tetap aman.'),
  ).toBeVisible()
  await expect(
    sheet(page).getByText('Hari istirahat tersisa: 0 dari 2 · Terisi lagi setelah 4 hari belajar'),
  ).toBeVisible()
  const restItem = sheet(page).locator('[role="listitem"][data-rest="true"]')
  await expect(restItem).toHaveCount(1)
  await expect(restItem).toHaveAttribute('aria-label', /: hari istirahat$/)

  // Muat tanpa gulir di 375x660 dan 360x640 meski kalimat kemarin istirahat + kartu istirahat tampil.
  for (const [width, height] of [
    [375, 660],
    [360, 640],
  ]) {
    await page.setViewportSize({ width: width!, height: height! })
    const overflow = await sheet(page).evaluate((dialog) =>
      [...dialog.querySelectorAll<HTMLElement>('*')].some(
        (el) => getComputedStyle(el).overflowY === 'auto' && el.scrollHeight > el.clientHeight + 1,
      ),
    )
    expect(overflow).toBe(false)
  }

  // Belajar hari ini memakai 1 hari istirahat: angka naik 4 -> 5 (bukan 6) dan kemarin tercatat.
  await finishQuickReview(page, NOW)
  await page.goto('/belajar')
  await expect(
    page.getByRole('banner').getByRole('button', { name: 'Hari belajar 5 hari' }),
  ).toBeVisible()
  const saved = await page.evaluate(() => JSON.parse(localStorage.getItem('atum:v1')!))
  expect(saved.user.stats).toMatchObject({
    streakCurrent: 5,
    restBank: 0,
    restEarn: 1,
    restDates: [addDays(TODAY, -1)],
  })
})

test('hari istirahat (c): bolong 2 hari dengan saldo 1 memulai rangkaian dari 1 dan saldo tetap', async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.clock.setFixedTime(NOW)
  const state = accountState('new', NOW)
  Object.assign(state.user!.stats, {
    streakCurrent: 4,
    streakLongest: 4,
    lastGoalDate: addDays(TODAY, -3),
    restBank: 1,
    restEarn: 3,
    restDates: [],
  })
  state.user!.history = {
    [addDays(TODAY, -3)]: { xp: 10, lessons: 1, reviews: 0 },
  }
  await seedAccount(page, state)
  await page.goto('/belajar')
  await expect(
    page.getByRole('banner').getByRole('button', { name: 'Hari belajar 0 hari' }),
  ).toBeVisible()

  await finishQuickReview(page, NOW)
  await page.goto('/belajar')
  await page.getByRole('banner').getByRole('button', { name: 'Hari belajar 1 hari' }).click()
  await expect(sheet(page).getByRole('img')).toHaveAttribute('aria-label', '1 hari beruntun')
  await expect(
    sheet(page).getByText('Hari istirahat tersisa: 1 dari 2 · Terisi lagi setelah 3 hari belajar'),
  ).toBeVisible()
  const saved = await page.evaluate(() => JSON.parse(localStorage.getItem('atum:v1')!))
  expect(saved.user.stats).toMatchObject({
    streakCurrent: 1,
    streakLongest: 4,
    restBank: 1,
    restEarn: 1,
    restDates: [],
  })
})
