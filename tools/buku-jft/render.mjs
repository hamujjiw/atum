// HTML Buku JFT → PDF A4: node tools/buku-jft/render.mjs dist-buku-jft/jft-01.html ... [--out public/buku-jft]
// Gagal kalau ada isi yang keluar dari halamannya atau jumlah halamannya bukan PAGES.
import { mkdirSync, readFileSync } from 'node:fs'
import path from 'node:path'
import { PDFDocument } from 'pdf-lib'
import { chromium } from 'playwright'

const PAGES = 8
const args = process.argv.slice(2)
const at = args.indexOf('--out')
const out = at < 0 ? null : args.splice(at, 2)[1]
if (out) mkdirSync(out, { recursive: true })
const browser = await chromium.launch(
  process.env.PW_CHROMIUM ? { executablePath: process.env.PW_CHROMIUM } : {},
)
let failed = false
const queue = [...args]
const worker = async () => {
  const page = await browser.newPage({ viewport: { width: 794, height: 1123 } })
  await page.emulateMedia({ colorScheme: 'light', media: 'print' })
  for (let source = queue.shift(); source; source = queue.shift()) {
    await page.goto('file://' + path.resolve(source))
    await page.evaluate(() => document.fonts.ready)
    const target = path.join(out ?? path.dirname(source), path.basename(source, '.html') + '.pdf')
    const number = Number(/jft-(\d+)/.exec(source)?.[1])
    const over = await page.evaluate(() =>
      [...document.querySelectorAll('.page')].map((el) => el.scrollHeight - el.clientHeight),
    )
    await page.pdf({
      path: target,
      format: 'A4',
      printBackground: true,
      preferCSSPageSize: true,
      displayHeaderFooter: true,
      headerTemplate: '<span></span>',
      // Templat kaki halaman Playwright tidak membaca CSS halaman, jadi warnanya ditulis langsung (abu-abu sumi-3).
      footerTemplate: `<div style="width:100%;font-size:7px;color:#6b7280;font-family:sans-serif;padding:0 13mm;display:flex;justify-content:space-between"><span>atum, Buku JFT bab ${number}</span><span class="pageNumber"></span></div>`,
    })
    const pages = (await PDFDocument.load(readFileSync(target))).getPageCount()
    const ok = pages === PAGES && over.every((px) => px <= 1)
    failed ||= !ok
    console.log(`${target}: ${pages} halaman${ok ? '' : ` [CEK, lebih px per halaman: ${over}]`}`)
  }
}
await Promise.all([worker(), worker(), worker()])
await browser.close()
process.exit(failed ? 1 : 0)
