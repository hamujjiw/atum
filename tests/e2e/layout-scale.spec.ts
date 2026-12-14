import { expect, test } from './base.ts'
import itemsJson from '../../content/items.json' with { type: 'json' }
import {
  capitalFirst,
  cardRoom,
  columnWidth,
  examChoiceSize,
  letterCount,
  lineCount,
  properNames,
  sentenceTier,
  showsFurigana,
  sizeByCount,
  tierRoom,
  tileCase,
  trailingMark,
  wordGroups,
} from '../../src/domain/layoutScale.ts'
import { kanjiReadingMap, readingLetters } from '../../src/domain/readingLetters.ts'
import type { Gloss } from '../../src/domain/hints.ts'

/** Tes domain tata letak soal (Pedoman_Tata_Letak_Soal_atum.md bagian 4 dan 4a): fungsi murni, tanpa browser. */

const readings = kanjiReadingMap(
  itemsJson as { type: string; jp: string; on?: string; kun?: string }[],
)
const gloss = (kana: string): Gloss => ({ romaji: '', meaning: '', kana })
const dictionary = new Map<string, Gloss>([
  ['子ども', gloss('こども')],
  ['日本語', gloss('にほんご')],
  ['話せる', gloss('はなせる')],
  ['毎日', gloss('まいにち')],
  ['練習して', gloss('れんしゅうして')],
])
const groupsOf = (text: string) => wordGroups(readingLetters(text, dictionary, readings))
const ROMAJI = { romaji: true, furigana: false }

test('jumlah huruf tanpa tanda baca dan spasi', () => {
  expect(letterCount('いらっしゃいませ。')).toBe(8)
  expect(letterCount('まいあさ テニス を します。')).toBe(11)
})

test('ambang ukuran menurut jumlah huruf (bagian 4)', () => {
  const card = [5, 6, 7, 8].map((n) => sizeByCount('card', n, false))
  expect(card).toEqual([22, 20, 18, 16])
  expect([7, 8, 9, 10].map((n) => sizeByCount('card', n, true))).toEqual([22, 20, 20, 18])
  expect([10, 11, 14, 15, 20, 21].map((n) => sizeByCount('list', n, false))).toEqual([
    22, 20, 20, 18, 18, 16,
  ])
  expect([14, 15, 24, 25].map((n) => sizeByCount('list', n, true))).toEqual([22, 20, 20, 18])
  expect([6, 7].map((n) => sizeByCount('bank', n, false))).toEqual([20, 18])
  expect([8, 9].map((n) => sizeByCount('bank', n, true))).toEqual([22, 20])
  expect([4, 5, 7, 8].map((n) => sizeByCount('learn', n, false))).toEqual([40, 28, 28, 22])
})

test('kolom dan ruang tiap tingkat di 360 px dan desktop', () => {
  expect(columnWidth(360)).toBe(324)
  expect(columnWidth(1280)).toBe(480)
  expect([1, 2, 3, 4].map((level) => tierRoom(level as 1, 324, true))).toEqual([138, 170, 272, 324])
  expect(cardRoom('card', 324)).toBe(137)
})

test('lima contoh kalimat pedoman bagian 4a jatuh di tingkat yang benar', () => {
  const rows: [string, number, number, number][] = [
    ['どうぞ。', 1, 96, 22],
    ['いらっしゃいませ。', 2, 64, 18],
    ['まいあさ テニス を します。', 3, 40, 20],
    ['子どもを こうえんで あそばせます。', 4, 40, 18],
  ]
  for (const [text, level, cat, size] of rows) {
    const tier = sentenceTier(groupsOf(text), ROMAJI, 324)
    expect([text, tier.level, tier.cat, tier.size, tier.lines]).toEqual([text, level, cat, size, 1])
  }
  const long = sentenceTier(groupsOf('日本語が 話せる ように 毎日 練習して います。'), ROMAJI, 324)
  expect([long.level, long.size, long.lines]).toEqual([5, 18, 2])
})

