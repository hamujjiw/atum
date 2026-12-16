import { expect, test, type Page } from './base.ts'
import { expectNoHorizontalScroll } from './helpers.ts'
import { fakeSupabase } from './fakeSupabase.ts'
import { passedKana } from './accounts.ts'
import { bukuPawGroups } from '../../src/domain/bukuPaw.ts'
import { HIDDEN_CITIES } from '../../src/domain/city.ts'
import type { Course, Item } from '../../src/domain/content.ts'
import {
  SIMULATIONS,
  simulationPawProgress,
  simulationReleased,
} from '../../src/domain/examMode.ts'
import { levelReadinessOf, N5_MEMORY_MIN_LEVEL } from '../../src/domain/journey.ts'
import { pawStepId } from '../../src/domain/paw01.ts'
import { pawsOfCity } from '../../src/domain/pawMap.ts'
import { pawWordSections } from '../../src/domain/pawWords.ts'
import { CURRICULUM_VERSION, emptyProgress } from '../../src/domain/progressModel.ts'
import { CLOSET_VERSION, emptyCloset } from '../../src/domain/closet.ts'
import type { SrsItem } from '../../src/domain/srs.ts'
import itemsJson from '../../content/items.json' with { type: 'json' }
import stagesJson from '../../content/stages.json' with { type: 'json' }

test.use({ baseURL: 'http://localhost:5198' })

const course = stagesJson as unknown as Course
const dictionary: Record<string, Item> = Object.fromEntries(
  (itemsJson as unknown as Item[]).map((item) => [item.id, item]),
)

const RINA = {
  id: '22222222-2222-4222-8222-222222222222',
  email: 'rina-n3@contoh.com',
  password: 'rahasia123',
  provider: 'email' as const,
  name: 'Rina',
}

type Server = Awaited<ReturnType<typeof fakeSupabase>>

function seed(server: Server, admin: boolean, activeCity = 'fukuoka') {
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
      arrivals: ['fukuoka', activeCity],
      city: activeCity,
    },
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

async function signIn(page: Page, admin: boolean, activeCity = 'fukuoka') {
  const server = await fakeSupabase(page, [RINA])
  seed(server, admin, activeCity)
  await page.goto('/mulai')
  await page.getByRole('button', { name: 'Aku sudah punya akun', exact: true }).click()
  await page.getByLabel('Email').fill(RINA.email)
  await page.getByLabel('Kata sandi', { exact: true }).fill(RINA.password)
  await page.locator('form').getByRole('button', { name: 'Masuk', exact: true }).click()
  await page.waitForURL((url) => !url.pathname.startsWith('/masuk') && url.pathname !== '/mulai')
  return server
}

test('domain: Simulasi N3 dan kesiapan N3 memakai 72 Paw dan terbuka sejak N3 rilis', () => {
  for (const city of ['osaka', 'kyoto', 'nagoya']) expect(HIDDEN_CITIES).not.toContain(city)
  expect(SIMULATIONS.N3).toEqual({
    first: 97,
    last: 168,
    unit: 'jlpt-n3',
    badge: 'lulus-simulasi-n3',
    path: 'simulasi-n3',
  })
  expect(simulationReleased('N3')).toBe(true)

  const progress = emptyProgress()
  const pawProg = simulationPawProgress(progress, 'N3')
  expect(pawProg).toEqual({ done: 0, total: 72, released: true, unlocked: false })

  // Pengguna biasa (includeHidden = false) sekarang melihat kesiapan N3 untuk 72 Paw N3.
  const normalReadiness = levelReadinessOf('N3', progress, {}, dictionary)
  expect(normalReadiness.pawsTotal).toBe(72)
  expect(normalReadiness.memoryTotal).toBeGreaterThan(0)

  // Menghitung semua 72 Paw N3, hafalan SRS, dan simulasi terbaik untuk pengguna biasa.
  const n3Paws = [...pawsOfCity('osaka'), ...pawsOfCity('kyoto'), ...pawsOfCity('nagoya')]
  expect(n3Paws.length).toBe(72)
  for (const paw of n3Paws) {
    progress.lessons[pawStepId('palm', paw.id)] = {
      completedAt: 1,
      bestAccuracy: 1,
      timesCompleted: 1,
      sessionsDone: 1,
    }
  }
  progress.units['jlpt-n3'] = {
    status: 'completed',
    testScore: 0.8,
    attempts: [{ at: 1, set: 'a', official: true, ratio: 0.8, passed: true, sections: {} }],
  }
  const srs: Record<string, SrsItem> = {}
  const n3Sections = pawWordSections.filter((section) =>
    ['osaka', 'kyoto', 'nagoya'].includes(section.city),
  )
  const n3PawNumbers = new Set(n3Sections.map((section) => section.number))
  for (const word of n3Sections.flatMap((section) => section.words)) {
    srs[word.id] = { lvl: N5_MEMORY_MIN_LEVEL, due: 0, ok: 2, ng: 0, last: 1 }
  }
  for (const item of Object.values(dictionary)) {
    if (item.type === 'kanji' && item.paw !== undefined && n3PawNumbers.has(item.paw)) {
      srs[item.id] = { lvl: N5_MEMORY_MIN_LEVEL, due: 0, ok: 2, ng: 0, last: 1 }
    }
  }
  const full = levelReadinessOf('N3', progress, srs, dictionary)
  expect(full.pawsDone).toBe(72)
  expect(full.pawsTotal).toBe(72)
  expect(full.memoryDone).toBe(full.memoryTotal)
  expect(full.memoryTotal).toBeGreaterThan(0)
  expect(full.bestSimPercent).toBe(80)
  // 45% * 1 + 35% * 1 + 20% * 0.8 = 96%
  expect(full.percent).toBe(96)
})

