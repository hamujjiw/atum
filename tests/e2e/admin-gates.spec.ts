import { expect, test, type Page } from './base.ts'
import { CURRICULUM_VERSION } from '../../src/domain/progressModel.ts'
import { CLOSET_VERSION, emptyCloset } from '../../src/domain/closet.ts'
import paw05 from '../../content/paw-05.json' with { type: 'json' }
import paw18 from '../../content/paw-18.json' with { type: 'json' }
import { fakeSupabase } from './fakeSupabase.ts'
import { toMap } from './helpers.ts'
import { passedKana } from './accounts.ts'

// Setiap gerbang: akun admin bisa membuka, pengguna biasa tetap terkunci (satu sumber keputusan `adminOpen`).
test.use({ baseURL: 'http://localhost:5198' })

const RINA = {
  id: '11111111-1111-4111-8111-111111111111',
  email: 'rina@contoh.com',
  password: 'rahasia123',
  provider: 'email' as const,
  name: 'Rina',
}

type Server = Awaited<ReturnType<typeof fakeSupabase>>

function done(pawIds: string[]) {
  const now = Date.now() - 2 * 86_400_000
  return Object.fromEntries(
    pawIds.flatMap((id) =>
      ['one', 'two', 'three', 'four', 'palm'].map((step) => [
        `${id}:${step}`,
        { completedAt: now, bestAccuracy: 1, timesCompleted: 1, sessionsDone: 9 },
      ]),
    ),
  )
}

function seed(
  server: Server,
  admin: boolean,
  options: {
    kana?: boolean
    lessons?: Record<string, unknown>
    units?: object
    city?: string
  } = {},
) {
  server.seed('profiles', {
    id: RINA.id,
    display_name: 'Rina',
    provider: 'email',
    content_version: CURRICULUM_VERSION,
    mascot: 'miko',
    onboarding: {
      reason: 'budaya',
      dailyGoal: 2,
      kana: 'none',
      startUnit: 'u1',
      completedAt: Date.now(),
    },
    closet: emptyCloset(CLOSET_VERSION),
    settings: {
      autoAudio: false,
      sfx: false,
      haptics: false,
      romajiNotice: true,
      arrivals: ['fukuoka', 'hiroshima'],
      ...(options.city ? { city: options.city } : {}),
      ticketFailedAt: { hiroshima: Date.now() - 60_000 },
    },
    stats: { xpTotal: 0, lessonsCompleted: 0, streakCurrent: 0, streakLongest: 0 },
    history: {},
    badges: {},
    created_at: new Date().toISOString(),
  })
  server.seed('srs', { user_id: RINA.id, items: {} })
  server.seed('progress', {
    user_id: RINA.id,
    lessons: options.lessons ?? {},
    units: options.units ?? {},
    placement: options.kana === false ? null : { kana: passedKana() },
    guest_lesson_used: false,
  })
  if (admin) server.seed('admins', { user_id: RINA.id })
}

async function signIn(page: Page) {
  await page.goto('/')
  await page.evaluate(() => localStorage.clear())
  await page.goto('/mulai')
  await page.getByRole('button', { name: 'Aku sudah punya akun', exact: true }).click()
  await page.getByLabel('Email').fill(RINA.email)
  await page.getByLabel('Kata sandi', { exact: true }).fill(RINA.password)
  await page.locator('form').getByRole('button', { name: 'Masuk', exact: true }).click()
  await page.waitForURL((url) => !url.pathname.startsWith('/masuk') && url.pathname !== '/mulai')
}

const player = (page: Page) => page.getByRole('progressbar', { name: /Progres/ }).first()

for (const viewport of [
  { width: 375, height: 660 },
  { width: 1280, height: 800 },
])
  test(`admin: gerbang kana, ujian level, tiket, kafe, dan kota terkunci terbuka — ${viewport.width}`, async ({
    page,
  }) => {
    await page.setViewportSize(viewport)
    const server = await fakeSupabase(page, [RINA])
    // Kana belum lulus dan tiket Hiroshima baru saja gagal.
    seed(server, true, { kana: false })
    await signIn(page)

    await page.goto(`/pelajaran/${paw05.id}?langkah=one`)
    await expect(page.getByText(paw05.title.id, { exact: true })).toBeVisible()
    await expect(page).toHaveURL(/\/pelajaran\/paw-05/)

    await page.goto('/ujian-jlpt/N5')
    await expect(page.getByRole('button', { name: 'Mulai bagian 1' })).toBeVisible()

    await page.goto('/tiket/hiroshima')
    await expect(player(page)).toBeVisible()

    await page.goto('/ngobrol/kafe')
    await expect(page).toHaveURL(/\/ngobrol\/kafe/)

    // Sejak Kobe rilis tidak ada kota berlabel "Belum rilis"; admin tetap bisa masuk kota yang masih terkunci.
    await page.goto('/kota')
    await page.getByRole('button', { name: /Papan stasiun Kobe/ }).click()
    await expect(page.getByRole('button', { name: 'Masuk ke Kobe' })).toBeVisible()
    await expect(page.getByText('Belum rilis')).toHaveCount(0)

    // Membuka saja tidak mencatat progres.
    await page.waitForTimeout(2000)
    expect(Object.keys((server.tables.progress.get(RINA.id)?.lessons as object) ?? {})).toEqual([])
  })

test('pengguna biasa: gerbang yang sama tetap terkunci', async ({ page }) => {
  const server = await fakeSupabase(page, [RINA])
  seed(server, false, { kana: false })
  await signIn(page)
  await page.goto(`/pelajaran/${paw05.id}?langkah=one`)
  await expect(page).toHaveURL(/\/kana$/)
  await page.goto('/kota')
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible()
  await expect(page.getByText('Belum rilis')).toHaveCount(0)
})

test('pengguna biasa: ujian level dan tiket terkunci tampak terkunci dengan alasan', async ({
  page,
}) => {
  const server = await fakeSupabase(page, [RINA])
  seed(server, false, { units: { 'tiket-hiroshima': { status: 'completed' } }, city: 'hiroshima' })
  await signIn(page)
  await toMap(page)
  await page.getByRole('button', { name: /^Ujian N5, terkunci$/ }).click()
  const exam = page.getByRole('dialog').getByRole('button', { name: /Ujian N5/ })
  await expect(exam).toBeDisabled()
  await expect(page.getByText('Terbuka setelah semua Paw di level ini selesai.')).toBeVisible()
  await page.keyboard.press('Escape')
  await page.goto('/ujian-jlpt/N5')
  await expect(page.getByRole('button', { name: 'Mulai bagian 1' })).toHaveCount(0)
})

test('pengguna biasa: tombol layar kunci Paw langsung ke Paw pertama yang belum lulus', async ({
  page,
}) => {
  const server = await fakeSupabase(page, [RINA])
  seed(server, false, { lessons: done(['paw-01', 'paw-02', 'paw-03', 'paw-04']) })
  await signIn(page)
  await page.goto(`/pelajaran/${paw18.id}?langkah=four&sesi=1`)
  await expect(page.getByText(/^Selesaikan telapak/)).toBeVisible()
  await page.getByRole('button', { name: paw05.title.id, exact: true }).click()
  await expect(page).toHaveURL(/\/pelajaran\/paw-05$/)
  await expect(page.getByText(/^Selesaikan telapak/)).toHaveCount(0)
  await expect(page.getByText(paw05.title.id, { exact: true })).toBeVisible()
})
