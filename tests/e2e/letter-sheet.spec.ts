import fs from 'node:fs'
import { itemSound } from '../../src/domain/itemSound.ts'
import { kanjiGlyphReading } from '../../src/domain/kanjiGlyph.ts'
import { isOneMora, voiceKey } from '../../src/domain/voice.ts'
import type { Item } from '../../src/domain/content.ts'
import { test, expect } from './base.ts'
import { accountState, seedAccount } from './accounts.ts'

const items = JSON.parse(fs.readFileSync('content/items.json', 'utf8')) as Item[]
const clips = JSON.parse(fs.readFileSync('src/assets/voice/index.json', 'utf8')).clips as object

test('bunyi kanji sama dengan bacaan yang tampil dan punya rekaman', () => {
  const kanji = items.filter((item) => item.type === 'kanji')
  expect(kanji.length).toBeGreaterThan(1000)
  for (const item of kanji) {
    const { text, speaker } = itemSound(item)
    expect(text, item.jp).toBe(kanjiGlyphReading(item))
    expect(speaker, item.jp).toBe(isOneMora(text) ? 'kana' : undefined)
    expect(clips, `${item.jp} ${text}`).toHaveProperty([voiceKey(text, false, speaker)])
    expect(clips, `${item.jp} ${text} pelan`).toHaveProperty([voiceKey(text, true, speaker)])
    for (const word of item.words ?? []) expect(voiceKey(word.kana)).not.toContain('・')
  }
})

for (const script of ['kana', 'kanji'] as const)
  test(`lembar ${script} terbuka utuh, cara ingat tidak menyusul`, async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 })
    const state = accountState('new')
    state.auth.admin = true
    await seedAccount(page, state)
    await page.route(/(hints|strokes)[^/]*\.json/, async (route) => {
      await new Promise((resolve) => setTimeout(resolve, 250))
      await route.continue()
    })
    await page.goto('/kana')
    if (script === 'kanji')
      await page
        .getByRole('radio', { name: /kanji/i })
        .or(page.getByRole('tab', { name: /kanji/i }))
        .or(page.getByRole('button', { name: /^kanji$/i }))
        .first()
        .click()
    const cell =
      script === 'kana'
        ? page.locator('button:has([lang=ja])').filter({ hasText: 'あ' }).first()
        : page.getByRole('button', { name: /^七/ }).first()
    await expect(cell).toBeVisible()
    await page.evaluate(() => {
      const seen: number[] = []
      ;(window as unknown as { seen: number[] }).seen = seen
      const watch = () => {
        const sheet = document.querySelector('dialog[open]')
        if (sheet?.textContent) seen.push(sheet.querySelectorAll('svg[viewBox*="109"]').length)
        requestAnimationFrame(watch)
      }
      watch()
    })
    const frames = async () => {
      await page.evaluate(() => (window as unknown as { seen: number[] }).seen.splice(0))
      await cell.click()
      await expect(page.locator('dialog[open]')).toBeVisible()
      await page.waitForTimeout(700)
      const seen = await page.evaluate(() => (window as unknown as { seen: number[] }).seen)
      return [...new Set(seen)]
    }
    // Langsung diketuk: isinya boleh tanpa cara ingat kalau datanya lambat, tapi tidak berubah setelah terbuka.
    expect(await frames()).toHaveLength(1)
    await page.keyboard.press('Escape')
    await expect(page.locator('dialog[open]')).toHaveCount(0)
    await page.waitForLoadState('networkidle')
    const again = await frames()
    expect(again).toHaveLength(1)
    expect(again[0]).toBeGreaterThan(1)
    await expect(page.locator('dialog[open] [class*=picture]')).toBeVisible()
    if (process.env.SHOT_DIR)
      await page.screenshot({ path: `${process.env.SHOT_DIR}/lembar-${script}.png` })
  })
