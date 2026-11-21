import { expect, test, type Page } from './base'
import { newUser } from '../../src/services/local/defaults'
import { initialState } from '../../src/services/local/store'

async function openFukuoka(page: Page, legacy = false) {
  const now = Date.now()
  const state = initialState()
  const user = newUser(now)
  state.auth = { status: 'linked', provider: 'email' }
  state.user = {
    ...user,
    contentVersion: legacy ? 9 : user.contentVersion,
    onboarding: {
      reason: 'penasaran',
      dailyGoal: 2,
      kana: 'none',
      startUnit: legacy ? 'k1-u1' : 'f-u1',
      completedAt: now,
    },
    settings: { ...user.settings, city: 'fukuoka', arrivals: ['fukuoka'] },
  }
  if (legacy) {
    for (let unit = 1; unit <= 4; unit++) {
      state.progress.units[`k1-u${unit}`] = { status: 'completed' }
      for (let lesson = 1; lesson <= 4; lesson++)
        state.progress.lessons[`k1-u${unit}-l${lesson}`] = {
          completedAt: now,
          bestAccuracy: 0.9,
          timesCompleted: 1,
          sessionsDone: 3,
        }
    }
  }
  await page.addInitScript((seed) => localStorage.setItem('atum:v1', JSON.stringify(seed)), state)
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto('/belajar')
}

for (const legacy of [false, true]) {
  test(`peta Fukuoka ringkas dan pelajaran aktif menonjol, akun ${legacy ? 'migrasi' : 'baru'}`, async ({
    page,
  }) => {
    await openFukuoka(page, legacy)
    await expect(page.locator('[data-unit]')).toHaveCount(16)
    const first = page.locator('[data-unit="f-u1"]')
    const active = first.getByRole('button', { name: 'Pelajaran 1, Menyapa orang, lanjutkan' })
    await expect(active).toBeVisible()
    const otherToe = first.getByRole('button', { name: /Pelajaran 2, Pamit dan selamat malam/ })
    await expect(otherToe).toHaveAccessibleName(
      `Pelajaran 2, Pamit dan selamat malam, ${legacy ? 'selesai' : 'terkunci'}`,
    )
    expect((await active.boundingBox())?.width ?? 0).toBeGreaterThan(
      (await otherToe.boundingBox())?.width ?? Infinity,
    )
    const lockedUnit = page.locator('[data-unit="f-u16"]')
    await expect(lockedUnit.getByRole('button', { name: /^Unit 16, .*terkunci$/i })).toHaveCount(1)
    await expect(lockedUnit.locator('[data-toe]')).toHaveCount(0)
    expect((await lockedUnit.boundingBox())?.height).toBeLessThanOrEqual(72)
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(
      page.viewportSize()!.width,
    )
    const bounds = await lockedUnit.boundingBox()
    expect((bounds?.y ?? Infinity) - ((await first.boundingBox())?.y ?? 0)).toBeLessThan(3_000)

    await active.click()
    await expect(page.getByRole('dialog', { name: 'Menyapa orang' })).toBeVisible()
  })
}

test('pelajaran hasil migrasi tetap bisa diulang dari unit yang belum terbuka', async ({
  page,
}) => {
  await openFukuoka(page, true)
  const unit = page.locator('[data-unit="f-u5"]')
  const row = unit.getByRole('button', { name: /^Unit 5, Minum Apa\?, terkunci$/i })
  const earned = unit.getByRole('button', { name: 'Pelajaran 4, Praktik: di kafe, selesai' })
  await expect(row).toHaveAttribute('aria-expanded', 'false')
  await expect(earned).toHaveCount(0)
  await row.click()
  await expect(row).toHaveAttribute('aria-expanded', 'true')
  const returnToLesson = page.getByRole('button', { name: 'Kembali ke pelajaranmu' })
  await expect(returnToLesson).toBeVisible()
  await earned.click()
  await expect(page.getByRole('dialog', { name: 'Praktik: di kafe' })).toBeVisible()
  await expect(page.getByRole('button', { name: /^Ulangi/ })).toBeVisible()
  await expect(returnToLesson).toHaveCount(0)
  await page.keyboard.press('Escape')
  await expect(returnToLesson).toBeVisible()
})

test('satu tombol lompat menampilkan pilihan tahap di kota ini tanpa langsung memulai tes', async ({
  page,
}) => {
  await openFukuoka(page)
  const jump = page.getByRole('button', { name: 'Lompat tahap', exact: true })
  await expect(jump).toHaveCount(1)
  await jump.click()
  const dialog = page.getByRole('dialog', { name: 'Lompat tahap' })
  const destination = dialog.getByRole('combobox', { name: 'Tahap tujuan' })
  await expect(destination.locator('option')).toHaveText([
    'Pilih tahap',
    'Tahap 2 · Kenalan',
    'Tahap 3 · Makan dan Minum',
    'Tahap 4 · Angka dan Belanja',
    'Tahap 5 · Barang dan Orang',
    'Tahap 6 · Tempat dan Arah',
    'Tahap 7 · Toko dan Konbini',
    'Tahap 8 · Jalan-jalan',
  ])
  await expect(dialog.getByRole('button', { name: 'Mulai tes' })).toBeDisabled()
  await destination.selectOption({ label: 'Tahap 3 · Makan dan Minum' })
  await expect(dialog.getByText('Kerjakan tes berisi materi Tahap 1 sampai 2.')).toBeVisible()
  await page.keyboard.press('Escape')
  await expect(dialog).toHaveCount(0)
  await expect(page).toHaveURL(/\/belajar$/)
  await jump.click()
  await expect(destination).toHaveValue('')
})
