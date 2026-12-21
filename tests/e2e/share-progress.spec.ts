import { readFileSync } from 'node:fs'
import { expect, test } from './base.ts'
import { accountState, seedAccount } from './accounts.ts'
import { localDate } from '../../src/domain/dates.ts'
import {
  fitShareTitle,
  formatShareProgressLine,
  isStreakMilestone,
  resolveShareOwnerName,
} from '../../src/domain/shareProgress.ts'

function readPngSize(buf: Buffer): { width: number; height: number } {
  // Header PNG (8 byte) + IHDR length/type (8 byte), lalu lebar & tinggi uint32 BE.
  expect(
    buf.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a])),
  ).toBe(true)
  return { width: buf.readUInt32BE(16), height: buf.readUInt32BE(20) }
}

test('logika milestone streak dan format teks progres (Kana, 0 Paw, dan >= 1 Paw)', () => {
  for (const days of [3, 7, 14, 30, 50, 100, 150]) {
    expect(isStreakMilestone(days), `hari ${days}`).toBe(true)
  }
  for (const days of [0, 1, 2, 4, 5, 6, 8, 13, 15, 29, 31, 49, 51, 75]) {
    expect(isStreakMilestone(days), `hari ${days}`).toBe(false)
  }

  expect(
    formatShareProgressLine({
      inKanaStage: true,
      cityName: 'Fukuoka',
      pawsDone: 0,
      kanaLabel: 'Kana',
      pawCount: (n) => `${n} Paw`,
    }),
  ).toBe('Kana')

  expect(
    formatShareProgressLine({
      inKanaStage: false,
      cityName: 'Fukuoka',
      pawsDone: 0,
      kanaLabel: 'Kana',
      pawCount: (n) => `${n} Paw`,
    }),
  ).toBe('Fukuoka')

  expect(
    formatShareProgressLine({
      inKanaStage: false,
      cityName: 'Hiroshima',
      pawsDone: 31,
      kanaLabel: 'Kana',
      pawCount: (n) => `${n} Paw`,
    }),
  ).toBe('Hiroshima, 31 Paw')

  expect(
    formatShareProgressLine({
      inKanaStage: false,
      cityName: 'Fukuoka',
      pawsDone: 1,
      kanaLabel: 'Kana',
      pawCount: (n) => (n === 1 ? '1 Paw' : `${n} Paws`),
    }),
  ).toBe('Fukuoka, 1 Paw')

  expect(resolveShareOwnerName('linked', 'Rina', 'Mochi')).toBe('Rina')
  expect(resolveShareOwnerName('linked', '  Rina   Putri  ', 'Mochi')).toBe('Rina Putri')
  expect(resolveShareOwnerName('linked', 'mochi', 'Mochi')).toBeNull()
  expect(resolveShareOwnerName('linked', '   ', 'Mochi')).toBeNull()
  expect(resolveShareOwnerName('linked', null, 'Mochi')).toBeNull()
  expect(resolveShareOwnerName('guest', 'Rina', 'Mochi')).toBeNull()
  expect(resolveShareOwnerName('signedOut', 'Rina', 'Mochi')).toBeNull()

  // Nama sangat panjang (mis. 120 kode poin dari Google) tidak boleh melampaui batas lebar maksimum.
  const measureAt = (size: number, sample: string) => sample.length * size * 0.62
  const longOwner = 'Maria Fernanda de los Ángeles Hernández de la Cruz y Rodríguez'
  const fittedLong = fitShareTitle({
    catName: 'Princess Mochi',
    ownerName: longOwner,
    maxWidth: 940,
    startSize: 72,
    minSize: 30,
    measureAt,
  })
  expect(fittedLong.fontSize).toBe(30)
  expect(fittedLong.catText).toBe('Princess Mochi')
  expect(fittedLong.ownerText?.endsWith('…')).toBe(true)
  const combinedW =
    measureAt(fittedLong.fontSize, fittedLong.ownerText ?? '') +
    measureAt(fittedLong.fontSize, fittedLong.sep) +
    measureAt(fittedLong.fontSize, fittedLong.catText)
  expect(combinedW).toBeLessThanOrEqual(940)

  // Kedua nama sama-sama sangat panjang tetap pas di dalam maxWidth.
  const fittedBoth = fitShareTitle({
    catName: 'Kucing Sangat Panjang Sekali Namanya Tidak Habis',
    ownerName: longOwner,
    maxWidth: 940,
    startSize: 52,
    minSize: 28,
    measureAt,
  })
  const bothW =
    measureAt(fittedBoth.fontSize, fittedBoth.ownerText ?? '') +
    measureAt(fittedBoth.fontSize, fittedBoth.sep) +
    measureAt(fittedBoth.fontSize, fittedBoth.catText)
  expect(bothW).toBeLessThanOrEqual(940)
})

