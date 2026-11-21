import { expect, test } from './base'
import { applyPreset } from './helpers'
import type { Page } from '@playwright/test'
import map from '../../content/migrations/fukuoka-v10.json' with { type: 'json' }
import items from '../../content/items.json' with { type: 'json' }

/**
 * Hotfix Fukuoka baru: (A) ajakan ngobrol tidak muncul hanya karena migrasi menandai pelajaran selesai,
 * (B) pelajaran yang belum dimainkan di kurikulum sekarang selalu mengenalkan butirnya, walau SRS sudah
 * berisi butir dari kurikulum lama.
 */
type Seed =
  | { kind: 'baru' }
  | { kind: 'migrasi'; legacyUnits: number }
  | { kind: 'srsPenuh'; played: string[] }

async function seed(page: Page, plan: Seed) {
  await applyPreset(page, /^Pelajar aktif/)
  await page.evaluate(
    ({ plan, oldLessons, allItems }) => {
      const state = JSON.parse(localStorage.getItem('atum:v1') ?? '{}')
      state.progress = {
        kana: state.progress.kana,
        lessons: {},
        units: {},
        placement: null,
        guestLessonUsed: false,
      }
      state.srs = { ...state.srs, items: {} }
      const ago = Date.now() - 1000
      const srsItem = { lvl: 2, due: 1, ok: 3, ng: 0, last: ago }
      if (plan.kind === 'migrasi') {
        state.user.contentVersion = 9
        state.user.onboarding = { ...state.user.onboarding, startUnit: 'k1-u1' }
        for (let u = 1; u <= plan.legacyUnits; u++) {
          state.progress.units[`k1-u${u}`] = { status: 'completed' }
          for (let l = 1; l <= 4; l++)
            state.progress.lessons[`k1-u${u}-l${l}`] = {
              completedAt: ago,
              bestAccuracy: 0.9,
              timesCompleted: 1,
              sessionsDone: 3,
            }
        }
        for (const [id, list] of Object.entries(oldLessons as Record<string, string[]>)) {
          const u = Number(id.slice(4, id.indexOf('-l')))
          if (u <= plan.legacyUnits) for (const item of list) state.srs.items[item] = srsItem
        }
      } else {
        state.user.contentVersion = 10
        if (plan.kind === 'srsPenuh') {
          for (const id of allItems as string[]) state.srs.items[id] = srsItem
          for (const lesson of plan.played) {
            state.progress.lessons[lesson] = {
              completedAt: ago,
              bestAccuracy: 0.9,
              timesCompleted: 1,
              sessionsDone: 3,
              xpEarned: 30,
            }
          }
        }
      }
      localStorage.setItem('atum:v1', JSON.stringify(state))
    },
    { plan, oldLessons: map.oldLessons, allItems: Object.keys(items) },
  )
}

const offer = (page: Page) => page.getByRole('button', { name: /^Ngobrol sama/ })

test('A: pengguna baru tidak mendapat ajakan ngobrol', async ({ page }) => {
  await seed(page, { kind: 'baru' })
  await page.goto('/belajar')
  await expect(page.getByRole('heading').first()).toBeVisible()
  await page.waitForTimeout(1500)
  await expect(offer(page)).toHaveCount(0)
})

for (const n of [4, 8]) {
  test(`A: progres Fukuoka lama (${n} unit) yang dimigrasi tidak mendapat ajakan ngobrol`, async ({
    page,
  }) => {
    await seed(page, { kind: 'migrasi', legacyUnits: n })
    await page.setViewportSize({ width: 375, height: 660 })
    await page.goto('/belajar')
    await expect(page.getByRole('heading').first()).toBeVisible()
    await page.waitForTimeout(1500)
    await expect(offer(page)).toHaveCount(0)
    await page.screenshot({ path: `/tmp/claude-0/peta-migrasi-${n}-375x660.png` })
    const lessons = await page.evaluate(() =>
      Object.entries(
        JSON.parse(localStorage.getItem('atum:v1') ?? '{}').progress.lessons as Record<
          string,
          { fromLegacy?: boolean }
        >,
      ).filter(([id]) => id.startsWith('f-u')),
    )
    expect(lessons.length).toBeGreaterThan(0)
    for (const [, lesson] of lessons) expect(lesson.fromLegacy).toBe(true)
  })
}

test('A: akun yang sudah dimigrasi sebelum penanda ada tetap tidak mendapat ajakan', async ({
  page,
}) => {
  await seed(page, { kind: 'migrasi', legacyUnits: 8 })
  // Simulasikan penyimpanan hasil migrasi lama: versi 10, entri pelajaran tanpa fromLegacy dan tanpa xpEarned.
  await page.goto('/belajar')
  await page.evaluate(() => {
    const state = JSON.parse(localStorage.getItem('atum:v1') ?? '{}')
    for (const lesson of Object.values(
      state.progress.lessons as Record<string, { fromLegacy?: boolean }>,
    ))
      delete lesson.fromLegacy
    localStorage.setItem('atum:v1', JSON.stringify(state))
  })
  await page.reload()
  await page.waitForTimeout(1500)
  await expect(offer(page)).toHaveCount(0)
})

test('A: ajakan ngobrol tetap muncul untuk unit yang benar-benar dimainkan sampai pelajaran terakhir', async ({
  page,
}) => {
  await seed(page, {
    kind: 'srsPenuh',
    played: ['f-u1-l1', 'f-u1-l2', 'f-u1-l3', 'f-u1-l4'],
  })
  await page.goto('/belajar')
  await expect(offer(page)).toBeVisible()
})

const units = Array.from({ length: 16 }, (_, index) => index + 1)

for (const kind of ['baru', 'srsPenuh'] as const) {
  test(`B: pelajaran pertama f-u1 sampai f-u16 mengenalkan butirnya (${kind})`, async ({
    page,
  }) => {
    for (const unit of units) {
      const played = units
        .filter((other) => other < unit)
        .flatMap((other) => [1, 2, 3, 4].map((lesson) => `f-u${other}-l${lesson}`))
      await seed(page, kind === 'baru' ? { kind } : { kind, played })
      await page.goto(`/pelajaran/f-u${unit}-l1`)
      const intro = page
        .getByText(/^(?:(?:Kata|Huruf) baru|Pola baru(?: · \d+ \/ \d+)?)$/i)
        .or(page.getByRole('button', { name: 'Oke, sudah kenal' }))
      await expect(intro.first(), `f-u${unit}-l1`).toBeVisible({ timeout: 8000 })
    }
  })
}

test('B: pengguna migrasi melihat pengenalan di pelajaran pertama f-u1', async ({ page }) => {
  await seed(page, { kind: 'migrasi', legacyUnits: 8 })
  await page.setViewportSize({ width: 375, height: 660 })
  await page.goto('/pelajaran/f-u1-l1')
  await expect(page.getByText(/^(Kata|Huruf) baru$/i).first()).toBeVisible()
  await page.waitForTimeout(1200)
  await page.screenshot({ path: '/tmp/claude-0/f-u1-l1-migrasi-375x660.png' })
})
