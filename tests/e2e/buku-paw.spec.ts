import { readFileSync } from 'node:fs'
import { PDFDocument } from 'pdf-lib'
import { expect, test } from './base.ts'
import { accountState, seedAccount } from './accounts.ts'
import { expectNoHorizontalScroll, settled } from './helpers.ts'
import {
  BUKU_PAW_MANIFEST,
  BUKU_PAW_READY,
  bukuPawGroups,
  bukuPawManifestById,
  formatDownloadDate,
  isLatinWatermarkSafe,
  watermarkIdentity,
  watermarkText,
} from '../../src/domain/bukuPaw.ts'
import { stampBukuPawPdf } from '../../src/services/local/bukuPawPdf.ts'
import stagesJson from '../../content/stages.json' with { type: 'json' }
import type { Course } from '../../src/domain/content.ts'

test('domain buku paw: manifest Paw 1-9, grup tahap, dan watermark Latin/non-Latin', async () => {
  expect(BUKU_PAW_MANIFEST.map((entry) => entry.pawId)).toEqual([
    'paw-01',
    'paw-02',
    'paw-03',
    'paw-04',
    'paw-05',
    'paw-06',
    'paw-07',
    'paw-08',
    'paw-09',
  ])
  expect(BUKU_PAW_READY.size).toBe(9)
  for (const entry of BUKU_PAW_MANIFEST) {
    expect(entry.vocab.length).toBeGreaterThan(0)
    expect(entry.patterns.length).toBeGreaterThan(0)
    expect(entry.dialog.lines.length).toBeGreaterThan(0)
    expect(bukuPawManifestById(entry.pawId)?.number).toBe(entry.number)
  }

  expect(isLatinWatermarkSafe('Rina Putri')).toBe(true)
  expect(isLatinWatermarkSafe('リナ')).toBe(false)
  expect(isLatinWatermarkSafe('Rina 🐱')).toBe(false)
  expect(watermarkIdentity('Rina Putri', 'rina@example.com')).toBe('Rina Putri')
  expect(watermarkIdentity('リナ', 'rina@example.com')).toBe('rina@example.com')
  expect(watermarkIdentity('田中太郎', 'tanaka@example.com')).toBe('tanaka@example.com')
  expect(watermarkIdentity(null, 'rina@example.com')).toBe('rina@example.com')
  expect(watermarkIdentity('', '')).toBe('Pengguna atum')
  expect(formatDownloadDate(new Date(2026, 11, 4))).toBe('2026-12-04')
  expect(watermarkText('リナ', 'rina@example.com', new Date(2026, 11, 4))).toBe(
    'rina@example.com · 2026-12-04',
  )

  const course = stagesJson as unknown as Course
  const groups = bukuPawGroups(course, false)
  // Kobe sudah rilis, tetapi Buku Paw Kobe menyusul: grupnya ada tanpa PDF yang siap, jadi layar menyembunyikannya.
  const kobeGroups = groups.filter((g) => g.cityId === 'kobe')
  expect(kobeGroups.length).toBeGreaterThan(0)
  expect(kobeGroups.flatMap((g) => g.paws).some((p) => p.ready)).toBe(false)
  const flatPaws = groups.flatMap((g) => g.paws)
  expect(flatPaws.filter((p) => p.ready).map((p) => p.pawId)).toHaveLength(9)
  expect(flatPaws.find((p) => p.pawId === 'paw-10')?.ready).toBe(false)

  // Stempel watermark client-side mempertahankan seluruh halaman PDF dasar dan menambahkan aliran konten di setiap halaman.
  const baseBytes = new Uint8Array(readFileSync('public/buku/paw-03.pdf'))
  const baseDoc = await PDFDocument.load(baseBytes)
  const stamped = await stampBukuPawPdf(baseBytes, 'Rina · 2026-12-04')
  const stampedDoc = await PDFDocument.load(stamped)
  expect(stampedDoc.getPageCount()).toBe(baseDoc.getPageCount())
  expect(stampedDoc.getPageCount()).toBeLessThanOrEqual(8)
  const objectsText = stampedDoc.context
    .enumerateIndirectObjects()
    .map(([, obj]) => obj.toString())
    .join('\n')
  expect(objectsText).toContain('/Helvetica')
  // Setiap halaman mendapatkan aliran konten baru untuk watermark.
  for (let i = 0; i < stampedDoc.getPageCount(); i += 1) {
    const basePage = baseDoc.getPage(i)
    const stampedPage = stampedDoc.getPage(i)
    expect(stampedPage.node.Contents()?.toString()).not.toBe(basePage.node.Contents()?.toString())
  }
})

