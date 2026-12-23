import type { Page } from '@playwright/test'
import { expect, test } from './base.ts'
import { accountState, seedAccount } from './accounts.ts'
import { migrate } from '../../src/services/local/store.ts'
import items from '../../content/items.json' with { type: 'json' }

const NOW = Date.now()

async function openWithDue(page: Page, path: string) {
  const state = migrate(accountState('new'))
  state.srs.items = {}
  state.srs.words = Object.fromEntries(
    items
      .filter((item) => item.type === 'vocab' && item.meaning)
      .slice(0, 20)
      .map((item) => [item.id, { lvl: 2, due: NOW - 1000, last: NOW - 10_000, ok: 3, ng: 1 }]),
  )
  await seedAccount(page, state)
  await page.goto(path)
}

/** Catat setiap teks berbeda yang sempat dilukis di dalam `selector` sejak tautan diketuk. */
const recordTexts = (page: Page, selector: string, href: string | null, ms: number) =>
  page.evaluate(
    ([target, link, duration]) =>
      new Promise<string[]>((done) => {
        const seen = new Set<string>()
        const start = performance.now()
        if (link) document.querySelector<HTMLAnchorElement>(`a[href="${link}"]`)!.click()
        const look = () => {
          const text = document.querySelector<HTMLElement>(target)?.innerText.trim()
          if (text) seen.add(text)
          if (performance.now() - start > duration) done([...seen])
          else requestAnimationFrame(look)
        }
        look()
      }),
    [selector, href, ms] as const,
  )

test('Ulangan tidak sempat bilang "Semua beres" saat masih ada yang jatuh tempo', async ({
  page,
}) => {
  await openWithDue(page, '/kata')
  await expect(page.getByRole('heading', { name: 'Koleksi kata' })).toBeVisible()
  const texts = await recordTexts(page, 'main', '/ulangan', 1500)
  expect(texts.some((text) => text.includes('Mulai ulangan'))).toBe(true)
  expect(texts.filter((text) => text.includes('Semua beres'))).toEqual([])
})

test('Ulangan tidak berkedip saat jamnya diperbarui tiap menit', async ({ page }) => {
  await page.addInitScript(() => {
    const original = window.setInterval
    window.setInterval = ((handler: TimerHandler, ms?: number, ...rest: unknown[]) =>
      original(handler, ms === 60_000 ? 400 : ms, ...rest)) as typeof window.setInterval
  })
  await openWithDue(page, '/ulangan')
  await expect(page.getByRole('button', { name: 'Mulai ulangan' })).toBeVisible()
  await expect(page.locator('[data-pending]')).toHaveCount(0)
  const texts = await recordTexts(page, 'main section', null, 1800)
  expect(texts).toHaveLength(1)
})
