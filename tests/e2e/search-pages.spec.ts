import { existsSync, readFileSync } from 'node:fs'
import { expect, test } from './base.ts'
import { homeTitle, pageDescriptions, pageTitles } from '../../src/strings/pageMeta.ts'

// Judul, deskripsi, dan bahasa halaman publik di mesin pencari (Keputusan bagian 9, Mesin pencari).
test.describe('pengunjung baru', () => {
  test.use({ defaultLang: null })

  test('beranda berjudul Indonesia, dan halaman publik langsung berbahasa Indonesia tanpa mengunci pilihan', async ({
    page,
  }) => {
    await page.goto('/')
    await expect(page).toHaveURL(/\/mulai$/)
    await expect(page).toHaveTitle(homeTitle.id)

    for (const path of ['/tentang', '/buku-paw', '/buku-jft', '/beli']) {
      await page.evaluate(() => localStorage.clear())
      await page.goto(path)
      await expect(page).toHaveTitle(pageTitles[path]!.id)
      await expect(page.locator('html')).toHaveAttribute('lang', 'id')
      expect(await page.evaluate(() => localStorage.getItem('atum:lang'))).toBeNull()
    }
  })

  test('yang sudah memilih bahasa Inggris tetap Inggris di halaman publik', async ({ page }) => {
    await page.addInitScript(() => localStorage.setItem('atum:lang', 'en'))
    await page.goto('/tentang')
    await expect(page.locator('html')).toHaveAttribute('lang', 'en')
    await expect(page).toHaveTitle(pageTitles['/tentang']!.en)
    await page.goto('/mulai')
    await expect(page).toHaveTitle(homeTitle.en)
  })
})

test('judul dan deskripsi pas untuk hasil pencarian dan sama dengan index.html', () => {
  const html = readFileSync('index.html', 'utf8')
  expect(html).toContain(`<title>${homeTitle.id}</title>`)
  expect(Object.keys(pageDescriptions).sort()).toEqual(Object.keys(pageTitles).sort())
  for (const { id, en } of [homeTitle, ...Object.values(pageTitles)]) {
    expect(id.length, id).toBeLessThanOrEqual(60)
    expect(en.length, en).toBeLessThanOrEqual(60)
  }
  for (const text of Object.values(pageDescriptions))
    expect(text.length, text).toBeLessThanOrEqual(165)
  const data = /<script type="application\/ld\+json">([\s\S]*?)<\/script>/.exec(html)?.[1]
  expect(() => JSON.parse(data!) as unknown).not.toThrow()
})

test('dist (bila dibangun): HTML per halaman publik, sitemap, dan robots', () => {
  if (!existsSync('dist/sitemap.xml')) return
  const sitemap = readFileSync('dist/sitemap.xml', 'utf8')
  expect(sitemap).toContain('<loc>https://atum.pet/</loc>')
  expect(sitemap).not.toContain('/beli')
  expect(readFileSync('dist/robots.txt', 'utf8')).toContain('https://atum.pet/sitemap.xml')
  const assets = (text: string) => text.match(/\/assets\/[^"']+/g)
  const home = readFileSync('dist/index.html', 'utf8')
  for (const [path, title] of Object.entries(pageTitles)) {
    const html = readFileSync(`dist${path}.html`, 'utf8')
    expect(html).toContain(`<title>${title.id}</title>`)
    expect(html).toContain(`<link rel="canonical" href="https://atum.pet${path}" />`)
    expect(html).toContain('<html lang="id"')
    expect(assets(html)).toEqual(assets(home))
  }
})
