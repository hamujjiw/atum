import { accountState, passedKana, seedAccount } from './accounts.ts'
import { expect, test, type Page } from './base.ts'
import { expectNoHorizontalScroll } from './helpers.ts'
import { N2_RELEASED } from '../../src/domain/city.ts'
import { CURRICULUM_VERSION } from '../../src/domain/progressModel.ts'
import { CLOSET_VERSION, emptyCloset } from '../../src/domain/closet.ts'
import { latsolSeed, latsolSet, type LatsolContent } from '../../src/domain/latsol.ts'
import latsolN5Json from '../../content/latsol-n5.json' with { type: 'json' }
import { fakeSupabase } from './fakeSupabase.ts'

// Latihan soal JLPT (Keputusan bagian 2): set 10 soal tanpa waktu per jenis, terbuka untuk tamu dan akun baru,
// dengan penjelasan Indonesia dan Inggris setelah tiap jawaban, tanpa XP, koban, atau SRS.
const TYPES = ['Kosakata', 'Tata bahasa', 'Membaca', 'Mendengar']
const SLUGS = ['kosakata', 'tatabahasa', 'membaca', 'mendengar']

const choices = (page: Page) => page.locator('main button:not([aria-label])')
const atQuestion = (page: Page, current: number) =>
  expect(page.getByText(`Soal ${current}/10`, { exact: true })).toBeVisible()

const hub = (page: Page) => page.getByRole('region', { name: 'JLPT', exact: true })

async function openHub(page: Page) {
  await page.goto('/ulangan')
  await page.getByRole('radio', { name: 'Ujian' }).click()
  await expect(hub(page)).toBeVisible()
}

async function answer(page: Page) {
  await choices(page).first().click()
  await expect(page.getByText(/^(Betul!|Belum tepat\.)$/)).toBeVisible()
  await expect(page.getByRole('button', { name: /^Pelajari di Paw \d+$/ })).toBeVisible()
}

for (const viewport of [
  { width: 375, height: 660 },
  { width: 1280, height: 800 },
]) {
  test(`latsol: tamu baru membuka semua jenis N5, simulasi tetap terkunci — ${viewport.width}`, async ({
    page,
  }) => {
    await page.setViewportSize(viewport)
    await seedAccount(page, accountState('new'))
    await openHub(page)
    await hub(page).getByRole('button', { name: 'Simulasi N5' }).click()
    await expect(page.getByRole('heading', { name: 'JLPT', exact: true })).toBeVisible()
    await expect(page.getByText('Selesaikan Paw N5 dulu (0/48)')).toBeVisible()
    await expect(page.getByRole('button', { name: 'Mulai simulasi' })).toHaveCount(0)
    await page.goto('/ujian/simulasi-n5')
    await expect(page).toHaveURL(/\/ujian\/jlpt$/)
    // Latihan soal hanya ada di tab Ujian, tidak diulang di halaman simulasi.
    await expect(page.getByRole('button', { name: 'Kosakata', exact: true })).toHaveCount(0)
    await openHub(page)

    for (const [index, name] of TYPES.entries()) {
      await page.getByRole('button', { name, exact: true }).click()
      await expect(page).toHaveURL(new RegExp(`/ujian/latsol/n5/${SLUGS[index]}$`))
      await atQuestion(page, 1)
      if (name === 'Mendengar') {
        await expect(page.getByRole('button', { name: 'Dengar lagi' })).toBeVisible()
        await expect(page.getByRole('button', { name: 'Dengar pelan' })).toBeVisible()
      }
      expect(await choices(page).count()).toBeGreaterThanOrEqual(3)
      await answer(page)
      await expect(choices(page).first()).toBeDisabled()
      await page.getByRole('button', { name: 'Tutup' }).first().click()
      await expect(page).toHaveURL(/\/ulangan$/)
    }

    // N4 dan N3 sudah rilis: latihan soalnya terbuka juga, di atas tombol simulasi masing-masing.
    for (const level of ['N4', 'N3']) {
      await hub(page).getByRole('radio', { name: level }).click()
      for (const name of TYPES)
        await expect(page.getByRole('button', { name, exact: true })).toBeVisible()
    }
    await expect(page.getByRole('button', { name: 'Simulasi N3' })).toBeVisible()
    await expect(page.getByText('Simulasi N3 segera hadir.')).toHaveCount(0)
    // Satu set N3 terbuka lewat tombolnya dan bisa dijawab.
    await page.getByRole('button', { name: 'Kosakata', exact: true }).click()
    await expect(page).toHaveURL(/\/ujian\/latsol\/n3\/kosakata$/)
    await atQuestion(page, 1)
    await answer(page)
    await page.getByRole('button', { name: 'Tutup' }).first().click()
    await expect(page).toHaveURL(/\/ulangan$/)
    // Level yang tidak ada tetap dialihkan ke tab Ujian.
    await page.goto(`/ujian/latsol/${N2_RELEASED ? 'n1' : 'n2'}/kosakata`)
    await expect(page).toHaveURL(/\/ulangan\?bagian=ujian$/)
  })
}

