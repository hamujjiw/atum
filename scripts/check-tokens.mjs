// Memeriksa bahwa setiap var(--nama) di CSS Modules punya definisi: di tokens.css, di berkas CSS mana pun,
// atau diisi dari komponen (style={{ '--nama': ... }} atau setProperty). Token salah nama diam-diam jatuh
// ke nilai bawaan browser (misalnya sudut runcing), jadi pemeriksaan ini dijalankan bersama lint.
import { readFileSync, readdirSync } from 'node:fs'
import { join } from 'node:path'

const files = []
const walk = (dir) => {
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const path = join(dir, entry.name)
    if (entry.isDirectory()) walk(path)
    else if (/\.(css|tsx?)$/.test(entry.name)) files.push(path)
  }
}
walk('src')
const svgs = []
const walkSvg = (dir) => {
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const path = join(dir, entry.name)
    if (entry.isDirectory()) walkSvg(path)
    else if (entry.name.endsWith('.svg')) svgs.push(path)
  }
}
walkSvg('src/assets')

const defined = new Set()
for (const file of [...files, ...svgs]) {
  const text = readFileSync(file, 'utf8')
  for (const [, name] of text.matchAll(/(--[\w-]+)\s*:/g)) defined.add(name)
  for (const [, name] of text.matchAll(/['"`](--[\w-]+)['"`]/g)) defined.add(name)
  for (const [, name] of text.matchAll(/(--[\w-]+)\$\{/g)) defined.add(`${name}*`)
}

const missing = []
for (const file of files.filter((f) => f.endsWith('.css'))) {
  const lines = readFileSync(file, 'utf8').split('\n')
  lines.forEach((line, index) => {
    for (const [, name, fallback] of line.matchAll(/var\((--[\w-]+)\s*(,)?/g)) {
      if (fallback || defined.has(name)) continue
      if ([...defined].some((d) => d.endsWith('*') && name.startsWith(d.slice(0, -1)))) continue
      missing.push(`${file}:${index + 1}  ${name}`)
    }
  })
}

if (missing.length) {
  console.error(`Token CSS tanpa definisi (${missing.length}):\n${missing.join('\n')}`)
  process.exit(1)
}
console.log('Semua token CSS terdefinisi.')
