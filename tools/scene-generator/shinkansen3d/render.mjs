// node render.mjs <folder dengan node_modules/three> <keluaran>
// Merender kereta 3D ke tiba-kereta.png (pintu tertutup) dan tiba-kereta-buka.png (pintu terbuka).
import { createServer } from 'node:http'
import { readFileSync, existsSync, writeFileSync } from 'node:fs'
import { extname, join } from 'node:path'
import { chromium } from '@playwright/test'

const [root, out] = process.argv.slice(2)
const here = new URL('.', import.meta.url).pathname
const types = { '.html': 'text/html', '.js': 'text/javascript', '.mjs': 'text/javascript' }
const server = createServer((request, response) => {
  const path = decodeURIComponent(request.url.split('?')[0])
  const file = path.endsWith('.html') ? join(here, path) : join(root, path)
  if (!existsSync(file)) {
    response.writeHead(404).end()
    return
  }
  response
    .writeHead(200, { 'content-type': types[extname(file)] ?? 'application/octet-stream' })
    .end(readFileSync(file))
})
await new Promise((resolve) => server.listen(0, resolve))
const origin = `http://localhost:${server.address().port}`
const base = `${origin}/train.html`
const browser = await chromium.launch({
  executablePath: process.env.CHROMIUM ?? '/opt/pw-browsers/chromium',
  args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'],
})
const jobs = process.env.JOB
  ? [[process.env.JOB, `?mode=${process.env.MODE}${process.env.OPEN ? '&open=1' : ''}`]]
  : [
      ['tiba-kereta.png', '?mode=train'],
      ['tiba-latar.jpg', '?mode=back'],
      ['tiba-jauh.jpg', '?mode=wide'],
      ['tiba-dekat.jpg', '?mode=close'],
      ['tiba-dekat-buka.jpg', '?mode=close&open=1'],
    ]
for (const [name, query] of jobs) {
  const page = await browser.newPage({ viewport: { width: 1200, height: 1848 } })
  page.on('console', (message) => console.log('[page]', message.text()))
  page.on('pageerror', (error) => console.log('[error]', error.message))
  await page.goto(base + query)
  await page.waitForFunction(() => window.__done === true, null, { timeout: 180000 })
  const opaque = name.endsWith('.jpg')
  await page
    .locator('canvas')
    .screenshot(
      opaque
        ? { path: join(out, name), type: 'jpeg', quality: 90 }
        : { path: join(out, name), omitBackground: true },
    )
  console.log(name, JSON.stringify(await page.evaluate(() => window.__info)))
  await page.close()
}
await browser.close()
server.close()
