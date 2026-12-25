import { expect, test, type Page } from './base.ts'
import { CURRICULUM_VERSION } from '../../src/domain/progressModel.ts'
import { fakeSupabase } from './fakeSupabase.ts'
import { passedKana } from './accounts.ts'

// Bahasa ikut akun (laporan pengguna 25 Desember 2026: masuk dari HP selalu balik ke Inggris).
test.use({ baseURL: 'http://localhost:5198', defaultLang: null })

const RINA = {
  id: '11111111-1111-4111-8111-111111111111',
  email: 'rina@contoh.com',
  password: 'rahasia123',
  provider: 'email' as const,
  name: 'Rina',
}

async function account(page: Page, locale?: 'id' | 'en') {
  const server = await fakeSupabase(page, [RINA])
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
      completedAt: Date.now(),
    },
    settings: {
      autoAudio: false,
      sfx: false,
      haptics: false,
      tourSeen: true,
      arrivals: ['fukuoka'],
      ...(locale && { locale }),
    },
    stats: { xpTotal: 250, lessonsCompleted: 3, streakCurrent: 2, streakLongest: 2 },
    history: {},
    badges: {},
    created_at: new Date().toISOString(),
  })
  server.seed('srs', { user_id: RINA.id, items: {} })
  server.seed('progress', {
    user_id: RINA.id,
    lessons: {},
    units: {},
    placement: { kana: passedKana() },
    guest_lesson_used: false,
  })
  const saved = () =>
    (server.tables.profiles.get(RINA.id)?.settings as { locale?: string } | undefined)?.locale
  return { saved }
}

async function signIn(page: Page) {
  await page.locator('input[type="email"]').fill(RINA.email)
  await page.locator('input[type="password"]').fill(RINA.password)
  await page.locator('form button[type="submit"]').click()
  await expect(page).toHaveURL(/\/belajar$/)
}

const lang = (page: Page) => page.locator('html')

test('perangkat baru memakai bahasa akun sesudah masuk, dan tetap begitu', async ({ page }) => {
  await account(page, 'id')
  await page.goto('/masuk?mode=masuk')
  await expect(lang(page)).toHaveAttribute('lang', 'en')
  await signIn(page)
  await expect(lang(page)).toHaveAttribute('lang', 'id')
  await expect(page.getByRole('button', { name: 'Ganti kota', exact: true })).toBeVisible()
  await page.reload()
  await expect(lang(page)).toHaveAttribute('lang', 'id')
})

test('bahasa yang dipilih sendiri di perangkat tidak diganti akun', async ({ page }) => {
  const { saved } = await account(page, 'id')
  await page.addInitScript(() => {
    localStorage.setItem('atum:lang', 'en')
    localStorage.setItem('atum:lang-chosen', '1')
  })
  await page.goto('/masuk?mode=masuk')
  await signIn(page)
  await expect(page.getByRole('button', { name: 'Cities', exact: true })).toBeVisible()
  await expect(lang(page)).toHaveAttribute('lang', 'en')
  expect(saved()).toBe('id')
})

test('akun lama mencatat bahasa perangkat, dan ganti di Pengaturan ikut tersimpan', async ({
  page,
}) => {
  const { saved } = await account(page)
  await page.addInitScript(() => {
    if (!localStorage.getItem('atum:lang')) localStorage.setItem('atum:lang', 'id')
  })
  await page.goto('/masuk?mode=masuk')
  await signIn(page)
  await expect.poll(saved).toBe('id')
  await page.goto('/pengaturan')
  await page.getByRole('radio', { name: 'English' }).click()
  await expect(lang(page)).toHaveAttribute('lang', 'en')
  await expect.poll(saved, { timeout: 15000 }).toBe('en')
})

test('bawaan Inggris yang belum dipilih tidak tercatat di akun', async ({ page }) => {
  const { saved } = await account(page)
  await page.goto('/masuk?mode=masuk')
  await signIn(page)
  await expect(page.getByRole('button', { name: 'Cities', exact: true })).toBeVisible()
  await expect(lang(page)).toHaveAttribute('lang', 'en')
  expect(saved()).toBeUndefined()
})
