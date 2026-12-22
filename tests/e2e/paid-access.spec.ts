import { expect, test, type Page } from './base.ts'
import { canOpenPaw, capPlacement, dailyCapOf, parseAccess } from '../../src/domain/access.ts'
import { cityPlacementOutcome } from '../../src/domain/cityPlacement.ts'
import { allMapPaws, markPawsCompleted } from '../../src/domain/pawMap.ts'
import { CURRICULUM_VERSION, emptyProgress } from '../../src/domain/progressModel.ts'
import { accountState, passedKana, seedAccount } from './accounts.ts'
import { FAKE_SUPABASE, fakeSupabase } from './fakeSupabase.ts'
import { expectNoHorizontalScroll, toMap } from './helpers.ts'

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
  { done = range(1, 24), city = 'hiroshima', admin = false } = {},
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
      arrivals: ['fukuoka', 'hiroshima', 'okayama'],
    },
    stats: { xpTotal: 250, lessonsCompleted: 0, streakCurrent: 0, streakLongest: 2 },
    history: {},
    badges: {},
    created_at: EARLY,
  })
  server.seed('progress', {
    user_id: RINA.id,
    lessons: markPawsCompleted({}, done, Date.now() - 10 * DAY),
    units: {},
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
  const edge = (access: unknown) => [24, 25, 48, 49, 168].filter((number) => open(access, number))
  const all = [24, 25, 48, 49, 168]
  expect(edge(null)).toEqual(all)
  expect(edge(rights({ lockAt: null }))).toEqual(all)
  expect(edge(rights({ lockAt: day(1) }))).toEqual(all)
  expect(edge(rights())).toEqual([24])
  expect(edge(rights({ createdAt: null }))).toEqual([24])
  expect(edge(rights({ createdAt: LOCK }))).toEqual([24])
  expect(edge(rights({ createdAt: EARLY }))).toEqual([24, 25, 48])
  expect(edge(rights({ plans: [plan('pass', -5, 25)] }))).toEqual(all)
  expect(edge(rights({ plans: [plan('pass', -40, -1)] }))).toEqual([24])
  expect(edge(rights({ plans: [plan('pass', 5, 35)] }))).toEqual([24])
  expect(edge(rights({ plans: [plan('maneki', -5, null)] }))).toEqual(all)
  expect(edge(rights({ plans: [plan('maneki-donatur', -5, null)] }))).toEqual(all)
  expect(edge(rights({ plans: [plan('lain', -5, null)] }))).toEqual([24])
  expect(open(rights(), 60, emptyProgress(), true)).toBe(true)
  const progress = {
    ...emptyProgress(),
    lessons: markPawsCompleted({}, [paw(60)], now),
  }
  expect(open(rights(), 60, progress)).toBe(true)
  expect(open(rights(), 61, progress)).toBe(false)
})

test('aturan: batas koban harian 25 selama paket berlaku, 15 untuk yang lain', () => {
  const cap = (plans: unknown[]) => dailyCapOf(parseAccess(rights({ plans })), Date.now())
  expect(dailyCapOf(null, Date.now())).toBe(15)
  expect(cap([])).toBe(15)
  expect(cap([plan('pass', -5, 25)])).toBe(25)
  expect(cap([plan('pass', -40, -1)])).toBe(15)
  expect(cap([plan('pass', 5, 35)])).toBe(15)
  expect(cap([plan('maneki', -5, null)])).toBe(25)
  expect(cap([plan('maneki-donatur', -5, null)])).toBe(25)
})

