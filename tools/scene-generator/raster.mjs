// Ubah kartu SVG yang terlalu berat (ribuan titik bunga) jadi JPG lewat Playwright, lalu hapus SVG-nya.
//   node tools/scene-generator/raster.mjs src/assets/kota/okayama.svg
import { unlinkSync } from 'node:fs'
import { resolve } from 'node:path'
import { chromium } from 'playwright'

const file = resolve(process.argv[2])
// Di lingkungan dengan Chromium terpasang terpisah, arahkan lewat PW_CHROMIUM (mis. /opt/pw-browsers/chromium).
const browser = await chromium.launch(
  process.env.PW_CHROMIUM
    ? { executablePath: process.env.PW_CHROMIUM, args: ['--no-sandbox'] }
    : {},
)
const page = await browser.newPage({ viewport: { width: 600, height: 390 }, deviceScaleFactor: 2 })
await page.goto(`file://${file}`)
await page.screenshot({ path: file.replace(/\.svg$/, '.jpg'), type: 'jpeg', quality: 84 })
await browser.close()
unlinkSync(file)
