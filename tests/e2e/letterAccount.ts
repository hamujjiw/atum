import { expect, type Page } from './base'
import { applyPreset } from './helpers'

export const LETTER_ACCOUNTS = ['baru', 'migrasi'] as const
export type LetterAccount = (typeof LETTER_ACCOUNTS)[number]

export async function prepareLetterAccount(page: Page, account: LetterAccount) {
  await applyPreset(page, /Mulai Hiroshima/)
  await page.evaluate((legacy) => {
    const state = JSON.parse(localStorage.getItem('atum:v1') ?? 'null')
    if (legacy) {
      state.user.contentVersion = 9
      state.progress.units['k1-u1'] = { status: 'completed' }
      state.progress.units['tiket-hiroshima'] = { status: 'completed' }
      state.progress.units['tiket-okayama'] = { status: 'completed' }
      for (const id of Object.keys(state.progress.lessons))
        if (id.startsWith('f-u')) delete state.progress.lessons[id]
    } else {
      for (const lesson of Object.values<{ xpEarned?: number }>(state.progress.lessons))
        lesson.xpEarned ??= 0
    }
    for (let n = 1; n <= 40; n += 1)
      state.progress.units[`tahap-${n}-ujian`] = { status: 'completed' }
    localStorage.setItem('atum:v1', JSON.stringify(state))
  }, account === 'migrasi')
}

export async function expectLetterAccount(page: Page, account: LetterAccount) {
  await expect
    .poll(() =>
      page.evaluate(() => {
        const state = JSON.parse(localStorage.getItem('atum:v1') ?? 'null')
        return Object.values<{ fromLegacy?: boolean }>(state.progress.lessons).some(
          (lesson) => lesson.fromLegacy === true,
        )
      }),
    )
    .toBe(account === 'migrasi')
}