test('aturan: tes penempatan tidak menandai Paw terkunci sebagai selesai', () => {
  const osaka = cityPlacementOutcome(4, false)
  const check = (access: unknown) => (id: string) =>
    canOpenPaw(id, {
      access: parseAccess(access),
      progress: emptyProgress(),
      now: Date.now(),
      admin: false,
    })
  expect(capPlacement(osaka, check(null))).toBe(osaka)
  const capped = capPlacement(osaka, check(rights()))
  expect(capped.startUnit).toBe('paw-25')
  expect(capped.skippedUnitIds).toEqual(allMapPaws.slice(0, 24).map(({ id }) => id))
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
      '/tiket/okayama',
    ])
      await expectLocked(page, path)
    expect(server.requests).not.toContain('rpc/access_public')
  })

  test('akun lama: Hiroshima terbuka, Okayama terkunci', async ({ page }) => {
    await signedIn(page, rights({ createdAt: EARLY }), { done: range(1, 48), city: 'okayama' })
    await expectOpen(page, '/pelajaran/paw-48')
    await expectLocked(page, '/pelajaran/paw-49')
    await expectLocked(page, '/tiket/okayama')
  })

  for (const [name, plans] of [
    ['Pass aktif', [plan('pass', -5, 25)]],
    ['Maneki', [plan('maneki', -5, null)]],
    ['Maneki Donatur', [plan('maneki-donatur', -5, null)]],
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
    const server = await signedIn(page, rights({ plans: [plan('pass', -5, 25)] }))
    await expectOpen(page, '/pelajaran/paw-25')
    server.setAccess(rights())
    const pulled = page.waitForResponse(`${FAKE_SUPABASE}/rest/v1/rpc/sync_pull`)
    await page.evaluate(() => window.dispatchEvent(new Event('online')))
    await pulled
    await expect
      .poll(() => page.evaluate(() => localStorage.getItem('atum:akses')))
      .toContain('"plans":[]')
    await expect(lesson(page)).toBeVisible()
    await expectLocked(page, '/pelajaran/paw-25')
  })

  test('tamu: pengaturan kunci ditanya sekali saat membuka Paw berbayar', async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 660 })
    const server = await fakeSupabase(page, [])
    const state = accountState('new')
    state.progress.lessons = markPawsCompleted({}, range(1, 24), Date.now() - DAY)
    state.user!.settings.arrivals = ['fukuoka', 'hiroshima']
    await seedAccount(page, state)
    await expectOpen(page, '/pelajaran/paw-24')
    expect(server.requests).not.toContain('rpc/access_public')
    server.setAccess(rights({ lockAt: null }))
    await expectOpen(page, '/pelajaran/paw-25')
    server.setAccess(rights({ shop: true }))
    await expectLocked(page, '/pelajaran/paw-25')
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
    await expect(page.getByText('Cuma 50 slot')).toBeVisible()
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
    await expect(page.getByText('Sisa 27 dari 50 slot')).toBeVisible()
    await expect(page.getByRole('radio', { name: /Pass 1 bulan.*snack kucing/ })).toBeVisible()
    await expect(page.getByRole('radio', { name: /Maneki/ })).toBeChecked()
    await page.waitForTimeout(600)
    await page.screenshot({ path: testInfo.outputPath('slot-23.png'), fullPage: true })
  })

  test('Slot Maneki habis: pilihannya mati dan Pass 12 bulan terpilih', async ({
    page,
  }, testInfo) => {
    await signedIn(page, rights({ lockAt: null, shop: true, manekiTaken: 50 }))
    await page.goto('/beli')
    await expect(page.getByText('Slot habis')).toBeVisible()
    await expect(page.getByRole('radio', { name: /Maneki/ })).toBeDisabled()
    await expect(page.getByRole('radio', { name: /Pass 12 bulan/ })).toBeChecked()
    await page.waitForTimeout(600)
    await page.screenshot({ path: testInfo.outputPath('slot-50.png'), fullPage: true })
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
      await page.goto('/pelajaran/paw-25')
      const see = page.getByRole('button', { name: lang === 'id' ? 'Lihat paket' : 'See plans' })
      await expect(see).toBeVisible()
      await fits('terkunci')
      await see.click()
      const soon = page.getByRole('button', {
        name: lang === 'id' ? 'Segera dibuka' : 'Opening soon',
      })
      await expect(soon).toBeDisabled()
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
  await expect(page.getByText('12 dari 50')).toBeVisible()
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
  await expect(page.getByText('13 dari 50')).toBeVisible()
  await page.getByLabel('Email akun').fill('rina@contoh.com')
  await page.getByRole('button', { name: 'Cabut akses' }).click()
  await page.getByRole('button', { name: 'Ya, cabut' }).click()
  await expect(page.getByText('12 dari 50')).toBeVisible()
  await page.screenshot({ path: testInfo.outputPath('paket.png'), fullPage: true })
  await page.setViewportSize({ width: 375, height: 660 })
  await expectNoHorizontalScroll(page)
})
