import { readFileSync } from 'node:fs'
import { expect, test, type Page } from './base.ts'
import { applyPreset, playUntil } from './helpers.ts'

async function seed(page: Page, today: number) {
  await applyPreset(page, /^Siap ujian tahap/)
  await page.evaluate(
    ({ today }) => {
      const state = JSON.parse(localStorage.getItem('atum:v1') ?? '{}')
      const day = new Date().toLocaleDateString('sv-SE')
      delete state.progress.units['tahap-1-ujian']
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
        migrated: 4,
        today: { d: day, n: today },
      }
      localStorage.setItem('atum:v1', JSON.stringify(state))
    },
    { today },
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

// Akun lama versi 9 kini di-reset total (c76f7a7, reset.spec.ts), jadi tidak ada lagi varian akun migrasi.
for (const account of ['new'] as const) {
  for (const before of [15, 13]) {
    test(`${account}: exam at ${before}/15 only adds the capped daily reward to the bar`, async ({
      page,
    }, info) => {
      await page.setViewportSize({ width: 390, height: 844 })
      await seed(page, before)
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
      // Ringkasan bertahap (Keputusan bagian 1): koban ada di langkah terakhir, sesudah nilai, kemampuan, dan streak.
      const total = page.getByText(`+${30 + dailyGained} koban`, { exact: true })
      // Lencana baru punya layar sendiri di ringkasan (ed946140), jadi langkahnya bisa lebih dari empat.
      for (let step = 0; step < 6 && !(await total.isVisible()); step += 1) {
        await page.getByRole('button', { name: 'Lanjut', exact: true }).click()
        await page.waitForTimeout(400)
      }
      await expect(total).toBeVisible()
      // Teks ringkasnya "30 bonus" (804ca9f), dan hanya tampil kalau ada koban harian baru (di 15/15 totalnya
      // sudah sama dengan bonus); labelnya tetap menyebut pencapaian.
      await expect(page.getByLabel('Pencapaian: +30 koban', { exact: true })).toHaveCount(
        dailyGained ? 1 : 0,
      )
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
      expect(saved.user.closet.earned).toBe(before + 30 + dailyGained)
      expect(saved.user.closet.migrated).toBe(4)
      if (before === 15)
        await page.screenshot({
          path: info.outputPath(`${info.project.name || info.title}-${account}-exam-full.png`),
        })
    })
  }
}
