import { expect, test } from '@playwright/test'
import { readFileSync } from 'node:fs'
import type { Gloss } from '../../src/domain/hints.ts'
import { slowSpeechText } from '../../src/domain/slowSpeech.ts'

// Laporan 17 sampai 22 Desember 2026: はなたば terdengar "wanataba". Partikel は/へ ditulis わ/え untuk mesin suara,
// tapi huruf yang sama di dalam kata tidak boleh ikut berubah (へや jadi "eya", はかる jadi "wakaru").
const entries: [string, string][] = [
  ['は', 'wa'],
  ['へ', 'e'],
  ['を', 'o'],
  ['に', 'ni'],
  ['が', 'ga'],
  ['です', 'desu'],
  ['ます', 'masu'],
  ['きます', 'kimasu'],
  ['わたし', 'watashi'],
  ['はは', 'haha'],
  ['はなたば', 'hanataba'],
  ['あげました', 'agemashita'],
  ['へや', 'heya'],
  ['へい', 'hei'],
  ['たいへん', 'taihen'],
  ['がっこう', 'gakkou'],
  ['おはよう', 'ohayou'],
  ['こんにちは', 'konnichiwa'],
  ['では', 'dewa'],
  ['どこへ', 'dokoe'],
  ['しごと', 'shigoto'],
]
const glossary = new Map<string, Gloss>(
  entries.map(([kana, romaji]) => [kana, { romaji, meaning: '' }]),
)
const slow = (text: string) => slowSpeechText(text, glossary).replace(/、/g, '')

test('suara pelan: は dan へ di dalam kata tetap ha dan he', () => {
  for (const word of ['はなたば', 'へや', 'たいへん', 'おはよう', 'はかる', 'はく', 'へらす'])
    expect(slow(word)).toBe(word)
  expect(slow('しごとはたいへんです')).toBe('しごとわたいへんです')
  expect(slow('わたしはははにはなたばをあげました')).toBe('わたしわははにはなたばおあげました')
})

test('suara pelan: partikel は, へ, dan を tetap berbunyi wa, e, dan o', () => {
  expect(slow('わたしはがっこうへいきます')).toBe('わたしわがっこうえいきます')
  expect(slow('はははへやです')).toBe('ははわへやです')
  expect(slow('こんにちは')).toBe('こんにちわ')
  expect(slow('では')).toBe('でわ')
  expect(slow('どこへきます')).toBe('どこえきます')
})

test('peta partikel tidak mengubah kata はは', () => {
  const map = JSON.parse(readFileSync('scripts/voice/particles.json', 'utf8')) as Record<
    string,
    string
  >
  // わわ dari かわは dan わたしは wajar; はは di awal frasa atau sesudah partikel tidak.
  const broken = Object.entries(map).filter(([, sent]) => /(?:^|[にとのをも、。])わわが/.test(sent))
  expect(broken).toEqual([])
})
