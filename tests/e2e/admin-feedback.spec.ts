import { expect, test } from './base.ts'
import { fakeSupabase } from './fakeSupabase.ts'
import { expectNoHorizontalScroll } from './helpers.ts'

test.use({ baseURL: 'http://localhost:5198', defaultLang: 'id' })

const ADMIN = {
  id: 'user-admin',
  email: 'admin@atum.test',
  password: 'password123',
  name: 'Admin',
  provider: 'email' as const,
}

const MEMBER = {
  id: 'user-member',
  email: 'member@atum.test',
  password: 'password123',
  name: 'Rina',
  provider: 'email' as const,
}

test('halaman admin saran & kritik menampilkan 50 per halaman (WIB, bahasa, akun/tamu, versi) dan menolak non-admin', async ({
  page,
}) => {
  const cloud = await fakeSupabase(page, [ADMIN, MEMBER])
  cloud.seed('admins', { user_id: ADMIN.id })
  const seedUser = (user: typeof ADMIN) => {
    cloud.seed('profiles', {
      id: user.id,
      display_name: user.name,
      provider: 'email',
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
  seedUser(ADMIN)
  seedUser(MEMBER)

  // 52 saran: halaman 1 memuat 50 terbaru, halaman 2 memuat 2 sisanya.
  for (let i = 1; i <= 52; i++) {
    const minute = String((i - 1) % 60).padStart(2, '0')
    const hour = i <= 60 ? '05' : '06'
    cloud.seedFeedback({
      id: `fb-${i}`,
      created_at: `2026-12-03T${hour}:${minute}:00.000Z`,
      locale: i % 2 === 0 ? 'en' : 'id',
      user_id: i % 3 === 0 ? null : MEMBER.id,
      app_version: '1.1.0',
      note: `Saran uji nomor ${i}`,
    })
  }

  // Masuk sebagai anggota biasa: /admin/saran harus diarahkan keluar.
  await page.goto('/masuk?mode=masuk')
  await page.getByLabel('Email').fill(MEMBER.email)
  await page.getByLabel('Kata sandi', { exact: true }).fill(MEMBER.password!)
  await page.locator('form').getByRole('button', { name: 'Masuk', exact: true }).click()
  await expect(page).toHaveURL(/\/(belajar|persiapan-kana|kana|tiba)/)

  await page.goto('/admin/saran')
  await expect(page).not.toHaveURL(/\/admin\/saran/)

  // Masuk sebagai admin lewat Pengaturan -> Baca saran & kritik.
  await page.goto('/masuk?mode=masuk')
  await page.getByLabel('Email').fill(ADMIN.email)
  await page.getByLabel('Kata sandi', { exact: true }).fill(ADMIN.password!)
  await page.locator('form').getByRole('button', { name: 'Masuk', exact: true }).click()
  await expect(page).toHaveURL(/\/(belajar|persiapan-kana|kana|tiba)/)

  await page.goto('/pengaturan')
  await page.getByRole('button', { name: 'Baca saran & kritik', exact: true }).click()
  await expect(page).toHaveURL(/\/admin\/saran$/)
  await expect(page.getByRole('heading', { level: 1, name: 'Saran & kritik' })).toBeVisible()
  await expectNoHorizontalScroll(page)

  // Halaman 1: 50 item, terbaru di atas (nomor 52), tanggal WIB, bahasa, akun/tamu, versi.
  const items = page.locator('main ul li')
  await expect(items).toHaveCount(50)
  const first = items.first()
  await expect(first).toContainText('Saran uji nomor 52')
  await expect(first).toContainText('WIB')
  await expect(first).toContainText('EN')
  await expect(first).toContainText('Akun')
  await expect(first).toContainText('v1.1.0')
  await expect(page.locator('main')).toContainText('Tamu')

  // Pindah ke halaman 2: 2 item tersisa (nomor 2 dan 1).
  await page.getByRole('button', { name: 'Berikutnya', exact: true }).click()
  await expect(items).toHaveCount(2)
  await expect(items.last()).toContainText('Saran uji nomor 1')
  await expect(page.getByRole('button', { name: 'Berikutnya', exact: true })).toBeDisabled()
})
