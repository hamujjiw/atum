import { expect, test } from './base'
import { accountState, seedAccount } from './accounts'

// Soal isian memotong kalimat di rumpang, jadi kata berkanji bisa terbelah (買っ dari 買って). Potongan itu bukan
// kata kamus; tanpa kamus soal (src/domain/fillReading.ts) kanjinya dibaca sebagai kanji tunggal (買 ばい) dan furigana
// yang tampil salah. Pedoman G47, scripts/check-fill-reading.mjs memeriksa semua soal.
const CASES = [
  {
    before: 'あらかじめきっぷを買っ',
    fill: 'ておきます',
    wrong: ['てみます', 'てあげます'],
    after: '',
    furigana: 'か',
    notFurigana: 'ばい',
  },
  {
    before: 'かぎを忘れ',
    fill: 'てしまいました',
    wrong: ['てみました', 'てあげました'],
    after: '',
    furigana: 'わす',
    notFurigana: 'ぼう',
  },
  {
    before: 'この品物はねだんが高',
    fill: 'すぎ',
    wrong: ['たがり', 'ながら'],
    after: 'ます',
    furigana: 'たか',
    notFurigana: 'こう',
  },
  {
    before: 'ちょっと手伝っ',
    fill: 'てくれない',
    wrong: ['てしまわない', 'ておかない'],
    after: '',
    furigana: 'てつだ',
    notFurigana: 'てでん',
  },
  {
    before: '皆で助け',
    fill: 'あう',
    wrong: ['すぎる', 'わすれる'],
    after: 'ことが大切です',
    furigana: 'たす',
    notFurigana: 'じょ',
  },
]

for (const { before, fill, wrong, after, furigana, notFurigana } of CASES)
  test(`soal isian: ${before} dibaca dari kalimat utuh (${furigana}, bukan ${notFurigana})`, async ({
    page,
  }) => {
    await page.setViewportSize({ width: 375, height: 660 })
    const state = accountState('new')
    state.user!.settings.romaji = 'never'
    state.srs.items = {}
    await seedAccount(page, state)
    const query = new URLSearchParams({ type: 'L09', before, fill, after, romaji: '0' })
    for (const choice of wrong) query.append('wrong', choice)
    await page.goto(`/_soal?${query}`)
    const readings = page.locator('[class*="fillSentence"] ruby[data-furigana] rt')
    await expect(readings.first()).toBeAttached()
    const shown = (await readings.allTextContents()).join('')
    expect(shown).toContain(furigana)
    expect(shown).not.toContain(notFurigana)
  })
