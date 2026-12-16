// Render massal HTML Buku Paw → PDF A4 dalam SATU instans Chromium Playwright.
// Pakai:
//   node tools/buku-paw/render-batch.mjs --in dist-buku --out public/buku
//   node tools/buku-paw/render-batch.mjs dist-buku/paw-01.html dist-buku/paw-02.html --out public/buku
// Opsi: --concurrency <N> (bawaan 4), --max-pages <N> (bawaan 8).
// PW_CHROMIUM menunjuk Chromium/Chrome bila terpasang terpisah.
import { existsSync, mkdirSync, readdirSync, readFileSync } from 'node:fs'
import path from 'node:path'
import { PDFDocument } from 'pdf-lib'
import { chromium } from 'playwright'

const DEFAULT_MAX_PAGES = 8
const DEFAULT_CONCURRENCY = 4
const MAC_CHROME = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'

function pawNumberOf(filePath) {
  return Number(/paw-(\d+)/.exec(path.basename(filePath))?.[1] ?? 0)
}

function parseArgs(argv) {
  let inDir = null
  let outDir = null
  let concurrency = DEFAULT_CONCURRENCY
  let maxPages = DEFAULT_MAX_PAGES
  const files = []

  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i]
    if (arg === '--in') {
      inDir = argv[++i]
    } else if (arg === '--out') {
      outDir = argv[++i]
    } else if (arg === '--concurrency') {
      concurrency = Math.max(1, Number(argv[++i]) || DEFAULT_CONCURRENCY)
    } else if (arg === '--max-pages') {
      maxPages = Math.max(1, Number(argv[++i]) || DEFAULT_MAX_PAGES)
    } else if (!arg.startsWith('--')) {
      files.push(arg)
    }
  }

  if (inDir) {
    const entries = readdirSync(inDir)
      .filter((name) => /^paw-\d+\.html$/.test(name))
      .map((name) => path.join(inDir, name))
    files.push(...entries)
  }

  files.sort((a, b) => pawNumberOf(a) - pawNumberOf(b) || a.localeCompare(b))
  return { files, outDir, concurrency, maxPages }
}

const { files, outDir, concurrency, maxPages } = parseArgs(process.argv.slice(2))
if (files.length === 0) {
  console.error(
    'Pakai: node tools/buku-paw/render-batch.mjs --in <folder-html> [--out <folder-pdf>] | <paw-NN.html ...>',
  )
  process.exit(1)
}

if (outDir) {
  mkdirSync(outDir, { recursive: true })
}

const executablePath = process.env.PW_CHROMIUM || (existsSync(MAC_CHROME) ? MAC_CHROME : undefined)
const started = Date.now()
const browser = await chromium.launch(executablePath ? { executablePath } : {})

const results = new Array(files.length)
let cursor = 0

async function worker() {
  const page = await browser.newPage()
  await page.emulateMedia({ colorScheme: 'light', media: 'print' })
  try {
    while (true) {
      const idx = cursor
      cursor += 1
      if (idx >= files.length) break

      const source = files[idx]
      const target = outDir
        ? path.join(outDir, path.basename(source).replace(/\.html$/, '.pdf'))
        : source.replace(/\.html$/, '.pdf')
      mkdirSync(path.dirname(path.resolve(target)), { recursive: true })

      const number = pawNumberOf(source)
      await page.goto('file://' + path.resolve(source), { waitUntil: 'networkidle' })
      await page.evaluate(() => document.fonts.ready)
      await page.pdf({
        path: target,
        format: 'A4',
        printBackground: true,
        preferCSSPageSize: true,
        displayHeaderFooter: true,
        headerTemplate: '<span></span>',
        footerTemplate: `<div style="width:100%;font-size:7px;color:#6b7280;font-family:sans-serif;padding:0 15mm;display:flex;justify-content:space-between"><span>atum · Buku Paw · Paw ${number}</span><span class="pageNumber"></span></div>`,
      })

      const doc = await PDFDocument.load(readFileSync(target))
      const pages = doc.getPageCount()
      results[idx] = { source, target, number, pages, ok: pages > 0 && pages <= maxPages }
    }
  } finally {
    await page.close()
  }
}

try {
  const workers = Array.from({ length: Math.min(concurrency, files.length) }, () => worker())
  await Promise.all(workers)
} finally {
  await browser.close()
}

const failed = []
for (const r of results) {
  const mark = r.ok ? 'OK' : 'LEBIH'
  console.log(`${r.target}: ${r.pages} halaman [${mark}]`)
  if (!r.ok) failed.push(r)
}

const elapsed = ((Date.now() - started) / 1000).toFixed(1)
const passed = results.length - failed.length
console.log(
  `Selesai: ${passed}/${results.length} PDF lolos (<= ${maxPages} halaman) dalam ${elapsed} dtk.`,
)

if (failed.length > 0) {
  for (const r of failed) {
    console.error(
      `Gagal: ${r.target} memiliki ${r.pages} halaman (batas ${maxPages}). Kurangi isi atau soal.`,
    )
  }
  process.exit(1)
}
