import { expect, test, type Page } from './base.ts'
import {
  canBrowsePaw,
  canOpenPaw,
  capPlacement,
  dailyCapOf,
  ownedProgress,
  parseAccess,
} from '../../src/domain/access.ts'
import { cityPlacementOutcome } from '../../src/domain/cityPlacement.ts'
import { buildCourseView } from '../../src/domain/courseView.ts'
import { allMapPaws, markPawsCompleted, unitDone } from '../../src/domain/pawMap.ts'
import {
  CURRICULUM_VERSION,
  emptyProgress,
  type LessonProgress,
} from '../../src/domain/progressModel.ts'
import { accountState, passedKana, seedAccount } from './accounts.ts'
import { FAKE_SUPABASE, fakeSupabase } from './fakeSupabase.ts'
import { expectNoHorizontalScroll, toMap } from './helpers.ts'
import stagesJson from '../../content/stages.json' with { type: 'json' }
import { canOpenPath, isPaidPath } from '../../src/domain/access.ts'
import type { Course } from '../../src/domain/content.ts'
import { coursePawReady, pawCourse } from '../../src/domain/pawCourse.ts'
import { visiblePawWordSections } from '../../src/domain/pawWords.ts'

const RINA = {
  id: '11111111-1111-4111-8111-111111111111',
  email: 'rina@contoh.com',
  password: 'rahasia123',
  provider: 'email' as const,
  name: 'Rina',
}
const DAY = 86_400_000
const day = (shift: number) => new Date(Date.now() + shift * DAY).toISOString()
const EARLY = day(-60)
const LOCK = day(-30)
const NEW = day(-5)
const paw = (number: number) => `paw-${String(number).padStart(2, '0')}`
const range = (from: number, to: number) =>
  Array.from({ length: to - from + 1 }, (_, index) => paw(from + index))
/** Paw yang dikerjakan sendiri sampai lulus; `markPawsCompleted` saja berarti Paw yang ditandai selesai oleh tes. */
const learned = (lessons: Record<string, LessonProgress>, ids: string[], at: number) =>
  Object.fromEntries(
    Object.entries(markPawsCompleted(lessons, ids, at)).map(([id, entry]) => [
      id,
      { ...entry, xpEarned: 20 },
    ]),
  )
const plan = (kind: string, from: number, to: number | null) => ({
  kind,
  startsAt: day(from),
  endsAt: to === null ? null : day(to),
})
const rights = (extra: Record<string, unknown> = {}) => ({
  lockAt: LOCK,
  shop: false,
  createdAt: NEW,
  plans: [],
  ...extra,
})

const locked = (page: Page) =>
  page.getByRole('heading', { name: 'Lanjutannya ada di Atum Pass', exact: true })
/** Soal Paw yang berjalan, atau layar "Paw 24 selesai!" untuk Paw yang tidak punya langkah tersisa. */
const lesson = (page: Page) =>
  page
    .getByRole('progressbar')
    .or(page.getByRole('heading', { name: /^Paw \d+ selesai!$/ }))
    .first()

async function signedIn(
  page: Page,
  access: Record<string, unknown> | undefined,
  {
    done = range(1, 24),
    skipped = [] as string[],
    tickets = [] as string[],
    city = 'hiroshima',
    admin = false,
    steps = [] as string[],
  } = {},
) {
  await page.setViewportSize({ width: 375, height: 660 })
  const server = await fakeSupabase(page, [{ ...RINA }])
  server.setAccess(access)
  if (admin) server.seed('admins', { user_id: RINA.id })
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
      music: false,
      tourSeen: true,
      city,
      arrivals: ['fukuoka', 'hiroshima', 'okayama', 'kobe', 'osaka'],
    },
    stats: { xpTotal: 250, lessonsCompleted: 0, streakCurrent: 0, streakLongest: 2 },
    history: {},
    badges: {},
    created_at: EARLY,
  })
  server.seed('progress', {
    user_id: RINA.id,
    lessons: {
      ...markPawsCompleted({}, skipped, Date.now() - 10 * DAY),
      ...learned({}, done, Date.now() - 10 * DAY),
      ...Object.fromEntries(
        steps.map((step) => [
          step,
          {
            completedAt: Date.now() - 10 * DAY,
            bestAccuracy: 1,
            timesCompleted: 1,
            sessionsDone: 9,
            xpEarned: 20,
          },
        ]),
      ),
    },
    units: Object.fromEntries(tickets.map((id) => [`tiket-${id}`, { status: 'completed' }])),
    placement: { kana: passedKana() },
    guest_lesson_used: false,
  })
  await page.goto('/mulai')
  await page.getByRole('button', { name: 'Aku sudah punya akun', exact: true }).click()
  await page.getByLabel('Email').fill(RINA.email)
  await page.getByLabel('Kata sandi', { exact: true }).fill(RINA.password)
  await page.locator('form').getByRole('button', { name: 'Masuk', exact: true }).click()
  await toMap(page)
  return server
}

async function expectOpen(page: Page, path: string) {
  await page.goto(path)
  await expect(lesson(page)).toBeVisible()
  await expect(locked(page)).toHaveCount(0)
}
async function expectLocked(page: Page, path: string) {
  await page.goto(path)
  await expect(locked(page), path).toBeVisible()
}
const toe = (page: Page, number: number) =>
  page.locator(`[data-unit="${paw(number)}"] section button`).first()

test('aturan: satu fungsi untuk kunci mati, akun lama, akun baru, paket, dan Paw yang sudah selesai', () => {
  const now = Date.now()
  const open = (access: unknown, number: number, progress = emptyProgress(), admin = false) =>
    canOpenPaw(paw(number), { access: parseAccess(access), progress, now, admin })
  // Paw 25 dan 49 adalah Paw contoh, jadi batasnya diuji di Paw sesudahnya.
  const all = [24, 26, 48, 50, 168]
  const edge = (access: unknown) => all.filter((number) => open(access, number))
  expect(edge(null)).toEqual(all)
  expect(edge(rights({ lockAt: null }))).toEqual(all)
  expect(edge(rights({ lockAt: day(1) }))).toEqual(all)
  expect(edge(rights())).toEqual([24])
  expect(edge(rights({ createdAt: null }))).toEqual([24])
  expect(edge(rights({ createdAt: LOCK }))).toEqual([24])
  expect(edge(rights({ createdAt: EARLY }))).toEqual([24, 26, 48])
  expect(edge(rights({ plans: [plan('pass', -5, 25)] }))).toEqual(all)
  expect(edge(rights({ plans: [plan('pass', -40, -1)] }))).toEqual([24])
  expect(edge(rights({ plans: [plan('pass', 5, 35)] }))).toEqual([24])
  expect(edge(rights({ plans: [plan('maneki', -5, null)] }))).toEqual(all)
  expect(edge(rights({ plans: [plan('lain', -5, null)] }))).toEqual([24])
  expect(open(rights(), 60, emptyProgress(), true)).toBe(true)
  const progress = {
    ...emptyProgress(),
    lessons: learned({}, [paw(60)], now),
  }
  expect(open(rights(), 60, progress)).toBe(true)
  expect(open(rights(), 61, progress)).toBe(false)
})

