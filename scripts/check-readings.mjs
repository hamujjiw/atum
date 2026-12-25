// Bacaan furigana dan suara di layar soal, obrolan, cerita, surat, tes tiket, dan tes penempatan. Setiap teks berkanji
// dibaca dengan kamus aplikasi (kanaOf dan readingLetters), lalu sidik teks + bacaannya harus ada di readings-ok.json,
// yaitu daftar bacaan yang sudah dibandingkan dengan kamus Jepang oleh tools/voice/bacaan.py. Teks atau bacaan baru
// yang belum diperiksa membuat `npm run check:content` gagal (何時まで sempat tampil なにじまで).
import { createHash } from 'node:crypto'
import { existsSync, readFileSync, readdirSync } from 'node:fs'
import { pathToFileURL } from 'node:url'
import { createServer } from 'vite'

const OK_PATH = 'scripts/readings-ok.json'
const SHOWN = /^(paw-\d|chats|letters|stories|tiket|placement|units\/|exams\/)/
// signs.json menulis kananya sendiri, jadi tidak dibaca dari kamus.
const KANJI = /[一-龯々]/
const JAPANESE = /[ぁ-ヿ一-龯々〇0-9]+/g
// Bukan teks yang tampil dengan bacaan dari kamus: ejaan yang diterima, kunci kurasi, potongan rumpang (diperiksa
// check-fill-reading.mjs), dan bacaan on/kun kanji.
const SKIP = new Set([
  'accept',
  'accepted',
  'source',
  'spellings',
  'before',
  'after',
  'cue',
  'on',
  'kun',
])

const files = (folder = '') =>
  readdirSync(`content/${folder}`, { withFileTypes: true }).flatMap((entry) =>
    entry.isDirectory()
      ? files(`${folder}${entry.name}/`)
      : entry.name.endsWith('.json')
        ? [`${folder}${entry.name}`]
        : [],
  )

export const readingMark = ({ text, spoken, shown }) =>
  createHash('sha1').update(`${text}|${spoken}|${shown}`).digest('hex').slice(0, 8)

/** Setiap teks berkanji yang tampil beserta bacaan untuk suara (`spoken`) dan furigananya (`shown`). */
export async function readingRows() {
  const server = await createServer({
    server: { middlewareMode: true, hmr: false },
    appType: 'custom',
    logLevel: 'error',
  })
  await server.ssrLoadModule('/src/domain/pawCourseFull.ts')
  const { displayGlossary, kanaOf, kanjiReadings } = await server.ssrLoadModule(
    '/src/services/local/contentService.ts',
  )
  const { readingLetters } = await server.ssrLoadModule('/src/domain/readingLetters.ts')
  await server.close()
  const rows = new Map()
  const add = (value, at) => {
    if (!KANJI.test(value) || /[A-Za-z〜~^|（）()]/.test(value) || value.length > 140) return
    for (const part of value.split(/\n|(?<=[。？！])/)) {
      const text = part.trim()
      // Kanji satu huruf bukan kata; kartu kanji punya bacaannya sendiri.
      if (!KANJI.test(text) || text.length < 2 || rows.has(text)) continue
      const shown = readingLetters(text, displayGlossary, kanjiReadings)
        .flatMap((word) => word.units)
        .map((unit) => unit.kana ?? unit.text)
        .join('')
      rows.set(text, { text, at, spoken: kanaOf(text), shown })
    }
  }
  const walk = (value, field, at) => {
    if (typeof value === 'string') add(value, at)
    else if (Array.isArray(value)) for (const item of value) walk(item, field, at)
    else if (value && typeof value === 'object') {
      if (typeof value.before === 'string' && typeof value.after === 'string' && value.choices)
        add(value.before + value.choices[value.answer] + value.after, at)
      // Penjelasan pola mencampur label Latin, sorotan `[ ]`, dan panah, jadi potongan Jepangnya diperiksa sendiri.
      if (value.pattern && value.body)
        for (const body of [value.body.id, value.body.en])
          for (const [part] of body.replace(/[[\]]/g, '').matchAll(JAPANESE)) add(part, at)
      for (const [key, item] of Object.entries(value)) if (!SKIP.has(key)) walk(item, key, at)
    }
  }
  // Kotoba N3, Latihan soal, dan simulasi menulis kananya sendiri di sebelah tulisan kanjinya.
  const pairs = (value, at) => {
    if (!value || typeof value !== 'object') return
    const text = value.jp ?? value.text
    if (typeof value.kana === 'string' && typeof text === 'string' && KANJI.test(text)) {
      const plain = text.replace(/[\[\]]/g, '')
      const kana = value.kana.replace(/[\[\]]/g, '')
      if (!/[A-Za-z〜~^|（）()]/.test(plain))
        rows.set(`${plain}|${kana}`, { text: plain, at, spoken: kana, shown: kana })
    }
    for (const item of Object.values(value)) pairs(item, at)
  }
  for (const file of files()) {
    const data = JSON.parse(readFileSync(`content/${file}`, 'utf8'))
    if (SHOWN.test(file)) walk(data, '', file)
    // Kamus, butir kanji, dan papan kota berisi potongan kata, bukan kata utuh.
    if (!/^(glossary|items|signs)/.test(file)) pairs(data, file)
  }
  // Buku JFT: furigana ditulis di naskahnya sendiri, `{工場|こうじょう}`. Naskah memuat semua yang ada di PDF dan audio.
  for (const file of readdirSync('tools/buku-jft/bab').filter((name) => name.endsWith('.py'))) {
    const script = readFileSync(`tools/buku-jft/bab/${file}`, 'utf8')
    for (const [, value] of script.matchAll(/'([^'\n]*\{[^'\n|{}]+\|[^'\n]*)'/g))
      for (const part of value.split(/\\n|(?<=[。？！])/)) {
        const line = part.replace(/[【】\s]/g, '')
        const read = (group) => line.replace(/\{([^|{}]+)\|([^|{}]+)\}/g, group)
        const [text, kana] = [read('$1'), read('$2')]
        if (KANJI.test(text) && text.length > 1 && !/[A-Za-z〜~|（）()]/.test(text))
          rows.set(`${text}|${kana}`, { text, at: `buku-jft/${file}`, spoken: kana, shown: kana })
      }
  }
  return [...rows.values()]
}

export async function checkReadings() {
  const rows = await readingRows()
  const passed = new Set(existsSync(OK_PATH) ? JSON.parse(readFileSync(OK_PATH, 'utf8')).lulus : [])
  return {
    checked: rows.length,
    problems: rows
      .filter((row) => !passed.has(readingMark(row)))
      .map((row) => `${row.at}: ${row.text} dibaca ${row.shown}`),
  }
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? '').href) {
  const rows = await readingRows()
  process.stdout.write(JSON.stringify(rows.map((row) => ({ ...row, mark: readingMark(row) }))))
}
