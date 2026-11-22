import { expect, test } from './base'
import { applyPreset } from './helpers'
import { CURRICULUM_VERSION } from '../../src/domain/progressModel'
import map from '../../content/migrations/fukuoka-v10.json' with { type: 'json' }

test.use({ viewport: { width: 375, height: 660 }, isMobile: true, hasTouch: true })

for (const account of ['new', 'migrated'] as const) {
  test(`Home chat entry is opt-in before and after reload (${account} account)`, async ({
    page,
  }) => {
    await applyPreset(page, /^Pelajar aktif/)
    await expect(page.getByRole('button', { name: /^Ngobrol sama/ })).toBeVisible()
    // Persist real-play evidence, which demo completion marks alone do not carry.
    if (account === 'new') {
      await page.addInitScript(() => {
        if (sessionStorage.getItem('chat-entry:seeded')) return
        const state = JSON.parse(localStorage.getItem('atum:v1')!)
        state.progress.lessons['f-u1-l4'].xpEarned = 30
        localStorage.setItem('atum:v1', JSON.stringify(state))
        sessionStorage.setItem('chat-entry:seeded', 'true')
      })
      await page.reload()
    }
    if (account === 'migrated') {
      await page.evaluate((oldLessons) => {
        const state = JSON.parse(localStorage.getItem('atum:v1') ?? '{}')
        const ago = Date.now() - 1000
        state.user.contentVersion = 9
        state.user.onboarding.startUnit = 'k1-u1'
        state.progress = {
          kana: state.progress.kana,
          lessons: {},
          units: {},
          placement: null,
          guestLessonUsed: false,
        }
        for (let u = 1; u <= 4; u++) {
          state.progress.units[`k1-u${u}`] = { status: 'completed' }
          for (let l = 1; l <= 4; l++)
            state.progress.lessons[`k1-u${u}-l${l}`] = {
              completedAt: ago,
              bestAccuracy: 0.9,
              timesCompleted: 1,
              sessionsDone: 3,
            }
        }
        for (const [id, list] of Object.entries(oldLessons as Record<string, string[]>))
          if (Number(id.slice(4, id.indexOf('-l'))) <= 4)
            for (const item of list)
              state.srs.items[item] ??= { lvl: 2, due: 1, ok: 3, ng: 0, last: ago }
        localStorage.setItem('atum:v1', JSON.stringify(state))
      }, map.oldLessons)
      await page.reload()
      await expect
        .poll(() =>
          page.evaluate(() => JSON.parse(localStorage.getItem('atum:v1')!).user.contentVersion),
        )
        .toBe(CURRICULUM_VERSION)
      // Migration alone must not unlock chat. Playing the current curriculum does.
      await expect(page.getByRole('button', { name: /^Ngobrol sama/ })).toHaveCount(0)
      await page.evaluate(() => {
        const state = JSON.parse(localStorage.getItem('atum:v1')!)
        state.progress.lessons['f-u1-l4'] = {
          completedAt: Date.now(),
          bestAccuracy: 1,
          timesCompleted: 1,
          sessionsDone: 3,
          xpEarned: 30,
        }
        localStorage.setItem('atum:v1', JSON.stringify(state))
      })
      await page.reload()
    }
    const chip = page.getByRole('button', { name: /^Ngobrol sama/ })
    for (const reload of [false, true]) {
      if (reload) await page.reload()
      await expect(chip).toBeVisible()
      await page.waitForTimeout(1500)
      await expect(page.getByRole('dialog')).toHaveCount(0)
    }
    await page.setViewportSize({ width: 360, height: 640 })
    expect(await chip.evaluate((el) => el.getBoundingClientRect().height)).toBeGreaterThanOrEqual(
      44,
    )
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true)
    await chip.tap()
    await expect(page).toHaveURL(/\/ngobrol$/)
  })
}

test('Home has no chat entry without eligible progress', async ({ page }) => {
  await applyPreset(page, /^Pelajar aktif/)
  await page.evaluate(() => {
    const state = JSON.parse(localStorage.getItem('atum:v1')!)
    state.progress.lessons = {}
    localStorage.setItem('atum:v1', JSON.stringify(state))
  })
  await page.reload()
  await expect(page.getByRole('button', { name: 'Ganti kota' })).toBeVisible()
  await page.waitForTimeout(1500)
  await expect(page.getByRole('button', { name: /^Ngobrol sama/ })).toHaveCount(0)
  await expect(page.getByRole('dialog')).toHaveCount(0)
})
