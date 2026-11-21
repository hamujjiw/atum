import { expect, test } from './base.ts'
import { accountState, seedAccount, type Account } from './accounts.ts'
import { migrate } from '../../src/services/local/store.ts'

for (const account of ['new', 'migrated'] as Account[]) {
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
