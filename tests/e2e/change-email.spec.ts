import { expect, test } from './base.ts'
import { fakeSupabase } from './fakeSupabase.ts'
import { expectNoHorizontalScroll } from './helpers.ts'

test.use({ baseURL: 'http://localhost:5198', defaultLang: 'id' })

const RINA = {
  id: 'user-rina',
  email: 'rina@atum.test',
  password: 'password123',
  name: 'Rina',
  provider: 'email' as const,
}

const TONO = {
  id: 'user-tono',
  email: 'tono@atum.test',
  password: 'password123',
  name: 'Tono',
  provider: 'email' as const,
}

const BAYU = {
  id: 'user-bayu',
  email: 'bayu@gmail.test',
  name: 'Bayu',
  provider: 'google' as const,
}

function seedAccount(
  cloud: Awaited<ReturnType<typeof fakeSupabase>>,
  user: { id: string; name: string; provider: 'email' | 'google' },
) {
  cloud.seed('profiles', {
    id: user.id,
    display_name: user.name,
    provider: user.provider,
    content_version: 12,
    mascot: 'atum',
    onboarding: {
      reason: 'budaya',
      dailyGoal: 2,
      kana: 'both',
      startUnit: 'f-u1',
      completedAt: 1,
    },
    settings: { autoAudio: false, sfx: false, haptics: false },
    stats: { xpTotal: 0, lessonsCompleted: 0, streakCurrent: 0, streakLongest: 0 },
    history: {},
    badges: {},
    created_at: '2026-12-01T00:00:00.000Z',
  })
  cloud.seed('srs', { user_id: user.id, items: {} })
  cloud.seed('progress', {
    user_id: user.id,
    lessons: {},
    units: {},
    placement: null,
    guest_lesson_used: false,
  })
}

test('akun email dapat meminta ganti email dan melihat pesan galat yang sesuai', async ({
  page,
}) => {
  const cloud = await fakeSupabase(page, [RINA, TONO])
  seedAccount(cloud, RINA)
  seedAccount(cloud, TONO)

  await page.goto('/masuk?mode=masuk&dari=/pengaturan')
  await page.getByLabel('Email').fill(RINA.email)
  await page.getByLabel('Kata sandi', { exact: true }).fill(RINA.password)
  await page.locator('form').getByRole('button', { name: 'Masuk', exact: true }).click()
  await expect(page).toHaveURL(/\/pengaturan/)

  const openBtn = page.getByRole('button', { name: 'Ganti email' })
  await expect(openBtn).toBeVisible()
  await openBtn.click()

  const dialog = page.getByRole('dialog', { name: 'Ganti email akun' })
  await expect(dialog).toBeVisible()
  await expectNoHorizontalScroll(page)

  const input = dialog.getByLabel('Email baru')
  const submit = dialog.getByRole('button', { name: 'Kirim tautan konfirmasi' })

  // Validasi lokal: format salah
  await input.fill('bukan-email')
  await submit.click()
  await expect(dialog.getByRole('alert')).toHaveText('Format email belum benar.')

  // Validasi lokal: sama dengan email sekarang
  await input.fill(RINA.email)
  await submit.click()
  await expect(dialog.getByRole('alert')).toHaveText('Email baru sama dengan email sekarang.')

  // Email sudah dipakai akun lain: tampilkan konfirmasi seragam agar akun tidak bisa ditebak
  await input.fill(TONO.email)
  await submit.click()
  await expect(dialog.getByRole('status')).toHaveText(
    'Cek email barumu (dan email lamamu) untuk mengonfirmasi perubahan.',
  )
  expect(cloud.emailChanges).toEqual([])

  // Galat server: terlalu sering
  cloud.failNextEmailChange('over_email_send_rate_limit', 429)
  await input.fill('baru@atum.test')
  await submit.click()
  await expect(dialog.getByRole('alert')).toHaveText(
    'Terlalu banyak percobaan. Tunggu sebentar, lalu coba lagi.',
  )

  // Galat server: email tidak valid dari sisi Supabase
  cloud.failNextEmailChange('email_address_invalid', 400)
  await input.fill('baru@invalid.test')
  await submit.click()
  await expect(dialog.getByRole('alert')).toHaveText('Format email belum benar.')

  // Berhasil mengirim tautan konfirmasi
  await input.fill('rina.baru@atum.test')
  await submit.click()
  await expect(dialog.getByRole('status')).toHaveText(
    'Cek email barumu (dan email lamamu) untuk mengonfirmasi perubahan.',
  )
  expect(cloud.emailChanges).toEqual(['rina.baru@atum.test'])
})

test('akun Google tidak melihat tombol Ganti email di Pengaturan', async ({ page }) => {
  const cloud = await fakeSupabase(page, [BAYU])
  seedAccount(cloud, BAYU)

  await page.goto('/masuk?mode=masuk&dari=/pengaturan')
  await page.getByRole('button', { name: 'Lanjut dengan Google' }).click()
  await expect(page).toHaveURL(/\/pengaturan/)
  await expect(page.getByRole('button', { name: 'Ganti email' })).toHaveCount(0)
})
