// Audit bacaan: setiap teks Jepang yang ditampilkan dengan bantuan baca dipotong seperti di aplikasi
// (`tokenize` dengan kamus tampilan), lalu setiap potongan tanpa bacaan dilaporkan.
import { readFileSync, readdirSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { tokenize } from '../src/domain/hints.ts'

const root = fileURLToPath(new URL('../content/', import.meta.url))
const read = (path) => JSON.parse(readFileSync(root + path, 'utf8'))
const JP = /[ぁ-ゖァ-ヺ一-龯々]/
const KANJI = /[一-龯々]/
const KANA_ONLY = /^[ぁ-ゖァ-ヺー]+$/
const PUNCT = /^[。、？！?!.,\s「」『』（）()〜~・…：:{}a-zA-Z0-9_]+$/
/** Bidang yang ditampilkan lewat HintText atau furigana surat. */
const SHOWN = new Set([
  'jp',
  'choices',
  'tokens',
  'answer',
  'distractors',
  'before',
  'after',
  'pairs',
  'text',
  'frame',
])
const SKIP = new Set([
  'audioText',
  'kana',
  'reading',
  'accept',
  'readingWords',
  'signs',
  'cards',
  'model',
])

/** Kamus tampilan, dibangun sama dengan `displayGlossary` di contentService. */
export function displayDictionary() {
  const items = read('items.json')
  const dict = new Map()
  for (const item of items)
    if (item.type === 'kanji' && item.audioText)
      dict.set(item.jp, { romaji: '', id: item.id, kana: item.audioText })
  for (const entry of read('glossary.json')) dict.set(entry.jp, entry)
  for (const item of items) {
    if (item.type !== 'vocab' || item.letter) continue
    for (const jp of [item.jp, ...(item.kanji ? [item.kanji] : [])])
      dict.set(jp, {
        romaji: item.romaji ?? '',
        id: item.id,
        ...(item.kana && item.kana !== jp ? { kana: item.kana } : {}),
      })
  }
  for (const item of items) {
    if (item.type !== 'vocab' || item.letter || !item.kana || item.kana.length < 2) continue
    if (dict.has(item.kana) || !KANJI.test(item.jp)) continue
    dict.set(item.kana, { romaji: item.romaji ?? '', id: item.id })
  }
  return { dict, items }
}

function texts() {
  const out = []
  const walk = (value, key, where, extra) => {
    if (typeof value === 'string') {
      if (SHOWN.has(key) && JP.test(value)) out.push({ text: value, where, extra })
      return
    }
    if (Array.isArray(value)) return value.forEach((v) => walk(v, key, where, extra))
    if (!value || typeof value !== 'object') return
    for (const [k, v] of Object.entries(value)) {
      if (SKIP.has(k)) continue
      walk(v, k, value.id ? `${where} ${value.id}` : where, extra)
    }
  }
  const files = [
    ...readdirSync(root + 'units').map((f) => 'units/' + f),
    ...readdirSync(root + 'exams').map((f) => 'exams/' + f),
    'placement.json',
    'chats.json',
    'stories.json',
  ]
  for (const file of files) walk(read(file), '', file, [])
  for (const letter of read('letters.json').letters)
    walk(letter, '', `letters.json ${letter.id}`, letter.newItems ?? [])
  return out
}

/** Potongan tanpa bacaan: kanji tanpa kana, atau huruf yang tidak dikenali sebagai kata. */
export function readingGaps() {
  const { dict, items } = displayDictionary()
  const byId = new Map(items.map((item) => [item.id, item]))
  const gaps = []
  for (const { text, where, extra } of texts()) {
    let dictionary = dict
    if (extra.length) {
      dictionary = new Map(dict)
      for (const id of extra) {
        const item = byId.get(id)
        if (item && !dictionary.has(item.jp))
          dictionary.set(item.jp, { romaji: item.romaji ?? '', kana: item.kana })
      }
    }
    // {nama} diganti nama pengguna saat tampil.
    const shown = text.replace(/\{[a-z]+\}/g, ' ')
    // Satu huruf saja (soal huruf) tidak diberi bacaan kata.
    if (KANA_ONLY.test(shown) && [...shown].length <= 2 && !dictionary.has(shown)) continue
    for (const segment of tokenize(shown, dictionary)) {
      if (PUNCT.test(segment.text)) continue
      const reading = segment.gloss
        ? KANJI.test(segment.text)
          ? segment.gloss.kana
          : segment.gloss.romaji || segment.text
        : undefined
      if (!reading) gaps.push({ where, text, piece: segment.text.trim() })
    }
  }
  return gaps
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const gaps = readingGaps()
  const pieces = new Map()
  for (const gap of gaps) pieces.set(gap.piece, [...(pieces.get(gap.piece) ?? []), gap])
  for (const [piece, list] of [...pieces].sort((a, b) => b[1].length - a[1].length))
    console.log(`${list.length}\t${piece}\t${list[0].where}\t${list[0].text}`)
  console.log(`${gaps.length} potongan tanpa bacaan, ${pieces.size} bentuk`)
}
