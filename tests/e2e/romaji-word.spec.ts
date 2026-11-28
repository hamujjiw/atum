import { expect, test } from './base'
import { readingLetters, romajiUnits } from '../../src/domain/readingLetters'
import type { Gloss } from '../../src/domain/hints'

test('romaji kana memisahkan ん sebelum vokal dan y, ReadingWord di pelajaran tanpa romaji', async ({
  page,
}) => {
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
  // Batas romaji (Keputusan bagian 1): di luar tahap kana ReadingWord hanya memberi furigana, tanpa romaji.
  await expect(page.locator('#word-regression rt')).toHaveText('ぱんや')
  await expect(page.locator('#word-regression [lang="ja-Latn"]')).toHaveCount(0)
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

// Tes 'Kata dan kartu pola menampilkan romaji utuh' dihapus: romaji tidak lagi tampil di Kata dan kartu pola
// (Batas romaji). Kebalikannya diperiksa aid-rules.spec.ts.
