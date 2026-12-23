import { expect, test, type Browser, type BrowserContext, type Page } from './base.ts'
import { CURRICULUM_VERSION } from '../../src/domain/progressModel.ts'
import { CLOSET_VERSION, emptyCloset } from '../../src/domain/closet.ts'
import { FAKE_SUPABASE, fakeSupabase } from './fakeSupabase.ts'
import { toMap } from './helpers.ts'
import { passedKana } from './accounts.ts'

// Satu akun di dua perangkat (dua konteks browser) dengan Supabase tiruan yang sama.
test.use({ baseURL: 'http://localhost:5198' })

const RINA = {
  id: '11111111-1111-4111-8111-111111111111',
  email: 'rina@contoh.com',
  password: 'rahasia123',
  provider: 'email' as const,
  name: 'Rina',
}

type Server = Awaited<ReturnType<typeof fakeSupabase>>
type Row = Record<string, Record<string, unknown>>

const HP = { width: 375, height: 660 }
const DESKTOP = { width: 1280, height: 800 }

function seedAccount(server: Server, admin: boolean) {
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
    settings: { autoAudio: false, sfx: false, haptics: false, arrivals: ['fukuoka'] },
    stats: { xpTotal: 0, lessonsCompleted: 0, streakCurrent: 0, streakLongest: 0 },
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
  if (admin) server.seed('admins', { user_id: RINA.id })
}

/** Konteks browser baru seperti fixture `context`: alamat server uji dan bahasa Indonesia. */
async function newContext(
  browser: Browser,
  viewport: typeof HP,
  storageState?: Awaited<ReturnType<BrowserContext['storageState']>>,
) {
  const context = await browser.newContext({
    viewport,
    locale: 'id-ID',
    baseURL: 'http://localhost:5198',
    storageState,
  })
  await context.addInitScript(() => {
    if (localStorage.getItem('atum:lang') === null) localStorage.setItem('atum:lang', 'id')
    // Pengumuman Bagikan menutupi tombol; punya tes sendiri di share-progress.spec.ts.
    if (localStorage.getItem('atum:prefs') === null)
      localStorage.setItem('atum:prefs', JSON.stringify({ shareIntroSeen: true }))
  })
  return context
}

async function device(browser: Browser, viewport: typeof HP, shared?: Server) {
  const context = await newContext(browser, viewport)
  const page = await context.newPage()
  const server = await fakeSupabase(page, [{ ...RINA }], shared)
  return { context, page, server }
}

async function signIn(page: Page) {
  await page.goto('/mulai')
  await page.getByRole('button', { name: 'Aku sudah punya akun', exact: true }).click()
  await page.getByLabel('Email').fill(RINA.email)
  await page.getByLabel('Kata sandi', { exact: true }).fill(RINA.password)
  await page.locator('form').getByRole('button', { name: 'Masuk', exact: true }).click()
  await toMap(page)
}

/** Belajar di satu perangkat: satu langkah, satu butir hafalan, dan XP, lewat store seperti layar pelajaran. */
async function study(page: Page, lessonId: string, itemId: string, xp: number, at = Date.now()) {
  await page.evaluate(
    async ({ lessonId, itemId, xp, at }) => {
      const path = '/src/services/local/store.ts'
      const { store } = await import(path)
      store.setState((state: Record<string, Record<string, Record<string, unknown>>>) => ({
        ...state,
        user: {
          ...state.user,
          stats: { ...state.user!.stats, xpTotal: (state.user!.stats!.xpTotal as number) + xp },
        },
        progress: {
          ...state.progress,
          lessons: {
            ...state.progress!.lessons,
            [lessonId]: {
              completedAt: null,
              bestAccuracy: 0.9,
              timesCompleted: 0,
              sessionsDone: 1,
              xpEarned: xp,
            },
          },
        },
        srs: {
          ...state.srs,
          items: {
            ...state.srs!.items,
            [itemId]: { lvl: 2, due: at + 86_400_000, ok: 1, ng: 0, last: at },
          },
        },
      }))
    },
    { lessonId, itemId, xp, at },
  )
}

const lessonsOf = (server: Server) =>
  Object.keys((server.tables.progress.get(RINA.id) as Row | undefined)?.lessons ?? {}).sort()
const itemsOf = (server: Server) =>
  Object.keys((server.tables.srs.get(RINA.id) as Row | undefined)?.items ?? {}).sort()
const xpOf = (server: Server) =>
  (server.tables.profiles.get(RINA.id) as Row | undefined)?.stats?.xpTotal

