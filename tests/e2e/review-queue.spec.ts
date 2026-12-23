import { expect, test } from './base.ts'
import { readFileSync } from 'node:fs'
import { accountState, seedAccount, type Account } from './accounts.ts'
import { migrate } from '../../src/services/local/store.ts'
import items from '../../content/items.json' with { type: 'json' }
import type { Item } from '../../src/domain/content.ts'
import { isTypedCorrect } from '../../src/domain/answers.ts'
import { buildPractice } from '../../src/domain/practice.ts'
import { buildReviewQuestions, distractors } from '../../src/domain/reviewQuestions.ts'
import { pawWords, pawWordId } from '../../src/domain/paw01.ts'

test('saved words review with L07 when distractors are sparse, without untaught distractors', () => {
  const due = { lvl: 1, due: 1, ok: 0, ng: 0, last: 1 }
  const n3Word: Item = {
    id: 'vocab:paw-97:shain',
    type: 'vocab',
    jp: 'しゃいん',
    audioText: 'しゃいん',
    kanji: '社員',
    meaning: 'karyawan perusahaan',
  }
  const amerika = items.find(({ id }) => id === 'vocab:amerika') as Item
  const koohii = items.find(({ id }) => id === 'vocab:koohii') as Item
  const keshigomu = items.find(({ id }) => id === 'vocab:keshigomu') as Item
  const ohayou = items.find(({ id }) => id === 'vocab:ohayou') as Item
  const konnichiwa = items.find(({ id }) => id === 'vocab:konnichiwa') as Item
  const konbanwa = items.find(({ id }) => id === 'vocab:konbanwa') as Item
  const dictionary = Object.fromEntries(
    [n3Word, amerika, koohii, keshigomu, ohayou, konnichiwa, konbanwa].map((item) => [
      item.id,
      item,
    ]),
  )

  // 1 kata tersimpan dari Latsol pada akun baru (level 1 & level 2): langsung jadi soal ketik L07.
  for (const lvl of [1, 2]) {
    const qs = buildReviewQuestions(
      [n3Word.id],
      { [n3Word.id]: { ...due, lvl, savedFrom: 'latsol' } },
      dictionary,
      () => true,
    )
    expect(qs).toHaveLength(1)
    const q = qs[0]!
    expect(q.type).toBe('L07')
    if (q.type !== 'L07') throw new Error('Expected L07')
    expect(q.prompt.id).toBe(n3Word.meaning)
    expect(q.items).toEqual([n3Word.id])
    expect(q.scriptInsensitive).toBe(true)
    expect(isTypedCorrect(q, 'shain')).toBe(true)
    expect(isTypedCorrect(q, 'しゃいん')).toBe(true)
    expect(isTypedCorrect(q, '社員')).toBe(true)
    expect(isTypedCorrect(q, 'せんせい')).toBe(false)
  }

  // Kata tersimpan dari surat (katakana, bunyi panjang ー, dan kana campuran) juga bekerja pada semua level.
  for (const [word, romaji] of [
    [amerika, 'amerika'],
    [koohii, 'koohii'],
    [keshigomu, 'keshigomu'],
  ] as const) {
    for (const lvl of [1, 2, 3]) {
      const qs = buildReviewQuestions(
        [word.id],
        { [word.id]: { ...due, lvl, savedFrom: 'letter' } },
        dictionary,
        () => true,
      )
      expect(qs, `${word.id} lvl ${lvl}`).toHaveLength(1)
      const q = qs[0]!
      expect(q.type).toBe('L07')
      if (q.type !== 'L07') throw new Error('Expected L07')
      expect(isTypedCorrect(q, romaji), `${word.id} romaji`).toBe(true)
      expect(isTypedCorrect(q, word.jp), `${word.id} jp`).toBe(true)
    }
  }

  // 2 kata tersimpan (pengecoh masih < 3): keduanya mendapat soal L07 tanpa pengecoh asing.
  const twoSaved = buildReviewQuestions(
    [n3Word.id, amerika.id],
    {
      [n3Word.id]: { ...due, savedFrom: 'latsol' },
      [amerika.id]: { ...due, savedFrom: 'letter' },
    },
    dictionary,
  )
  expect(twoSaved).toHaveLength(2)
  expect(twoSaved.every((q) => q.type === 'L07')).toBe(true)

  // Begitu ada >= 3 kata lain dengan arti berbeda, kata tersimpan level 1 memakai pilihan ganda L03 biasa.
  const fullPoolSrs = {
    [n3Word.id]: { ...due, savedFrom: 'latsol' as const },
    [ohayou.id]: { ...due },
    [konnichiwa.id]: { ...due },
    [konbanwa.id]: { ...due },
  }
  const withChoices = buildReviewQuestions([n3Word.id], fullPoolSrs, dictionary)
  expect(withChoices).toHaveLength(1)
  const choiceQ = withChoices[0]!
  expect(choiceQ.type).toBe('L03')
  if (choiceQ.type !== 'L03') throw new Error('Expected L03')
  expect(choiceQ.choices.sort()).toEqual(
    [n3Word.meaning, ohayou.meaning, konnichiwa.meaning, konbanwa.meaning].sort(),
  )

  // Kata biasa (tanpa savedFrom) dengan pengecoh < 3 tetap tidak menghasilkan soal.
  expect(buildReviewQuestions([ohayou.id], { [ohayou.id]: due }, dictionary)).toEqual([])
  expect(
    buildReviewQuestions([ohayou.id], { [ohayou.id]: { ...due, lvl: 2 } }, dictionary),
  ).toEqual([])
})

