import { existsSync, readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { expect, test } from './base.ts'

test('web build tetap bebas kode Capacitor dan berjalan tanpa penanda native', async ({ page }) => {
  await page.goto('/mulai')
  await expect(page.locator('html')).not.toHaveAttribute('data-native')

  if (existsSync('dist/assets')) {
    const webAssets = readdirSync('dist/assets')
    expect(webAssets.some((file) => /capacitor|social-login/i.test(file))).toBe(false)
  }
})

test('dist-mobile (bila dibangun): bebas paket suara .bin, tanpa SW/buku, dan memuat CSP mobile', () => {
  if (!existsSync('dist-mobile/index.html')) return
  const html = readFileSync('dist-mobile/index.html', 'utf8')
  expect(html).toContain('http-equiv="Content-Security-Policy"')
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
