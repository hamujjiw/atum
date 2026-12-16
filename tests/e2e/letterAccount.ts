import { expect, type Page } from './base'
import { applyPreset } from './helpers'

// Varian akun lama (v9) dihapus: data versi lama kini di-reset rilis N5 (reset.spec.ts).
export const LETTER_ACCOUNTS = ['baru'] as const
export type LetterAccount = (typeof LETTER_ACCOUNTS)[number]

export async function prepareLetterAccount(page: Page, account: LetterAccount) {
  expect(account).toBe('baru')
  await applyPreset(page, /Mulai Hiroshima/)
  await page.evaluate(() => {
    const state = JSON.parse(localStorage.getItem('atum:v1') ?? 'null')
    // Akun admin terhubung agar semua surat (termasuk kota N2 tersembunyi) terbuka tanpa mengubah hafalan SRS.
    state.auth = { status: 'linked', provider: 'email', admin: true }
    for (const lesson of Object.values<{ xpEarned?: number }>(state.progress.lessons))
      lesson.xpEarned ??= 0
    for (let n = 1; n <= 40; n += 1)
      state.progress.units[`tahap-${n}-ujian`] = { status: 'completed' }
    // Surat kota Paw terbuka lewat ujian tahap peta Paw-nya, bukan ujian tahap lama.
    for (let n = 1; n <= 12; n += 1)
      state.progress.units[`paw-tahap-${n}-ujian`] = { status: 'completed' }
    for (const city of [
      'hiroshima',
      'okayama',
      'kobe',
      'osaka',
      'kyoto',
      'nagoya',
      'shizuoka',
      'yokohama',
      'tokyo',
      'sendai',
    ])
      for (let n = 1; n <= 12; n += 1)
        state.progress.units[`paw-${city}-tahap-${n}-ujian`] = { status: 'completed' }
    // Kanji Fukuoka dari preset dianggap sudah dihafal (tingkat 4), supaya tampil tanpa furigana.
    for (const [id, item] of Object.entries<{ lvl: number }>(state.srs.items))
      if (id.startsWith('kanji:') && item.lvl > 0) item.lvl = Math.max(item.lvl, 4)
    localStorage.setItem('atum:v1', JSON.stringify(state))
  })
}

export async function expectLetterAccount(page: Page, account: LetterAccount) {
  expect(account).toBe('baru')
  await expect
    .poll(() =>
      page.evaluate(() => {
        const state = JSON.parse(localStorage.getItem('atum:v1') ?? 'null')
        return Object.values<{ fromLegacy?: boolean }>(state.progress.lessons).some(
          (lesson) => lesson.fromLegacy === true,
        )
      }),
    )
    .toBe(false)
}
