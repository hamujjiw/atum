// Menyusun content/i18n/en.json untuk isi yang baru dibangun: hanya teks yang dipakai, dengan terjemahan dari
// spesifikasi generator lebih dulu, lalu dari kamus lama (berkas sekarang dan versi di commit terakhir).
import { execFileSync } from 'node:child_process'
import { readFileSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { collectContentStrings } from '../../scripts/i18n/strings.mjs'

const [root, generatedPath] = process.argv.slice(2)
const repo = join(dirname(fileURLToPath(import.meta.url)), '..', '..')
const generated = JSON.parse(readFileSync(generatedPath, 'utf8'))
const current = JSON.parse(readFileSync(join(root, 'i18n', 'en.json'), 'utf8'))
let committed = {}
try {
  committed = JSON.parse(
    execFileSync('git', ['show', 'HEAD:content/i18n/en.json'], { cwd: repo, encoding: 'utf8' }),
  )
} catch {
  // Tanpa riwayat git: cukup kamus sekarang.
}

const out = {}
const missing = []
for (const [text] of collectContentStrings(root)) {
  const english = generated[text] ?? current[text] ?? committed[text]
  if (english === undefined) missing.push(text)
  else out[text] = english
}
const sorted = Object.fromEntries(
  Object.entries(out).sort(([a], [b]) => (a < b ? -1 : a > b ? 1 : 0)),
)
writeFileSync(join(root, 'i18n', 'en.json'), `${JSON.stringify(sorted, null, 2)}\n`)
console.log(`en.json: ${Object.keys(sorted).length} teks, ${missing.length} belum diterjemahkan`)
if (missing.length) console.log(missing.slice(0, 20).join('\n'))