async function local(page: Page) {
  return page.evaluate(() => JSON.parse(localStorage.getItem('atum:v1') ?? 'null'))
}

/** Membuka aplikasi lagi dari latar belakang (tab atau PWA), sesudah jeda tarik ulang (2 menit) lewat. */
async function bringBack(page: Page) {
  await page.evaluate(() => {
    const now = Date.now.bind(Date)
    Date.now = () => now() + 121_000
    Object.defineProperty(document, 'visibilityState', { value: 'hidden', configurable: true })
    document.dispatchEvent(new Event('visibilitychange'))
    Object.defineProperty(document, 'visibilityState', { value: 'visible', configurable: true })
    document.dispatchEvent(new Event('visibilitychange'))
  })
}

for (const role of ['biasa', 'admin'] as const) {
  const admin = role === 'admin'

  test(`sinkron: desktop yang lama terbuka tidak menimpa progres dari HP — ${role}`, async ({
    browser,
  }) => {
    const desk = await device(browser, DESKTOP)
    seedAccount(desk.server, admin)
    await signIn(desk.page)
    const hp = await device(browser, HP, desk.server)
    await signIn(hp.page)

    // HP belajar dan terkirim ke akun.
    await study(hp.page, 'paw-01:one', 'vocab:hp-1', 10)
    await study(hp.page, 'paw-01:two', 'vocab:hp-2', 10)
    await expect.poll(() => lessonsOf(desk.server)).toEqual(['paw-01:one', 'paw-01:two'])

    // Desktop masih memegang isi lama lalu belajar sesuatu yang lain.
    await study(desk.page, 'surat-h3', 'vocab:desk-1', 10)
    await expect
      .poll(() => lessonsOf(desk.server))
      .toEqual(['paw-01:one', 'paw-01:two', 'surat-h3'])
    expect(itemsOf(desk.server)).toEqual(['vocab:desk-1', 'vocab:hp-1', 'vocab:hp-2'])
    // XP kedua perangkat dijumlah: 20 dari HP dan 10 dari desktop.
    expect(xpOf(desk.server)).toBe(30)
    // Desktop ikut punya progres HP; HP mendapat progres desktop saat dibuka lagi.
    expect(Object.keys((await local(desk.page)).progress.lessons).sort()).toEqual([
      'paw-01:one',
      'paw-01:two',
      'surat-h3',
    ])
    await bringBack(hp.page)
    await expect
      .poll(async () => Object.keys((await local(hp.page)).progress.lessons).sort())
      .toEqual(['paw-01:one', 'paw-01:two', 'surat-h3'])
    await desk.context.close()
    await hp.context.close()
  })

  test(`sinkron: PWA yang ditutup sebelum terkirim tidak menimpa progres desktop — ${role}`, async ({
    browser,
  }) => {
    const hp = await device(browser, HP)
    seedAccount(hp.server, admin)
    await signIn(hp.page)
    // Perubahan di HP tidak sempat terkirim: aplikasi ditutup sebelum jeda kirim selesai.
    await hp.page.route(`${FAKE_SUPABASE}/rest/v1/**`, (route) =>
      route.request().method() === 'POST' ? route.abort() : route.fallback(),
    )
    await study(hp.page, 'paw-01:one', 'vocab:hp-1', 10)
    await expect
      .poll(() => hp.page.evaluate(() => JSON.parse(localStorage.getItem('atum:sync')!).dirty))
      .toBe(true)
    const saved = await hp.context.storageState()
    await hp.context.close()

    // Desktop belajar jauh lebih banyak.
    const desk = await device(browser, DESKTOP, hp.server)
    await signIn(desk.page)
    await study(desk.page, 'paw-01:two', 'vocab:desk-1', 10)
    await study(desk.page, 'paw-01:three', 'vocab:desk-2', 10)
    await study(desk.page, 'paw-01:four', 'vocab:desk-3', 10)
    await expect
      .poll(() => lessonsOf(hp.server))
      .toEqual(['paw-01:four', 'paw-01:three', 'paw-01:two'])

    // PWA dibuka lagi dengan perubahan lamanya yang belum terkirim.
    const back = await newContext(browser, HP, saved)
    const page = await back.newPage()
    await fakeSupabase(page, [{ ...RINA }], hp.server)
    await page.goto('/belajar')
    await expect
      .poll(() => lessonsOf(hp.server))
      .toEqual(['paw-01:four', 'paw-01:one', 'paw-01:three', 'paw-01:two'])
    expect(itemsOf(hp.server)).toEqual([
      'vocab:desk-1',
      'vocab:desk-2',
      'vocab:desk-3',
      'vocab:hp-1',
    ])
    expect(xpOf(hp.server)).toBe(40)
    await expect.poll(async () => Object.keys((await local(page)).progress.lessons).length).toBe(4)
    await back.close()
    await desk.context.close()
  })
}

