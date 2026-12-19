import { expect, test } from './base'

const NAV_PAGES = [
  { label: 'Ringkasan', kpiMin: 3, kpiMax: 5 },
  { label: 'Login', kpiMin: 3, kpiMax: 4 },
  { label: 'Progres', kpiMin: 3, kpiMax: 4 },
  { label: 'Latsol', kpiMin: 3, kpiMax: 4 },
  { label: 'Saweria', kpiMin: 3, kpiMax: 4 },
  { label: 'Buku Paw', kpiMin: 3, kpiMax: 4 },
  { label: 'Kesehatan', kpiMin: 3, kpiMax: 4 },
] as const

test.describe('Dashboard Admin (1280 & 375)', () => {
  test('semua 7 halaman tampil rapi di desktop 1280 dengan filter global, urut, cari, paginasi <= 20, dan mode gelap', async ({
    page,
  }) => {
    const errors: string[] = []
    page.on('pageerror', (err) => errors.push(err.message))

    await page.setViewportSize({ width: 1280, height: 800 })
    await page.goto('/admin/dashboard')

    const nav = page.getByRole('navigation', { name: 'Navigasi Dashboard' })
    await expect(nav).toBeVisible()
    for (const item of NAV_PAGES) {
      await expect(nav.getByRole('link', { name: item.label })).toBeVisible()
    }

    for (const item of NAV_PAGES) {
      await nav.getByRole('link', { name: item.label }).click()
      await expect(page.getByRole('heading', { level: 1, name: item.label })).toBeVisible()

      const kpiCards = page.locator('section[aria-label="Ringkasan angka"] > article')
      await expect(kpiCards.first()).toBeVisible()
      const count = await kpiCards.count()
      expect(count).toBeGreaterThanOrEqual(item.kpiMin)
      expect(count).toBeLessThanOrEqual(item.kpiMax)

      const rowCount = await page.locator('table:not(.sr-only) tbody tr').count()
      expect(rowCount).toBeGreaterThan(0)
      expect(rowCount).toBeLessThanOrEqual(20)

      const overflow = await page.evaluate(
        () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
      )
      expect(overflow).toBeLessThanOrEqual(1)
    }

    // Filter global 7 / 30 / 90 hari berlaku lintas halaman; Total pengguna terdaftar tetap sama.
    await nav.getByRole('link', { name: 'Ringkasan' }).click()
    const totalCard = page.locator('article', { hasText: 'Total pengguna terdaftar' })
    await expect(totalCard).toContainText('642')
    await page.getByRole('radio', { name: '7 hari' }).click()
    await expect(totalCard).toContainText('642')
    await page.getByRole('radio', { name: '90 hari' }).click()
    await expect(page).toHaveURL(/hari=90/)
    await expect(totalCard).toContainText('642')
    await nav.getByRole('link', { name: 'Login' }).click()
    await expect(page).toHaveURL(/\/login\?hari=90/)

    // Tabel Login: email tersamar, maksimal 20 baris per halaman, bisa urut dan cari.
    await expect(page.getByRole('heading', { name: 'Login terbaru' })).toBeVisible()
    await expect(page.locator('table:not(.sr-only) tbody tr')).toHaveCount(20)
    await expect(page.locator('table:not(.sr-only) tbody tr td').nth(1)).toContainText('***@')

    await page.getByRole('button', { name: 'Berikutnya' }).click()
    await expect(page.locator('table:not(.sr-only) tbody tr')).toHaveCount(8)

    await page.getByPlaceholder('Cari email atau metode...').fill('ha***')
    await expect(page.locator('table:not(.sr-only) tbody tr').first()).toContainText('ha***')

    await page.getByRole('button', { name: /Metode/ }).click()
    await expect(page.locator('th[aria-sort="descending"], th[aria-sort="ascending"]')).toHaveCount(
      1,
    )

    // Mode gelap & terang.
    await page.getByRole('radio', { name: 'Gelap' }).click()
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark')
    await page.getByRole('radio', { name: 'Terang' }).click()
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'light')

    expect(errors).toEqual([])
  })

  test('menolak akun non-admin dan tetap terbaca di HP 375 tanpa gulir samping', async ({
    page,
  }) => {
    await page.setViewportSize({ width: 375, height: 812 })
    await page.goto('/admin/dashboard')

    await expect(page.getByRole('heading', { level: 1, name: 'Ringkasan' })).toBeVisible()
    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
    )
    expect(overflow).toBeLessThanOrEqual(1)

    await page.getByRole('button', { name: 'Buka menu navigasi' }).click()
    await page.getByRole('button', { name: 'Keluar' }).click()
    await expect(page.getByRole('heading', { level: 1, name: 'Dashboard atum' })).toBeVisible()

    await page.getByLabel('Email').fill('nonadmin@example.com')
    await page.getByLabel('Kata sandi').fill('rahasia123')
    await page.getByRole('button', { name: 'Masuk', exact: true }).click()
    await expect(page.getByRole('heading', { level: 1, name: 'Akses khusus admin' })).toBeVisible()
    await expect(page.getByText('no***@example.com')).toBeVisible()
  })

  test('Progres memakai batas kota v13 (24 Paw/kota) dan menampilkan peringatan saat gagal memuat ulang data', async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1280, height: 800 })
    await page.goto('/admin/dashboard/progres')

    await expect(page.getByRole('heading', { level: 1, name: 'Progres' })).toBeVisible()
    await expect(page.getByText('Okayama, Kobe · Osaka, Kyoto, Nagoya')).toBeVisible()

    const paw21Row = page.locator('table:not(.sr-only) tbody tr', { hasText: 'Paw 21' })
    await expect(paw21Row).toContainText('Fukuoka')
    await expect(paw21Row).toContainText('N5')

    const paw39Row = page.locator('table:not(.sr-only) tbody tr', { hasText: 'Paw 39' })
    await expect(paw39Row).toContainText('Hiroshima')
    await expect(paw39Row).toContainText('N5')

    const paw52Row = page.locator('table:not(.sr-only) tbody tr', { hasText: 'Paw 52' })
    await expect(paw52Row).toContainText('Okayama')
    await expect(paw52Row).toContainText('N4')

    await page.getByRole('radio', { name: 'Soal tersulit' }).click()
    await expect(
      page.getByRole('heading', { name: /Butir tersulit \(kumulatif SRS · aktif 30 hari\)/ }),
    ).toBeVisible()
    await page.getByRole('radio', { name: 'Paw ditinggalkan' }).click()

    // Saat ganti filter gagal setelah data lama tampil, peringatan + tombol Coba lagi tetap muncul.
    await page.evaluate(() => window.sessionStorage.setItem('atum:admin-mock-fail', 'progress'))
    await page.getByRole('radio', { name: '7 hari' }).click()
    await expect(page.getByRole('alert')).toContainText('Gagal memperbarui data progres')
    await expect(paw21Row).toBeVisible()

    // Pulih saat tombol Coba lagi ditekan setelah gangguan selesai.
    await page.evaluate(() => window.sessionStorage.removeItem('atum:admin-mock-fail'))
    await page.getByRole('button', { name: 'Coba lagi' }).click()
    await expect(page.getByRole('alert')).toHaveCount(0)

    // Muat awal gagal juga menampilkan tombol Coba lagi dan pulih saat diklik.
    await page.evaluate(() => window.sessionStorage.setItem('atum:admin-mock-fail', 'progress'))
    await page.goto('/admin/dashboard/progres?hari=90')
    await expect(page.getByRole('alert')).toContainText('Gagal memuat data progres')
    await page.evaluate(() => window.sessionStorage.removeItem('atum:admin-mock-fail'))
    await page.getByRole('button', { name: 'Coba lagi' }).click()
    await expect(page.getByRole('alert')).toHaveCount(0)
    await expect(paw21Row).toBeVisible()
  })
})