test('ringkasan sesi hanya menampilkan tombol Bagikan pada milestone streak', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 660 })
  await page.emulateMedia({ reducedMotion: 'reduce' })
  const state = accountState('new')
  await seedAccount(page, state)

  // Bukan milestone (hari ke-5): tidak ada tombol Bagikan.
  await page.goto('/_ringkasan?step=streak&days=5')
  await expect(page.locator('[data-summary-step="streak"]')).toBeVisible()
  await expect(page.getByRole('button', { name: 'Bagikan', exact: true })).toHaveCount(0)

  // Milestone (hari ke-7): tombol sekunder Bagikan muncul di samping tombol utama Lanjut.
  await page.goto('/_ringkasan?step=streak&days=7')
  await expect(page.locator('[data-summary-step="streak"]')).toBeVisible()
  const shareBtn = page.getByRole('button', { name: 'Bagikan', exact: true })
  await expect(shareBtn).toBeVisible()
  await shareBtn.click()
  await expect(
    page.locator('[data-share-sheet][data-share-variant="streak"][data-share-ready="true"]'),
  ).toBeVisible()

  // Milestone kelipatan 50 (hari ke-50): tombol Bagikan juga muncul.
  await page.goto('/_ringkasan?step=streak&days=50')
  await expect(page.getByRole('button', { name: 'Bagikan', exact: true })).toBeVisible()
})

