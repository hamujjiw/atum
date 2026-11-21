import { readFileSync } from 'node:fs'
import { expect, test, type Page } from './base.ts'
import { applyPreset, playUntil } from './helpers.ts'

async function seed(page: Page, account: 'new' | 'migrated', today: number) {
  await applyPreset(page, /^Siap ujian tahap/)
  await page.evaluate(
    ({ account, today }) => {
      const state = JSON.parse(localStorage.getItem('atum:v1') ?? '{}')
      const day = new Date().toLocaleDateString('sv-SE')
      state.progress.units = {}
      state.progress.lessons = {}
      state.user.history = {}
      state.user.onboarding.dailyGoal = 1
      state.user.closet = {
        owned: {},
        spent: 0,
        bonus: 0,
        legacy: 0,
        earned: today,
        claims: {},
        migrated: account === 'migrated' ? 3 : 4,
        today: { d: day, n: today },
      }
      if (account === 'migrated') {
        state.user.contentVersion = 9
        for (let unit = 1; unit <= 4; unit += 1) {
          state.progress.units[`k1-u${unit}`] = { status: 'completed' }
          for (let lesson = 1; lesson <= 4; lesson += 1)
            state.progress.lessons[`k1-u${unit}-l${lesson}`] = {
              completedAt: 1,
              bestAccuracy: 1,
              timesCompleted: 1,
              sessionsDone: 3,
            }
        }
      }
      localStorage.setItem('atum:v1', JSON.stringify(state))
    },
    { account, today },
  )
  await page.addInitScript(() => {
    const widths: string[] = []
    Object.assign(window, { dailyWidths: widths })
    new MutationObserver(() => {
      const bar = document.querySelector<HTMLElement>('[data-koban-daily] i')
      if (bar && widths.at(-1) !== bar.style.width) widths.push(bar.style.width)
    }).observe(document, {
      subtree: true,
      childList: true,
      attributes: true,
      attributeFilter: ['style'],
    })
  })
}

const widths = (page: Page) =>
  page.evaluate(() => (window as unknown as { dailyWidths: string[] }).dailyWidths)

for (const account of ['new', 'migrated'] as const) {
  for (const before of [15, 13]) {
    test(`${account}: exam at ${before}/15 only adds the capped daily reward to the bar`, async ({
      page,
    }, info) => {
      await page.setViewportSize({ width: 390, height: 844 })
      await seed(page, account, before)
      const exam = JSON.parse(readFileSync('content/exams/tahap-1-ujian.json', 'utf8'))
      exam.questions = [
        {
          id: 'daily-cap-exam',
          items: ['vocab:hon'],
          type: 'L09',
          prompt: { before: 'これは', after: 'です' },
          choices: ['ほん'],
          answer: 'ほん',
        },
      ]
      await page.route('**/content/exams/tahap-1-ujian.json*', (route) =>
        route.fulfill({
          contentType: 'application/javascript',
          body: `export default ${JSON.stringify(exam)}`,
        }),
      )
      await page.goto('/ujian-tahap/1')
      await playUntil(page, /Tahap 1 selesai/)
      const dailyGained = 15 - before
      await expect(page.getByText(`+${30 + dailyGained} koban`, { exact: true })).toBeVisible()
      await expect(page.getByText('Pencapaian: +30 koban', { exact: true })).toBeVisible()
      await expect(page.getByText('15/15 koban hari ini', { exact: true })).toBeVisible()
      const daily = page.locator('[data-koban-daily]')
      await expect(daily).toHaveAttribute('data-koban-daily', dailyGained ? 'play' : 'still')
      if (!dailyGained)
        expect(await daily.evaluate((el) => el.getAnimations({ subtree: true }).length)).toBe(0)
      await page.waitForTimeout(2700)
      const seen = await widths(page)
      expect(parseFloat(seen[0])).toBeCloseTo((before / 15) * 100, 3)
      expect(seen.at(-1)).toBe('100%')
      expect(seen.every((width) => parseFloat(width) >= (before / 15) * 100 - 0.001)).toBe(true)
      if (!dailyGained) expect(seen).toEqual(['100%'])
      const saved = await page.evaluate(() => JSON.parse(localStorage.getItem('atum:v1') ?? '{}'))
      expect(saved.user.closet.today.n).toBe(15)
      expect(saved.user.closet.earned).toBe(
        (account === 'migrated' ? 0 : before) + 30 + dailyGained,
      )
      expect(saved.user.closet.migrated).toBe(4)
      if (account === 'migrated') {
        expect(saved.user.contentVersion).toBeGreaterThanOrEqual(10)
        expect(saved.progress.lessons['k1-u1-l1']).toBeUndefined()
        expect(
          Object.values(saved.progress.lessons).some(
            (p) => (p as { fromLegacy?: boolean }).fromLegacy,
          ),
        ).toBe(true)
      }
      if (before === 15)
        await page.screenshot({
          path: info.outputPath(`${info.project.name || info.title}-${account}-exam-full.png`),
        })
    })
  }
}
