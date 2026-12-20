import { expect, test } from '@playwright/test'
import { isNearMissWrite } from '../../src/domain/nearMissWrite.ts'
import { katakanaToHiragana } from '../../src/domain/romaji.ts'

const READINGS: Record<string, string> = {
  三つ: 'みっつ',
  食べれば: 'たべれば',
  食べる: 'たべる',
  食べませんでした: 'たべませんでした',
  朝ご飯: 'あさごはん',
}
const hiragana = (text: string) =>
  katakanaToHiragana(
    Object.entries(READINGS).reduce((out, [kanji, kana]) => out.replaceAll(kanji, kana), text),
  )

test('hampir benar hanya untuk salah ketik di kata benda, bukan partikel, akhiran, atau kata kerja', () => {
  const box = (typed: string) =>
    isNearMissWrite('はこは三つです', typed, ['はこ', '三つ'], hiragana)
  expect(box('はごはみっつです')).toBe(true)
  expect(box('ハゴはみっつです')).toBe(true)
  expect(box('はこがみっつです')).toBe(false)
  expect(box('はこはみっつでした')).toBe(false)
  expect(box('はこはみっつです')).toBe(false)
  expect(box('はごがみっつです')).toBe(false)

  const takoyaki = (typed: string) =>
    isNearMissWrite(
      'たこやきは食べれば食べるほどおいしいです',
      typed,
      ['たこやき', '食べれば'],
      hiragana,
    )
  expect(takoyaki('たこやこはたべればたべるほどおいしいです')).toBe(true)
  expect(takoyaki('たこやきはたべれぱたべるほどおいしいです')).toBe(false)
  expect(takoyaki('たこやきわたべればたべるほどおいしいです')).toBe(false)

  const breakfast = (typed: string) =>
    isNearMissWrite('朝ご飯を食べませんでした', typed, ['食べませんでした'], hiragana)
  expect(breakfast('あさごはんをたべませんでしこ')).toBe(false)
  expect(breakfast('あさごはんをたべまっせんでした')).toBe(false)
})