test('overlapping course and Paw vocabulary cannot make ambiguous choices or pairs', () => {
  const courseWord = items.find(({ id }) => id === 'vocab:gakusei') as Item
  const student = pawWords.student!
  const pawWord = {
    ...courseWord,
    id: pawWordId('student'),
    jp: student.jp,
    meaning: student.meaning.id,
  }
  expect(courseWord.jp).toBe(pawWord.jp)
  expect(courseWord.meaning).not.toBe(pawWord.meaning)
  const otherWords = ['vocab:ohayou', 'vocab:konnichiwa', 'vocab:konbanwa'].map(
    (id) => items.find((item) => item.id === id) as Item,
  )
  const words = [courseWord, pawWord, ...otherWords]
  const learned = new Set(words.map(({ id }) => id))
  expect(distractors(words, courseWord, learned, (item) => item.meaning ?? '').sort()).toEqual(
    otherWords.map((item) => item.meaning).sort(),
  )
  const dictionary = Object.fromEntries(words.map((item) => [item.id, item]))
  const srs = Object.fromEntries(
    words.map(({ id }) => [id, { lvl: 1, due: 1, last: 1, ok: 1, ng: 0 }]),
  )
  const rounds = buildPractice('pairs', srs, dictionary, 2)
  expect(rounds).toHaveLength(1)
  const round = rounds[0]
  expect(round?.type).toBe('L05')
  if (round?.type !== 'L05') throw new Error('Expected a matching round')
  expect(round.pairs.map(([jp]) => jp).sort()).toEqual(
    [courseWord, ...otherWords].map(({ jp }) => jp).sort(),
  )
})

for (const account of ['new', 'migrated'] as Account[]) {
  test(`all 20 buildable items count, only the session is capped — ${account}`, async ({
    page,
  }) => {
    const state = migrate(accountState(account))
    state.srs.items = {}
    state.srs.words = Object.fromEntries(
      items
        .filter((item) => item.type === 'vocab' && item.meaning)
        .slice(0, 20)
        .map((item) => [
          item.id,
          { lvl: 1, due: Date.now() - 1000, last: Date.now() - 10000, ok: 1, ng: 0 },
        ]),
    )
    const dictionary = Object.fromEntries((items as Item[]).map((item) => [item.id, item]))
    expect(buildPractice('due', state.srs.words ?? {}, dictionary, Date.now())).toHaveLength(15)
    await seedAccount(page, state)
    await page.goto('/ulangan')
    await expect(page.getByText('20 item', { exact: true })).toBeVisible()
    await expect(page.getByRole('link', { name: /20 ulangan menunggu/ })).toBeVisible()
  })
  for (const extraLesson of [false, true]) {
    test(`sparse review uses taught choices or hides start: extra lesson ${extraLesson} — ${account}`, async ({
      page,
    }) => {
      const state = migrate(accountState(account))
      state.progress.lessons['f-u1-l1'] = {
        sessionsDone: 1,
        completedAt: null,
        bestAccuracy: 1,
        timesCompleted: 0,
      }
      if (extraLesson)
        state.progress.lessons['f-u1-l2'] = {
          sessionsDone: 1,
          completedAt: null,
          bestAccuracy: 1,
          timesCompleted: 0,
        }
      state.srs.items = Object.fromEntries(
        [
          'kana:hira:ko',
          'kana:hira:n',
          'kana:hira:ni',
          'vocab:ohayou',
          'vocab:konnichiwa',
          'vocab:konbanwa',
        ].map((id) => [
          id,
          { lvl: 1, due: Date.now() - 1000, last: Date.now() - 10000, ok: 1, ng: 0 },
        ]),
      )
      await seedAccount(page, state)
      await page.goto('/ulangan')
      const start = page.getByRole('button', { name: 'Mulai ulangan', exact: true })
      if (!extraLesson) {
        await expect(start).toHaveCount(0)
        await page.goto('/ulangan/sesi')
        await expect(page).toHaveURL(/\/ulangan$/)
      } else {
        await start.click()
        await expect(page).toHaveURL(/\/ulangan\/sesi$/)
        await expect(
          page.getByRole('group', { name: 'Jawabanmu', exact: true }).getByRole('button'),
        ).toHaveCount(4)
      }
    })
  }
}

