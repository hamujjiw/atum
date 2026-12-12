// Menjaga layar pertama atum tidak kembali putih lama (laporan pemilik 12 Desember 2026).
// Dijalankan sesudah `npm run build`:
// 1. #root di dist/index.html berisi layar pembuka statis, jadi ada gambar begitu HTML tiba.
// 2. main.tsx tidak lagi menunggu indeks suara sebelum render.
// 3. Ukuran gzip semua yang harus diunduh sebelum render pertama (potongan masuk, NormalApp, kamus konten bahasa
//    Inggris, beserta impor statis dan CSS-nya) tidak melewati BUDGET. Graf potongan ditulis plugin
//    atum-chunk-graph di vite.config.ts.
import { existsSync, readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { gzipSync } from 'node:zlib'

/** Batas gzip muatan sebelum render pertama. Naikkan hanya dengan alasan, catat di Keputusan bagian 9. */
const BUDGET_KB = 1200
/** Modul yang ditunggu sebelum render pertama (main.tsx dan await tingkat atas di contentService.ts). */
const AWAITED = [/src\/app\/NormalApp\.tsx$/, /content\/i18n\/en\.json\?raw$/]

const failures = []
const graphPath = 'node_modules/.cache/atum/chunk-graph.json'
if (!existsSync('dist/index.html') || !existsSync(graphPath)) {
  console.error('Jalankan npm run build dulu (dist/index.html dan graf potongan belum ada).')
  process.exit(1)
}

const html = readFileSync('dist/index.html', 'utf8')
const root = /<div id="root">([\s\S]*?)<\/div>\s*<\/body>/.exec(html)?.[1] ?? ''
if (!/class="boot"/.test(root) || !/class="boot-word"/.test(root))
  failures.push(
    '#root di index.html harus berisi layar pembuka statis (.boot dengan paw dan tulisan atum).',
  )

const main = readFileSync('src/main.tsx', 'utf8')
if (/voiceReady/.test(main))
  failures.push('main.tsx tidak boleh menunggu indeks suara (voiceReady) sebelum render pertama.')

const graph = JSON.parse(readFileSync(graphPath, 'utf8'))
if (resolve(graph.outDir ?? '') !== resolve('dist')) {
  console.error(
    `Graf potongan berasal dari build ke ${graph.outDir}, bukan dist. Jalankan npm run build lagi.`,
  )
  process.exit(1)
}
const { chunks } = graph
const byFile = new Map(chunks.map((chunk) => [chunk.file, chunk]))
const roots = chunks.filter(
  (chunk) => chunk.entry || AWAITED.some((pattern) => pattern.test(chunk.facade ?? '')),
)
if (roots.length !== AWAITED.length + 1)
  failures.push(`Modul yang ditunggu tidak ketemu di graf potongan (${roots.length} akar).`)

const files = new Set()
const visit = (file) => {
  if (files.has(file)) return
  files.add(file)
  const chunk = byFile.get(file)
  if (!chunk) return
  for (const css of chunk.css) files.add(css)
  for (const next of chunk.imports) visit(next)
}
for (const chunk of roots) visit(chunk.file)
for (const [, href] of html.matchAll(/<link rel="stylesheet"[^>]*href="\/([^"]+)"/g))
  files.add(href)

const sizes = [...files].map((file) => [file, gzipSync(readFileSync(`dist/${file}`)).length])
const total = sizes.reduce((sum, [, size]) => sum + size, 0)
const kb = (bytes) => `${Math.round(bytes / 1024)} KB`
if (total > BUDGET_KB * 1024) {
  failures.push(
    `Muatan sebelum render pertama ${kb(total)} gzip, batasnya ${BUDGET_KB} KB. Terbesar:\n` +
      sizes
        .sort((a, b) => b[1] - a[1])
        .slice(0, 6)
        .map(([file, size]) => `  ${kb(size)}  ${file}`)
        .join('\n') +
      '\nPindahkan data besar ke impor dinamis yang ditunggu rute yang memakainya, bukan render pertama.',
  )
}

if (failures.length) {
  console.error(failures.join('\n'))
  process.exit(1)
}
console.log(
  `Muat pertama: layar pembuka ada di HTML, ${files.size} berkas ${kb(total)} gzip sebelum render (batas ${BUDGET_KB} KB).`,
)