test('aturan: Paw pertama tiap kota bisa dimainkan tanpa paket, isinya di tab lain baru terbuka sesudah dipelajari', () => {
  const samples = [25, 49, 73, 97, 121, 145]
  const check = (access: unknown, done: string[] = []) => ({
    access: parseAccess(access),
    progress: { ...emptyProgress(), lessons: learned({}, done, 1) },
    now: Date.now(),
    admin: false,
  })
  const beyond = Array.from({ length: 144 }, (_, index) => index + 25)
  const paths = (number: number) => [`/pelajaran/${paw(number)}`, `/dengar/${paw(number)}`]
  const course = stagesJson as unknown as Course
  expect(beyond.filter((number) => canOpenPaw(paw(number), check(rights())))).toEqual(samples)
  expect(beyond.filter((number) => canBrowsePaw(paw(number), check(rights())))).toEqual([])
  expect(canBrowsePaw(paw(49), check(rights(), [paw(49)]))).toBe(true)
  expect(canBrowsePaw(paw(50), check(rights(), [paw(49)]))).toBe(false)
  expect(canBrowsePaw(paw(25), check(rights({ createdAt: EARLY })))).toBe(true)
  expect(canBrowsePaw(paw(49), check(rights({ createdAt: EARLY })))).toBe(false)
  expect(canBrowsePaw(paw(49), check(rights({ plans: [plan('pass', -5, 25)] })))).toBe(true)
  for (const number of samples) {
    for (const path of paths(number)) expect(canOpenPath(course, path, check(rights()))).toBe(true)
    for (const path of paths(number + 1))
      expect(canOpenPath(course, path, check(rights()))).toBe(false)
  }
  // Tes tiket membuka kota yang Paw pertamanya memang bisa dimainkan.
  expect(canOpenPath(course, '/tiket/osaka', check(rights()))).toBe(true)
})

test('aturan: Paw yang ditandai selesai oleh tes mengikuti paketnya, yang dikerjakan sendiri tetap milik pengguna', () => {
  const course = stagesJson as unknown as Course
  const skipped = markPawsCompleted({}, range(1, 168), 1)
  const check = (access: unknown, lessons = skipped, units = {}) => ({
    access: parseAccess(access),
    progress: { ...emptyProgress(), lessons, units },
    now: Date.now(),
    admin: false,
  })
  const browse = (access: unknown, lessons = skipped) =>
    range(1, 168).filter((id) => canBrowsePaw(id, check(access, lessons)))
  expect(browse(null)).toHaveLength(168)
  expect(browse(rights({ lockAt: day(1) }))).toHaveLength(168)
  expect(browse(rights())).toEqual(range(1, 24))
  expect(browse(rights({ createdAt: EARLY }))).toEqual(range(1, 48))
  expect(browse(rights({ plans: [plan('pass', -40, -1)] }))).toEqual(range(1, 24))
  expect(browse(rights({ plans: [plan('pass', -5, 25)] }))).toHaveLength(168)
  // Dikerjakan sendiri, dan telapak yang ditandai lalu benar-benar dimainkan.
  const palm = `${paw(60)}:palm`
  expect(browse(rights(), { ...skipped, ...learned({}, [paw(59)], 1) })).toEqual([
    ...range(1, 24),
    paw(59),
  ])
  expect(
    browse(rights(), { ...skipped, [palm]: { ...skipped[palm]!, timesCompleted: 2 } }),
  ).toEqual([...range(1, 24), paw(60)])
  for (const path of [
    '/pelajaran/paw-60',
    '/dengar/paw-60',
    '/ujian/latsol/n3/kosakata',
    '/ujian/simulasi-n4',
    '/ujian/simulasi-n3',
    '/ujian-jlpt/N4',
    '/ujian/simulasi-jft',
    '/kata/n3',
  ]) {
    expect(canOpenPath(course, path, check(rights())), path).toBe(false)
    expect(canOpenPath(course, path, check(rights({ plans: [plan('maneki', -5, null)] })))).toBe(
      true,
    )
  }
  // Ujian tahap yang dilewati lewat lompat tahap tidak punya nilai; yang dikerjakan sendiri punya.
  const exam = (unit: object) =>
    canOpenPath(
      course,
      '/ujian-tahap/3012',
      check(rights(), skipped, { 'paw-okayama-ujian': unit }),
    )
  expect(exam({ status: 'completed' })).toBe(false)
})

test('aturan: obrolan, cerita, dan surat dari Paw yang ditandai selesai ikut tertutup, progresnya utuh', () => {
  const course = stagesJson as unknown as Course
  const lessons = markPawsCompleted(learned({}, range(1, 49), 1), range(50, 72), 1)
  const progress = {
    ...emptyProgress(),
    lessons,
    units: {
      'tahap-9-ujian': { status: 'completed' as const },
      'tahap-10-ujian': { status: 'completed' as const, testScore: 0.9 },
    },
  }
  const owned = (access: unknown) =>
    ownedProgress(course, { access: parseAccess(access), progress, now: Date.now(), admin: false })
  expect(owned(null)).toBe(progress)
  expect(owned(rights({ plans: [plan('pass', -5, 25)] }))).toBe(progress)
  const locked = owned(rights())
  expect(unitDone(course, locked, paw(49))).toBe(true)
  expect(unitDone(course, locked, paw(50))).toBe(false)
  expect(Object.keys(locked.units)).toEqual(['tahap-10-ujian'])
  expect(Object.keys(progress.units)).toHaveLength(2)
  expect(unitDone(course, progress, paw(50))).toBe(true)
})

test('aturan: kota yang dilompati lewat tes baru terbuka saat paketnya aktif', () => {
  const course = stagesJson as unknown as Course
  const progress = {
    ...emptyProgress(),
    lessons: markPawsCompleted({}, range(1, 24), 1),
    units: { 'tiket-osaka': { status: 'completed' as const } },
  }
  const open = (planned: boolean) =>
    buildCourseView(course, progress, true, false, planned)
      .cities.filter((city) => city.unlocked)
      .map((city) => city.meta.id)
  expect(open(false)).toEqual(['fukuoka', 'hiroshima', 'osaka'])
  expect(open(true)).toEqual(['fukuoka', 'hiroshima', 'okayama', 'kobe', 'osaka'])
  for (const [id, prev] of [
    [paw(49), paw(48)],
    [paw(73), paw(72)],
  ] as const)
    expect(coursePawReady({ id, prev }, progress), id).toBe(true)
  expect(coursePawReady({ id: paw(121), prev: paw(120) }, progress)).toBe(false)
})

