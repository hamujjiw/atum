import { readFileSync } from 'node:fs'
import { runInNewContext } from 'node:vm'
import { expect, test } from './base.ts'
import pkg from '../../package.json' with { type: 'json' }
import { accountState, seedAccount } from './accounts.ts'
import { expectNoHorizontalScroll } from './helpers.ts'

test('dokumen lisensi tidak mengganti cache aplikasi saat luring', async () => {
  type Navigation = {
    request: { method: string; headers: Headers; url: string; mode: string }
    respondWith: (response: Promise<Response>) => void
  }
  const listeners = new Map<string, (event: Navigation) => void>()
  const html = '<!doctype html><html><body>atum</body></html>'
  let cached = new Response(html, { headers: { 'content-type': 'text/html' } })
  let online = true
  let document = ''
  runInNewContext(readFileSync(new URL('../../public/sw.js', import.meta.url), 'utf8'), {
    URL,
    Response,
    self: {
      location: { origin: 'https://atum.test' },
      addEventListener: (type: string, listener: (event: Navigation) => void) =>
        listeners.set(type, listener),
    },
    caches: {
      open: async () => ({
        put: async (_key: string, response: Response) => {
          cached = response
        },
      }),
      match: async () => cached.clone(),
    },
    fetch: async () => {
      if (!online) throw new TypeError('offline')
      return new Response(document, { headers: { 'content-type': 'text/plain' } })
    },
  })
  const navigate = async (path: string) => {
    let result!: Promise<Response>
    listeners.get('fetch')!({
      request: {
        method: 'GET',
        headers: new Headers(),
        url: `https://atum.test${path}`,
        mode: 'navigate',
      },
      respondWith: (response) => {
        result = response
      },
    })
    return result
  }

  for (const [filename, path] of [
    ['LICENSE', '/licenses/atum-code.txt'],
    ['LICENSE-ASSETS.md', '/licenses/atum-assets.txt'],
  ]) {
    document = readFileSync(new URL(`../../${filename}`, import.meta.url), 'utf8')
    expect(await (await navigate(path)).text()).toBe(document)
    expect(await cached.clone().text()).toBe(html)
  }
  online = false
  const offline = await navigate('/tentang')
  expect(offline.headers.get('content-type')).toContain('text/html')
  expect(await offline.text()).toBe(html)
})

for (const locale of ['id', 'en'] as const) {
  test.describe(`halaman informasi publik (${locale})`, () => {
    test.use({ defaultLang: locale })

    test('versi, lisensi, dan privasi bisa dibaca tanpa akun', async ({ page }) => {
      const labels =
        locale === 'id'
          ? {
              about: 'Tentang atum',
              sources: 'Sumber materi dan lisensi',
              privacy: 'Privasi dan data',
              version: `Versi ${pkg.version}`,
              back: 'Kembali',
              code: 'Kode aplikasi',
              storage: 'Penyimpanan perangkat',
              deletion: 'Menghapus data',
            }
          : {
              about: 'About atum',
              sources: 'Sources and licenses',
              privacy: 'Privacy and data',
              version: `Version ${pkg.version}`,
              back: 'Back',
              code: 'Application code',
              storage: 'Device storage',
              deletion: 'Deleting data',
            }

      await page.goto('/tentang')
      await expect(page.getByRole('heading', { level: 1, name: labels.about })).toBeVisible()
      await expect(page.getByText(labels.version, { exact: false })).toBeVisible()
      await expectNoHorizontalScroll(page)

      await page.getByRole('link', { name: labels.sources, exact: true }).click()
      await expect(page.getByRole('heading', { level: 1, name: labels.sources })).toBeVisible()
      await expect(page.locator('body')).not.toContainText('hamujjiw')
      const kanjivg = page.getByRole('listitem').filter({
        has: page.getByRole('heading', { name: 'KanjiVG', exact: true }),
      })
      await expect(kanjivg).toContainText(/hiragana.*katakana.*kanji/)
      await expect(kanjivg).toContainText('CC BY-SA 3.0')
      const code = page.getByRole('listitem').filter({
        has: page.getByRole('heading', { name: labels.code, exact: true }),
      })
      await expect(code).toContainText('MIT')
      await expect(code).toContainText(
        locale === 'id' ? 'Tim atum dan kontributor' : 'The atum team and contributors',
      )
      for (const [filename, path, title] of [
        ['LICENSE', '/licenses/atum-code.txt', labels.code],
        [
          'LICENSE-ASSETS.md',
          '/licenses/atum-assets.txt',
          locale === 'id' ? 'Materi pelajaran' : 'Lesson material',
        ],
      ]) {
        const response = await page.request.get(path)
        expect(response.ok()).toBe(true)
        expect(response.headers()['content-type']).toContain('text/plain')
        const license = await response.text()
        expect(license).toContain('Copyright (c) 2026 Tim atum')
        expect(license).not.toContain('hamujjiw')
        expect(license).toBe(readFileSync(new URL(`../../${filename}`, import.meta.url), 'utf8'))
        const source = page.getByRole('listitem').filter({
          has: page.getByRole('heading', { name: title, exact: true }),
        })
        const link = source.getByRole('link')
        await expect(link).toHaveAttribute('href', path)
        const [document] = await Promise.all([page.waitForEvent('popup'), link.click()])
        await document.waitForURL(new RegExp(`${path}$`))
        await expect(document.locator('body')).toContainText('Copyright (c) 2026 Tim atum')
        expect(await document.locator('body').textContent()).toBe(license)
        await document.close()
      }
      for (const link of await page.locator('a[target="_blank"]').all()) {
        await expect(link).toHaveAttribute('href', /^(https:\/\/|\/licenses\/)/)
        await expect(link).toHaveAttribute('rel', 'noopener noreferrer')
      }
      await expectNoHorizontalScroll(page)

      await page.getByRole('link', { name: labels.privacy, exact: true }).click()
      await expect(page.getByRole('heading', { level: 1, name: labels.privacy })).toBeVisible()
      await expect(page.getByText(labels.storage, { exact: true })).toBeVisible()
      await expect(page.getByText(labels.deletion, { exact: true })).toBeVisible()
      await expectNoHorizontalScroll(page)
      await page.getByRole('button', { name: labels.back, exact: true }).click()
      await expect(page).toHaveURL(/\/tentang\/sumber$/)
    })
  })
}

test('tautan Instagram dan TikTok @atum.pet ada di Tentang dan Profil', async ({ page }) => {
  const links = [
    ['Instagram @atum.pet', 'https://www.instagram.com/atum.pet/'],
    ['TikTok @atum.pet', 'https://www.tiktok.com/@atum.pet'],
  ] as const
  const check = async () => {
    for (const [name, href] of links) {
      const link = page.getByRole('link', { name, exact: true })
      await expect(link).toHaveAttribute('href', href)
      await expect(link).toHaveAttribute('target', '_blank')
      await expect(link).toHaveAttribute('rel', 'noopener noreferrer')
    }
  }
  await page.goto('/tentang')
  await expect(page.getByRole('heading', { level: 2, name: 'Ikuti atum' })).toBeVisible()
  await check()
  await expectNoHorizontalScroll(page)

  await seedAccount(page, accountState('new'))
  await page.goto('/profil')
  await expect(page.getByRole('navigation', { name: 'Ikuti atum' })).toBeVisible()
  await check()
  await expectNoHorizontalScroll(page)
})