test('domain: bukuPawGroups menyertakan kota N3 untuk pengguna biasa dan admin sejak N3 rilis', () => {
  const expectedStart: Record<'osaka' | 'kyoto' | 'nagoya', number> = {
    osaka: 97,
    kyoto: 121,
    nagoya: 145,
  }
  for (const isAdmin of [false, true]) {
    const groups = bukuPawGroups(course, isAdmin)
    for (const city of ['osaka', 'kyoto', 'nagoya'] as const) {
      const cityGroups = groups.filter((group) => group.cityId === city)
      expect(cityGroups.length).toBe(12)
      expect(cityGroups.flatMap((group) => group.paws).length).toBe(24)
      expect(cityGroups[0]!.paws.map((paw) => paw.number)).toEqual([
        expectedStart[city],
        expectedStart[city] + 1,
      ])
      expect(cityGroups[0]!.tahapColor).toBe(1)
      expect(cityGroups[8]!.tahapColor).toBe(1)
    }
  }
})

test('pengguna biasa melihat Simulasi N3, contoh soal N3, dan kesiapan N3 di Profil', async ({
  page,
}) => {
  await page.setViewportSize({ width: 375, height: 660 })
  const server = await signIn(page, false, 'osaka')
  // Buka akses Osaka lewat tes tiket agar pengguna biasa bisa memilih Osaka di Profil.
  const prog = server.tables.progress.get(RINA.id) as { units: Record<string, unknown> }
  prog.units = { 'tiket-osaka': { status: 'completed', testScore: 0.9 } }

  // 1. JLPT -> N3: simulasi tampil dengan progres Paw 0 / 72, contoh soal terbuka.
  await page.goto('/ujian/jlpt')
  await page.getByRole('radio', { name: 'N3', exact: true }).click()
  await expect(page.getByRole('heading', { name: 'Simulasi N3' })).toBeVisible()
  await expect(page.getByText(/segera hadir/i)).toHaveCount(0)
  await expect(page.getByText('Selesaikan Paw N3 dulu · 0 / 72')).toBeVisible()
  await expect(page.getByRole('button', { name: 'Mulai simulasi' })).toHaveCount(0)
  await expectNoHorizontalScroll(page)

  // Simulasi resmi tetap terkunci sampai 72 Paw N3 selesai.
  await page.goto('/ujian/simulasi-n3')
  await expect(page).toHaveURL(/\/ujian\/jlpt$/)

  // Contoh soal N3 terbuka untuk pengguna biasa.
  await page.goto('/ujian/contoh-n3')
  await expect(page).toHaveURL(/\/ujian\/contoh-n3$/)
  await expect(page.getByText('4 soal · tanpa waktu')).toBeVisible()
  await page.getByRole('button', { name: 'Mulai', exact: true }).click()
  await expect(page.getByRole('button', { name: /Soal 1 dari 4/i })).toBeVisible()
  await expectNoHorizontalScroll(page)

  // 2. Kesiapan N3 di Profil tampil untuk pengguna biasa di kota Osaka.
  await page.goto('/profil')
  await expect(page.getByRole('heading', { name: 'N3', exact: true })).toBeVisible()
  const readinessBtn = page.getByRole('button', { name: /Perkiraan kesiapan materi N3/ })
  await expect(readinessBtn).toBeVisible()
  await readinessBtn.click()
  await expect(page.getByRole('heading', { name: 'Kesiapan N3' })).toBeVisible()

  // 3. Buku Paw: seluruh PDF N3 (Osaka, Kyoto, Nagoya) kini siap diunduh pengguna biasa.
  await page.goto('/buku-paw')
  await page.getByRole('radio', { name: 'N3', exact: true }).click()
  await expect(page.getByRole('radio', { name: 'Osaka', exact: true })).toBeVisible()
  await expect(page.getByRole('radio', { name: 'Kyoto', exact: true })).toBeVisible()
  await expect(page.getByRole('radio', { name: 'Nagoya', exact: true })).toBeVisible()
  await expect(page.getByText('Segera', { exact: true })).toHaveCount(0)
  await expect(page.getByRole('button', { name: 'Unduh PDF', exact: true })).toHaveCount(24)
})