test('aturan: batas koban harian 25 selama paket berlaku, 15 untuk yang lain', () => {
  const cap = (plans: unknown[]) => dailyCapOf(parseAccess(rights({ plans })), Date.now())
  expect(dailyCapOf(null, Date.now())).toBe(15)
  expect(cap([])).toBe(15)
  expect(cap([plan('pass', -5, 25)])).toBe(25)
  expect(cap([plan('pass', -40, -1)])).toBe(15)
  expect(cap([plan('pass', 5, 35)])).toBe(15)
  expect(cap([plan('maneki', -5, null)])).toBe(25)
})

test('aturan: tes penempatan tidak menandai Paw terkunci sebagai selesai', () => {
  const check =
    (access: unknown, done: string[] = []) =>
    (id: string) =>
      canBrowsePaw(id, {
        access: parseAccess(access),
        progress: { ...emptyProgress(), lessons: learned({}, done, 1) },
        now: Date.now(),
        admin: false,
      })
  const none = () => false
  const free = allMapPaws.slice(0, 24).map(({ id }) => id)
  const osaka = cityPlacementOutcome(4, false)
  expect(capPlacement(osaka, check(null), none)).toBe(osaka)
  // Tertempat di N3 tanpa paket: mulai dari Paw contoh Osaka, sedangkan Hiroshima, Okayama, dan Kobe tidak ikut.
  expect(capPlacement(osaka, check(rights()), none)).toEqual({
    startUnit: 'paw-97',
    skippedUnitIds: free,
    openCity: 'osaka',
    arrivePath: '/pelajaran/paw-97',
  })
  expect(
    capPlacement(osaka, check(rights({ createdAt: EARLY })), none).skippedUnitIds,
  ).toHaveLength(48)
  // Sebagian kota dikuasai tetap mulai dari Paw contohnya, dan yang sudah lulus tidak diulang.
  expect(capPlacement(cityPlacementOutcome(4, false, 6), check(rights()), none).startUnit).toBe(
    'paw-97',
  )
  expect(capPlacement(osaka, check(rights()), (id) => id === paw(97)).arrivePath).toBe('/belajar')
  expect(capPlacement(cityPlacementOutcome(6, true), check(rights()), none)).toMatchObject({
    startUnit: 'paw-145',
    openCity: 'nagoya',
    arrivePath: '/pelajaran/paw-145',
  })
  const hiroshima = cityPlacementOutcome(0, true)
  expect(capPlacement(hiroshima, check(rights()), none)).toBe(hiroshima)
})

test('aturan: alamat lain yang memuat materi berbayar memakai kunci yang sama', () => {
  const course = stagesJson as unknown as Course
  const open = (path: string, access: unknown, done: string[] = []) =>
    canOpenPath(course, path, {
      access: parseAccess(access),
      progress: { ...emptyProgress(), lessons: learned({}, done, 1) },
      now: Date.now(),
      admin: false,
    })
  const early = rights({ createdAt: EARLY })
  const expired = rights({ plans: [plan('pass', -40, -1)] })
  // Router menerima huruf besar dan karakter tersandi, jadi penjaganya juga.
  const hiroshima = [
    '/dengar/paw-26',
    '/pelajaran/paw-26',
    '/PELAJARAN/paw-26',
    '/pelajaran/paw%2D26',
    '/%70elajaran/paw-26/',
    '/ujian/Latihan/2001',
    '/ujian/latihan/%202001',
  ]
  const later = ['/ujian/latsol/n4/kosakata', '/Ujian/Latsol/N3/mendengar']
  const n3 = ['/kata/n3', '/Kata/N3/tema', '/latihan-kata/n3', '/latihan-kata/n3/tema']
  const jft = ['/ujian/simulasi-jft', '/Ujian/Simulasi-JFT/', '/dengar/jft-02', '/Dengar/JFT-16/']
  for (const path of [...hiroshima, ...later, ...n3, ...jft]) {
    expect(isPaidPath(course, path), path).toBe(true)
    expect(open(path, null), path).toBe(true)
    expect(open(path, rights({ lockAt: null })), path).toBe(true)
    expect(open(path, rights()), path).toBe(false)
    expect(open(path, rights({ createdAt: null })), path).toBe(false)
    expect(open(path, early), path).toBe(hiroshima.includes(path))
    for (const kind of ['pass', 'maneki'])
      expect(open(path, rights({ plans: [plan(kind, -5, 25)] })), path).toBe(true)
  }
  for (const path of [
    '/dengar/paw-24',
    '/dengar/lain',
    '/dengar/jft-01',
    '/buku-jft',
    '/kata',
    '/latihan-kata',
    '/ulangan/sesi',
    '/ujian/contoh-jft',
    '/ujian/contoh',
    '/ujian/contoh-n4',
    '/ujian/jlpt',
    '/ujian/latsol/n5/kosakata',
  ]) {
    expect(isPaidPath(course, path), path).toBe(false)
    expect(open(path, rights()), path).toBe(true)
  }
  expect(open('/dengar/paw-26', expired, [paw(26)])).toBe(true)
  // Kotoba N3 paket utuh: lulus satu Paw N3 belum memilikinya.
  expect(open('/kata/n3', expired, range(1, 97))).toBe(false)
  expect(open('/kata/n3', expired, range(97, 168))).toBe(true)
  // Latihan soal mencampur satu level: tetap terbuka hanya kalau semua Paw level itu sudah lulus.
  expect(open('/ujian/latsol/n4/kosakata', expired, range(1, 95))).toBe(false)
  expect(open('/ujian/latsol/n4/kosakata', expired, range(49, 96))).toBe(true)
})

test('aturan: tab Kata menyembunyikan kata Paw berbayar yang belum dikenalkan', () => {
  const progress = { ...emptyProgress(), lessons: learned({}, range(1, 24), 1) }
  const none = () => false
  const free = visiblePawWordSections(progress, none, 'hiroshima', true)
  expect(free.shown).toHaveLength(24)
  expect(free.paid).toEqual([])
  expect(visiblePawWordSections(progress, none, 'hiroshima', true, () => true)).toEqual(free)
  const locked = visiblePawWordSections(progress, none, 'hiroshima', true, () => false)
  expect(locked).toEqual({ shown: [], hidden: 0, paid: range(25, 48) })
  const known = free.shown[2]!.words[0]!
  const partly = visiblePawWordSections(
    progress,
    (id) => id === known.id,
    'hiroshima',
    false,
    () => false,
  )
  expect(partly.shown.map(({ pawId, words }) => [pawId, words])).toEqual([[paw(27), [known]]])
  expect(partly.paid).toHaveLength(23)
})