test('halaman unduh Buku Paw: tamu melihat ajakan masuk, pengguna masuk bisa unduh dengan watermark dan centang', async ({
  page,
}) => {
  // 1. Tamu: melihat ajakan masuk dan tombol unduh terkunci. Pengguna biasa hanya melihat Buku Paw yang sudah
  // tersedia (Paw 1 sampai 9, semuanya Fukuoka), tanpa baris Segera dan tanpa pilihan kota, lalu ajakan Feed Atum.
  await page.setViewportSize({ width: 375, height: 660 })
  await seedAccount(page, accountState('new'))
  await page.goto('/buku-paw')
  await settled(page)
  await expectNoHorizontalScroll(page)
  await expect(page.getByRole('heading', { name: 'Masuk untuk mengunduh Buku Paw' })).toBeVisible()
  await expect(page.getByRole('button', { name: 'Masuk atau buat akun' })).toBeVisible()
  await expect(page.getByText('Paw 1 · Kenalkan diri')).toBeVisible()
  await expect(page.getByText(/^Paw 9 ·/)).toBeVisible()
  await expect(page.getByText(/^Paw 10 ·/)).toHaveCount(0)
  await expect(page.getByText('Segera', { exact: true })).toHaveCount(0)
  await expect(page.getByRole('radio', { name: 'Hiroshima' })).toHaveCount(0)
  await expect(page.getByRole('button', { name: /Unduh PDF/ }).first()).toBeDisabled()
  await expect(page.getByRole('button', { name: 'Feed Atum' })).toBeVisible()
  await page.screenshot({ path: process.env.SHOT ?? 'test-results/buku-kota.png' })

  // 2. Pengguna masuk akun: bisa mengunduh PDF ber-watermark dan mendapat centang Sudah diunduh.
  const linked = accountState('new')
  linked.auth = { status: 'linked', provider: 'email', uid: 'user-buku-1' }
  linked.user!.displayName = 'Rina'
  linked.user!.email = 'rina@example.com'
  await page.evaluate((s) => localStorage.setItem('atum:v1', JSON.stringify(s)), linked)
  await page.reload()
  await settled(page)
  await expectNoHorizontalScroll(page)
  await expect(page.getByRole('heading', { name: 'Masuk untuk mengunduh Buku Paw' })).toHaveCount(0)

  const firstDownloadBtn = page.getByRole('button', { name: 'Unduh PDF', exact: true }).first()
  await expect(firstDownloadBtn).toBeEnabled()
  const [download] = await Promise.all([page.waitForEvent('download'), firstDownloadBtn.click()])
  expect(download.suggestedFilename()).toBe('atum-paw-01.pdf')
  const filePath = await download.path()
  expect(filePath).toBeTruthy()
  const pdfDoc = await PDFDocument.load(readFileSync(filePath!))
  expect(pdfDoc.getPageCount()).toBe(8)

  await expect(page.getByText('Sudah diunduh', { exact: true }).first()).toBeVisible()
  await page.reload()
  await expect(page.getByText('Sudah diunduh', { exact: true }).first()).toBeVisible()
})

test('halaman dengar publik /dengar/:pawId: terbuka tanpa akun dan muat tanpa gulir samping', async ({
  page,
}) => {
  // Tanpa akun / tanpa onboarding sama sekali.
  for (const viewport of [
    { width: 360, height: 640 },
    { width: 375, height: 660 },
  ]) {
    await page.setViewportSize(viewport)
    await page.goto('/dengar/paw-03')
    await settled(page)
    await expect(page).toHaveURL(/\/dengar\/paw-03$/)
    await expectNoHorizontalScroll(page)
    await expect(page.getByRole('heading', { name: 'Audio Buku Paw 3', exact: true })).toBeVisible()
    await expect(page.getByRole('heading', { name: 'Kosakata', exact: true })).toBeVisible()
    await expect(page.getByRole('heading', { name: 'Pola kalimat', exact: true })).toBeVisible()
    await expect(page.getByRole('heading', { name: /Percakapan/ })).toBeVisible()
  }

  // Tombol putar bisa diketuk tanpa galat.
  await page
    .getByRole('button', { name: /^Putar / })
    .first()
    .click()

  // Paw yang belum terbit menampilkan halaman cadangan yang jelas.
  await page.goto('/dengar/paw-99')
  await expect(page.getByRole('heading', { name: 'Audio Buku Paw belum tersedia' })).toBeVisible()
})

test.describe('bahasa halaman dengar /dengar/:pawId tanpa simpanan bahasa', () => {
  test.use({ defaultLang: null, viewport: { width: 375, height: 660 } })

  test('pengunjung baru dari QR melihat bahasa Indonesia, termasuk setelah muat ulang', async ({
    page,
  }) => {
    await page.goto('/dengar/paw-03')
    await settled(page)
    await expectNoHorizontalScroll(page)
    await expect(page.locator('html')).toHaveAttribute('lang', 'id')
    await expect(page.getByRole('heading', { name: 'Audio Buku Paw 3', exact: true })).toBeVisible()
    await expect(page.getByRole('heading', { name: 'Kosakata', exact: true })).toBeVisible()
    await expect(page.getByText('ini', { exact: true }).first()).toBeVisible()
    expect(await page.evaluate(() => localStorage.getItem('atum:lang'))).toBeNull()

    await page.reload()
    await settled(page)
    await expect(page.locator('html')).toHaveAttribute('lang', 'id')
    await expect(page.getByRole('heading', { name: 'Audio Buku Paw 3', exact: true })).toBeVisible()

    // Bahasa bawaan aplikasi di luar /dengar/* tidak berubah (tetap Inggris).
    await page.goto('/')
    await settled(page)
    await expect(page.locator('html')).toHaveAttribute('lang', 'en')
    await expect(page.getByRole('button', { name: 'Start learning', exact: true })).toBeVisible()
  })

  test('pengunjung yang sudah memilih bahasa Inggris di aplikasi tetap melihat bahasa Inggris', async ({
    page,
  }) => {
    await page.addInitScript(() => localStorage.setItem('atum:lang', 'en'))
    await page.goto('/dengar/paw-03')
    await settled(page)
    await expectNoHorizontalScroll(page)
    await expect(page.locator('html')).toHaveAttribute('lang', 'en')
    await expect(page.getByRole('heading', { name: 'Paw 3 Book Audio', exact: true })).toBeVisible()
    await expect(page.getByRole('heading', { name: 'Vocabulary', exact: true })).toBeVisible()
    await expect(page.getByText('this one', { exact: true }).first()).toBeVisible()
  })
})
