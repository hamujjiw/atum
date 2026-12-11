import { accountState, seedAccount } from './accounts.ts'
import { expect, test } from './base.ts'

for (const account of ['new', 'migrated'] as const) {
  for (const width of [360, 375, 1440]) {
    test(`Copy stays compact and words stay whole: ${account}, ${width}`, async ({ page }) => {
      await page.setViewportSize({ width, height: width < 1024 ? 660 : 900 })
      const state = accountState(account)
      state.user!.settings.romaji = 'always'
      await seedAccount(page, state)
      await page.goto('/kata')
      await page.getByRole('button', { name: /^Lihat \d+ Paw berikutnya$/ }).click()
      await page.evaluate(() => document.fonts.ready)

      const words = page.locator('button[aria-label] > [lang="ja"]')
      expect(await words.count()).toBeGreaterThan(300)
      const brokenWords = await words.evaluateAll((words) => {
        const failures: string[] = []
        for (const word of words) {
          const tile = word.parentElement!.getBoundingClientRect()
          const baseline: number[] = []
          const walker = document.createTreeWalker(word, NodeFilter.SHOW_TEXT)
          while (walker.nextNode()) {
            const node = walker.currentNode
            if (!node.textContent?.trim()) continue
            const range = document.createRange()
            range.selectNodeContents(node)
            const rects = [...range.getClientRects()]
            if (!node.parentElement?.closest('rt'))
              baseline.push(...rects.map((rect) => rect.bottom))
            if (
              rects.some((rect) => rect.left < tile.left - 1 || rect.right > tile.right + 1) ||
              (rects.length > 1 && rects.some((rect) => Math.abs(rect.y - rects[0]!.y) > 1))
            )
              failures.push(`${word.textContent}: clipped or split text`)
          }
          if (Math.max(...baseline) - Math.min(...baseline) > 2)
            failures.push(`${word.textContent}: Japanese wraps`)
        }
        return failures
      })
      expect(brokenWords).toEqual([])
      await page
        .getByRole('button', { name: /^インドネシア,/ })
        .first()
        .click()
      await expect(page.getByRole('dialog').getByRole('button', { name: 'Dengar' })).toBeVisible()
      await page.keyboard.press('Escape')
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(
        width,
      )

      await page.clock.install({ time: new Date('2026-11-21T12:00:00') })
      await page.goto('/profil')
      const main = page.getByRole('main')
      await expect(main.getByText('konnichiwa', { exact: true })).toHaveCount(0)
      const greeting = main.getByText('Selamat siang!', { exact: true })
      await expect(greeting).toBeVisible()
      const boxes = await greeting.evaluate((element) => {
        const range = document.createRange()
        range.selectNodeContents(element)
        const rects = [...range.getClientRects()]
        const parent = element.parentElement!.getBoundingClientRect()
        return {
          lines: new Set(rects.map((rect) => Math.round(rect.y))).size,
          contained: rects.every(
            (rect) => rect.left >= parent.left - 1 && rect.right <= parent.right + 1,
          ),
        }
      })
      expect(boxes).toEqual({ lines: 1, contained: true })
      await expect(main.getByRole('button', { name: /^[\d.]+ Hari beruntun$/ })).toBeVisible()
      await expect(main.getByRole('img', { name: /^[\d.]+ Total XP$/ })).toBeVisible()
      for (const label of ['Hari beruntun', 'Total XP']) {
        await expect(main.getByText(label, { exact: true })).toHaveCount(0)
      }
      const learned = main.locator('dl[aria-label="Sudah dipelajari"]')
      for (const label of ['Paw selesai', 'Kata', 'Kanji']) {
        const stat = learned.locator('div').filter({ has: page.getByText(label, { exact: true }) })
        await expect(stat.getByText(label, { exact: true })).toBeVisible()
        await expect(stat.locator('dd')).toHaveText(/^[\d.]+$/)
      }
      await expect(main.getByText(/^Paket fokus ·|^Target normal$/)).toHaveCount(0)
      await expect(main.getByText(/^Semua unit selesai sekitar/)).toHaveCount(0)
      await expect(page.getByRole('heading', { name: 'Target hari ini', exact: true })).toHaveCount(
        1,
      )
      const journey = main.getByRole('region', { name: 'Perjalanan belajar' })
      await expect(journey.getByRole('progressbar')).toHaveCount(1)
      await expect(journey.getByRole('progressbar', { name: /^N5 · \d+%$/ })).toBeVisible()
      await expect(journey.getByRole('heading', { name: 'N5', exact: true })).toBeVisible()
      await expect(main.getByRole('button', { name: 'Buat akun', exact: true })).toBeVisible()
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(
        width,
      )
      if (width >= 1024) {
        await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight))
        const border = await main.evaluate((element) => {
          const column = element.parentElement!.parentElement!.getBoundingClientRect()
          const frame = element.parentElement!.parentElement!
          return {
            width: Number.parseFloat(getComputedStyle(frame).borderLeftWidth),
            bottom: column.bottom,
            contentBottom: element.getBoundingClientRect().bottom,
          }
        })
        expect(border.width).toBe(2)
        expect(border.bottom).toBeGreaterThanOrEqual(border.contentBottom)
        await expect(page.getByRole('link', { name: 'Pengaturan', exact: true })).toBeInViewport()
      }
    })
  }
}