test.describe('kunci paket', () => {
  test.use({ baseURL: 'http://localhost:5198' })

  for (const [name, access] of [
    ['migrasi belum jalan', undefined],
    ['kunci mati', rights({ lockAt: null })],
  ] as const)
    test(`${name}: peta dan Paw tidak berubah`, async ({ page }) => {
      await signedIn(page, access)
      await expect(toe(page, 25)).toHaveAttribute('data-current', 'true')
      await toe(page, 25).click()
      await expect(page).toHaveURL(/\/belajar$/)
      await expectOpen(page, '/pelajaran/paw-25')
    })

  test('akun baru: Paw di atas 24 terkunci di peta dan lewat alamat, yang sudah selesai tetap terbuka', async ({
    page,
  }) => {
    const server = await signedIn(page, rights(), { done: range(1, 25) })
    await expect(toe(page, 26)).not.toHaveAttribute('data-current', 'true')
    await expect(page.getByRole('button', { name: /^Lompat/ })).toHaveCount(0)
    await toe(page, 26).click()
    await expect(page).toHaveURL(/\/pelajaran\/paw-26$/)
    await expect(locked(page)).toBeVisible()
    await expect(page.getByRole('button', { name: 'Lihat paket' })).toHaveCount(0)
    await page.getByRole('button', { name: 'Kembali ke peta' }).click()
    await expect(page).toHaveURL(/\/belajar$/)
    await expectOpen(page, '/pelajaran/paw-25')
    for (const path of [
      '/pelajaran/paw-26?langkah=one',
      '/pelajaran/h-u1-l1',
      '/ulangan-unit/paw-26?lompat=1',
      '/ujian-tahap/2012',
      '/lompat-tahap/2002',
      '/ujian/latihan/2001',
    ])
      await expectLocked(page, path)
    expect(server.requests).not.toContain('rpc/access_public')
  })

  test('akun lama: Hiroshima terbuka, Okayama terkunci sesudah Paw contohnya', async ({ page }) => {
    await signedIn(page, rights({ createdAt: EARLY }), { done: range(1, 48), city: 'okayama' })
    await expectOpen(page, '/pelajaran/paw-48')
    await expectOpen(page, '/pelajaran/paw-49')
    await expectLocked(page, '/pelajaran/paw-50')
  })

  for (const [name, plans] of [
    ['Pass aktif', [plan('pass', -5, 25)]],
    ['Maneki', [plan('maneki', -5, null)]],
  ] as const)
    test(`${name}: semua Paw rilis terbuka, juga saat server tidak terjangkau`, async ({
      page,
    }) => {
      await signedIn(page, rights({ plans }))
      await expect(toe(page, 25)).toHaveAttribute('data-current', 'true')
      await expectOpen(page, '/pelajaran/paw-25')
      await page.route(`${FAKE_SUPABASE}/**`, (route) => route.abort('internetdisconnected'))
      await expectOpen(page, '/pelajaran/paw-25')
    })

  for (const [name, plans, cap, after] of [
    ['Pass aktif', [plan('pass', -5, 25)], 25, 19],
    ['Pass habis', [plan('pass', -40, -1)], 15, 15],
  ] as const)
    test(`${name}: koban harian dipotong di ${cap} dan Toko menulis batasnya`, async ({ page }) => {
      await signedIn(page, rights({ plans }))
      const today = await page.evaluate(async () => {
        // @ts-expect-error Disajikan server uji Vite.
        const { store } = await import('/src/services/local/store.ts')
        // @ts-expect-error Disajikan server uji Vite.
        const { progressService } = await import('/src/services/index.ts')
        // @ts-expect-error Disajikan server uji Vite.
        const { emptyCloset } = await import('/src/domain/closet.ts')
        const state = store.getState()
        const d = new Date().toLocaleDateString('sv-SE')
        store.replace({
          ...state,
          user: {
            ...state.user,
            history: {},
            onboarding: { ...state.user.onboarding, dailyGoal: 1 },
            closet: { ...emptyCloset(4), today: { d, n: 14 } },
          },
        })
        await progressService.completeReview({
          answers: Array.from({ length: 10 }, (_, i) => ({ itemId: `uji:${i}`, correct: true })),
          durationMs: 1000,
          noKoban: true,
        })
        return store.getState().user.closet.today.n
      })
      expect(today).toBe(after)
      await page.goto('/lemari?tab=toko')
      await expect(page.getByText(`Hari ini: ${after} dari ${cap} koban harian`)).toBeVisible()
    })

  test('Pass habis: Paw, simulasi JLPT, dan obrolan dari materi yang hanya dilompati terkunci, kotanya terbuka lagi saat paket aktif', async ({
    page,
  }) => {
    const server = await signedIn(page, rights({ plans: [plan('pass', -40, -1)] }), {
      done: range(1, 24),
      skipped: range(25, 96),
      tickets: ['osaka'],
      city: 'osaka',
    })
    for (const path of [
      '/pelajaran/paw-50',
      '/ujian/simulasi-n4',
      '/ujian-jlpt/N4',
      '/ujian/latsol/n4/kosakata',
    ])
      await expectLocked(page, path)
    await expectOpen(page, '/pelajaran/paw-97')
    await page.goto('/cerita/paw-50')
    await expect(page).toHaveURL(/\/belajar$/)
    server.setAccess(rights({ plans: [plan('pass', -5, 25)] }))
    const pulled = page.waitForResponse(`${FAKE_SUPABASE}/rest/v1/rpc/sync_pull`)
    await page.evaluate(() => window.dispatchEvent(new Event('online')))
    await pulled
    await expect
      .poll(() => page.evaluate(() => localStorage.getItem('atum:akses')))
      .toContain('"kind":"pass"')
    await expectOpen(page, '/pelajaran/paw-50')
    await page.goto('/ujian/simulasi-n4')
    await expect(locked(page)).toHaveCount(0)
    await expect(page).toHaveURL(/simulasi-n4$/)
  })

  test('akun baru yang tertempat di Osaka: kota sebelumnya langsung bisa dimasuki begitu paketnya aktif', async ({
    page,
  }) => {
    const server = await signedIn(page, rights(), { tickets: ['osaka'], city: 'osaka' })
    const enter = async (name: string) => {
      await page.goto('/kota')
      await page.getByRole('radio', { name: 'N4', exact: true }).click()
      // Kota pertama di tingkat yang dipilih terbuka dengan sendirinya.
      await expect(page.getByRole('button', { name: new RegExp(name) }).first()).toHaveAttribute(
        'aria-expanded',
        'true',
      )
      return page.getByRole('button', { name: `Masuk ke ${name}` })
    }
    await expect(await enter('Okayama')).toHaveCount(0)
    server.setAccess(rights({ plans: [plan('maneki', -1, null)] }))
    const pulled = page.waitForResponse(`${FAKE_SUPABASE}/rest/v1/rpc/sync_pull`)
    await page.evaluate(() => window.dispatchEvent(new Event('online')))
    await pulled
    await (await enter('Okayama')).click()
    await expect(page).toHaveURL(/\/belajar$/)
    await expectOpen(page, '/pelajaran/paw-49')
  })

  test('tanggal paket mengikuti jam server, bukan jam perangkat', async ({ page }) => {
    const now = new Date().toISOString()
    await page.clock.setFixedTime(Date.now() - 45 * DAY)
    await signedIn(page, rights({ now }))
    await expectLocked(page, '/pelajaran/paw-26')
    await page.route(`${FAKE_SUPABASE}/**`, (route) => route.abort('internetdisconnected'))
    await expectLocked(page, '/pelajaran/paw-26')
  })

  for (const lang of ['id', 'en'] as const)
    test(`simulasi N4 terkunci di 375 x 660 (${lang})`, async ({ page }, testInfo) => {
      await signedIn(page, rights())
      if (lang === 'en') await page.evaluate(() => localStorage.setItem('atum:lang', 'en'))
      await page.goto('/ujian/jlpt?level=N4')
      const start = page.getByRole('button', {
        name: lang === 'id' ? /^Simulasi N4 terkunci/ : /N4.*(locked|needs)/i,
      })
      await expect(start).toBeVisible()
      await expectNoHorizontalScroll(page)
      await page.screenshot({ path: testInfo.outputPath(`simulasi-n4-${lang}.png`) })
      await start.click()
      await expect(page).toHaveURL(/\/ujian\/simulasi-n4$/)
      if (lang === 'id') await expect(locked(page)).toBeVisible()
    })

  test('Pass habis: progres utuh dan materi berbayar terkunci lagi', async ({ page }) => {
    await signedIn(page, rights({ plans: [plan('pass', -40, -1)] }), { done: range(1, 30) })
    await expectLocked(page, '/pelajaran/paw-31')
    await expectOpen(page, '/pelajaran/paw-30')
    // Simpanan di perangkat juga menghormati tanggal habisnya saat offline.
    await page.route(`${FAKE_SUPABASE}/**`, (route) => route.abort('internetdisconnected'))
    await expectLocked(page, '/pelajaran/paw-31')
  })

  test('Pass habis di tengah pelajaran: pelajaran itu tidak terputus, yang berikutnya terkunci', async ({
    page,
  }) => {
    const server = await signedIn(page, rights({ plans: [plan('pass', -5, 25)] }), {
      done: range(1, 25),
    })
    await expectOpen(page, '/pelajaran/paw-26')
    server.setAccess(rights())
    const pulled = page.waitForResponse(`${FAKE_SUPABASE}/rest/v1/rpc/sync_pull`)
    await page.evaluate(() => window.dispatchEvent(new Event('online')))
    await pulled
    await expect
      .poll(() => page.evaluate(() => localStorage.getItem('atum:akses')))
      .toContain('"plans":[]')
    await expect(lesson(page)).toBeVisible()
    await expectLocked(page, '/pelajaran/paw-26')
  })

  const city = (page: Page, name: string) => page.getByRole('radio', { name, exact: true })
  const more = (page: Page) => page.getByRole('button', { name: /^Lihat 24 Paw berikutnya$/ })
  const patternOf = (number: number) =>
    Object.values(pawCourse.find((entry) => entry.id === paw(number))!.patterns!)[0]!.title
  const patternRow = (page: Page, number: number) =>
    page
      .locator(`section[aria-labelledby="pat-${paw(number)}"]`)
      .getByRole('button')
      .filter({ hasText: patternOf(number) })
      .first()
  const kanjiBoard = async (page: Page, name: string) => {
    await page.goto('/kana')
    await page.getByRole('radio', { name: 'Kanji', exact: true }).click()
    await city(page, name).click()
  }
  const kanjiCell = (page: Page, number: number) =>
    page
      .getByRole('heading', { level: 2, name: `Paw ${number}`, exact: true })
      .locator('xpath=..')
      .getByRole('button')
      .first()

  for (const [name, access] of [
    ['migrasi belum jalan', undefined],
    ['kunci mati', rights({ lockAt: null })],
    ['akun lama', rights({ createdAt: EARLY })],
    ['Pass aktif', rights({ plans: [plan('pass', -5, 25)] })],
    ['Maneki', rights({ plans: [plan('maneki', -5, null)] })],
  ] as const)
    test(`${name}: kata, pola, kanji, dan halaman dengar Hiroshima terbuka`, async ({ page }) => {
      await signedIn(page, access)
      await page.goto('/kata')
      await city(page, 'Hiroshima').click()
      await expect(page.getByRole('heading', { level: 2, name: /^Paw 25: / })).toBeVisible()
      await page.getByRole('button', { name: /^Lihat \d+ Paw berikutnya$/ }).click()
      await expect(page.getByRole('heading', { level: 2, name: /^Paw 48: / })).toBeVisible()
      await expect(page.getByRole('button', { name: /^Lihat \d+ Paw berikutnya$/ })).toHaveCount(0)

      await page.goto('/ulangan?bagian=pola')
      await city(page, 'Hiroshima').click()
      await page.getByRole('radio', { name: /^Semua \d+$/ }).click()
      await patternRow(page, 25).click()
      await expect(page.getByRole('dialog').getByText('Contoh kalimat')).toBeVisible()

      await kanjiBoard(page, 'Hiroshima')
      await expect(page.getByRole('button', { name: /^Pelajari \d+ kanji/ })).toBeVisible()
      await kanjiCell(page, 25).click()
      await expect(page.getByRole('dialog').getByText('Dipakai di')).toBeVisible()

      await page.goto('/dengar/paw-26')
      await expect(page.locator('#kosakata')).toBeVisible()
    })

  test('akun baru: kata, pola, dan kanji Paw contoh terkunci sampai dipelajari, Paw lain terkunci paket', async ({
    page,
  }) => {
    await signedIn(page, rights())
    await page.goto('/kata')
    await city(page, 'Hiroshima').click()
    await expect(page.getByRole('heading', { level: 2, name: /^Paw \d+: / })).toHaveCount(0)
    await more(page).click()
    await expect(page).toHaveURL(/\/pelajaran\/paw-25$/)
    await expect(lesson(page)).toBeVisible()

    await page.goto('/ulangan?bagian=pola')
    await city(page, 'Hiroshima').click()
    await page.getByRole('radio', { name: /^Semua \d+$/ }).click()
    await patternRow(page, 25).click()
    await expect(page).toHaveURL(/\/pelajaran\/paw-25$/)
    await expect(lesson(page)).toBeVisible()
    await page.goto('/ulangan?bagian=pola')
    await city(page, 'Hiroshima').click()
    await page.getByRole('searchbox').fill('paw 26')
    await patternRow(page, 26).click()
    await expect(locked(page)).toBeVisible()

    await kanjiBoard(page, 'Hiroshima')
    await expect(page.getByRole('button', { name: /^Pelajari \d+ kanji/ })).toHaveCount(0)
    await kanjiCell(page, 25).click()
    await expect(page).toHaveURL(/\/pelajaran\/paw-25$/)
    await expect(lesson(page)).toBeVisible()

    await kanjiBoard(page, 'Hiroshima')
    const heading = (number: number) =>
      page.getByRole('heading', { level: 2, name: `Paw ${number}`, exact: true })
    await expect(heading(25).locator('svg')).toBeVisible()
    await expect(heading(26).locator('svg')).toBeVisible()
    await kanjiCell(page, 26).click()
    await expect(page).toHaveURL(/\/pelajaran\/paw-26$/)
    await expect(locked(page)).toBeVisible()

    for (const path of ['/dengar/paw-26', '/PELAJARAN/paw-26', '/pelajaran/paw%2D26'])
      await expectLocked(page, path)
    await page.goto('/dengar/paw-24')
    await expect(page.locator('#kosakata')).toBeVisible()
  })

  for (const [name, access, open] of [
    ['kunci mati', rights({ lockAt: null }), ['N5', 'N4', 'N3']],
    ['akun baru', rights(), ['N5']],
    ['akun lama', rights({ createdAt: EARLY }), ['N5']],
    ['Maneki', rights({ plans: [plan('maneki', -5, null)] }), ['N5', 'N4', 'N3']],
  ] as const)
    test(`${name}: Latihan soal mengikuti kunci paket di tab Ulangan`, async ({ page }) => {
      await signedIn(page, access)
      await page.goto('/ulangan?bagian=ujian')
      for (const level of ['N5', 'N4', 'N3'] as const) {
        const tab = page.getByRole('radio', { name: level, exact: true }).first()
        await tab.click()
        const isOpen = (open as readonly string[]).includes(level)
        await expect(tab.locator('svg'), level).toHaveCount(isOpen ? 0 : 1)
        await expect(
          page.getByRole('button', {
            name: isOpen ? 'Kosakata' : 'Kosakata terkunci, butuh Atum Pass',
            exact: true,
          }),
          level,
        ).toBeVisible()
      }
      if (open.length > 1) return
      await page.getByRole('button', { name: 'Kosakata terkunci, butuh Atum Pass' }).click()
      await expect(page).toHaveURL(/\/ujian\/latsol\/n3\/kosakata$/)
      await expect(locked(page)).toBeVisible()
      await page.goto('/ujian/contoh-n4')
      await expect(locked(page)).toHaveCount(0)
    })

  const book = (page: Page, paw: number) =>
    page.getByRole('listitem').filter({ has: page.getByText(`Paw ${paw}`, { exact: true }) })

  test('akun baru: PDF Buku Paw di luar Fukuoka terkunci, yang Pawnya sudah lulus tetap terbuka', async ({
    page,
  }) => {
    await signedIn(page, rights(), { done: range(1, 25) })
    await page.goto('/buku-paw')
    await expect(
      page.getByRole('button', { name: 'Buku Paw 26 terkunci, butuh Atum Pass' }),
    ).toBeVisible()
    await expect(book(page, 25).getByRole('button', { name: /^Unduh PDF, / })).toBeVisible()
    await expect(book(page, 26).getByRole('button')).toHaveCount(1)
    await expect(
      page.getByRole('button', { name: 'Buku Paw 25 terkunci, butuh Atum Pass' }),
    ).toHaveCount(0)
    await page.getByRole('button', { name: 'Buku Paw 26 terkunci, butuh Atum Pass' }).click()
    await expect(locked(page)).toBeVisible()
  })

  test('kunci mati: semua PDF Buku Paw Hiroshima bisa diunduh', async ({ page }) => {
    await signedIn(page, rights({ lockAt: null }))
    await page.goto('/buku-paw')
    await expect(book(page, 48).getByRole('button', { name: /^Unduh PDF, / })).toBeVisible()
    await expect(page.getByRole('button', { name: /butuh Atum Pass/ })).toHaveCount(0)
  })

  test('unduh PDF membawa tanda akun supaya server bisa memeriksa haknya', async ({ page }) => {
    await signedIn(page, rights({ plans: [plan('maneki', -1, null)] }))
    await page.goto('/buku-paw')
    const asked = page.waitForRequest(/\/buku\/paw-48\.pdf$/)
    const download = page.waitForEvent('download')
    await book(page, 48)
      .getByRole('button', { name: /^Unduh PDF, / })
      .click()
    expect((await asked).headers().authorization).toMatch(/^Bearer \S+\.\S+\.\S+$/)
    expect((await download).suggestedFilename()).toBe('atum-paw-48.pdf')

    // Ditolak server: pesan yang jelas, bukan berkas rusak.
    await page.route(/\/buku\/paw-47\.pdf$/, (route) =>
      route.fulfill({ status: 403, body: 'Locked' }),
    )
    await book(page, 47)
      .getByRole('button', { name: /^Unduh PDF, / })
      .click()
    await expect(page.getByRole('alert')).toBeVisible()
  })

  test('akun baru: yang sudah dipelajari tetap terbuka dan bisa diulang', async ({ page }) => {
    await signedIn(page, rights())
    await page.goto('/kata')
    await city(page, 'Fukuoka').click()
    await expect(page.getByRole('heading', { level: 2, name: /^Paw 24: / })).toBeVisible()
    await kanjiBoard(page, 'Fukuoka')
    await kanjiCell(page, 24).click()
    await expect(page.getByRole('dialog').getByText('Dipakai di')).toBeVisible()
    for (const path of [
      '/ulangan/sesi',
      '/ulangan/sesi?jenis=weak',
      '/latihan-kata',
      '/latihan-kana/kanji',
      '/latihan-kana/kanji/mirip',
    ])
      await expectOpen(page, path)
    await page.goto('/ulangan/kilat')
    await expect(page.getByRole('button', { name: /^Mulai/ })).toBeVisible()
  })

  test('akun baru: kata dan kanji Paw contoh terbuka sesudah Pawnya lulus', async ({ page }) => {
    await signedIn(page, rights(), { done: range(1, 25) })
    await page.goto('/kata')
    await city(page, 'Hiroshima').click()
    await expect(page.getByRole('heading', { level: 2, name: /^Paw 25: / })).toBeVisible()
    await expect(page.getByRole('button', { name: 'Lihat 23 Paw berikutnya' })).toBeVisible()
    await kanjiBoard(page, 'Hiroshima')
    await kanjiCell(page, 25).click()
    await expect(page.getByRole('dialog').getByText('Dipakai di')).toBeVisible()
  })

  test('Pass habis: isi jari yang sudah dikerjakan tetap ada, sisanya terkunci', async ({
    page,
  }) => {
    await signedIn(page, rights({ plans: [plan('pass', -40, -1)] }), {
      done: range(1, 30),
      steps: [`${paw(31)}:one`],
    })
    await page.goto('/kata')
    await city(page, 'Hiroshima').click()
    const known = page.getByRole('heading', { level: 2, name: /^Paw 31: / }).locator('xpath=..')
    await expect(known.getByRole('button').first()).toBeVisible()
    await expect(known.getByRole('button', { name: /Belum dikenalkan$/ })).toHaveCount(0)
    await expect(page.getByRole('heading', { level: 2, name: /^Paw 32: / })).toHaveCount(0)
    await expect(page.getByRole('button', { name: 'Lihat 17 Paw berikutnya' })).toBeVisible()

    await page.goto('/ulangan?bagian=pola')
    await city(page, 'Hiroshima').click()
    await patternRow(page, 31).click()
    await expect(page.getByRole('dialog').getByText('Contoh kalimat')).toBeVisible()
    await expectLocked(page, '/pelajaran/paw-31')
    await expectOpen(page, '/ulangan/sesi')
    await page.goto('/dengar/paw-30')
    await expect(page.locator('#kosakata')).toBeVisible()
    await expectLocked(page, '/dengar/paw-31')
  })

  test('latihan pola: Paw yang dikerjakan sendiri tetap bisa dilatih, yang hanya lulus lewat tes ikut terkunci', async ({
    page,
  }) => {
    await signedIn(page, rights(), { done: range(1, 30), skipped: range(31, 48) })
    await page.goto('/ulangan?bagian=pola')
    await city(page, 'Hiroshima').click()
    const drill = (number: number) =>
      page.getByRole('button', { name: `Latihan pola Paw ${number}`, exact: true })
    await expect(drill(30)).toBeVisible()
    await expect(patternRow(page, 31)).toBeVisible()
    await expect(drill(31)).toHaveCount(0)
    await patternRow(page, 31).click()
    await expect(locked(page)).toBeVisible()

    await page.goto('/ulangan/pola?paw=paw-31')
    await expect(page).toHaveURL(/\/ulangan\?bagian=pola$/)
    await page.goto('/ulangan/pola?paw=paw-30')
    await expect(page.getByRole('progressbar')).toBeVisible()
    await expect(page).toHaveURL(/\/ulangan\/pola\?paw=paw-30$/)
  })

  test('Kotoba N3: satu Paw N3 yang lulus tidak membuka seluruh paketnya sesudah Pass habis', async ({
    page,
  }) => {
    const server = await signedIn(page, rights({ plans: [plan('pass', -40, -1)] }), {
      done: range(1, 97),
      city: 'osaka',
    })
    for (const path of ['/kata/n3', '/kata/n3/penghubung', '/latihan-kata/n3'])
      await expectLocked(page, path)
    server.setAccess(rights({ plans: [plan('maneki', -5, null)] }))
    await page.goto('/belajar')
    await expect
      .poll(() => page.evaluate(() => localStorage.getItem('atum:akses')))
      .toContain('maneki')
    await page.goto('/kata/n3')
    await expect(page.getByRole('heading', { level: 1, name: 'Kotoba N3' })).toBeVisible()
    await expect(locked(page)).toHaveCount(0)
  })

  test('halaman dengar tanpa akun: pengaturan kunci ditanya hanya untuk Paw berbayar', async ({
    page,
  }) => {
    await page.setViewportSize({ width: 375, height: 660 })
    const server = await fakeSupabase(page, [])
    await page.goto('/dengar/paw-24')
    await expect(page.locator('#kosakata')).toBeVisible()
    expect(server.requests).not.toContain('rpc/access_public')
    server.setAccess(rights({ lockAt: null }))
    await page.goto('/dengar/paw-26')
    await expect(page.locator('#kosakata')).toBeVisible()
    await expect.poll(() => server.requests).toContain('rpc/access_public')
    server.setAccess(rights({ shop: true }))
    await expectLocked(page, '/dengar/paw-26')
    await expect(page.getByRole('button', { name: 'Lihat paket' })).toBeVisible()
    await page.getByRole('button', { name: 'Masuk ke akunku' }).click()
    await expect(page).toHaveURL(/\/masuk\?dari=%2Fdengar%2Fpaw-26$/)
  })

  for (const lang of ['id', 'en'] as const)
    test(`tab dengan materi terkunci di 375 x 660 (${lang})`, async ({ page }, testInfo) => {
      await signedIn(page, rights())
      if (lang === 'en') await page.evaluate(() => localStorage.setItem('atum:lang', 'en'))
      const shot = async (name: string) => {
        await expectNoHorizontalScroll(page)
        await page.waitForTimeout(400)
        await page.screenshot({ path: testInfo.outputPath(`${name}-${lang}.png`) })
      }
      await page.goto('/kata')
      await city(page, 'Hiroshima').click()
      const button = page.getByRole('button', { name: /24 Paws?( berikutnya)?$/ })
      await expect(button).toBeVisible()
      await shot('kata')
      const center = (target: ReturnType<Page['locator']>) =>
        target.evaluate((element) => element.scrollIntoView({ block: 'center' }))
      await center(button)
      await shot('kata-tombol')
      await page.goto('/ulangan?bagian=pola')
      await city(page, 'Hiroshima').click()
      await page.getByRole('radio', { name: lang === 'id' ? /^Semua \d+$/ : /^All \d+$/ }).click()
      await center(patternRow(page, 25))
      await shot('pola')
      await kanjiBoard(page, 'Hiroshima')
      await center(kanjiCell(page, 25))
      await shot('kanji')
      await kanjiCell(page, 25).click()
      await expect(page).toHaveURL(/paw-25$/)
      await shot('kanji-diketuk')
      await page.goto('/dengar/paw-26')
      await expect(page.getByRole('button', { name: /map|peta/ })).toBeVisible()
      await shot('dengar')
      const needsPlan = page.getByRole('button', { name: /butuh Atum Pass$|needs Atum Pass$/ })
      await page.goto('/ulangan?bagian=ujian')
      await page.getByRole('radio', { name: 'N4', exact: true }).first().click()
      await expect(needsPlan).toHaveCount(5)
      await shot('ujian')
      await page.goto('/buku-paw')
      await expect(needsPlan.first()).toBeVisible()
      await shot('buku')
    })

  test('tamu: pengaturan kunci ditanya sekali saat membuka Paw berbayar', async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 660 })
    const server = await fakeSupabase(page, [])
    const state = accountState('new')
    state.progress.lessons = learned({}, range(1, 25), Date.now() - DAY)
    state.user!.settings.arrivals = ['fukuoka', 'hiroshima']
    await seedAccount(page, state)
    await expectOpen(page, '/pelajaran/paw-24')
    expect(server.requests).not.toContain('rpc/access_public')
    server.setAccess(rights({ lockAt: null }))
    await expectOpen(page, '/pelajaran/paw-26')
    server.setAccess(rights({ shop: true }))
    await expectLocked(page, '/pelajaran/paw-26')
    await expect(page.getByRole('button', { name: 'Masuk ke akunku' })).toBeVisible()
    await page.getByRole('button', { name: 'Lihat paket' }).click()
    await expect(page.getByRole('heading', { level: 1, name: 'Paket atum' })).toBeVisible()
  })

  test('halaman beli dan syarat pembelian: publik tanpa akun, terhubung dari Tentang', async ({
    page,
  }) => {
    await page.goto('/beli')
    await expect(page.getByRole('heading', { level: 1, name: 'Paket atum' })).toBeVisible()
    await expect(page.getByText(/Paket belum dijual/)).toBeVisible()
    await expect(page.getByText('Masih gratis, paket belum dibuka')).toBeVisible()
    await expect(page.getByText('Rp228.000')).toBeVisible()
    await expect(page.getByText('Cuma 100 slot')).toBeVisible()
    await page.getByRole('link', { name: 'Syarat pembelian' }).click()
    await expect(page.getByRole('heading', { level: 1, name: 'Syarat pembelian' })).toBeVisible()
    await expect(page.getByText('Pengembalian dana')).toBeVisible()
    await expectNoHorizontalScroll(page)
    await expect(page.getByRole('link', { name: /halo@atum\.pet/ })).toBeVisible()
    await page.goto('/tentang')
    await page.getByRole('link', { name: 'Harga paket' }).click()
    await expect(page).toHaveURL(/\/beli$/)
    await page.goto('/tentang')
    await page.getByRole('link', { name: 'Syarat pembelian' }).click()
    await expect(page).toHaveURL(/\/tentang\/syarat$/)
  })

  test('Garis slot Maneki mengikuti jumlah yang terpakai', async ({ page }, testInfo) => {
    await signedIn(page, rights({ lockAt: null, shop: true, manekiTaken: 23 }))
    await page.goto('/beli')
    await expect(page.getByText('Sisa 77 dari 100 slot')).toBeVisible()
    await expect(page.getByRole('radio', { name: /Pass 1 bulan.*snack kucing/ })).toBeVisible()
    await expect(page.getByRole('radio', { name: /Maneki/ })).toBeChecked()
    await page.waitForTimeout(600)
    await page.screenshot({ path: testInfo.outputPath('slot-23.png'), fullPage: true })
  })

  test('Slot Maneki habis: pilihannya mati dan Pass 12 bulan terpilih', async ({
    page,
  }, testInfo) => {
    await signedIn(page, rights({ lockAt: null, shop: true, manekiTaken: 100 }))
    await page.goto('/beli')
    await expect(page.getByText('Slot habis')).toBeVisible()
    await expect(page.getByRole('radio', { name: /Maneki/ })).toBeDisabled()
    await expect(page.getByRole('radio', { name: /Pass 12 bulan/ })).toBeChecked()
    await page.waitForTimeout(600)
    await page.screenshot({ path: testInfo.outputPath('slot-habis.png'), fullPage: true })
  })

  test('Profil: baris Paket kamu menampilkan paket aktif dan membuka halaman beli', async ({
    page,
  }, testInfo) => {
    await signedIn(page, rights({ lockAt: null }))
    await page.goto('/profil')
    const row = page.getByRole('button', { name: /^Paket kamu/ })
    await expect(row).toContainText('Gratis')
    await row.scrollIntoViewIfNeeded()
    await page.screenshot({ path: testInfo.outputPath('profil.png') })
    await page.setViewportSize({ width: 1280, height: 800 })
    await page.screenshot({ path: testInfo.outputPath('profil-desktop.png'), fullPage: true })
    await row.click()
    await expect(page).toHaveURL(/\/beli$/)
    await expect(page.getByText('Paket belum dijual')).toBeVisible()
    await expect(page.getByRole('radio', { name: /Maneki/ })).toBeChecked()
    await page.waitForTimeout(400)
    await page.screenshot({ path: testInfo.outputPath('beli-desktop.png') })
    await page.setViewportSize({ width: 375, height: 660 })
    await expectNoHorizontalScroll(page)
    await page.screenshot({ path: testInfo.outputPath('beli-hp.png'), fullPage: true })
    await page.getByRole('radio', { name: /Pass 12 bulan/ }).check()
    await expect(page.getByText('Tanpa perpanjang otomatis')).toBeVisible()
    await page.screenshot({ path: testInfo.outputPath('beli-hp-pass.png'), fullPage: true })
  })

  for (const lang of ['id', 'en'] as const)
    test(`layar terkunci muat di 375 x 660 dan halaman beli tanpa gulir samping (${lang})`, async ({
      page,
    }, testInfo) => {
      await signedIn(page, rights({ shop: true }))
      if (lang === 'en') await page.evaluate(() => localStorage.setItem('atum:lang', 'en'))
      const shot = async (name: string) => {
        await expectNoHorizontalScroll(page)
        await page.waitForTimeout(400)
        await page.screenshot({ path: testInfo.outputPath(`${name}-${lang}.png`), fullPage: true })
      }
      const fits = async (name: string) => {
        await shot(name)
        const [height, view] = await page.evaluate(() => [
          document.documentElement.scrollHeight,
          innerHeight,
        ])
        expect(height, name).toBeLessThanOrEqual(view!)
      }
      await page.goto('/pelajaran/paw-26')
      const see = page.getByRole('button', { name: lang === 'id' ? 'Lihat paket' : 'See plans' })
      await expect(see).toBeVisible()
      await fits('terkunci')
      await see.click()
      const next = page.getByRole('button', { name: lang === 'id' ? 'Lanjut' : 'Continue' })
      await expect(next).toBeEnabled()
      for (const price of [19, 49, 99])
        await expect(
          page.getByText(`Rp${price}${lang === 'id' ? '.' : ','}000`).first(),
        ).toBeVisible()
      await shot('beli')
      await page.setViewportSize({ width: 360, height: 640 })
      await expectNoHorizontalScroll(page)
      const free = await page.getByText(/^Kana & Fukuoka/).boundingBox()
      expect(free!.height, 'baris gratis satu baris').toBeLessThan(24)
      await page.setViewportSize({ width: 1280, height: 800 })
      await shot('beli-desktop')
    })
})