test('soal ketik kata sopan meminta bentuk sopan, karena artinya sama dengan bentuk santai', () => {
  const words: [string, string, boolean][] = [
    ['いきませんでした', 'tidak pergi (lampau)', true],
    ['あつかったです', 'panas (lampau)', true],
    ['かわりました', 'berubah (lampau)', true],
    ['よろこびました', 'sangat senang (lampau sopan)', false],
    ['いかない', 'tidak pergi (bentuk ない)', false],
    ['ます', 'ikan forel', false],
  ]
  for (const [jp, meaning, polite] of words) {
    const item: Item = { id: 'vocab:uji:kata', type: 'vocab', jp, audioText: jp, meaning }
    const [q] = buildReviewQuestions(
      [item.id],
      { [item.id]: { lvl: 1, due: 1, ok: 0, ng: 0, last: 1, savedFrom: 'latsol' } },
      { [item.id]: item },
    )
    if (q?.type !== 'L07') throw new Error('Expected L07')
    expect(Boolean(q.prompt.polite), jp).toBe(polite)
  }
})

test('kata tersimpan berarti sama (頼み dan 要望) diberi awal bacaan pembeda di soal ketik', () => {
  const due = { lvl: 1, due: 1, ok: 0, ng: 0, last: 1 }
  const word = (paw: string, key: string): Item => {
    const data = JSON.parse(readFileSync(`content/${paw}.json`, 'utf8')) as {
      words: { key: string; jp: string; meaning: { id: string }; spellings?: string[] }[]
    }
    const found = data.words.find((entry) => entry.key === key)!
    return {
      id: `vocab:${paw}:${key}`,
      type: 'vocab',
      jp: found.jp,
      audioText: found.jp,
      kanji: found.spellings?.[0],
      meaning: found.meaning.id,
    }
  }
  const tanomi = word('paw-116', 'tanomi')
  const youbou = word('paw-158', 'youbou')
  expect(tanomi.meaning).toBe(youbou.meaning)
  const dictionary = { [tanomi.id]: tanomi, [youbou.id]: youbou }

  const [q] = buildReviewQuestions(
    [tanomi.id],
    { [tanomi.id]: { ...due, savedFrom: 'latsol' } },
    dictionary,
  )
  if (q?.type !== 'L07') throw new Error('Expected L07')
  expect(q.prompt.id).toBe('permintaan')
  expect(q.prompt.startsWith).toBe('た')
  expect(isTypedCorrect(q, 'tanomi')).toBe(true)
  expect(isTypedCorrect(q, '頼み')).toBe(true)
  // Kata lain berarti sama tetap tidak dihitung sebagai jawaban kata ini.
  expect(isTypedCorrect(q, 'youbou')).toBe(false)

  const [other] = buildReviewQuestions(
    [youbou.id],
    { [youbou.id]: { ...due, savedFrom: 'latsol' } },
    dictionary,
  )
  if (other?.type !== 'L07') throw new Error('Expected L07')
  expect(other.prompt.startsWith).toBe('よ')

  // Arti unik tidak diberi petunjuk.
  const [unique] = buildReviewQuestions(
    [tanomi.id],
    { [tanomi.id]: { ...due, savedFrom: 'latsol' } },
    { [tanomi.id]: tanomi },
  )
  if (unique?.type !== 'L07') throw new Error('Expected L07')
  expect(unique.prompt.startsWith).toBeUndefined()
})