// Tata bahasa N5, N4, dan N3 bukan isian partikel dasar: kurung diisi pola tiap level, empat pilihan seperti JLPT
// (Keputusan bagian 2, Latihan soal). Pemeriksa isi bank-nya ada di scripts/check-latsol.mjs.
test('latsol: tata bahasa N5 menguji pola Paw 3 sampai 48 dengan empat pilihan', async ({
  page,
}) => {
  await page.setViewportSize({ width: 375, height: 660 })
  await seedAccount(page, accountState('new'))
  await page.goto('/ujian/latsol/n5/tatabahasa')
  for (let n = 1; n <= 10; n += 1) {
    await atQuestion(page, n)
    await expect(page.locator('main [lang="ja"]').first()).toContainText('（')
    await expect(choices(page)).toHaveCount(4)
    await answer(page)
    const link = page.getByRole('button', { name: /^Pelajari di Paw \d+$/ })
    const paw = Number((await link.innerText()).match(/\d+/)![0])
    expect(paw).toBeGreaterThanOrEqual(3)
    expect(paw).toBeLessThanOrEqual(48)
    await page.getByRole('button', { name: 'Lanjut', exact: true }).click()
  }
  await expect(page.getByRole('heading', { name: /^Skor \d+ dari 10$/ })).toBeVisible()
})

test('latsol: tata bahasa N3 menguji pola Paw 97 ke atas dengan empat pilihan', async ({
  page,
}) => {
  await page.setViewportSize({ width: 375, height: 660 })
  await seedAccount(page, accountState('new'))
  await page.goto('/ujian/latsol/n3/tatabahasa')
  for (let n = 1; n <= 10; n += 1) {
    await atQuestion(page, n)
    await expect(page.locator('main [lang="ja"]').first()).toContainText('（')
    await expect(choices(page)).toHaveCount(4)
    await answer(page)
    const link = page.getByRole('button', { name: /^Pelajari di Paw \d+$/ })
    expect(Number((await link.innerText()).match(/\d+/)![0])).toBeGreaterThanOrEqual(97)
    await page.getByRole('button', { name: 'Lanjut', exact: true }).click()
  }
  await expect(page.getByRole('heading', { name: /^Skor \d+ dari 10$/ })).toBeVisible()
})

test('latsol: tata bahasa N4 menguji pola Paw 49 sampai 96 dengan empat pilihan', async ({
  page,
}) => {
  await page.setViewportSize({ width: 375, height: 660 })
  await seedAccount(page, accountState('new'))
  await page.goto('/ujian/latsol/n4/tatabahasa')
  for (let n = 1; n <= 10; n += 1) {
    await atQuestion(page, n)
    await expect(page.locator('main [lang="ja"]').first()).toContainText('（')
    await expect(choices(page)).toHaveCount(4)
    await answer(page)
    const link = page.getByRole('button', { name: /^Pelajari di Paw \d+$/ })
    const paw = Number((await link.innerText()).match(/\d+/)![0])
    expect(paw).toBeGreaterThanOrEqual(49)
    expect(paw).toBeLessThanOrEqual(96)
    await page.getByRole('button', { name: 'Lanjut', exact: true }).click()
  }
  await expect(page.getByRole('heading', { name: /^Skor \d+ dari 10$/ })).toBeVisible()
})

