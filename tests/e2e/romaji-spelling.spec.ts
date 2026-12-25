import { expect, test } from './base'
import { openTypedReview } from './helpers'
import { restoreSpelling, toKana } from '../../src/domain/romaji'

/** Diketik huruf demi huruf seperti di kolom jawaban, lalu diperiksa. */
function typed(romaji: string) {
  let value = ''
  for (const letter of romaji) value = toKana(value + letter)
  return toKana(value, { final: true })
}

test('ejaan romaji yang lazim diterima, jawaban salah tetap salah', () => {
  const same: Record<string, string[]> = {
    きんようび: ["kin'youbi", 'kin’youbi', 'kin‘youbi', 'kinyoubi', 'kinnyoubi', "kinn'youbi"],
    ほんや: ["hon'ya", 'hon’ya', 'honya'],
    てんいん: ["ten'in", 'tenin', 'tennin'],
    えんぴつ: ['enpitsu', 'empitsu', 'ennpitsu', 'enpitu'],
    しんぶん: ['shinbun', 'shimbun', 'sinbun'],
    まっちゃ: ['maccha', 'matcha', 'mattya'],
    つづける: ['tsudukeru', 'tsuzukeru', 'tudukeru'],
    ぱーてぃー: ['pa-thi-', 'pa-ti-'],
    しゃしん: ['shashin', 'syasin', 'shyashin'],
    ほんやはきんようびです: ['honyahakinyoubidesu'],
  }
  for (const [answer, spellings] of Object.entries(same))
    for (const romaji of spellings)
      expect(
        restoreSpelling(typed(romaji), (text) => text === answer),
        romaji,
      ).toBe(answer)

  const wrong: [string, string][] = [
    ['kiyoubi', 'きんようび'],
    ['kinyou', 'きんようび'],
    ['hon', 'ほんや'],
    ['enitsu', 'えんぴつ'],
    ['macha', 'まっちゃ'],
    ['tsukeru', 'つづける'],
    ['onna', 'おな'],
    ['kona', 'こんな'],
  ]
  for (const [romaji, answer] of wrong)
    expect(
      restoreSpelling(typed(romaji), (text) => text === answer),
      romaji,
    ).not.toBe(answer)
})

for (const [word, romaji, raw, kana] of [
  ['vocab:fudousanya', 'fudousanya', 'ふどうさにゃ', 'ふどうさんや'],
  ['vocab:tsuzukemasu', 'tsuzukemasu', 'つずけます', 'つづけます'],
] as const)
  test(`mengetik ${romaji} dihitung benar dan ditampilkan sebagai ${kana}`, async ({ page }) => {
    await openTypedReview(page, word)
    const field = page.getByRole('textbox', { name: 'Jawabanmu' })
    await field.click({ timeout: 20000 })
    await page.keyboard.type(romaji)
    await expect(field).toHaveValue(raw)
    await page.getByRole('button', { name: 'Periksa', exact: true }).click()
    await expect(field).toHaveValue(kana)
    await expect(field).toHaveAttribute('data-state', 'correct')
  })
