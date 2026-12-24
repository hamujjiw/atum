import { readFileSync } from 'node:fs'
import { PDFDocument } from 'pdf-lib'
import { expect, test } from './base.ts'
import { accountState, seedAccount } from './accounts.ts'
import { expectNoHorizontalScroll, settled } from './helpers.ts'
import {
  BUKU_PAW_READY,
  bukuPawGroups,
  formatDownloadDate,
  isLatinWatermarkSafe,
  loadBukuPawManifest,
  loadBukuPawManifestById,
  watermarkIdentity,
  watermarkText,
} from '../../src/domain/bukuPaw.ts'
import { N2_RELEASED } from '../../src/domain/city.ts'
import stagesJson from '../../content/stages.json' with { type: 'json' }
import type { Course } from '../../src/domain/content.ts'

test('domain buku paw: manifest malas Paw 1-264, 168 PDF rilis, grup tahap, dan watermark Latin/non-Latin', async ({
  page,
}) => {
  const manifest = await loadBukuPawManifest()
  expect(manifest).toHaveLength(264)
  expect(manifest[0]?.pawId).toBe('paw-01')
  expect(manifest.at(-1)?.pawId).toBe('paw-264')
  // PDF N2 (paw-169..264) baru terbit bersama saklar `N2_RELEASED`; sebelum itu disimpan di tools/buku-paw/unreleased-n2/.
  expect(BUKU_PAW_READY.size).toBe(N2_RELEASED ? 264 : 168)
  expect(BUKU_PAW_READY.has('paw-168')).toBe(true)
  expect(BUKU_PAW_READY.has('paw-169')).toBe(N2_RELEASED)
  for (const entry of manifest) {
    expect(entry.patterns.length).toBeGreaterThan(0)
    expect(entry.dialog.lines.length).toBeGreaterThan(0)
    expect((await loadBukuPawManifestById(entry.pawId))?.number).toBe(entry.number)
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
    'rina@example.com, 2026-12-04',
  )

  const course = stagesJson as unknown as Course
  const groups = bukuPawGroups(course, false)
  // Seluruh 7 kota N5, N4, dan N3 (Paw 1 sampai 168) kini memiliki PDF Buku Paw siap unduh.
  const kobeGroups = groups.filter((g) => g.cityId === 'kobe')
  expect(kobeGroups.length).toBeGreaterThan(0)
  expect(kobeGroups.flatMap((g) => g.paws).every((p) => p.ready)).toBe(true)
  const flatPaws = groups.flatMap((g) => g.paws)
  expect(flatPaws.filter((p) => p.ready)).toHaveLength(N2_RELEASED ? 264 : 168)
  expect(flatPaws.find((p) => p.pawId === 'paw-168')?.ready).toBe(true)

  // Stempel watermark client-side mempertahankan seluruh halaman PDF dasar dan menambahkan aliran konten di setiap halaman.
  const baseBytes = new Uint8Array(readFileSync('public/buku/paw-03.pdf'))
  const baseDoc = await PDFDocument.load(baseBytes)
  // Dijalankan di halaman karena modulnya membaca `import.meta.env` milik Vite.
  await page.goto('/buku-paw')
  const stamped = await page.evaluate(async (path) => {
    const { stampBukuPawPdf } = (await import(path)) as {
      stampBukuPawPdf: (bytes: Uint8Array, watermark: string) => Promise<Uint8Array>
    }
    const base = await (await fetch('/buku/paw-03.pdf')).arrayBuffer()
    return Array.from(await stampBukuPawPdf(new Uint8Array(base), 'Rina, 2026-12-04'))
  }, '/src/services/local/bukuPawPdf.ts')
  const stampedDoc = await PDFDocument.load(Uint8Array.from(stamped))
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

test('halaman unduh Buku Paw: tamu diminta masuk saat mengetuk PDF, pengguna masuk bisa unduh dengan watermark dan tanda unduh lagi', async ({
  page,
}) => {
  // 1. Tamu: rak terbuka, tombol PDF membawa ke layar masuk. Seluruh 7 kota (N5, N4, N3) tersedia lewat pemilih level & kota.
  await page.setViewportSize({ width: 375, height: 660 })
  await seedAccount(page, accountState('new'))
  await page.goto('/buku-paw')
  await settled(page)
  await expectNoHorizontalScroll(page)
  await expect(page.getByRole('heading', { name: 'Kenalkan diri', exact: true })).toBeVisible()
  await expect(page.getByText('Paw 24', { exact: true })).toBeVisible()
  await expect(page.getByText('Segera', { exact: true })).toHaveCount(0)
  await expect(page.getByRole('radio', { name: 'Hiroshima', exact: true })).toBeVisible()
  await expect(page.getByRole('radio', { name: 'N3', exact: true })).toBeVisible()
  await expect(page.getByRole('button', { name: 'Feed Atum' })).toHaveCount(N2_RELEASED ? 0 : 1)
  await page.screenshot({ path: process.env.SHOT ?? 'test-results/buku-kota.png' })
  await page.getByRole('button', { name: 'Unduh PDF, Kenalkan diri' }).click()
  await expect(page).toHaveURL(/\/masuk/)
  await page.goto('/buku-paw')

  // 2. Pengguna masuk akun: bisa mengunduh PDF ber-watermark dan tombolnya berubah jadi Unduh lagi.
  const linked = accountState('new')
  linked.auth = { status: 'linked', provider: 'email', uid: 'user-buku-1' }
  linked.user!.displayName = 'Rina'
  linked.user!.email = 'rina@example.com'
  await page.evaluate((s) => localStorage.setItem('atum:v1', JSON.stringify(s)), linked)
  await page.reload()
  await settled(page)
  await expectNoHorizontalScroll(page)

  const firstDownloadBtn = page.getByRole('button', { name: /^Unduh PDF, / }).first()
  await expect(firstDownloadBtn).toBeEnabled()
  const [download] = await Promise.all([page.waitForEvent('download'), firstDownloadBtn.click()])
  expect(download.suggestedFilename()).toBe('atum-paw-01.pdf')
  const filePath = await download.path()
  expect(filePath).toBeTruthy()
  const pdfDoc = await PDFDocument.load(readFileSync(filePath!))
  expect(pdfDoc.getPageCount()).toBe(8)

  await expect(
    page.getByRole('button', { name: 'Unduh lagi, Kenalkan diri' }).first(),
  ).toBeVisible()

  // Setelah unduh PDF, tampil kartu terima kasih lembut yang bisa ditutup dan tidak menghalangi unduhan berikutnya.
  const feedBanner = page.locator('[data-feed-note="buku-paw"]')
  await expect(feedBanner).toBeVisible()
  await expect(feedBanner).toContainText('Buku Paw ini membantu?')
  await expectNoHorizontalScroll(page)

  // Klik tombol Feed Atum di banner mengarah ke /feed-atum dan tombol Kembali pulang ke /buku-paw.
  await feedBanner.getByRole('button', { name: 'Feed Atum', exact: true }).click()
  await expect(page).toHaveURL('/feed-atum')
  await page.getByRole('button', { name: 'Kembali', exact: true }).click()
  await expect(page).toHaveURL('/buku-paw')

  // Unduh lagi memunculkan banner sekali per kunjungan; setelah ditutup tidak muncul lagi walau unduh PDF lain.
  const secondDownloadBtn = page.getByRole('button', { name: /^Unduh PDF, / }).first()
  const [download2] = await Promise.all([page.waitForEvent('download'), secondDownloadBtn.click()])
  expect(download2.suggestedFilename()).toBe('atum-paw-02.pdf')
  await expect(feedBanner).toBeVisible()
  await feedBanner.getByRole('button', { name: 'Tutup', exact: true }).click()
  await expect(feedBanner).toHaveCount(0)

  const thirdDownloadBtn = page.getByRole('button', { name: /^Unduh PDF, / }).first()
  const [download3] = await Promise.all([page.waitForEvent('download'), thirdDownloadBtn.click()])
  expect(download3.suggestedFilename()).toBe('atum-paw-03.pdf')
  await expect(feedBanner).toHaveCount(0)

  await page.reload()
  await expect(
    page.getByRole('button', { name: 'Unduh lagi, Kenalkan diri' }).first(),
  ).toBeVisible()
})

test('halaman Buku Paw publik: pengunjung tanpa akun dan tanpa onboarding bisa membuka Feed Atum lalu kembali', async ({
  page,
}) => {
  test.skip(N2_RELEASED, 'Banner Feed Atum hanya tampil selama masih ada buku yang ditunggu.')
  await page.setViewportSize({ width: 375, height: 660 })
  await page.goto('/buku-paw')
  await page.evaluate(() => localStorage.clear())
  await page.reload()
  await settled(page)
  await expect(page).toHaveURL('/buku-paw')
  expect(await page.evaluate(() => localStorage.getItem('atum:v1'))).toBeNull()
  await expect(page.getByRole('heading', { name: 'Buku Paw', exact: true })).toBeVisible()

  const feedButton = page.getByRole('button', { name: 'Feed Atum', exact: true })
  await expect(feedButton).toBeVisible()
  await expectNoHorizontalScroll(page)
  await feedButton.click()
  await expect(page).toHaveURL('/feed-atum')

  await page.getByRole('button', { name: 'Kembali', exact: true }).click()
  await expect(page).toHaveURL('/buku-paw')
})

test('halaman Buku Paw: dikunci per level JLPT terbuka sebagai etalase dan terbuka saat level tercapai', async ({
  page,
}) => {
  await page.setViewportSize({ width: 375, height: 660 })
  const linked = accountState('new')
  linked.auth = { status: 'linked', provider: 'email', uid: 'user-buku-lock' }
  linked.user!.displayName = 'Rina'
  linked.user!.email = 'rina@example.com'
  // Simulasikan kota tersimpan yang levelnya belum terbuka: harus tetap jatuh ke N5 (Fukuoka).
  linked.user!.settings.city = 'osaka'
  await seedAccount(page, linked)
  await page.goto('/buku-paw')
  await settled(page)
  await expectNoHorizontalScroll(page)

  // N5 (Fukuoka & Hiroshima) terbuka penuh untuk akun baru.
  const n5Tab = page.getByRole('radio', { name: 'N5', exact: true })
  const n4Tab = page.getByRole('radio', { name: 'N4', exact: true })
  const n3Tab = page.getByRole('radio', { name: 'N3', exact: true })
  await expect(n5Tab).toHaveAttribute('aria-checked', 'true')
  await expect(page.getByRole('heading', { name: /terkunci/ })).toHaveCount(0)
  await expect(page.getByRole('button', { name: /^Unduh PDF, / })).toHaveCount(24)
  await page.getByRole('radio', { name: 'Hiroshima', exact: true }).click()
  await expect(page.getByRole('button', { name: /^Unduh PDF, / })).toHaveCount(24)
  await expect(page.getByRole('button', { name: /^Dengar, / }).first()).toBeVisible()

  // N4 & N3 tampil sebagai etalase terkunci: daftar dan kota tetap bisa dilihat, tombol PDF nonaktif, tombol Dengar disembunyikan.
  await expect(n4Tab).toHaveAttribute('aria-description', 'Buka di N4')
  await expect(n3Tab).toHaveAttribute('aria-description', 'Buka di N3')
  await n4Tab.click()
  await expectNoHorizontalScroll(page)
  await expect(
    page.getByRole('heading', { name: 'Buku Paw N4 terkunci', exact: true }),
  ).toBeVisible()
  await expect(page.getByRole('radio', { name: 'Okayama', exact: true })).toBeVisible()
  await expect(page.getByRole('radio', { name: 'Kobe', exact: true })).toBeVisible()
  await expect(page.getByRole('button', { name: /^Unduh PDF, / })).toHaveCount(0)
  await expect(page.getByRole('button', { name: /^Dengar, / })).toHaveCount(0)
  const lockedPaw49 = page.getByRole('button', {
    name: 'Buku Paw 49, buka N4 untuk mengunduh',
    exact: true,
  })
  await expect(lockedPaw49).toBeDisabled()
  await page.getByRole('radio', { name: 'Kobe', exact: true }).click()
  await expect(
    page.getByRole('button', { name: 'Buku Paw 73, buka N4 untuk mengunduh', exact: true }),
  ).toBeDisabled()

  await n3Tab.click()
  await expect(
    page.getByRole('heading', { name: 'Buku Paw N3 terkunci', exact: true }),
  ).toBeVisible()
  await expect(page.getByRole('button', { name: /^Unduh PDF, / })).toHaveCount(0)
  await expect(
    page.getByRole('button', { name: 'Buku Paw 97, buka N3 untuk mengunduh', exact: true }),
  ).toBeDisabled()

  // Setelah N4 terbuka lewat tiket Okayama, N4 (Okayama & Kobe) bisa diunduh sementara N3 tetap terkunci.
  await page.evaluate(() => {
    const state = JSON.parse(localStorage.getItem('atum:v1')!)
    state.progress.units['tiket-okayama'] = { status: 'completed', testScore: 0.9 }
    localStorage.setItem('atum:v1', JSON.stringify(state))
  })
  await page.reload()
  await settled(page)
  await expect(n4Tab).not.toHaveAttribute('aria-description')
  await expect(n3Tab).toHaveAttribute('aria-description', 'Buka di N3')
  await n4Tab.click()
  await expect(page.getByRole('heading', { name: 'Buku Paw N4 terkunci' })).toHaveCount(0)
  await expect(page.getByRole('button', { name: /^Unduh PDF, / })).toHaveCount(24)
  await page.getByRole('radio', { name: 'Kobe', exact: true }).click()
  await expect(page.getByRole('button', { name: /^Unduh PDF, / })).toHaveCount(24)
  await n3Tab.click()
  await expect(
    page.getByRole('heading', { name: 'Buku Paw N3 terkunci', exact: true }),
  ).toBeVisible()
  await expect(page.getByRole('button', { name: /^Unduh PDF, / })).toHaveCount(0)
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

  // Paw N3 (misalnya Paw 99) kini tersedia di /dengar/paw-99; Paw yang belum terbit menampilkan halaman cadangan.
  await page.goto('/dengar/paw-99')
  await expect(page.getByRole('heading', { name: 'Audio Buku Paw 99', exact: true })).toBeVisible()
  await page.goto('/dengar/paw-999')
  await expect(page.getByRole('heading', { name: 'Audio Buku Paw belum tersedia' })).toBeVisible()

  // Paw N2 (Shizuoka..Sendai) tertutup di /dengar/:pawId sampai dirilis.
  for (const lockedPaw of N2_RELEASED ? [] : ['paw-169', 'paw-241']) {
    await page.goto(`/dengar/${lockedPaw}`)
    await expect(page.getByRole('heading', { name: 'Audio Buku Paw belum tersedia' })).toBeVisible()
  }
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
