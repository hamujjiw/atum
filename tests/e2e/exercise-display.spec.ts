import { expect, test } from './base.ts'
import items from '../../content/items.json' with { type: 'json' }
import stages from '../../content/stages.json' with { type: 'json' }
import type { Course } from '../../src/domain/content.ts'
import { accountState, seedAccount } from './accounts.ts'
import { playUntil } from './helpers.ts'

test.use({ viewport: { width: 375, height: 660 } })

for (const learned of [false, true]) {
  test(`kilat: ejaan ${learned ? 'kanji' : 'kana'} tanpa romaji dan furigana`, async ({
    page,
  }, info) => {
    const state = accountState('new')
    state.progress.units['h-u1'] = { status: 'completed' }
    state.user!.settings.romaji = 'always'
    state.user!.settings.furigana = 'always'
    const words = ['vocab:ima', 'vocab:nanji', 'vocab:han', 'vocab:gozen']
    for (const id of words) {
      const item = items.find((item) => item.id === id)!
      state.srs.items[id] = { lvl: 2, due: 0, ok: 1, ng: 0, last: Date.now() }
      if (learned)
        for (const char of item.jp)
          state.srs.items[`kanji:${char}`] = { lvl: 1, due: 0, ok: 1, ng: 0, last: Date.now() }
    }
    await seedAccount(page, state)
    await page.goto('/ulangan/kilat')
    await page.getByRole('button', { name: 'Mulai', exact: true }).click()
    await expect(page.getByText('Skor', { exact: false })).toBeVisible()
    for (let index = 0; index < 2; index++) {
      await expect(page.locator('[lang="ja-Latn"], ruby')).toHaveCount(0)
      const text = (await page.locator('[lang="ja"]').allTextContents()).join('')
      expect(text.length).toBeGreaterThan(0)
      expect(/\p{Script=Han}/u.test(text)).toBe(learned)
      if (index === 0)
        await page.screenshot({
          path: info.outputPath(`flash-${learned ? 'kanji' : 'kana'}-375x660.png`),
          animations: 'disabled',
        })
      if (index === 0) {
        const answers = page.getByRole('group', { name: 'Jawabanmu', exact: true })
        await answers.getByRole('button').first().click()
        await expect(
          answers.getByRole('button').filter({ has: page.locator('[lang="ja"]') }),
        ).toHaveCount(4)
      }
    }
  })
}

for (const romaji of [false, true]) {
  test(`kartu penjelasan: unit tanpa romaji tetap mengikuti pengaturan ${romaji}`, async ({
    page,
  }) => {
    const state = accountState('new')
    for (const stage of (stages as unknown as Course).stages) {
      if (stage.kanaGate) state.progress.units[stage.kanaGate] = { status: 'completed' }
      for (const unit of stage.units) {
        if (unit.id === 'h-u1') break
        state.progress.units[unit.id] = { status: 'completed' }
      }
      if (stage.units.some((unit) => unit.id === 'h-u1')) break
      if (stage.exam) state.progress.units[stage.exam.id] = { status: 'completed' }
    }
    state.user!.settings.arrivals = ['fukuoka', 'hiroshima']
    state.user!.settings.romaji = romaji ? 'always' : 'never'
    await seedAccount(page, state)
    await page.goto('/pelajaran/h-u1-l3')
    await expect(page.getByRole('heading', { name: 'N1からN2まで', exact: true })).toBeVisible()
    await page.locator('button[aria-haspopup="dialog"]').filter({ hasText: 'ぎんこう' }).click()
    await expect(page.locator('[lang="ja-Latn"]')).toHaveCount(romaji ? 1 : 0)
    if (romaji) await expect(page.getByRole('dialog').locator('[lang="ja-Latn"]')).toBeVisible()
  })
}

for (const learned of [false, true]) {
  test(`ejaan pelajaran: kanji ${learned ? 'dipelajari' : 'belum dipelajari'}, bantuan baca tidak ditumpuk`, async ({
    page,
  }, info) => {
    const state = accountState('new')
    for (const stage of (stages as unknown as Course).stages) {
      if (stage.kanaGate) state.progress.units[stage.kanaGate] = { status: 'completed' }
      for (const unit of stage.units) {
        if (unit.id === 'h-u5') break
        state.progress.units[unit.id] = { status: 'completed' }
      }
      if (stage.units.some((unit) => unit.id === 'h-u5')) break
      if (stage.exam) state.progress.units[stage.exam.id] = { status: 'completed' }
    }
    state.user!.settings.arrivals = ['fukuoka', 'hiroshima']
    state.user!.settings.romaji = true
    state.user!.settings.furigana = true
    if (learned)
      for (const item of items.filter((item) => item.type === 'kanji'))
        state.srs.items[item.id] = {
          lvl: 1,
          due: Date.now() + 86_400_000,
          ok: 0,
          ng: 0,
          last: Date.now(),
        }
    await seedAccount(page, state)
    await page.goto('/pelajaran/h-u5-l1')
    await expect(page.getByRole('button', { name: 'Keluar dari pelajaran' })).toBeVisible()
    let captured = false
    await playUntil(page, /Pelajaran selesai|Nilai sempurna/, async () => {
      await expect(page.locator('[lang="ja-Latn"], ruby')).toHaveCount(0)
      const word = page
        .locator('[data-word]')
        .filter({ hasText: learned ? /^(行きます|帰ります)$/ : /^(いきます|かえります)$/ })
        .first()
      if (!captured && (await word.isVisible())) {
        await page.screenshot({
          path: info.outputPath(`lesson-${learned ? 'taught-kanji' : 'untaught-kana'}-375x660.png`),
          animations: 'disabled',
        })
        captured = true
        const help = word.getByRole('button')
        if (await help.count()) {
          await help.click()
          await expect(page.getByRole('tooltip')).toBeVisible()
          if (learned)
            await expect(page.getByRole('tooltip').locator('[lang="ja"]')).toContainText(
              /いきます|かえります/,
            )
          await help.click()
        }
      }
      if (!learned)
        expect((await page.locator('[data-word]').allTextContents()).join('')).not.toMatch(
          /行きます|帰ります/,
        )
      return null
    })
    expect(captured).toBe(true)
    const saved = await page.evaluate(() => JSON.parse(localStorage.getItem('atum:v1')!))
    expect(saved.progress.lessons['h-u5-l1'].sessionsDone).toBe(1)
  })
}
