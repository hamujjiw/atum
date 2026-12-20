import { createHash } from 'node:crypto'
import { existsSync, readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { expect, test } from './base.ts'

test('web build tetap bebas kode Capacitor dan menerbitkan voice-manifest.json yang selaras', async ({
  page,
}) => {
  await page.goto('/mulai')
  await expect(page.locator('html')).not.toHaveAttribute('data-native')

  if (existsSync('dist/assets')) {
    const webAssets = readdirSync('dist/assets')
    expect(webAssets.some((file) => /capacitor|social-login/i.test(file))).toBe(false)
  }

  if (existsSync('dist/voice-manifest.json')) {
    const manifest = JSON.parse(readFileSync('dist/voice-manifest.json', 'utf8')) as {
      version: number
      buckets: Record<string, string>
    }
    expect(manifest.version).toBe(1)
    expect(manifest.buckets.fukuoka).toMatch(/^\/assets\/voice-index-fukuoka-[0-9a-f]+\.json$/)
    const bucketPath = join('dist', manifest.buckets.fukuoka!.replace(/^\/+/, ''))
    expect(existsSync(bucketPath)).toBe(true)
    const bucketData = JSON.parse(readFileSync(bucketPath, 'utf8')) as {
      clips: Record<string, [number, number, number]>
      urls: Record<string, string>
    }
    const sampleUrl = Object.values(bucketData.urls)[0]
    expect(sampleUrl).toMatch(/^\/assets\/voice-\d+-[^/]+\.bin$/)
    expect(existsSync(join('dist', sampleUrl!.replace(/^\/+/, '')))).toBe(true)
  }
})

test('dist-mobile (bila dibangun): bebas .bin/SW/buku dan hash CSP cocok dengan skrip inline index.html', () => {
  if (!existsSync('dist-mobile/index.html')) return
  const html = readFileSync('dist-mobile/index.html', 'utf8')
  const sourceHtml = readFileSync('index.html', 'utf8')
  const inlineScript = /<script(?![^>]*\bsrc=)[^>]*>([\s\S]*?)<\/script>/i.exec(sourceHtml)?.[1]
  expect(inlineScript).toBeTruthy()
  const expectedHash = createHash('sha256').update(inlineScript!, 'utf8').digest('base64')

  expect(html).toContain('http-equiv="Content-Security-Policy"')
  expect(html).toContain(`'sha256-${expectedHash}'`)
  expect(html).toContain('https://atum.pet')
  expect(html).toContain('https://*.supabase.co')
  expect(html).not.toContain('viewport-fit=cover')
  expect(existsSync('dist-mobile/sw.js')).toBe(false)
  expect(existsSync('dist-mobile/_headers')).toBe(false)
  expect(existsSync('dist-mobile/buku')).toBe(false)

  const assets = readdirSync('dist-mobile/assets')
  expect(assets.filter((file) => file.endsWith('.bin'))).toEqual([])
  const fukuokaIndex = assets.find((file) => /^voice-index-fukuoka-.*\.js$/.test(file))
  expect(fukuokaIndex).toBeTruthy()
  const content = readFileSync(join('dist-mobile/assets', fukuokaIndex!), 'utf8')
  expect(content).toMatch(/\/assets\/voice-\d+-[^"']+\.bin/)
})
