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
    expect(again[0]).toBeGreaterThan(0)
    await expect(page.locator('dialog[open] [class*=picture]')).toBeVisible()
    if (process.env.SHOT_DIR)
      await page.screenshot({ path: `${process.env.SHOT_DIR}/lembar-${script}.png` })
  })

test('tab Huruf: Latihan terbuka di tempat, lembar kanji dan menulisnya muat di 360 x 640', async ({
  page,
}) => {
  await page.setViewportSize({ width: 360, height: 640 })
  const state = accountState('new')
  state.auth.admin = true
  await seedAccount(page, state)
  await page.goto('/kana')
  await page.getByRole('radio', { name: 'Kanji', exact: true }).click()
  const practice = page.getByRole('button', { name: 'Latihan', exact: true })
  await expect(page.getByRole('button', { name: 'Kanji mirip', exact: true })).toHaveCount(0)
  await practice.click()
  await expect(practice).toHaveAttribute('aria-expanded', 'true')
  await expect(page.locator('dialog[open]')).toHaveCount(0)
  await expect(page.getByRole('button', { name: 'Kanji mirip', exact: true })).toBeVisible()
  await practice.click()
  await expect(page.getByRole('button', { name: 'Kanji mirip', exact: true })).toHaveCount(0)

  await page.getByRole('radio', { name: 'N4', exact: true }).click()
  const dialog = page.locator('dialog[open]')
  const overflow = () =>
    dialog.locator('[data-initial-focus]').evaluate((body) => body.scrollHeight - body.clientHeight)
  for (const glyph of ['祭', '館', '運']) {
    await page.getByRole('button', { name: new RegExp(`^${glyph},`) }).click()
    await expect(dialog.getByText('Dipakai di', { exact: true })).toBeVisible()
    expect(await overflow(), `${glyph}: lembar`).toBeLessThanOrEqual(0)
    await dialog.getByRole('button', { name: 'Coba tulis' }).click()
    await expect(dialog.getByRole('list', { name: 'Urutan goresan' })).toBeVisible()
    expect(await overflow(), `${glyph}: menulis`).toBeLessThanOrEqual(0)
    await page.keyboard.press('Escape')
    await expect(dialog).toHaveCount(0)
  }
})
