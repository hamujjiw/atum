import { createHash } from 'node:crypto'
import { existsSync, readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { expect, test, type Page } from './base.ts'
import { prepareLetterAccount } from './letterAccount.ts'

async function pressAndroidBack(page: Page): Promise<string | undefined> {
  return page.evaluate(() => {
    const detail: { canGoBack: boolean; result?: string } = { canGoBack: true }
    window.dispatchEvent(new CustomEvent('atum:native-back', { detail }))
    return detail.result
  })
}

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

test('tombol Back Android menutup definisi kata lalu pembaca surat (rute /surat dan overlay peta)', async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.setViewportSize({ width: 390, height: 844 })
  await prepareLetterAccount(page, 'baru')

  // 1. Surat di dalam peta (LetterOffer di /belajar) + popover definisi kata bersarang.
  await page.goto('/belajar')
  const openOffer = page.getByRole('button', { name: 'Buka surat' })
  await expect(openOffer).toBeVisible()
  await openOffer.click()

  const mapOverlay = page.locator('[data-overlay-open]')
  await expect(mapOverlay).toBeVisible()
  const firstWordInMap = mapOverlay.locator('[data-word]').first()
  await expect(firstWordInMap).toBeVisible()
  await firstWordInMap.click()
  await expect(mapOverlay.getByRole('dialog')).toHaveCount(2)

  // Back pertama menutup popover definisi saja; pembaca surat tetap terbuka.
  expect(await pressAndroidBack(page)).toBe('overlay')
  await expect(mapOverlay.getByRole('dialog')).toHaveCount(1)
  await expect(mapOverlay).toBeVisible()

  // Back kedua menutup overlay surat dan tetap di /belajar.
  expect(await pressAndroidBack(page)).toBe('overlay')
  await expect(mapOverlay).toHaveCount(0)
  await expect(page).toHaveURL(/\/belajar$/)

  // 2. Surat lewat rute /surat/:id yang dibuka dari /profil + popover definisi kata.
  await page.goto('/profil')
  const letterButton = page.getByRole('region', { name: 'Surat' }).getByRole('button').first()
  await expect(letterButton).toBeVisible()
  await letterButton.click()
  await expect(page).toHaveURL(/\/surat\//)

  const routedReader = page.getByRole('dialog').first()
  await expect(routedReader).toBeVisible()
  const firstWordRouted = page.locator('[data-word]').first()
  await expect(firstWordRouted).toBeVisible()
  await firstWordRouted.click()
  await expect(page.getByRole('dialog')).toHaveCount(2)

  // Back pertama menutup popover definisi kata.
  expect(await pressAndroidBack(page)).toBe('overlay')
  await expect(page.getByRole('dialog')).toHaveCount(1)
  await expect(page).toHaveURL(/\/surat\//)

  // Back kedua menutup pembaca surat dan kembali ke /profil.
  expect(await pressAndroidBack(page)).toBe('overlay')
  await expect(page).toHaveURL(/\/profil$/)

  // 3. Rute mandiri tanpa overlay tetap memakai riwayat router.
  await page.getByRole('button', { name: 'Pengaturan', exact: true }).first().click()
  await expect(page).toHaveURL(/\/pengaturan/)
  expect(await pressAndroidBack(page)).toBe('history')
  await expect(page).toHaveURL(/\/profil$/)
})

test('tombol Back Android menutup kartu ringkasan selesai surat', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.setViewportSize({ width: 390, height: 844 })
  await prepareLetterAccount(page, 'baru')

  await page.goto('/surat/surat-h3')
  await page.getByRole('button', { name: 'Lanjut', exact: true }).click()
  await page.getByRole('button', { name: 'Selesai membaca', exact: true }).click()
  for (let index = 0; index < 3; index += 1) {
    await page.getByRole('group').last().getByRole('button').first().click()
    await page.getByRole('button', { name: 'Lanjut', exact: true }).click()
  }
  await page.getByRole('button', { name: 'Lewati', exact: true }).click()
  await expect(page.getByRole('dialog', { name: 'Surat disimpan di Profil' })).toBeVisible()

  expect(await pressAndroidBack(page)).toBe('overlay')
  await expect(page).toHaveURL(/\/belajar$/)
})
