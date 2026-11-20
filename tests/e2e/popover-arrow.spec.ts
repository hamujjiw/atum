import { expect, test, type Page } from './base.ts'
import { applyPreset } from './helpers'

/**
 * Panah tooltip arti kata (Hint.module.css) dan arti ketuk surat: ujung panah di pusat kata yang diketuk
 * (selisih ≤ 2 px) walau gelembung digeser supaya tidak keluar layar, dan panah tidak keluar dari gelembung.
 */
const CONFIGS = [
  { w: 360, h: 640, dpr: 2, dark: false },
  { w: 375, h: 660, dpr: 3, dark: true },
  { w: 1280, h: 800, dpr: 2, dark: false },
]

interface Arrow {
  tipX: number
  wordX: number
  box: { left: number; right: number }
}

async function measure(page: Page, word: ReturnType<Page['locator']>, tip: string): Promise<Arrow> {
  return word.evaluate((node, sel) => {
    const pop =
      node.parentElement!.querySelector<HTMLElement>(sel) ??
      document.querySelector<HTMLElement>(sel)!
    const rect = pop.getBoundingClientRect()
    const left = parseFloat(getComputedStyle(pop, '::before').left)
    const margin = parseFloat(getComputedStyle(pop, '::before').marginLeft)
    const word = node.getBoundingClientRect()
    const border = parseFloat(getComputedStyle(pop).borderLeftWidth)
    return {
      tipX: rect.left + border + left + margin + 12,
      wordX: word.left + word.width / 2,
      box: { left: rect.left, right: rect.right },
    }
  }, tip)
}

for (const c of CONFIGS)
  test(`panah tooltip menunjuk pusat kata, ${c.w}x${c.h} DPR ${c.dpr} ${c.dark ? 'gelap' : 'terang'}`, async ({
    browser,
  }) => {
    test.setTimeout(240_000)
    const context = await browser.newContext({
      viewport: { width: c.w, height: c.h },
      deviceScaleFactor: c.dpr,
      colorScheme: c.dark ? 'dark' : 'light',
      reducedMotion: 'reduce',
      locale: 'id-ID',
    })
    await context.addInitScript(() => localStorage.setItem('atum:lang', 'id'))
    const page = await context.newPage()
    await applyPreset(page, /^Mulai Tahap 8/)
    let checked = 0
    for (const unit of ['f-u2', 'f-u8', 'u3']) {
      await page.goto(`/cerita/${unit}`)
      await page
        .getByRole('button', { name: 'Lihat artinya' })
        .click()
        .catch(() => undefined)
      const words = page.locator('button[aria-expanded]').filter({ hasText: /\S/ })
      const total = await words.count()
      for (let index = 0; index < total; index += 1) {
        const word = words.nth(index)
        if (!(await word.isVisible())) continue
        await word.click()
        await page.waitForTimeout(260)
        const arrow = await measure(page, word, '[role="tooltip"]')
        checked += 1
        expect(
          Math.abs(arrow.tipX - arrow.wordX),
          `ujung panah ${index} di ${unit}`,
        ).toBeLessThanOrEqual(2)
        expect(arrow.tipX).toBeGreaterThan(arrow.box.left + 8)
        expect(arrow.tipX).toBeLessThan(arrow.box.right - 8)
        if (process.env.SHOT && checked === 1)
          await page.screenshot({
            path: `${process.env.SHOT}/tip-${c.w}-${c.dpr}-${c.dark ? 'g' : 't'}.png`,
            clip: await word.evaluate((node) => {
              const r = node.getBoundingClientRect()
              const x = Math.max(0, r.left - 40)
              return {
                x,
                y: Math.max(0, r.top - 10),
                width: Math.min(innerWidth - x, 220),
                height: 120,
              }
            }),
          })
        await word.click()
      }
    }
    console.log(`panah ${c.w}: ${checked} kata`)
    expect(checked).toBeGreaterThan(5)
    await context.close()
  })
