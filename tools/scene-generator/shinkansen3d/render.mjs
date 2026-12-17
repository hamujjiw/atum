// node render.mjs <folder dengan node_modules/three> <keluaran>
// Merender kereta 3D ke tiba-kereta.png (pintu tertutup) dan tiba-kereta-buka.png (pintu terbuka).
import { createServer } from 'node:http'
import { readFileSync, statSync } from 'node:fs'
import { extname, join, resolve, sep } from 'node:path'
import { fileURLToPath } from 'node:url'
import { chromium } from '@playwright/test'

const [root, out] = process.argv.slice(2)
if (!root || !out) {
  console.error('Pemakaian: node render.mjs <folder dengan node_modules/three> <keluaran>')
  process.exit(1)
}
const hereDir = resolve(fileURLToPath(new URL('.', import.meta.url)))
const rootDir = resolve(root)
const types = { '.html': 'text/html', '.js': 'text/javascript', '.mjs': 'text/javascript' }
const server = createServer((request, response) => {
  let path
  try {
    path = decodeURIComponent((request.url ?? '/').split('?')[0])
  } catch {
    response.writeHead(400).end()
    return
  }
  if (path.includes('\0')) {
    response.writeHead(400).end()
    return
  }
  const baseDir = path.endsWith('.html') ? hereDir : rootDir
  const file = resolve(baseDir, path.replace(/^\/+/, ''))
  if (!file.startsWith(baseDir + sep) || !statSync(file, { throwIfNoEntry: false })?.isFile()) {
    response.writeHead(404).end()
    return
  }
  response
    .writeHead(200, { 'content-type': types[extname(file)] ?? 'application/octet-stream' })
    .end(readFileSync(file))
})
await new Promise((done) => server.listen(0, '127.0.0.1', done))
const origin = `http://127.0.0.1:${server.address().port}`
const base = `${origin}/train.html`
const DEFAULT_CHROMIUM = '/opt/pw-browsers/chromium'
const executablePath =
  process.env.PW_CHROMIUM ??
  process.env.CHROMIUM ??
  (statSync(DEFAULT_CHROMIUM, { throwIfNoEntry: false })?.isFile() ? DEFAULT_CHROMIUM : undefined)
const browser = await chromium.launch({
  executablePath,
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
try {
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
} finally {
  await browser.close()
  server.close()
}
