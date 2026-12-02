// Merender docs/mockup/ujian.html ke ujian.jpg (layar HP) dan ujian-desktop.jpg. Pakai: node docs/mockup/render.mjs
import { chromium } from 'playwright'
import { fileURLToPath } from 'node:url'

const page = await (
  await chromium.launch(process.env.PW_CHROMIUM ? { executablePath: process.env.PW_CHROMIUM } : {})
).newPage({ viewport: { width: 1932, height: 1000 }, deviceScaleFactor: 1 })
await page.goto(new URL('./ujian.html', import.meta.url).href)
await page.evaluate(() => document.fonts.ready)
const [phones, desktop] = await page.locator('.sheet').all()
await phones.screenshot({ path: fileURLToPath(new URL('./ujian.jpg', import.meta.url)), quality: 88, type: 'jpeg' })
await desktop.screenshot({ path: fileURLToPath(new URL('./ujian-desktop.jpg', import.meta.url)), quality: 88, type: 'jpeg' })
await page.context().browser().close()
