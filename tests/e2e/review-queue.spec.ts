import { expect, test } from './base.ts'
import { accountState, seedAccount, type Account } from './accounts.ts'
import { migrate } from '../../src/services/local/store.ts'
import items from '../../content/items.json' with { type: 'json' }
import type { Item } from '../../src/domain/content.ts'
import { buildPractice } from '../../src/domain/practice.ts'
import { distractors } from '../../src/domain/reviewQuestions.ts'
import { pawWords, pawWordId } from '../../src/domain/paw01.ts'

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
