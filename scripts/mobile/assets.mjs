// Membuat ikon dan layar pembuka (splash) Android & iOS dari aset paw atum lewat Playwright:
//   PW_CHROMIUM="/Applications/Google Chrome.app/Contents/MacOS/Google Chrome" node scripts/mobile/assets.mjs
import { copyFileSync, mkdirSync, readFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { chromium } from '@playwright/test'

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '../..')
const FONT_B64 = readFileSync(
  resolve(
    ROOT,
    'node_modules/@fontsource/plus-jakarta-sans/files/plus-jakarta-sans-latin-800-normal.woff2',
  ),
).toString('base64')

const PAW =
  '<path d="M32 30C38.5 30 43.5 33.5 47 38.5 49.5 42 51.5 45 51.5 49 51.5 53.5 48.5 56.5 44.5 56.5 41.5 56.5 40 55 37.8 55 36.3 56.8 34.3 57.8 32 57.8S27.7 56.8 26.2 55C24 55 22.5 56.5 19.5 56.5 15.5 56.5 12.5 53.5 12.5 49 12.5 45 14.5 42 17 38.5 20.5 33.5 25.5 30 32 30z"/>' +
  '<ellipse cx="13" cy="28.5" rx="5.4" ry="6.8" transform="rotate(-32 13 28.5)"/><ellipse cx="24.5" cy="18" rx="5.8" ry="7.4" transform="rotate(-10 24.5 18)"/>' +
  '<ellipse cx="39.5" cy="18" rx="5.8" ry="7.4" transform="rotate(10 39.5 18)"/><ellipse cx="51" cy="28.5" rx="5.4" ry="6.8" transform="rotate(32 51 28.5)"/>'

const iconSvg = (mode, scale) => {
  const rx = mode === 'round' ? 32 : mode === 'rounded' ? 14 : 0
  const bg =
    mode === 'foreground'
      ? ''
      : `<defs><linearGradient id="bg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#4A6CD4"/><stop offset="1" stop-color="#3A5BC7"/></linearGradient></defs><rect width="64" height="64" rx="${rx}" fill="url(#bg)"/>`
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" width="100%" height="100%">${bg}<g fill="#FFFFFF" transform="translate(32 33.5) scale(${scale}) translate(-32 -34)">${PAW}</g></svg>`
}

/** Serasi dengan layar pembuka web (.boot di index.html & BootSplash.tsx): paw biru + wordmark atum di atas #FAF7F0. */
const splashHtml = (width, height) => {
  const pawSize = Math.round(Math.min(width, height) * 0.22)
  const wordSize = Math.round(pawSize * 0.67)
  const gap = Math.round(pawSize * 0.1)
  return `<html><head><style>
    @font-face {
      font-family: 'Plus Jakarta Sans';
      font-weight: 800;
      src: url('data:font/woff2;base64,${FONT_B64}') format('woff2');
    }
  </style></head><body style="margin:0;width:${width}px;height:${height}px;background:#FAF7F0;display:flex;align-items:center;justify-content:center;gap:${gap}px;padding-right:${gap}px;box-sizing:border-box;">
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="6 10 52 50" width="${pawSize}" height="${pawSize}" style="flex-shrink:0;display:block">
      <g fill="#3A5BC7">${PAW}</g>
    </svg>
    <span style="font-family:'Plus Jakarta Sans',sans-serif;font-size:${wordSize}px;font-weight:800;line-height:1;letter-spacing:-0.04em;color:#2E4AA6;">atum</span>
  </body></html>`
}

const ANDROID_ICONS = [
  ['mdpi', 48, 108],
  ['hdpi', 72, 162],
  ['xhdpi', 96, 216],
  ['xxhdpi', 144, 324],
  ['xxxhdpi', 192, 432],
]

const ANDROID_SPLASHES = [
  ['drawable/splash.png', 480, 320],
  ['drawable-port-mdpi/splash.png', 320, 480],
  ['drawable-port-hdpi/splash.png', 480, 800],
  ['drawable-port-xhdpi/splash.png', 720, 1280],
  ['drawable-port-xxhdpi/splash.png', 960, 1600],
  ['drawable-port-xxxhdpi/splash.png', 1280, 1920],
  ['drawable-land-mdpi/splash.png', 480, 320],
  ['drawable-land-hdpi/splash.png', 800, 480],
  ['drawable-land-xhdpi/splash.png', 1280, 720],
  ['drawable-land-xxhdpi/splash.png', 1600, 960],
  ['drawable-land-xxxhdpi/splash.png', 1920, 1280],
]

const browser = await chromium.launch(
  process.env.PW_CHROMIUM
    ? { executablePath: process.env.PW_CHROMIUM, args: ['--no-sandbox'] }
    : {},
)

async function renderSvg(outPath, size, svg, transparent) {
  mkdirSync(dirname(outPath), { recursive: true })
  const page = await browser.newPage({ viewport: { width: size, height: size } })
  await page.setContent(`<html><body style="margin:0;background:transparent">${svg}</body></html>`)
  await page.screenshot({ path: outPath, omitBackground: transparent })
  await page.close()
}

for (const [density, iconSize, fgSize] of ANDROID_ICONS) {
  const dir = resolve(ROOT, `android/app/src/main/res/mipmap-${density}`)
  await renderSvg(`${dir}/ic_launcher.png`, iconSize, iconSvg('rounded', 0.8), true)
  await renderSvg(`${dir}/ic_launcher_round.png`, iconSize, iconSvg('round', 0.78), true)
  await renderSvg(`${dir}/ic_launcher_foreground.png`, fgSize, iconSvg('foreground', 0.52), true)
}

for (const [rel, width, height] of ANDROID_SPLASHES) {
  const outPath = resolve(ROOT, `android/app/src/main/res/${rel}`)
  mkdirSync(dirname(outPath), { recursive: true })
  const page = await browser.newPage({ viewport: { width, height } })
  await page.setContent(splashHtml(width, height))
  await page.screenshot({ path: outPath })
  await page.close()
}

const iosIcon = resolve(ROOT, 'ios/App/App/Assets.xcassets/AppIcon.appiconset/AppIcon-512@2x.png')
await renderSvg(iosIcon, 1024, iconSvg('square', 0.76), false)

const iosSplashDir = resolve(ROOT, 'ios/App/App/Assets.xcassets/Splash.imageset')
const iosSplashBase = `${iosSplashDir}/splash-2732x2732.png`
{
  const page = await browser.newPage({
    viewport: { width: 1366, height: 1366 },
    deviceScaleFactor: 2,
  })
  await page.setContent(splashHtml(1366, 1366))
  await page.screenshot({ path: iosSplashBase })
  await page.close()
}
copyFileSync(iosSplashBase, `${iosSplashDir}/splash-2732x2732-1.png`)
copyFileSync(iosSplashBase, `${iosSplashDir}/splash-2732x2732-2.png`)

await browser.close()
console.log('MOBILE_ASSETS_OK')