test('sinkron: preset demo admin tidak terkirim, tidak tertimpa, dan progres akun yang belum terkirim tetap tersimpan', async ({
  browser,
}) => {
  const desk = await device(browser, DESKTOP)
  seedAccount(desk.server, true)
  await signIn(desk.page)
  const hp = await device(browser, HP, desk.server)
  await signIn(hp.page)

  // Admin belajar di desktop lalu langsung memasang preset demo, sebelum perubahannya sempat dikirim.
  await study(desk.page, 'paw-01:one', 'vocab:desk-1', 10)
  await desk.page.goto('/pengaturan')
  await desk.page.getByRole('button', { name: /^Pelajar aktif/ }).click()
  await toMap(desk.page)
  await expect(desk.page.getByText(/Kamu sedang memakai data demo/)).toBeVisible()
  await expect.poll(() => lessonsOf(desk.server)).toEqual(['paw-01:one'])

  // HP belajar; desktop di data demo tidak menarik progres akun dan tidak mengirim data demo.
  await study(hp.page, 'paw-01:two', 'vocab:hp-1', 10)
  await expect.poll(() => lessonsOf(desk.server)).toEqual(['paw-01:one', 'paw-01:two'])
  const demoLessons = Object.keys((await local(desk.page)).progress.lessons).sort()
  await bringBack(desk.page)
  await desk.page.waitForTimeout(2500)
  expect(Object.keys((await local(desk.page)).progress.lessons).sort()).toEqual(demoLessons)
  expect(lessonsOf(desk.server)).toEqual(['paw-01:one', 'paw-01:two'])
  expect(xpOf(desk.server)).toBe(20)

  // Kembali ke akun: progres gabungan dari kedua perangkat.
  await desk.page.getByRole('button', { name: 'Kembali ke akunku' }).click()
  await expect
    .poll(async () => Object.keys((await local(desk.page)).progress.lessons).sort())
    .toEqual(['paw-01:one', 'paw-01:two'])
  await desk.context.close()
  await hp.context.close()
})

test('hemat permintaan: polling tutup dan target dukungan ditanya sekali sehari, bukan tiap aplikasi dibuka', async ({
  browser,
}) => {
  const { context, page, server } = await device(browser, HP)
  seedAccount(server, false)
  const profile = server.tables.profiles.get(RINA.id) as Row
  profile.stats = { ...profile.stats, lessonsCompleted: 3 }
  const asked = { poll: 0, target: 0 }
  let open = false
  await page.route('**/rest/v1/rpc/poll_pending', (route) => {
    if (route.request().method() === 'POST') asked.poll += 1
    return route.fulfill({
      status: 200,
      headers: { 'access-control-allow-origin': '*', 'access-control-allow-headers': '*' },
      contentType: 'application/json',
      body: JSON.stringify(open),
    })
  })
  await page.route('**/rest/v1/support_milestone_public*', (route) => {
    if (route.request().method() === 'GET') asked.target += 1
    return route.fulfill({
      status: 200,
      headers: { 'access-control-allow-origin': '*', 'access-control-allow-headers': '*' },
      contentType: 'application/json',
      body: JSON.stringify([
        {
          slug: 'mobile',
          percent: 20,
          support_count: 5,
          steps: [{ key: 'android', position_pct: 45, reached: false }],
        },
      ]),
    })
  })
  await signIn(page)
  await expect.poll(() => asked.poll).toBe(1)
  for (let i = 0; i < 3; i += 1) {
    await page.goto('/profil')
    await expect.poll(() => asked.target).toBe(1)
    await page.waitForTimeout(800)
    await page.goto('/belajar')
    await toMap(page)
    await page.waitForTimeout(800)
  }
  expect(asked).toEqual({ poll: 1, target: 1 })

  // Besoknya ditanya lagi, jadi polling yang dibuka kembali tetap sampai.
  open = true
  await page.clock.setFixedTime(new Date(Date.now() + 86_400_000))
  await page.goto('/belajar')
  await expect.poll(() => asked.poll).toBe(2)
  await context.close()
})