test('dashboard Paket: tanggal kunci, halaman beli, slot, beri, dan cabut', async ({
  page,
}, testInfo) => {
  await page.setViewportSize({ width: 1280, height: 900 })
  await page.goto('/admin/dashboard/paket')
  await expect(page.getByRole('heading', { level: 1, name: 'Paket' })).toBeVisible()
  await expect(page.getByText('12 dari 100')).toBeVisible()
  await expect(page.getByText('Tersimpan: kunci mati.')).toBeVisible()
  await page.getByLabel('Tanggal kunci').fill('2027-01-15')
  await page.getByLabel('Halaman beli').selectOption('tampil')
  await page.getByRole('button', { name: 'Simpan', exact: true }).click()
  await page.getByRole('button', { name: 'Ya, simpan' }).click()
  await expect(page.getByText(/Tersimpan: kunci mulai 15 Jan 2027/)).toBeVisible()

  const grant = page.getByRole('button', { name: 'Beri akses' })
  await expect(grant).toBeDisabled()
  await page.getByLabel('Email akun').fill('rina@contoh.com')
  await page.getByRole('combobox', { name: 'Paket' }).selectOption('maneki')
  await grant.click()
  await page.getByRole('button', { name: 'Ya, beri' }).click()
  await expect(page.getByText('Maneki aktif selamanya.')).toBeVisible()
  await expect(page.getByText('13 dari 100')).toBeVisible()
  await page.getByLabel('Email akun').fill('rina@contoh.com')
  await page.getByRole('button', { name: 'Cabut akses' }).click()
  await page.getByRole('button', { name: 'Ya, cabut' }).click()
  await expect(page.getByText('12 dari 100')).toBeVisible()
  await page.screenshot({ path: testInfo.outputPath('paket.png'), fullPage: true })
  await page.setViewportSize({ width: 375, height: 660 })
  await expectNoHorizontalScroll(page)
})
