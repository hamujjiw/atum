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

/**
 * Batas gzip muatan sebelum render pertama (termasuk `src/app/App.tsx` yang ditunggu `NormalApp.tsx`).
 * Catatan: setelah memindahkan `bukuPawManifest.json` dan `placement.json` ke impor dinamis, jalur ID
 * berada di sekitar 1.149 KB gzip (batas 1.200 KB). Kamus `content/i18n/en.json` kini dipecah saat build
 * menjadi modul virtual per ember fitur (`virtual:atum-en-dict/*`), sehingga render pertama jalur EN
 * hanya menunggu ember `core`; ember lain dimuat malas saat rutenya dibuka. `stories.json` hanya dimuat rute
 * cerita, dan judulnya dari `virtual:atum-story-titles`. Sisa terbesar adalah data sinkron (`paw-index.json`,
 * `items.json`, `glossary.json`, dan `stages.json`).
 */
const BUDGET_ID_KB = 1201
const BUDGET_EN_KB = 1350
const BUDGET_ADMIN_KB = 200
/** Modul yang ditunggu sebelum render pertama (main.tsx dan NormalApp.tsx). */
const CORE_AWAITED = [/src[\\/]app[\\/]NormalApp\.tsx$/, /src[\\/]app[\\/]App\.tsx$/]
const EN_DICT = /virtual:atum-en-dict\/core$/
const ADMIN_ENTRY = /src[\\/]screens[\\/]admin[\\/]AdminDashboardApp\.tsx$/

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

const voicePack = readFileSync('src/services/local/voicePack.ts', 'utf8')
if (/export\s+const\s+voiceReady[^=]*=\s*ensureVoiceIndex\s*\(/.test(voicePack))
  failures.push('voicePack.ts tidak boleh memanggil ensureVoiceIndex() langsung saat impor modul.')

const graph = JSON.parse(readFileSync(graphPath, 'utf8'))
if (resolve(graph.outDir ?? '') !== resolve('dist')) {
  console.error(
    `Graf potongan berasal dari build ke ${graph.outDir}, bukan dist. Jalankan npm run build lagi.`,
  )
  process.exit(1)
}
const { chunks } = graph
const byFile = new Map(chunks.map((chunk) => [chunk.file, chunk]))

const collect = (patterns) => {
  const roots = chunks.filter(
    (chunk) => chunk.entry || patterns.some((pattern) => pattern.test(chunk.facade ?? '')),
  )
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
  return { roots, files, sizes, total }
}

const kb = (bytes) => `${Math.round(bytes / 1024)} KB`
const topSix = (sizes) =>
  [...sizes]
    .sort((a, b) => b[1] - a[1])
    .slice(0, 6)
    .map(([file, size]) => `  ${kb(size)}  ${file}`)
    .join('\n')

const idBundle = collect(CORE_AWAITED)
if (idBundle.roots.length !== CORE_AWAITED.length + 1)
  failures.push(
    `Modul inti yang ditunggu tidak ketemu di graf potongan (${idBundle.roots.length} akar).`,
  )

const enBundle = collect([...CORE_AWAITED, EN_DICT])
if (enBundle.roots.length !== CORE_AWAITED.length + 2)
  failures.push(
    `Modul EN yang ditunggu tidak ketemu di graf potongan (${enBundle.roots.length} akar).`,
  )

const adminBundle = collect([/src[\\/]app[\\/]NormalApp\.tsx$/, ADMIN_ENTRY])
if (adminBundle.roots.length !== 3)
  failures.push(
    `Modul AdminDashboardApp tidak ketemu di graf potongan (${adminBundle.roots.length} akar).`,
  )

if (idBundle.total > BUDGET_ID_KB * 1024) {
  failures.push(
    `Muatan sebelum render pertama (ID) ${kb(idBundle.total)} gzip, batasnya ${BUDGET_ID_KB} KB. Terbesar:\n${topSix(idBundle.sizes)}`,
  )
}
if (enBundle.total > BUDGET_EN_KB * 1024) {
  failures.push(
    `Muatan sebelum render pertama (EN) ${kb(enBundle.total)} gzip, batasnya ${BUDGET_EN_KB} KB. Terbesar:\n${topSix(enBundle.sizes)}\nPindahkan data besar ke impor dinamis yang ditunggu rute yang memakainya, bukan render pertama.`,
  )
}
if (adminBundle.total > BUDGET_ADMIN_KB * 1024) {
  failures.push(
    `Muatan AdminDashboardApp ${kb(adminBundle.total)} gzip, batasnya ${BUDGET_ADMIN_KB} KB. Terbesar:\n${topSix(adminBundle.sizes)}`,
  )
}
if ([...adminBundle.files].some((file) => /voicePack/.test(file))) {
  failures.push('AdminDashboardApp tidak boleh mengimpor voicePack secara statis.')
}

if (failures.length) {
  console.error(failures.join('\n'))
  process.exit(1)
}
console.log(
  `Muat pertama: layar pembuka ada di HTML | ID ${idBundle.files.size} berkas ${kb(idBundle.total)} gzip (batas ${BUDGET_ID_KB} KB) | EN ${enBundle.files.size} berkas ${kb(enBundle.total)} gzip (batas ${BUDGET_EN_KB} KB) | Admin ${adminBundle.files.size} berkas ${kb(adminBundle.total)} gzip (batas ${BUDGET_ADMIN_KB} KB).`,
)