test('admin dapat membuka Simulasi N3, contoh soal N3, kesiapan N3 di Profil, dan Buku Paw N3', async ({
  page,
}) => {
  await page.setViewportSize({ width: 375, height: 660 })
  await signIn(page, true, 'osaka')

  // 1. JLPT -> N3 -> Contoh soal dan Simulasi N3
  await page.goto('/ujian/jlpt')
  await page.getByRole('radio', { name: 'N3', exact: true }).click()
  await expect(page.getByRole('heading', { name: 'Simulasi N3' })).toBeVisible()
  await expectNoHorizontalScroll(page)

  await page.getByRole('button', { name: 'Coba contoh soal' }).click()
  await expect(page).toHaveURL(/\/ujian\/contoh-n3$/)
  await expect(page.getByText('4 soal · tanpa waktu')).toBeVisible()
  await page.getByRole('button', { name: 'Mulai', exact: true }).click()
  await expect(page.getByRole('button', { name: /Soal 1 dari 4/i })).toBeVisible()

  await page.goto('/ujian/simulasi-n3')
  await expect(page.getByText('Bagian 1 dari 3')).toBeVisible()
  await expect(page.getByRole('heading', { name: 'Kosakata dan huruf' })).toBeVisible()
  await page.getByRole('button', { name: /Mulai/ }).click()
  await expect(page.getByRole('button', { name: /Soal 1 dari 15/i })).toBeVisible()
  await expectNoHorizontalScroll(page)

  // 2. Pilih kota Osaka lalu buka Profil -> Kesiapan N3
  await page.goto('/kota')
  await page.getByRole('radio', { name: 'N3', exact: true }).click()
  const osaka = page.getByRole('button', { name: /Papan stasiun Osaka/ })
  await expect(osaka).toBeVisible()
  if ((await osaka.getAttribute('aria-expanded')) !== 'true') await osaka.click()
  await page.getByRole('button', { name: 'Masuk ke Osaka', exact: true }).click()
  await page.waitForURL(/\/belajar/)
  await page.goto('/profil')
  await expect(page.getByRole('heading', { name: 'N3', exact: true })).toBeVisible()
  const readinessBtn = page.getByRole('button', { name: /Perkiraan kesiapan materi N3/ })
  await expect(readinessBtn).toBeVisible()
  await expectNoHorizontalScroll(page)
  await readinessBtn.click()
  await expect(page.getByRole('heading', { name: 'Kesiapan N3' })).toBeVisible()

  // 3. Buku Paw -> Osaka, Kyoto, Nagoya dengan 12 tahap / 24 Paw siap unduh
  await page.goto('/buku-paw')
  await page.getByRole('radio', { name: 'N3', exact: true }).click()
  await expectNoHorizontalScroll(page)
  for (const cityName of ['Osaka', 'Kyoto', 'Nagoya']) {
    const tab = page.getByRole('radio', { name: cityName, exact: true })
    await expect(tab).toBeVisible()
    await tab.click()
    await expect(page.getByRole('heading', { name: 'Tahap 1', exact: true })).toBeVisible()
    await expect(page.getByRole('heading', { name: 'Tahap 12', exact: true })).toBeVisible()
    await expect(page.getByText('Segera', { exact: true })).toHaveCount(0)
    await expect(page.getByRole('button', { name: 'Unduh PDF', exact: true })).toHaveCount(24)
    await expectNoHorizontalScroll(page)
  }
})
