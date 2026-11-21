import { expect, test } from './base'
import { applyPreset } from './helpers'
import { readingLetters, romajiUnits } from '../../src/domain/readingLetters'
import type { Gloss } from '../../src/domain/hints'

test('ReadingWord tanpa romaji memisahkan ん sebelum vokal dan y', async ({ page }) => {
  const dictionary = new Map<string, Gloss>([
    ['パン屋', { romaji: '', kana: 'ぱんや', meaning: '' }],
  ])
  const show = (text: string) =>
    readingLetters(text, dictionary, new Map())
      .flatMap(romajiUnits)
      .map((unit) => unit.romaji)
  expect(show('パン屋')).toEqual(["pan'ya"])
  expect(show('しんあい')).toEqual(["shin'ai"])
  expect(show('にゃ')).toEqual(['nya'])
  await page.goto('/_soal?say=パン屋')
  await page.evaluate(async () => {
    const reactPath = '/node_modules/.vite/deps/react.js'
    const domPath = '/node_modules/.vite/deps/react-dom_client.js'
    const wordPath = '/src/components/exercises/HintText.tsx'
    const [{ default: React }, { default: ReactDOM }, { ReadingWord }] = await Promise.all([
      import(reactPath),
      import(domPath),
      import(wordPath),
    ])
    const host = document.createElement('div')
    host.id = 'word-regression'
    document.body.append(host)
    ReactDOM.createRoot(host).render(
      React.createElement(ReadingWord, {
        text: 'パン屋',
        kana: 'ぱんや',
      }),
    )
  })
  await expect(page.locator('#word-regression rt')).toHaveText("pan'ya")
})

test('soal baca お金 tidak menampilkan bantuan bacaan', async ({ page }) => {
  await page.goto('/_soal?say=お金')
  await page.evaluate(async () => {
    const reactPath = '/node_modules/.vite/deps/react.js'
    const domPath = '/node_modules/.vite/deps/react-dom_client.js'
    const exercisePath = '/src/components/exercises/ChoiceExercise.tsx'
    const aidPath = '/src/hooks/useReadingAid.ts'
    const [{ default: React }, { default: ReactDOM }, { ChoiceExercise }, aid] = await Promise.all([
      import(reactPath),
      import(domPath),
      import(exercisePath),
      import(aidPath),
    ])
    const host = document.createElement('div')
    host.id = 'reading-regression'
    document.body.append(host)
    ReactDOM.createRoot(host).render(
      React.createElement(
        aid.AidContext,
        { value: aid.EXERCISE_AID },
        React.createElement(ChoiceExercise, {
          question: {
            id: 'reading-money',
            type: 'L04',
            reading: true,
            prompt: { id: 'uang', jp: 'お金' },
            choices: ['おかね', 'やま', 'かわ'],
            answer: 'おかね',
            items: [],
          },
          checked: false,
          selected: null,
          onSelect: () => {},
          autoAudio: false,
        }),
      ),
    )
  })
  await expect(page.locator('#reading-regression').getByText('お金', { exact: true })).toBeVisible()
  await expect(page.locator('#reading-regression ruby, #reading-regression rt')).toHaveCount(0)
})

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
  test(`Kata dan kartu pola menampilkan romaji utuh (${legacy ? 'migrasi' : 'demo baru'})`, async ({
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
    // Satu contoh per langkah; bacaan lengkap baru dibuka saat kalimat diketuk.
    for (const reading of ['dokohe iku ndesuka.', 'hai, hajimete nandesu.']) {
      await expect(page.locator('p[lang="ja-Latn"]:visible')).toHaveCount(0)
      await page.getByRole('button', { name: /^Petunjuk:/ }).click()
      const sheet = page.getByRole('dialog', { name: 'Petunjuk', exact: true })
      await expect(sheet.locator('p[lang="ja-Latn"]')).toHaveText(reading)
      await sheet.getByRole('button', { name: 'Tutup', exact: true }).click()
      await expect(sheet).not.toBeVisible()
      await page.getByRole('button', { name: 'Lanjut', exact: true }).click()
    }
  })
