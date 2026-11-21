import { expect, test } from './base.ts'
import { accountState, seedAccount, type Account } from './accounts.ts'

for (const account of ['new', 'migrated'] as Account[]) {
  for (const stores of ['both', 'word-only', 'neither']) {
    test(`letter save undo restores exact records: ${stores} — ${account}`, async ({ page }) => {
      const state = accountState(account)
      const record = { lvl: 4, due: Date.now() + 86400000, last: Date.now(), ok: 8, ng: 1 }
      state.srs.items = stores === 'both' ? { 'vocab:amerika': { ...record } } : {}
      state.srs.words = stores === 'neither' ? {} : { 'vocab:amerika': { ...record, lvl: 2 } }
      await seedAccount(page, state)
      await page.goto('/ulangan')
      const result = await page.evaluate(async () => {
        const before = JSON.parse(localStorage.getItem('atum:v1')!).srs
        const path = '/src/services/local/progressService.ts'
        const { progressService } = await import(path)
        await progressService.saveWord('vocab:amerika')
        await progressService.restoreWord(
          'vocab:amerika',
          before.items['vocab:amerika'] ?? null,
          before.words?.['vocab:amerika'] ?? null,
        )
        const after = JSON.parse(localStorage.getItem('atum:v1')!).srs
        return { before, after }
      })
      expect(result.after).toEqual(result.before)
    })
  }
}