test('latsol: satu set sampai hasil, lalu Lagi membuka set lain tanpa XP atau SRS', async ({
  page,
}) => {
  await page.setViewportSize({ width: 375, height: 660 })
  const state = accountState('new')
  state.auth = { status: 'linked', provider: 'email' }
  await seedAccount(page, state)
  await page.goto('/ujian/latsol/n5/tatabahasa')
  const before = await page.evaluate(() => JSON.parse(localStorage.getItem('atum:v1')!))
  const first: string[] = []
  for (let n = 1; n <= 10; n += 1) {
    await atQuestion(page, n)
    first.push(await page.locator('main [lang="ja"]').first().innerText())
    await answer(page)
    await page.getByRole('button', { name: 'Lanjut', exact: true }).click()
  }
  const score = page.getByRole('heading', { name: /^Skor \d+ dari 10$/ })
  await expect(score).toBeVisible()
  await expect(score).toHaveText(/^\d+\/10$/)
  const right = Number((await score.innerText()).split('/')[0])
  if (right < 10) {
    await expect(page.getByRole('heading', { name: 'Yang salah' })).toBeVisible()
    await expect(page.locator('main ol > li')).toHaveCount(10 - right)
    await expect(
      page
        .locator('main ol > li')
        .first()
        .getByRole('button', { name: /^Pelajari di Paw/ }),
    ).toBeVisible()
  } else await expect(page.getByText('Semua benar!')).toBeVisible()
  await expect(page.getByRole('button', { name: 'Kembali', exact: true })).toBeVisible()

  const saved = await page.evaluate(() => JSON.parse(localStorage.getItem('atum:v1')!))
  const unit = saved.progress.units['latsol-n5-tatabahasa']
  expect(unit.attempts).toHaveLength(1)
  expect(unit.attempts[0]).toMatchObject({ set: 's0', official: false, passed: false })
  expect(unit.attempts[0].sections.tatabahasa).toEqual({ correct: right, total: 10, skipped: 0 })
  expect(saved.user.stats).toEqual(before.user.stats)
  expect(saved.srs).toEqual(before.srs)
  expect(saved.progress.units['jlpt-n5']).toBeUndefined()

  await page.getByRole('button', { name: 'Lagi', exact: true }).click()
  await atQuestion(page, 1)
  const second = await page.locator('main [lang="ja"]').first().innerText()
  expect(first).not.toContain(second)
})

test('latsol: tautan Pelajari di Paw membuka Paw sumbernya', async ({ page }) => {
  await seedAccount(page, accountState('new'))
  await page.goto('/ujian/latsol/n5/kosakata')
  await answer(page)
  const link = page.getByRole('button', { name: /^Pelajari di Paw \d+$/ })
  const paw = Number((await link.innerText()).match(/\d+/)![0])
  await link.click()
  await expect(page).toHaveURL(new RegExp(`/pelajaran/paw-${String(paw).padStart(2, '0')}$`))
})

