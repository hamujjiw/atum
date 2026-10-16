import { expect, test, type Page } from '@playwright/test'
import { CURRICULUM_VERSION } from '../../src/domain/progressModel.ts'
import { FAKE_GOOGLE_CLIENT, fakeSupabase } from './fakeSupabase.ts'

// Server uji kedua memakai Supabase tiruan, jadi akun dan sinkron progres berjalan seperti di produksi.
test.use({ baseURL: 'http://localhost:5198' })

const RINA = {
  id: '11111111-1111-4111-8111-111111111111',
  email: 'rina@contoh.com',
  password: 'rahasia123',
  provider: 'email' as const,
  name: 'Rina',
}
const BAYU = {
  id: '22222222-2222-4222-8222-222222222222',
  email: 'bayu@gmail.com',
  provider: 'google' as const,
  name: 'Bayu',
}

const button = (page: Page, name: string | RegExp) =>
  page.getByRole('button', { name, exact: typeof name === 'string' })

const ONBOARDED = {
  reason: 'budaya',
  dailyGoal: 2,
  kana: 'none',
  startUnit: 'u1',
  completedAt: Date.now(),
}

function seedProfile(
  server: Awaited<ReturnType<typeof fakeSupabase>>,
  id: string,
  name: string,
  version = CURRICULUM_VERSION,
) {
  server.seed('profiles', {
    id,
    display_name: name,
    provider: 'email',
    content_version: version,
    mascot: 'miko',
    costume: 'katak',
    onboarding: ONBOARDED,
    settings: { autoAudio: true, sfx: true, haptics: true },
    stats: { xpTotal: 250, lessonsCompleted: 3, streakCurrent: 2, streakLongest: 2 },
    history: {},
    badges: {},
    created_at: new Date().toISOString(),
  })
  server.seed('srs', { user_id: id, items: {} })
}

async function localState(page: Page) {
  return page.evaluate(() => JSON.parse(localStorage.getItem('atum:v1') ?? 'null'))
}

async function start(page: Page) {
  await page.goto('/')
  await page.evaluate(() => localStorage.clear())
  await page.goto('/mulai')
}

async function signInWithEmail(page: Page, email: string, password: string) {
  await button(page, 'Aku sudah punya akun').click()
  await page.getByLabel('Email').fill(email)
  await page.getByLabel('Kata sandi', { exact: true }).fill(password)
  await page.locator('form').getByRole('button', { name: 'Masuk', exact: true }).click()
}

test('akun: progres di akun ditarik saat masuk dan perubahan dikirim lagi', async ({ page }) => {
  const server = await fakeSupabase(page, [RINA])
  seedProfile(server, RINA.id, 'Rina')
  await start(page)
  await expect(page.getByText(/disimpan di akun/)).toHaveCount(0)
  await signInWithEmail(page, RINA.email, RINA.password)
  await expect(page).toHaveURL(/\/belajar/)
  const pulled = await localState(page)
  expect(pulled.auth).toMatchObject({ status: 'linked', provider: 'email', uid: RINA.id })
  expect(pulled.user).toMatchObject({
    displayName: 'Rina',
    mascot: 'miko',
    costume: 'katak',
    email: RINA.email,
  })
  expect(pulled.user.stats.xpTotal).toBe(250)

  await page.goto('/pengaturan')
  await page.getByRole('radio', { name: 'Serius' }).click()
  await expect
    .poll(
      () => (server.tables.profiles.get(RINA.id)?.onboarding as { dailyGoal?: number })?.dailyGoal,
    )
    .toBe(4)
  expect(server.tables.profiles.get(RINA.id)?.costume).toBe('katak')
})

test('akun: progres dari kurikulum lama diulang dari awal dan dikirim lagi', async ({ page }) => {
  const server = await fakeSupabase(page, [RINA])
  seedProfile(server, RINA.id, 'Rina', CURRICULUM_VERSION - 1)
  await start(page)
  await signInWithEmail(page, RINA.email, RINA.password)
  await expect(page).toHaveURL(/\/belajar/)
  const pulled = await localState(page)
  expect(pulled.user).toMatchObject({
    displayName: 'Rina',
    costume: null,
    contentVersion: CURRICULUM_VERSION,
  })
  await expect
    .poll(() => server.tables.profiles.get(RINA.id)?.content_version)
    .toBe(CURRICULUM_VERSION)
  expect(server.tables.profiles.get(RINA.id)?.costume).toBeNull()
})

