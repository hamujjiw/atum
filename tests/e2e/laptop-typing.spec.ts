import { isTypedCorrect } from '../../src/domain/answers.ts'
import { KANA_GROUPS, kanaQuestions } from '../../src/domain/kanaGate.ts'
import { toKana } from '../../src/domain/romaji.ts'
import { pendingKanaPreview } from '../../src/hooks/useKanaInput.ts'
import { accountState, seedAccount } from './accounts.ts'
import { expect, test } from './base.ts'

// Laporan 23 Desember 2026: "saya menggunakan laptop jadi tidak bisa menulis romaji".

test('huruf Latin lebar dari keyboard Jepang dibaca seperti huruf biasa', () => {
  expect(toKana('ｏｏｋｉｉ')).toBe('おおきい')
  expect(toKana('ＫＡＩＴＡＩ')).toBe('かいたい')
  expect(toKana('ｈｏｎ', { final: true })).toBe('ほん')
  expect(toKana('ｋｏ－ｈｉ－', { katakana: true })).toBe('コーヒー')
  expect(pendingKanaPreview('ｋａｉ')).toBe('かい')
  expect(pendingKanaPreview('おおｋ')).toBeNull()
  expect(
    isTypedCorrect(
      { id: 'q', type: 'L07', prompt: { id: 'ookii' }, accept: ['おおきい'], items: [] },
      'ｏｏｋｉｉ',
    ),
  ).toBe(true)
})

for (const locale of ['id', 'en'] as const) {
  test(`kursor lepas dari kolom: ketikan tetap masuk (${locale})`, async ({ page }, info) => {
    await page.setViewportSize({ width: 1366, height: 768 })
    await page.addInitScript((value) => localStorage.setItem('atum:lang', value), locale)
    const state = accountState('new')
    state.progress.kana = {
      version: 1,
      passed: { 'hira-marks': true, 'kata-basic': true, 'kata-marks': true },
      marksLesson: true,
    }
    await seedAccount(page, state)
    await page.goto('/persiapan-kana/tes')
    const next = page.getByRole('button', {
      name: locale === 'id' ? 'Lanjut' : 'Continue',
      exact: true,
    })
    await next.click()
    const input = page.getByRole('textbox')
    const questions = kanaQuestions([KANA_GROUPS.find(({ id }) => id === 'hira-basic')!])
    for (const question of questions) {
      if (question.kind === 'type') break
      const choices = page.getByRole('group').getByRole('button')
      await choices.nth(question.options.indexOf(question.answer)).click()
      await next.click()
    }
    await expect(input).toBeFocused()

    await page.keyboard.type('sa')
    await page.getByRole('button', { name: locale === 'id' ? 'Putar audio' : 'Play audio' }).click()
    await expect(input).not.toBeFocused()
    await page.keyboard.type('ku')
    await expect(input).toHaveValue('さく')
    await page.mouse.click(1300, 700)
    await expect(input).not.toBeFocused()
    await page.keyboard.type('ra')
    await expect(input).toHaveValue('さくら')
    await page.mouse.click(1300, 700)
    await page.keyboard.press('Backspace')
    await expect(input).toHaveValue('さく')

    // Pintasan browser dan lembar yang sedang terbuka tidak ikut mengisi jawaban.
    await page.mouse.click(1300, 700)
    await page.keyboard.press('Control+b')
    await expect(input).not.toBeFocused()

    await page.setViewportSize({ width: 375, height: 660 })
    await input.fill('')
    await page.screenshot({ animations: 'disabled', path: info.outputPath(`${locale}.png`) })
    expect(
      await page.evaluate(() => document.documentElement.scrollHeight - innerHeight),
    ).toBeLessThanOrEqual(1)
  })
}