test('lembar Bagikan dari Profil dan Lemari menghasilkan PNG 1080x1920 dan 1080x1080', async ({
  page,
}) => {
  await page.setViewportSize({ width: 375, height: 660 })
  await page.emulateMedia({ reducedMotion: 'reduce' })
  // Paksa jalur cadangan unduh supaya verifikasi berkas PNG deterministik di semua OS/browser.
  await page.addInitScript(() => {
    Object.defineProperty(navigator, 'canShare', { value: () => false, configurable: true })
  })

  const now = Date.now()
  const state = accountState('new', now)
  state.user!.stats.streakCurrent = 14
  state.user!.stats.lastGoalDate = localDate(now)
  state.user!.settings.catName = 'Mochi'
  state.user!.closet!.owned.astronot = { at: now, price: 600, from: 'shop' }
  state.user!.closet!.wear = 'astronot'
  await seedAccount(page, state)

  await page.goto('/profil')
  const profileShareBtn = page.getByRole('button', { name: 'Bagikan', exact: true })
  const btnBox = await profileShareBtn.boundingBox()
  expect(btnBox).toBeTruthy()
  expect(btnBox!.width).toBeGreaterThanOrEqual(44)
  expect(btnBox!.height).toBeGreaterThanOrEqual(44)
  await profileShareBtn.click()

  const sheet = page.locator('[data-share-sheet]')
  await expect(sheet).toHaveAttribute('data-share-variant', 'profile')
  await expect(sheet).toHaveAttribute('data-share-size', 'story')
  await expect(sheet).toHaveAttribute('data-share-owner', 'false')
  await expect(sheet).toHaveAttribute('data-share-ready', 'true')
  await expect(
    page.locator('dialog[open]').getByRole('switch', { name: 'Tampilkan nama' }),
  ).toHaveCount(0)

  const [storyDownload] = await Promise.all([
    page.waitForEvent('download'),
    page.locator('dialog[open]').getByRole('button', { name: 'Bagikan', exact: true }).click(),
  ])
  expect(storyDownload.suggestedFilename()).toBe('atum-profil-story.png')
  const storyPath = await storyDownload.path()
  expect(storyPath).toBeTruthy()
  expect(readPngSize(readFileSync(storyPath!))).toEqual({ width: 1080, height: 1920 })

  // Pindah ke Feed dan verifikasi berkas PNG 1080 x 1080.
  await page.locator('dialog[open]').getByRole('radio', { name: 'Feed', exact: true }).click()
  await expect(sheet).toHaveAttribute('data-share-size', 'feed')
  await expect(sheet).toHaveAttribute('data-share-ready', 'true')

  const [feedDownload] = await Promise.all([
    page.waitForEvent('download'),
    page.locator('dialog[open]').getByRole('button', { name: 'Bagikan', exact: true }).click(),
  ])
  expect(feedDownload.suggestedFilename()).toBe('atum-profil-feed.png')
  const feedPath = await feedDownload.path()
  expect(feedPath).toBeTruthy()
  expect(readPngSize(readFileSync(feedPath!))).toEqual({ width: 1080, height: 1080 })

  // Tutup lembar lalu uji tombol Bagikan di Lemari kostum (saat mencoba kostum Toko, tetap pakai kostum milik sendiri).
  await page.locator('dialog[open]').getByRole('button', { name: 'Tutup', exact: true }).click()
  await page.goto('/lemari?tab=toko')
  await page.getByRole('button', { name: 'Bagikan kostum', exact: true }).click()
  await expect(
    page.locator('[data-share-sheet][data-share-variant="costume"][data-share-ready="true"]'),
  ).toBeVisible()
})

test.describe('pengumuman sekali fitur Bagikan', () => {
  test.use({ shareIntroSeen: false })

  test('popup pengumuman fitur Bagikan tampil sekali untuk akun lama tanpa tourSeen dan membuka lembar pratinjau', async ({
    page,
  }) => {
    await page.setViewportSize({ width: 375, height: 660 })
    await page.emulateMedia({ reducedMotion: 'reduce' })
    const now = Date.now()
    const state = accountState('new', now)
    // Simulasikan akun lama / admin yang sudah terhubung tanpa pernah melewati AppTour (`tourSeen` kosong).
    state.auth = { status: 'linked', provider: 'email' }
    delete state.user!.settings.tourSeen
    state.user!.stats.streakCurrent = 3
    state.user!.stats.lastGoalDate = localDate(now)
    await seedAccount(page, state)

    await page.goto('/profil')
    const intro = page.getByRole('dialog', { name: 'Sekarang bisa bagikan!' })
    await expect(intro).toBeVisible()

    // Mengetuk "Coba bagikan" langsung membuka lembar pratinjau kartu Profil.
    await intro.getByRole('button', { name: 'Coba bagikan', exact: true }).click()
    await expect(
      page.locator('[data-share-sheet][data-share-variant="profile"][data-share-ready="true"]'),
    ).toBeVisible()
    await page.locator('dialog[open]').getByRole('button', { name: 'Tutup', exact: true }).click()

    // Muat ulang: pengumuman tidak muncul lagi karena sudah tercatat tampil sekali.
    await page.reload()
    await page.waitForTimeout(1400)
    await expect(page.getByRole('dialog', { name: 'Sekarang bisa bagikan!' })).toHaveCount(0)
  })
})

