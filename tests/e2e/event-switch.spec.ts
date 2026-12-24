import { expect, test } from './base.ts'
import { CURRICULUM_VERSION } from '../../src/domain/progressModel.ts'
import { passedKana } from './accounts.ts'
import { fakeSupabase } from './fakeSupabase.ts'

const RINA = {
  id: '11111111-1111-4111-8111-111111111111',
  email: 'rina@contoh.com',
  password: 'rahasia123',
  provider: 'email' as const,
  name: 'Rina',
}

test.describe('tombol darurat event', () => {
  test.use({
    baseURL: 'http://localhost:5198',
    timezoneId: 'UTC',
    viewport: { width: 375, height: 660 },
  })

  test('event mati di aplikasi tanpa permintaan tambahan, tetap mati saat offline, lalu hidup lagi', async ({
    page,
  }) => {
    const now = Date.parse('2027-02-03T10:00:00Z')
    await page.clock.setFixedTime(now)
    const server = await fakeSupabase(page, [{ ...RINA }])
    server.seed('profiles', {
      id: RINA.id,
      display_name: 'Rina',
      provider: 'email',
      content_version: CURRICULUM_VERSION,
      mascot: 'miko',
      costume: null,
      onboarding: {
        reason: 'budaya',
        dailyGoal: 2,
        kana: 'none',
        startUnit: 'u1',
        completedAt: now,
      },
      settings: {
        autoAudio: false,
        sfx: false,
        haptics: false,
        music: false,
        tourSeen: true,
        city: 'fukuoka',
        arrivals: ['fukuoka'],
      },
      stats: { xpTotal: 250, lessonsCompleted: 0, streakCurrent: 0, streakLongest: 2 },
      history: {},
      badges: {},
      created_at: new Date(now - 60 * 86_400_000).toISOString(),
    })
    server.seed('progress', {
      user_id: RINA.id,
      lessons: {},
      units: {},
      placement: { kana: passedKana() },
      guest_lesson_used: false,
    })
    await page.goto('/mulai')
    await page.getByRole('button', { name: 'Aku sudah punya akun', exact: true }).click()
    await page.getByLabel('Email').fill(RINA.email)
    await page.getByLabel('Kata sandi', { exact: true }).fill(RINA.password)
    await page.locator('form').getByRole('button', { name: 'Masuk', exact: true }).click()

    // Server yang belum punya saklarnya: event jalan mengikuti kalender.
    const banner = page.locator('[data-event-banner="home"]')
    await expect(banner).toBeVisible()

    server.pauseEvent(true)
    await page.reload()
    await expect(banner).toHaveCount(0)
    await page.goto('/event')
    await expect(page.locator('[data-event-page="daily"]')).toBeVisible()
    expect(server.requests.filter((path) => path.includes('event'))).toEqual([])

    // Simpanan perangkat menahannya sebelum jawaban server datang.
    server.setLatency(4000)
    await page.goto('/event')
    await expect(page.locator('[data-event-page="daily"]')).toBeVisible()

    server.setLatency(0)
    server.pauseEvent(false)
    await page.goto('/belajar')
    await expect(banner).toBeVisible()
  })
})

test('dashboard: jadwal 12 bulan, matikan event dengan konfirmasi, lalu nyalakan lagi', async ({
  page,
}) => {
  await page.clock.setFixedTime(Date.parse('2027-01-05T03:00:00Z'))
  await page.goto('/admin/dashboard/event')
  await expect(page.getByRole('heading', { level: 1, name: 'Event', exact: true })).toBeVisible()
  await expect(page.getByText('Event jalan otomatis')).toBeVisible()
  await expect(page.getByText('Sekarang: Boneka Salju, sampai', { exact: false })).toBeVisible()
  const rows = page.locator('table tbody tr')
  await expect(rows).toHaveCount(12)
  await expect(rows.first()).toContainText('Januari 2027')
  await expect(rows.nth(1)).toContainText('Oni Mungil')
  await expect(rows.nth(11)).toContainText('Santa Kereta Salju')

  await page.getByRole('button', { name: 'Matikan event' }).click()
  await page.getByRole('button', { name: 'Batal' }).click()
  await page.getByRole('button', { name: 'Matikan event' }).click()
  await page.getByRole('button', { name: 'Ya, matikan' }).click()
  await expect(page.getByText('Event dimatikan')).toBeVisible()
  await page.getByRole('button', { name: 'Nyalakan event' }).click()
  await page.getByRole('button', { name: 'Ya, nyalakan' }).click()
  await expect(page.getByText('Event jalan otomatis')).toBeVisible()
})
