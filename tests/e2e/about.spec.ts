import { readFileSync } from 'node:fs'
import { expect, test } from './base.ts'
import pkg from '../../package.json' with { type: 'json' }
import { expectNoHorizontalScroll } from './helpers.ts'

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
      await expect(code.getByRole('link')).toHaveAttribute('href', '/licenses/atum-code.txt')
      for (const [filename, path] of [
        ['LICENSE', '/licenses/atum-code.txt'],
        ['LICENSE-ASSETS.md', '/licenses/atum-assets.txt'],
      ]) {
        const response = await page.request.get(path)
        expect(response.ok()).toBe(true)
        expect(response.headers()['content-type']).toContain('text/plain')
        const license = await response.text()
        expect(license).toContain('Copyright (c) 2026 Tim atum')
        expect(license).not.toContain('hamujjiw')
        expect(license).toBe(readFileSync(new URL(`../../${filename}`, import.meta.url), 'utf8'))
        await expect(page.locator(`a[href="${path}"]`).first()).toBeAttached()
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
