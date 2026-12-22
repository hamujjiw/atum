// Menulis content/kana-hints.json dari letters.mjs dan content/kanji-hints.json dari kanji.mjs (Paw 1 sampai 48),
// kanji-n4.mjs, dan kanji-n3.mjs: node tools/memory-art/build.mjs
import { readFileSync, writeFileSync } from 'node:fs'
import prettier from 'prettier'
import { KANJI } from './kanji.mjs'
import { N3 } from './kanji-n3.mjs'
import { N4 } from './kanji-n4.mjs'
import { LETTERS } from './letters.mjs'

async function save(file, data) {
  const options = await prettier.resolveConfig(file)
  writeFileSync(file, await prettier.format(JSON.stringify(data), { ...options, filepath: file }))
  console.log(`${Object.keys(data).length} huruf → ${file}`)
}

const { strokes } = JSON.parse(readFileSync('content/strokes.json', 'utf8'))
const kana = JSON.parse(readFileSync('content/kana.json', 'utf8'))
const base = ['hira', 'kata'].flatMap((script) =>
  kana[script].gojuon.flat().flatMap((cell) => (cell ? [cell.kana] : [])),
)
const missing = base.filter((letter) => !LETTERS[letter] || !strokes[letter])
const extra = Object.keys(LETTERS).filter((letter) => !base.includes(letter))
if (missing.length || extra.length) throw new Error(`kurang ${missing}, berlebih ${extra}`)
const out = Object.fromEntries(
  base.map((letter) => {
    const { id, en, art, ghost } = LETTERS[letter]
    if (Boolean(art) === Boolean(ghost))
      throw new Error(`${letter}: isi salah satu, art atau ghost`)
    return [letter, { id, en, ...(art ? { art } : { ghost }) }]
  }),
)
await save('content/kana-hints.json', out)

const kanjiStrokes = JSON.parse(readFileSync('content/strokes-kanji.json', 'utf8')).strokes
const expand = (map) =>
  map.replace(/([a-c.])(\d+)/g, (_, part, times) => part.repeat(Number(times)))
const all = { ...KANJI }
for (const [kanji, [map, parts, id, en]] of [...Object.entries(N4), ...Object.entries(N3)]) {
  if (all[kanji]) throw new Error(`${kanji}: ditulis dua kali`)
  all[kanji] = { map: expand(map), parts, id, en }
}
for (const [kanji, { map, parts, art }] of Object.entries(all)) {
  const count = kanjiStrokes[kanji]?.length
  if (!count) throw new Error(`${kanji}: goresannya tidak ada`)
  if (map && map.length !== count) throw new Error(`${kanji}: ${map.length} dari ${count} goresan`)
  if (Boolean(art) === Boolean(parts)) throw new Error(`${kanji}: isi salah satu, art atau parts`)
  parts?.forEach((_, at) => {
    if (!map.includes('abc'[at])) throw new Error(`${kanji}: bagian ${at + 1} tanpa goresan`)
  })
}
await save('content/kanji-hints.json', all)
