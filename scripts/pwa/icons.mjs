// Membuat ikon PWA dari ikon paw atum (biru polos dengan paw putih) lewat Playwright:
//   node scripts/pwa/icons.mjs
// Di lingkungan dengan Chromium terpasang terpisah, arahkan lewat PW_CHROMIUM (mis. /opt/pw-browsers/chromium).
import { mkdirSync } from 'node:fs'
import { chromium } from 'playwright'

const OUT = new URL('../../public/icons/', import.meta.url).pathname
mkdirSync(OUT, { recursive: true })

const PAW =
  '<path d="M32 30C38.5 30 43.5 33.5 47 38.5 49.5 42 51.5 45 51.5 49 51.5 53.5 48.5 56.5 44.5 56.5 41.5 56.5 40 55 37.8 55 36.3 56.8 34.3 57.8 32 57.8S27.7 56.8 26.2 55C24 55 22.5 56.5 19.5 56.5 15.5 56.5 12.5 53.5 12.5 49 12.5 45 14.5 42 17 38.5 20.5 33.5 25.5 30 32 30z"/>' +
  '<ellipse cx="13" cy="28.5" rx="5.4" ry="6.8" transform="rotate(-32 13 28.5)"/><ellipse cx="24.5" cy="18" rx="5.8" ry="7.4" transform="rotate(-10 24.5 18)"/>' +
  '<ellipse cx="39.5" cy="18" rx="5.8" ry="7.4" transform="rotate(10 39.5 18)"/><ellipse cx="51" cy="28.5" rx="5.4" ry="6.8" transform="rotate(32 51 28.5)"/>'

/** `round`: sudut membulat untuk ikon biasa; ikon maskable dan Apple diisi penuh dengan paw lebih kecil. */
const svg = (round, scale) =>
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" width="100%" height="100%">` +
  `<defs><linearGradient id="bg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#4A6CD4"/><stop offset="1" stop-color="#3A5BC7"/></linearGradient></defs>` +
  `<rect width="64" height="64" rx="${round ? 15 : 0}" fill="url(#bg)"/>` +
  `<g fill="#FFFFFF" transform="translate(32 33.5) scale(${scale}) translate(-32 -34)">${PAW}</g></svg>`

const ICONS = [
  ['icon-192.png', 192, true, 0.82],
  ['icon-512.png', 512, true, 0.82],
  ['maskable-192.png', 192, false, 0.66],
  ['maskable-512.png', 512, false, 0.66],
  ['apple-touch-icon.png', 180, false, 0.74],
]

const browser = await chromium.launch(
  process.env.PW_CHROMIUM
    ? { executablePath: process.env.PW_CHROMIUM, args: ['--no-sandbox'] }
    : {},
)
for (const [name, size, round, scale] of ICONS) {
  const page = await browser.newPage({ viewport: { width: size, height: size } })
  await page.setContent(
    `<html><body style="margin:0;background:transparent">${svg(round, scale)}</body></html>`,
  )
  await page.screenshot({ path: OUT + name, omitBackground: round })
  await page.close()
}
await browser.close()
