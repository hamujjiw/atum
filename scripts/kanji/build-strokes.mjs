// Membuat content/strokes-kanji.json: urutan goresan semua kanji di items.json dari KanjiVG
// (CC BY-SA 3.0, http://kanjivg.tagaini.net, karya Ulrich Apel dan kontributor), sama bentuknya dengan strokes.json.
//   node scripts/kanji/build-strokes.mjs
// Argumen opsional: berkas goresan awal; data lama tetap disimpan untuk progres pengguna lama.
// Di jaringan yang memakai proxy, jalankan dengan NODE_USE_ENV_PROXY=1.
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'

const ROOT = fileURLToPath(new URL('../../', import.meta.url))
const CACHE = join(ROOT, 'node_modules/.cache/atum-kanjivg')
mkdirSync(CACHE, { recursive: true })

const items = JSON.parse(readFileSync(join(ROOT, 'content/items.json'), 'utf8'))
const kanji = items.filter((item) => item.type === 'kanji').map((item) => item.jp)

async function svgOf(char) {
  const name = `${char.codePointAt(0).toString(16).padStart(5, '0')}.svg`
  const file = join(CACHE, name)
  if (existsSync(file)) return readFileSync(file, 'utf8')
  const url = `https://raw.githubusercontent.com/KanjiVG/kanjivg/master/kanji/${name}`
  const response = await fetch(url)
  if (!response.ok) throw new Error(`${char}: ${response.status} dari ${url}`)
  const text = await response.text()
  writeFileSync(file, text)
  return text
}

/** Jalur goresan dalam urutan tulis. Atribut d diambil dari elemen path yang id-nya berakhir -sN. */
function strokesOf(svg) {
  const found = [...svg.matchAll(/<path[^>]*id="kvg:[0-9a-f]+-s(\d+)"[^>]*\sd="([^"]+)"/g)]
  return found.sort((a, b) => Number(a[1]) - Number(b[1])).map((match) => match[2])
}

const previous = JSON.parse(
  readFileSync(process.argv[2] ?? join(ROOT, 'content/strokes-kanji.json'), 'utf8'),
)
const strokes = { ...previous.strokes }
for (const char of kanji) {
  const list = strokesOf(await svgOf(char))
  if (list.length === 0) throw new Error(`${char}: tidak ada goresan di berkas KanjiVG`)
  strokes[char] = list
}

const existing = JSON.parse(readFileSync(join(ROOT, 'content/strokes.json'), 'utf8'))
const output = {
  source: existing.source,
  license: existing.license,
  viewBox: existing.viewBox,
  strokes,
}
writeFileSync(join(ROOT, 'content/strokes-kanji.json'), JSON.stringify(output))
console.log(
  `${kanji.length} kanji, ${Object.values(strokes).flat().length} goresan -> content/strokes-kanji.json`,
)
