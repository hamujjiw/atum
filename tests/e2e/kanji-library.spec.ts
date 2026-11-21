import { expect, test, type Page, type TestInfo } from './base.ts'
import items from '../../content/items.json' with { type: 'json' }
import { applyPreset, settled } from './helpers.ts'

test.use({ viewport: { width: 375, height: 660 } })

async function capture(page: Page, info: TestInfo, name: string) {
  await expect(page.locator('[lang="ja-Latn"]')).toHaveCount(0)
  await page.screenshot({ path: info.outputPath(`${name}-375x660.png`), animations: 'disabled' })
}

async function sessionScreens(page: Page, info: TestInfo, mode: string, captured: Set<string>) {
  const take = async (name: string) => {
    if (captured.has(name)) return
    await capture(page, info, name)
    captured.add(name)
  }
  for (let step = 0; step < 200; step++) {
    await settled(page)
    if (
      await page
        .getByRole('heading', { name: /Kanji baru dipelajari|Latihan selesai|Nilai sempurna/ })
        .isVisible()
    )
      return
    const gotIt = page.getByRole('button', { name: 'Oke, sudah kenal', exact: true })
    if (await gotIt.isVisible()) {
      const kanji = await page.getByText('Kanji baru', { exact: true }).isVisible()
      await take(kanji ? 'kanji-intro' : 'carrier-intro')
      await expect(page.getByText('Bacaan on')).toHaveCount(0)
      await gotIt.click()
      continue
    }
    const next = page.getByRole('button', { name: 'Lanjut', exact: true })
    if (await next.isVisible()) {
      await take(`${mode}-feedback`)
      await next.click()
      continue
    }
    const canvas = page.locator('svg[aria-label^="Area menulis"]')
    if (await canvas.count()) {
      const guided = await page.getByRole('heading', { name: 'Tulis huruf ini' }).isVisible()
      await expect(page.locator('[class*="traceHelp"]')).toHaveCount(0)
      await take(guided ? 'L08-guided' : 'L08-memory')
      if (!guided) {
        const prompt = page.locator('[class*="traceMemoryHead"]')
        await expect(prompt).toHaveCSS('text-align', 'center')
        await expect
          .poll(async () => {
            const box = await prompt.boundingBox()
            return Math.abs(box!.x + box!.width / 2 - 375 / 2)
          })
          .toBeLessThan(2)
      }
      await page
        .getByRole('button', { name: 'Lewati, tidak bisa menulis sekarang', exact: true })
        .click()
      continue
    }
    const choices = page.getByRole('group', { name: 'Jawabanmu', exact: true }).getByRole('button')
    if (await choices.count()) {
      const heading = await page.locator('h1').innerText()
      const names: Record<string, string> = {
        'Apa artinya?': 'carrier-question',
        'Apa arti kanji ini?': 'L03-kanji',
        'Apa arti kata ini?': 'L03-word',
        'Pilih kanjinya': 'L04-kanji',
        'Pilih cara bacanya': 'L04-reading',
        'Papan ini artinya apa?': 'L03-sign',
      }
      await take(names[heading] ?? `${mode}-choice`)
      await choices.first().click()
      await page.getByRole('button', { name: 'Periksa', exact: true }).click()
      continue
    }
    const left = page.locator('[class*="matchTile"][lang="ja"]:not([disabled])')
    if (await left.count()) {
      await expect(page.getByText('Ketuk pasangan yang cocok.')).toHaveCount(0)
      await take('L05-match')
      const jp = await left.first().innerText()
      const meaning = items.find((item) => item.type === 'kanji' && item.jp === jp)?.meaning
      expect(meaning).toBeTruthy()
      await left.first().click()
      await page
        .locator('[class*="matchTile"]:not([lang]):not([disabled])')
        .filter({ hasText: new RegExp(`^${meaning!.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}$`) })
        .click()
      continue
    }
    const bank = page.getByRole('group', { name: 'Potongan kata' })
    if (await bank.count()) {
      await take('L06-build')
      await bank.getByRole('button').first().click()
      await page.getByRole('button', { name: 'Periksa', exact: true }).click()
      continue
    }
    await page.waitForTimeout(100)
  }
  throw new Error(`Sesi ${mode} tidak selesai`)
}

test('pustaka dan semua bentuk latihan kanji ringkas, tanpa romaji', async ({ page }, info) => {
  test.setTimeout(180_000)
  await applyPreset(page, /^Mulai kanji/)
  await page.goto('/kana')
  await page.getByRole('radio', { name: 'Kanji', exact: true }).click()
  await expect(page.getByText('0 / 54 · 0 dikuasai', { exact: true })).toBeVisible()
  await capture(page, info, 'library')
  await page.getByRole('button', { name: /^人,/ }).click()
  await expect(page.getByRole('dialog')).toBeVisible()
  expect(
    await page
      .locator('[class*="sheetKana"]')
      .evaluate((glyph) => parseFloat(getComputedStyle(glyph).fontSize)),
  ).toBeGreaterThanOrEqual(40)
  await capture(page, info, 'detail')
  await page.keyboard.press('Escape')
  await page.getByRole('button', { name: /^Pelajari 2 kanji/ }).click()
  const captured = new Set<string>()
  await sessionScreens(page, info, 'learn', captured)
  await page.evaluate(
    (ids) => {
      const state = JSON.parse(localStorage.getItem('atum:v1') ?? '{}')
      for (const id of ids) state.srs.items[id] = { lvl: 1, due: 0, ok: 0, ng: 0, last: 0 }
      localStorage.setItem('atum:v1', JSON.stringify(state))
    },
    items.filter((item) => item.type === 'kanji').map((item) => item.id),
  )
  await page.goto('/latihan-kana/kanji')
  await sessionScreens(page, info, 'practice', captured)
  expect([...captured]).toEqual(
    expect.arrayContaining([
      'carrier-intro',
      'kanji-intro',
      'carrier-question',
      'L03-kanji',
      'L03-word',
      'L04-kanji',
      'L04-reading',
      'L05-match',
      'L06-build',
      'L08-guided',
      'L08-memory',
      'L03-sign',
    ]),
  )
})
