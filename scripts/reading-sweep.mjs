// Penyapu bacaan per huruf: SEMUA teks Jepang di content/ dipecah dengan `readingLetters` (fungsi yang sama
// dengan tampilan), lalu setiap huruf kana atau kanji tanpa bacaan dilaporkan. Dijalankan `check:content`.
// Jalankan sendiri: node scripts/reading-sweep.mjs
import { readFileSync, readdirSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { kanjiReadingMap, missingReadings, readingLetters } from '../src/domain/readingLetters.ts'
import { displayDictionary } from './reading-audit.mjs'

const root = fileURLToPath(new URL('../content/', import.meta.url))
const read = (path) => JSON.parse(readFileSync(root + path, 'utf8'))
const JP = /[ぁ-ゖァ-ヺ一-龯々]/
/** Bidang berisi data bacaan atau jawaban ketik, bukan teks yang tampil. */
const READING_DATA = new Set(['audioText', 'kana', 'on', 'kun', 'accept', 'romaji', 'readingWords'])

export const SWEPT_FILES = () => [
  ...readdirSync(root + 'units').map((file) => 'units/' + file),
  ...readdirSync(root + 'exams').map((file) => 'exams/' + file),
  'placement.json',
  'chats.json',
  'stories.json',
  'signs.json',
  'kana.json',
  'glossary.json',
  'items.json',
  'letters.json',
]

/** Semua teks Jepang yang tampil, beserta letaknya dan butir kata baru (surat) yang menambah kamus. */
export function sweptTexts() {
  const out = []
  const walk = (value, key, where, extra) => {
    if (typeof value === 'string') {
      if (!READING_DATA.has(key) && JP.test(value)) out.push({ text: value, where, extra })
      return
    }
    if (Array.isArray(value)) return value.forEach((entry) => walk(entry, key, where, extra))
    if (!value || typeof value !== 'object') return
    const here = typeof value.id === 'string' ? `${where} ${value.id}` : where
    const more = Array.isArray(value.newItems) ? [...extra, ...value.newItems] : extra
    for (const [field, entry] of Object.entries(value)) walk(entry, field, here, more)
  }
  for (const file of SWEPT_FILES()) walk(read(file), '', file, [])
  return out
}

export function sweepReadings() {
  const { dict, items } = displayDictionary()
  const readings = kanjiReadingMap(items)
  const byId = new Map(items.map((item) => [item.id, item]))
  const texts = sweptTexts()
  const failures = []
  let letters = 0
  for (const { text, where, extra } of texts) {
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
    const words = readingLetters(shown, dictionary, readings)
    for (const word of words)
      letters += word.units.filter((unit) => unit.kind === 'kana' || unit.kind === 'kanji').length
    for (const unit of missingReadings(words)) failures.push({ where, text, unit: unit.text })
    // Tanda baca bukan bunyi: tanpa romaji dan kana, dan tidak pernah masuk teks bacaan.
    for (const unit of words.flatMap((word) => word.units))
      if (
        (unit.kind === 'mark' && (unit.romaji || unit.kana)) ||
        /[。、？！「」・…]/.test(unit.romaji ?? '')
      )
        failures.push({ where, text, unit: unit.text })
  }
  return { texts: texts.length, letters, failures }
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const { texts, letters, failures } = sweepReadings()
  const byUnit = new Map()
  for (const failure of failures)
    byUnit.set(failure.unit, [...(byUnit.get(failure.unit) ?? []), failure])
  for (const [unit, list] of [...byUnit].sort((a, b) => b[1].length - a[1].length))
    console.log(`${list.length}\t${unit}\t${list[0].where}\t${list[0].text}`)
  console.log(`${texts} teks, ${letters} huruf diperiksa, ${failures.length} tanpa bacaan`)
  if (failures.length) process.exit(1)
}
