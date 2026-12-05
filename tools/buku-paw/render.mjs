// HTML Buku Paw → PDF A4: node tools/buku-paw/render.mjs dist-buku/paw-03.html [keluaran.pdf]
// Menolak buku yang lebih dari MAX_PAGES halaman. PW_CHROMIUM menunjuk Chromium bila terpasang terpisah.
import { readFileSync } from 'node:fs'
import { PDFDocument } from 'pdf-lib'
import { chromium } from 'playwright'
import { execFileSync } from 'node:child_process'
import path from 'node:path'

const MAX_PAGES = 8
const [source, target = source.replace(/\.html$/, '.pdf')] = process.argv.slice(2)
if (!source) {
  console.error('Pakai: node tools/buku-paw/render.mjs <paw-NN.html> [keluaran.pdf]')
  process.exit(1)
}
const number = Number(/paw-(\d+)/.exec(source)?.[1] ?? 0)
const browser = await chromium.launch(
  process.env.PW_CHROMIUM ? { executablePath: process.env.PW_CHROMIUM } : {},
)
const page = await browser.newPage()
await page.emulateMedia({ colorScheme: 'light', media: 'print' })
await page.goto('file://' + path.resolve(source), { waitUntil: 'networkidle' })
await page.evaluate(() => document.fonts.ready)
await page.pdf({
  path: target,
  format: 'A4',
  printBackground: true,
  preferCSSPageSize: true,
  displayHeaderFooter: true,
  headerTemplate: '<span></span>',
  // Templat kaki halaman Playwright tidak membaca CSS halaman, jadi warnanya ditulis langsung (abu-abu sumi-3).
  footerTemplate: `<div style="width:100%;font-size:7px;color:#6b7280;font-family:sans-serif;padding:0 15mm;display:flex;justify-content:space-between"><span>atum · Buku Paw · Paw ${number}</span><span class="pageNumber"></span></div>`,
})
await browser.close()
let pages = 0
try {
  pages = Number(/Pages:\s+(\d+)/.exec(execFileSync('pdfinfo', [target]).toString())?.[1] ?? 0)
} catch {
  const doc = await PDFDocument.load(readFileSync(target))
  pages = doc.getPageCount()
}
console.log(`${target}${pages ? `: ${pages} halaman` : ''}`)
if (pages > MAX_PAGES) {
  console.error(`Lebih dari ${MAX_PAGES} halaman. Kurangi isi atau soal.`)
  process.exit(1)
}
