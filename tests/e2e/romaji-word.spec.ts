import { expect, test } from './base'
import { applyPreset } from './helpers'
import { readingLetters, romajiUnits } from '../../src/domain/readingLetters'
import type { Gloss } from '../../src/domain/hints'

test('romaji mengikuti kata, bukan kana atau bagian kanji', () => {
  const dictionary = new Map<string, Gloss>([
    ['広島', { romaji: 'hiroshima', kana: 'ひろしま', meaning: '' }],
    ['は', { romaji: 'wa', meaning: '' }],
    ['はじめて', { romaji: 'hajimete', meaning: '' }],
    ['なんです', { romaji: 'nandesu', meaning: '' }],
    ['か', { romaji: 'ka', meaning: '' }],
    ['インドネシア', { romaji: 'indoneshia', meaning: '' }],
  ])
  const units = (text: string) => readingLetters(text, dictionary, new Map()).flatMap(romajiUnits)
  expect(units('広島ははじめてなんですか').map((unit) => unit.romaji)).toEqual([
    'hiroshima',
    'wa',
    'hajimete',
    'nan',
    'desu',
    'ka',
  ])
  expect(units('インドネシア').map((unit) => unit.romaji)).toEqual(['indoneshia'])
  expect(units('')).toEqual([])
  expect(
    units('未知。')
      .map((unit) => unit.text)
      .join(''),
  ).toBe('未知。')
  expect(units('未知。').every((unit) => !unit.romaji)).toBe(true)
  expect(units('ちょっと').map((unit) => unit.romaji)).toEqual(['chotto'])
})

for (const legacy of [false, true])
  test(`Kata dan pelajaran menampilkan romaji utuh (${legacy ? 'migrasi' : 'demo baru'})`, async ({
    page,
  }) => {
    await applyPreset(page, /^Pelajar aktif/)
    await page.evaluate((legacy) => {
      const state = JSON.parse(localStorage.getItem('atum:v1') ?? 'null')
      if (legacy) state.user.contentVersion = 9
      state.user.settings.romaji = 'always'
      state.user.settings.romajiNotice = true
      localStorage.setItem('atum:v1', JSON.stringify(state))
    }, legacy)
    await page.goto('/kata')
    await expect(page.locator('rt').filter({ hasText: /^indoneshia$/ })).toBeVisible()
    await page.goto('/pelajaran/k2-u1-l2')
    await expect(page.locator('rt').filter({ hasText: /^hajimete$/ })).toBeVisible()
    await expect(
      page
        .locator('rt')
        .filter({ hasText: /^desu$/ })
        .first(),
    ).toBeVisible()
  })