test('streak milestone setelah tiket kota menampilkan Bagikan dan Enter ditahan saat lembar terbuka', async ({
  page,
}) => {
  await page.setViewportSize({ width: 375, height: 660 })
  await page.emulateMedia({ reducedMotion: 'reduce' })
  const state = accountState('new')
  await seedAccount(page, state)

  await page.goto('/_ringkasan?mode=milestone&kind=ticket&streak=1')
  await page.getByRole('button', { name: 'Lanjut', exact: true }).click()
  await expect(page.locator('[data-summary-step="streak"]')).toBeVisible()

  const shareBtn = page.getByRole('button', { name: 'Bagikan', exact: true })
  await expect(shareBtn).toBeVisible()
  await shareBtn.click()
  await expect(
    page.locator('[data-share-sheet][data-share-variant="streak"][data-share-ready="true"]'),
  ).toBeVisible()

  // Menekan Enter saat lembar terbuka tidak boleh memajukan langkah di balik dialog.
  await page.keyboard.press('Enter')
  await expect(page.locator('[data-summary-step="streak"]')).toBeVisible()
})

test('tombol Simpan gambar langsung mengunduh PNG saat Web Share menolak dengan AbortError', async ({
  page,
}) => {
  await page.setViewportSize({ width: 375, height: 660 })
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.addInitScript(() => {
    Object.defineProperty(navigator, 'canShare', { value: () => true, configurable: true })
    Object.defineProperty(navigator, 'share', {
      value: () => Promise.reject(new DOMException('No share targets', 'AbortError')),
      configurable: true,
    })
  })
  const state = accountState('new')
  await seedAccount(page, state)

  await page.goto('/profil')
  await page.getByRole('button', { name: 'Bagikan', exact: true }).click()
  await expect(page.locator('[data-share-sheet][data-share-ready="true"]')).toBeVisible()

  // Tombol Bagikan menangani AbortError tanpa crash, dan tombol Simpan gambar tetap tersedia untuk unduh langsung.
  const dialog = page.locator('dialog[open]')
  await dialog.getByRole('button', { name: 'Bagikan', exact: true }).click()
  const saveBtn = dialog.getByRole('button', { name: 'Simpan gambar', exact: true })
  await expect(saveBtn).toBeVisible()

  const [download] = await Promise.all([page.waitForEvent('download'), saveBtn.click()])
  expect(download.suggestedFilename()).toBe('atum-profil-story.png')
  const filePath = await download.path()
  expect(filePath).toBeTruthy()
  expect(readPngSize(readFileSync(filePath!))).toEqual({ width: 1080, height: 1920 })
})