test('latsol: skor >= 70% menampilkan kartu dukungan Feed Atum, skor < 70% tidak', async ({
  page,
}) => {
  await page.setViewportSize({ width: 375, height: 660 })
  const state = accountState('new')
  state.auth = { status: 'linked', provider: 'email' }
  await seedAccount(page, state)
  const latsolN5 = latsolN5Json as unknown as LatsolContent
  const seed = latsolSeed('N5', 'kosakata', String(state.user!.createdAt))
  const set0 = latsolSet(latsolN5.pools.kosakata, 0, seed)

  // Skor 8/10 (80% >= 70%): kartu dukungan Feed Atum tampil di bawah tombol utama.
  await page.goto('/ujian/latsol/n5/kosakata')
  for (let i = 0; i < set0.length; i += 1) {
    await atQuestion(page, i + 1)
    const q = set0[i]!
    const pickIndex = i < 8 ? q.answer : (q.answer + 1) % q.choices.length
    await choices(page).nth(pickIndex).click()
    await page.getByRole('button', { name: 'Lanjut', exact: true }).click()
  }
  await expect(page.getByRole('heading', { name: 'Skor 8 dari 10', exact: true })).toBeVisible()
  const supportCard = page.locator('[data-feed-note="latsol"]')
  await expect(supportCard).toBeVisible()
  await expectNoHorizontalScroll(page)
  await supportCard.getByRole('button', { name: 'Feed Atum', exact: true }).click()
  await expect(page).toHaveURL('/feed-atum')

  // Skor 3/10 (30% < 70%): kartu dukungan tidak muncul.
  const set1 = latsolSet(latsolN5.pools.kosakata, 1, seed)
  await page.goto('/ujian/latsol/n5/kosakata')
  for (let i = 0; i < set1.length; i += 1) {
    await atQuestion(page, i + 1)
    const q = set1[i]!
    const pickIndex = i < 3 ? q.answer : (q.answer + 1) % q.choices.length
    await choices(page).nth(pickIndex).click()
    await page.getByRole('button', { name: 'Lanjut', exact: true }).click()
  }
  await expect(page.getByRole('heading', { name: 'Skor 3 dari 10', exact: true })).toBeVisible()
  await expect(page.locator('[data-feed-note="latsol"]')).toHaveCount(0)
})

test.describe('admin', () => {
  test.use({ baseURL: 'http://localhost:5198' })

  const RINA = {
    id: '11111111-1111-4111-8111-111111111111',
    email: 'rina@contoh.com',
    password: 'rahasia123',
    provider: 'email' as const,
    name: 'Rina',
  }

  test('latsol: admin mendapat Latihan soal yang sama', async ({ page }) => {
    const server = await fakeSupabase(page, [RINA])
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
    server.seed('admins', { user_id: RINA.id })
    await page.goto('/mulai')
    await page.getByRole('button', { name: 'Aku sudah punya akun', exact: true }).click()
    await page.getByLabel('Email').fill(RINA.email)
    await page.getByLabel('Kata sandi', { exact: true }).fill(RINA.password)
    await page.locator('form').getByRole('button', { name: 'Masuk', exact: true }).click()
    await page.waitForURL((url) => !url.pathname.startsWith('/masuk') && url.pathname !== '/mulai')

    await openHub(page)
    await expect(page.getByRole('button', { name: 'Simulasi N5' })).toBeVisible()
    for (const name of TYPES)
      await expect(page.getByRole('button', { name, exact: true })).toBeVisible()
    await page.getByRole('button', { name: 'Membaca', exact: true }).click()
    await expect(page).toHaveURL(/\/ujian\/latsol\/n5\/membaca$/)
    await atQuestion(page, 1)
    await answer(page)
  })
})

test('latsol: dua akun mendapat urutan set pertama berbeda sambil tetap menghabiskan bank tanpa kembar', () => {
  const pool = (latsolN5Json as unknown as LatsolContent).pools.tatabahasa
  const a0 = latsolSet(pool, 0, latsolSeed('N5', 'tatabahasa', 'akun-a')).map((q) => q.id)
  const b0 = latsolSet(pool, 0, latsolSeed('N5', 'tatabahasa', 'akun-b')).map((q) => q.id)
  expect(a0).not.toEqual(b0)

  const seen = new Set<string>()
  const totalSets = Math.ceil(pool.length / 10)
  for (let i = 0; i < totalSets; i += 1) {
    const ids = latsolSet(pool, i, latsolSeed('N5', 'tatabahasa', 'akun-a')).map((q) => q.id)
    expect(new Set(ids).size).toBe(ids.length)
    ids.forEach((id) => seen.add(id))
  }
  expect(seen.size).toBe(pool.length)
})