test('kalimat berbaris-baris turun ke 16 hanya kalau menampilkan furigana', () => {
  const FURIGANA = { romaji: false, furigana: true }
  const PLAIN = { romaji: false, furigana: false }
  const long = groupsOf('日本語が 話せる ように 毎日 練習して います。')
  expect(showsFurigana(long, FURIGANA)).toBe(true)
  expect(showsFurigana(long, PLAIN)).toBe(false)
  expect(showsFurigana(long, { romaji: true, furigana: true })).toBe(false)
  const ruby = sentenceTier(long, FURIGANA, 324)
  expect([ruby.level, ruby.size]).toEqual([5, 16])
  expect(ruby.lines).toBe(lineCount(long, 16, FURIGANA, 324))
  expect(sentenceTier(long, PLAIN, 324).size).toBe(18)
  // Teks tanpa kanji: ukuran dan baris sama persis dengan atau tanpa furigana.
  for (const text of [
    'どうぞ。',
    'いらっしゃいませ。',
    'まいあさ テニス を します。',
    'きのう ともだち と いっしょに えいが を みて、 それから レストラン で ばんごはん を たべました。',
  ]) {
    const on = sentenceTier(groupsOf(text), FURIGANA, 324)
    const off = sentenceTier(groupsOf(text), PLAIN, 324)
    expect([text, on.level, on.size, on.lines]).toEqual([text, off.level, off.size, off.lines])
  }
})

test('tanpa romaji kalimat lebih sering muat dan tingkat tidak lebih tinggi', () => {
  for (const text of ['どうぞ。', 'いらっしゃいませ。', 'まいあさ テニス を します。']) {
    const on = sentenceTier(groupsOf(text), ROMAJI, 324).level
    const off = sentenceTier(groupsOf(text), { romaji: false, furigana: false }, 324).level
    expect(off).toBeLessThanOrEqual(on)
  }
})

test('tanda baca menempel ke kata sebelumnya dan tidak jadi kelompok sendiri', () => {
  const groups = groupsOf('ほんです。')
  expect(groups.every((group) => group.some((unit) => unit.kind !== 'mark'))).toBe(true)
})

test('ubin Indonesia huruf kecil kecuali nama diri, dan kapital di awal garis jawaban', () => {
  const names = properNames(['Saya', 'Rina', 'dari', 'Jepang'], ['Kamu', 'Tanaka'])
  expect([...names].sort()).toEqual(['Jepang', 'Rina', 'Tanaka'])
  expect(['Saya', 'Rina', 'Kamu', 'Jepang.'].map((word) => tileCase(word, names))).toEqual([
    'saya',
    'Rina',
    'kamu',
    'Jepang.',
  ])
  expect(capitalFirst('saya')).toBe('Saya')
  // Jawaban benar dan baris jawaban dari ubin huruf kecil tampil sebagai kalimat utuh.
  expect(capitalFirst(['apakah', 'di', 'sini', 'toiletnya'].join(' ') + '?')).toBe(
    'Apakah di sini toiletnya?',
  )
  expect(capitalFirst('Rina')).toBe('Rina')
  expect(properNames(['Pak', 'Tanaka', 'guru'])).toEqual(new Set(['Pak', 'Tanaka']))
  expect(properNames(['Pak', 'guru'])).toEqual(new Set())
  expect([...properNames(['HP', 'baru'])]).toEqual(['HP'])
})

test('tanda baca akhir yang hanya ada di satu ubin pindah ke garis jawaban', () => {
  expect(trailingMark(['ねこ', 'です。', 'か'])).toEqual({ index: 1, mark: '。' })
  expect(trailingMark(['ねこ', 'です。', 'か。'])).toBeNull()
  expect(trailingMark(['ねこ', 'です'])).toBeNull()
})

test('pilihan mode ujian: Latin memakai peran teks, Jepang memakai skala --jp-*', () => {
  // Indonesia pendek (≤ 24 huruf): heading; ada yang lebih panjang: body. Tidak pernah ukuran Jepang.
  expect(examChoiceSize(['Saya guru.', 'Ini buku saya.'], true, false)).toEqual({
    latin: true,
    role: 'heading',
  })
  expect(
    examChoiceSize(
      ['Saya akan memastikan di resepsionis apakah boleh memotret di ruang pameran.', 'Ya.'],
      true,
      true,
    ),
  ).toEqual({ latin: true, role: 'body' })
  expect(examChoiceSize(['x'.repeat(24)], true, false)).toEqual({ latin: true, role: 'heading' })
  expect(examChoiceSize(['x'.repeat(25)], true, false)).toEqual({ latin: true, role: 'body' })
  // Jepang: ambang daftar pilihan dari pilihan terpanjang.
  expect(examChoiceSize(['を します', 'に あります'], false, false)).toEqual({
    latin: false,
    size: 22,
  })
  expect(examChoiceSize(['あ'.repeat(12)], false, false)).toEqual({ latin: false, size: 20 })
  expect(examChoiceSize(['あ'.repeat(16)], false, false)).toEqual({ latin: false, size: 18 })
  expect(examChoiceSize(['あ'.repeat(16)], false, true)).toEqual({ latin: false, size: 20 })
})
