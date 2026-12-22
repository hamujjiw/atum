// Menulis content/kana-hints.json dari letters.mjs: node tools/memory-art/build.mjs
import { readFileSync, writeFileSync } from 'node:fs'
import prettier from 'prettier'
import { LETTERS } from './letters.mjs'

const file = 'content/kana-hints.json'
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
const options = await prettier.resolveConfig(file)
writeFileSync(file, await prettier.format(JSON.stringify(out), { ...options, filepath: file }))
console.log(`${base.length} huruf → ${file}`)