test('akun: masuk dengan Google mengunggah progres tamu ke akun baru', async ({ page }) => {
  const server = await fakeSupabase(page, [BAYU])
  await start(page)
  await button(page, 'Mulai belajar').click()
  // Sapaan, lalu pilihan bahasa (bahasa Indonesia sudah terpilih).
  await button(page, 'Lanjut').click()
  await button(page, 'Lanjut').click()
  await button(page, 'Lewati').click()
  await page.getByRole('radio', { name: /Ace/ }).click()
  await button(page, 'Adopsi Ace').click()
  await page.goto('/masuk?mode=masuk&dari=%2Fpengaturan')
  await expect(page.getByText(/Progresmu disimpan di akun/)).toBeVisible()
  await button(page, 'Lanjut dengan Google').click()
  // Tamu ini belum selesai onboarding, jadi penjaga rute mengarahkan ke sana dulu.
  await expect(page).toHaveURL(/\/onboarding/)
  // Langsung ke Google dengan alamat kembali milik atum, bukan alamat Supabase.
  const [asked] = server.google
  expect(asked?.pathname).toBe('/o/oauth2/v2/auth')
  expect(Object.fromEntries(asked?.searchParams ?? [])).toMatchObject({
    client_id: FAKE_GOOGLE_CLIENT,
    redirect_uri: 'http://localhost:5198/masuk/lanjut',
    response_type: 'id_token',
    scope: 'openid email profile',
  })
  expect(asked?.searchParams.get('nonce')).toMatch(/^[0-9a-f]{64}$/)
  expect(page.url()).not.toContain('id_token')
  const linked = await localState(page)
  expect(linked.auth).toMatchObject({ status: 'linked', provider: 'google', uid: BAYU.id })
  expect(linked.user).toMatchObject({ displayName: 'Bayu', mascot: 'ace' })
  await expect.poll(() => server.tables.profiles.get(BAYU.id)?.mascot).toBe('ace')
  expect(server.tables.srs.has(BAYU.id)).toBe(true)
})

test('akun: batal di Google atau hasil yang bukan milik sesi ini tidak masuk', async ({ page }) => {
  await fakeSupabase(page, [BAYU])
  // Didaftarkan sesudah fakeSupabase, jadi menggantikan halaman Google tiruan di sana.
  let reply = (state: string) => `error=access_denied&state=${state}`
  await page.route('https://accounts.google.com/**', (route) => {
    const url = new URL(route.request().url())
    const back = new URL(url.searchParams.get('redirect_uri') ?? '')
    back.hash = reply(url.searchParams.get('state') ?? '')
    return route.fulfill({ status: 302, headers: { location: back.toString() } })
  })
  await start(page)
  await page.goto('/masuk?mode=masuk')
  await button(page, 'Lanjut dengan Google').click()
  await expect(page.getByRole('alert')).toHaveText(/dibatalkan/)
  expect(page.url()).not.toContain('#')

  reply = () => 'id_token=palsu&state=bukan-punyaku'
  await button(page, 'Coba lagi').click()
  await button(page, 'Lanjut dengan Google').click()
  await expect(page.getByRole('alert')).toHaveText(/Ada yang tidak beres/)
  expect((await localState(page))?.auth?.status).not.toBe('linked')
})

test('akun: akun baru tanpa progres mulai dari kenalan dan langsung tersimpan', async ({
  page,
}) => {
  const server = await fakeSupabase(page, [RINA])
  await start(page)
  await signInWithEmail(page, RINA.email, RINA.password)
  await expect(page).toHaveURL(/\/kenalan/)
  await expect.poll(() => server.tables.profiles.get(RINA.id)?.display_name).toBe('Rina')
})

test('akun: kata sandi salah memberi pesan yang jelas', async ({ page }) => {
  await fakeSupabase(page, [RINA])
  await start(page)
  await signInWithEmail(page, RINA.email, 'salahsekali')
  await expect(page.getByRole('alert')).toHaveText(/Email atau kata sandinya salah/)
  await expect(page).toHaveURL(/\/masuk/)
})

test('akun: hapus akun menghapus data di server dan perangkat', async ({ page }) => {
  const server = await fakeSupabase(page, [RINA])
  seedProfile(server, RINA.id, 'Rina')
  await start(page)
  await signInWithEmail(page, RINA.email, RINA.password)
  await expect(page).toHaveURL(/\/belajar/)
  await page.goto('/pengaturan')
  await button(page, 'Hapus akun').click()
  await button(page, 'Hapus permanen').click()
  await expect(page).toHaveURL(/\/mulai/)
  expect(server.tables.profiles.has(RINA.id)).toBe(false)
  expect((await localState(page)).auth.status).toBe('signedOut')
})