test('akun terhubung menampilkan Nama & Kucing di Profil dan Streak dengan saklar Tampilkan nama', async ({
  page,
}) => {
  await page.setViewportSize({ width: 375, height: 660 })
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.addInitScript(() => {
    Object.defineProperty(navigator, 'canShare', { value: () => false, configurable: true })
  })

  const now = Date.now()
  const state = accountState('new', now)
  state.auth = { status: 'linked', provider: 'email' }
  state.user!.displayName = 'Rina'
  state.user!.settings.catName = 'Mochi'
  state.user!.stats.streakCurrent = 7
  state.user!.stats.lastGoalDate = localDate(now)
  await seedAccount(page, state)

  // Profil: nama pengguna menyala bawaan ("Rina & Mochi") dan bisa dimatikan lewat saklar.
  await page.goto('/profil')
  await page.getByRole('button', { name: 'Bagikan', exact: true }).click()

  const sheet = page.locator('[data-share-sheet]')
  const dialog = page.locator('dialog[open]')
  await expect(sheet).toHaveAttribute('data-share-variant', 'profile')
  await expect(sheet).toHaveAttribute('data-share-owner', 'true')
  await expect(sheet).toHaveAttribute('data-share-ready', 'true')
  await expect(dialog.getByRole('img', { name: 'Pratinjau kartu Rina & Mochi' })).toBeVisible()

  const toggle = dialog.getByRole('switch', { name: 'Tampilkan nama', exact: true })
  await expect(toggle).toHaveAttribute('aria-checked', 'true')

  const [withOwnerDl] = await Promise.all([
    page.waitForEvent('download'),
    dialog.getByRole('button', { name: 'Bagikan', exact: true }).click(),
  ])
  const withOwnerBuf = readFileSync((await withOwnerDl.path())!)

  await toggle.click()
  await expect(toggle).toHaveAttribute('aria-checked', 'false')
  await expect(sheet).toHaveAttribute('data-share-owner', 'false')
  await expect(sheet).toHaveAttribute('data-share-ready', 'true')
  await expect(dialog.getByRole('img', { name: 'Pratinjau kartu Mochi' })).toBeVisible()

  const [withoutOwnerDl] = await Promise.all([
    page.waitForEvent('download'),
    dialog.getByRole('button', { name: 'Bagikan', exact: true }).click(),
  ])
  const withoutOwnerBuf = readFileSync((await withoutOwnerDl.path())!)
  expect(withOwnerBuf.equals(withoutOwnerBuf)).toBe(false)

  // Lemari kostum: tetap fokus nama pet + kostum, tanpa saklar nama pengguna.
  await dialog.getByRole('button', { name: 'Tutup', exact: true }).click()
  await page.goto('/lemari')
  await page.getByRole('button', { name: 'Bagikan kostum', exact: true }).click()
  await expect(sheet).toHaveAttribute('data-share-variant', 'costume')
  await expect(sheet).toHaveAttribute('data-share-owner', 'false')
  await expect(sheet).toHaveAttribute('data-share-ready', 'true')
  await expect(dialog.getByRole('switch', { name: 'Tampilkan nama' })).toHaveCount(0)
  await expect(dialog.getByRole('img', { name: 'Pratinjau kartu Mochi' })).toBeVisible()

  // Milestone streak: menampilkan nama pengguna bawaan dan saklar tersedia.
  await page.goto('/_ringkasan?step=streak&days=7')
  await page.getByRole('button', { name: 'Bagikan', exact: true }).click()
  await expect(sheet).toHaveAttribute('data-share-variant', 'streak')
  await expect(sheet).toHaveAttribute('data-share-owner', 'true')
  await expect(sheet).toHaveAttribute('data-share-ready', 'true')
  await expect(dialog.getByRole('switch', { name: 'Tampilkan nama', exact: true })).toHaveAttribute(
    'aria-checked',
    'true',
  )
})

test('nama pengguna sangat panjang tetap terpotong rapi di PNG Story dan Feed tanpa melampaui tepi', async ({
  page,
}) => {
  await page.setViewportSize({ width: 375, height: 660 })
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.addInitScript(() => {
    Object.defineProperty(navigator, 'canShare', { value: () => false, configurable: true })
  })

  const now = Date.now()
  const state = accountState('new', now)
  state.auth = { status: 'linked', provider: 'google' }
  state.user!.displayName = 'Maria Fernanda de los Ángeles Hernández de la Cruz y Rodríguez'
  state.user!.settings.catName = 'Princess Mochi'
  state.user!.stats.streakCurrent = 14
  state.user!.stats.lastGoalDate = localDate(now)
  await seedAccount(page, state)

  await page.goto('/profil')
  await page.getByRole('button', { name: 'Bagikan', exact: true }).click()
  const sheet = page.locator('[data-share-sheet]')
  const dialog = page.locator('dialog[open]')
  await expect(sheet).toHaveAttribute('data-share-owner', 'true')
  await expect(sheet).toHaveAttribute('data-share-ready', 'true')

  const [storyDl] = await Promise.all([
    page.waitForEvent('download'),
    dialog.getByRole('button', { name: 'Bagikan', exact: true }).click(),
  ])
  expect(readPngSize(readFileSync((await storyDl.path())!))).toEqual({ width: 1080, height: 1920 })

  await dialog.getByRole('radio', { name: 'Feed', exact: true }).click()
  await expect(sheet).toHaveAttribute('data-share-size', 'feed')
  await expect(sheet).toHaveAttribute('data-share-ready', 'true')
  const [feedDl] = await Promise.all([
    page.waitForEvent('download'),
    dialog.getByRole('button', { name: 'Bagikan', exact: true }).click(),
  ])
  expect(readPngSize(readFileSync((await feedDl.path())!))).toEqual({ width: 1080, height: 1080 })
})
