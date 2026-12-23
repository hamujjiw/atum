// Bangun satu berkas HTML yang bisa dibuka di HP: node tools/pratinjau-mandarin/bangun.mjs <keluaran.html>
import { readdirSync, readFileSync, writeFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { build } from 'vite'

const sini = fileURLToPath(new URL('.', import.meta.url))
await build({ configFile: `${sini}vite.config.ts`, logLevel: 'warn' })
const aset = readdirSync(`${sini}dist/assets`)
const ambil = (akhiran) => {
  const berkas = aset.filter((nama) => nama.endsWith(akhiran))
  if (berkas.length !== 1) throw new Error(`Harus tepat satu ${akhiran}: ${aset.join(', ')}`)
  return readFileSync(`${sini}dist/assets/${berkas[0]}`, 'utf8')
}
const js = ambil('.js').replaceAll('</script', '<\\/script').replaceAll('\uFFFD', '\\uFFFD')
const css = ambil('.css').replaceAll('</style', '<\\/style')
const html = `<!DOCTYPE html>
<html lang="id">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Pratinjau Mandarin atum</title>
<meta name="claude:search" content="Pratinjau belajar Mandarin yang bisa dicoba: Stasiun Nada, menulis hanzi dengan urutan goresan, dan satu Paw contoh tentang menyapa dan menyebut nama. Berisi soal dengar, kartu kata, dan ulangan pendek.">
<meta name="theme-color" content="#3A5BC7">
<style>${css}</style>
</head>
<body>
<div id="root"></div>
<script type="module">${js}</script>
</body>
</html>
`
writeFileSync(process.argv[2], html)
console.log(`${process.argv[2]} (${Math.round(html.length / 1024)} KB)`)
