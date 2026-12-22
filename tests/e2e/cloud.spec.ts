import { join } from 'node:path'
import { expect, test, type Page, type Route } from './base.ts'
import { CURRICULUM_VERSION, RESET_BEFORE_VERSION } from '../../src/domain/progressModel.ts'
import { CLOSET_VERSION, emptyCloset } from '../../src/domain/closet.ts'
import { kanaQuestions, KANA_GROUPS } from '../../src/domain/kanaGate.ts'
import stagesJson from '../../content/stages.json' with { type: 'json' }
import paw05 from '../../content/paw-05.json' with { type: 'json' }
import paw26 from '../../content/paw-26.json' with { type: 'json' }
import paw52 from '../../content/paw-52.json' with { type: 'json' }
import { FAKE_GOOGLE_CLIENT, fakeSupabase } from './fakeSupabase.ts'
import { expectNoHorizontalScroll, toMap, passMemoryHint } from './helpers.ts'
import { accountState, passedKana, seedAccount, type Account } from './accounts.ts'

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
  extra: Record<string, unknown> = {},
) {
  server.seed('profiles', {
    id,
    display_name: name,
    provider: 'email',
    content_version: version,
    mascot: 'miko',
    costume: 'katak',
    onboarding: ONBOARDED,
    settings: { autoAudio: true, sfx: true, haptics: true, arrivals: ['fukuoka'] },
    stats: { xpTotal: 250, lessonsCompleted: 3, streakCurrent: 2, streakLongest: 2 },
    history: {},
    badges: {},
    created_at: new Date().toISOString(),
    ...extra,
  })
  server.seed('srs', { user_id: id, items: {} })
  server.seed('progress', {
    user_id: id,
    lessons: {},
    units: {},
    placement: { kana: passedKana() },
    guest_lesson_used: false,
  })
}

/** Unit yang tamat di satu tahap, supaya kostum sistem keping lengkap. */
function completedUnits(...stageIds: number[]) {
  const stages = (stagesJson as { stages: { id: number; units: { id: string }[] }[] }).stages
  return Object.fromEntries(
    stages
      .filter((stage) => stageIds.includes(stage.id))
      .flatMap((stage) => stage.units.map((unit) => [unit.id, { status: 'completed' }])),
  )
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

for (const account of ['new', 'migrated'] as Account[]) {
  test(`akun: asal kata surat terkirim dan ditarik kembali — ${account}`, async ({ page }) => {
    const server = await fakeSupabase(page, [RINA])
    const state = accountState(account)
    seedProfile(server, RINA.id, 'Rina', state.user!.contentVersion)
    server.seed('progress', {
      user_id: RINA.id,
      lessons: state.progress.lessons,
      units: state.progress.units,
      placement: { kana: state.progress.kana },
      guest_lesson_used: false,
    })
    server.seed('srs', { user_id: RINA.id, items: state.srs.items })
    await start(page)
    await signInWithEmail(page, RINA.email, RINA.password)
    await toMap(page)
    await page.evaluate(async () => {
      const path = '/src/services/local/progressService.ts'
      const { progressService } = await import(path)
      await progressService.saveWord('vocab:amerika')
    })
    await expect
      .poll(() => server.tables.srs.get(RINA.id)?.items)
      .toMatchObject({
        'vocab:amerika': { savedFrom: 'letter' },
      })
    await page.evaluate(() => {
      localStorage.removeItem('atum:v1')
      localStorage.removeItem('atum:sync')
    })
    await page.reload()
    await expect
      .poll(async () => (await localState(page))?.srs.items['vocab:amerika']?.savedFrom)
      .toBe('letter')
    await page.goto('/ulangan')
    await expect(page.getByRole('button', { name: 'Dengar アメリカ', exact: true })).toBeVisible()
  })
}

test('akun: bukti kana tersimpan bersama hasil penempatan lama dan ditarik lagi', async ({
  page,
}) => {
  const server = await fakeSupabase(page, [RINA])
  seedProfile(server, RINA.id, 'Rina')
  const placement = { result: 'f-u1', takenAt: Date.now() - 1000 }
  server.seed('progress', {
    user_id: RINA.id,
    lessons: {},
    units: {},
    placement,
    guest_lesson_used: false,
  })
  await start(page)
  await signInWithEmail(page, RINA.email, RINA.password)
  await expect(page).toHaveURL(/\/kana$/)

  const ids = KANA_GROUPS.map(({ id }) => id)
  const answers = kanaQuestions(KANA_GROUPS).map(({ answer }) => answer)
  await page.evaluate(
    async ({ ids, answers }) => {
      const module = '/src/services/local/progressService.ts'
      const { progressService } = await import(module)
      progressService.recordKanaAttempt(ids, answers)
    },
    { ids, answers },
  )
  await page.goto('/persiapan-kana')
  await expect(page.getByRole('heading', { name: 'Kana lulus' })).toBeVisible()
  await expect
    .poll(() => server.tables.progress.get(RINA.id)?.placement)
    .toEqual({
      ...placement,
      kana: { ...passedKana(), choseStart: undefined },
    })
  expect(server.tables.srs.get(RINA.id)?.items).toMatchObject({ 'kana:hira:a': { lvl: 3 } })
  await page.evaluate(() => {
    localStorage.removeItem('atum:v1')
    localStorage.removeItem('atum:sync')
  })
  await page.reload()
  await expect(page.getByRole('heading', { name: 'Kana lulus' })).toBeVisible()
  expect((await localState(page)).progress.placement).toEqual(placement)
  expect((await localState(page)).srs.items['kana:hira:a']).toMatchObject({ lvl: 3 })
  const restored = (await localState(page)).user
  expect(restored.badges['penakluk-kana']).toEqual(expect.any(Number))
  expect(restored.closet).toMatchObject({ earned: 50, claims: { 'kana:hira': 1, 'kana:kata': 1 } })
})

test('akun: pindah dari tamu ke akun lama tidak mengulang tes kana', async ({ page }) => {
  const server = await fakeSupabase(page, [RINA])
  const earnedAt = Date.now() - 1000
  seedProfile(server, RINA.id, 'Rina', CURRICULUM_VERSION, {
    badges: { 'penakluk-kana': earnedAt },
    closet: emptyCloset(CLOSET_VERSION),
  })
  const placement = { result: 'f-u1', takenAt: earnedAt }
  const units = completedUnits(1)
  server.seed('progress', {
    user_id: RINA.id,
    lessons: {},
    units,
    placement,
    guest_lesson_used: false,
  })
  await seedAccount(page, accountState('new'))
  await page.goto('/masuk?mode=masuk')
  await page.getByLabel('Email').fill(RINA.email)
  await page.getByLabel('Kata sandi', { exact: true }).fill(RINA.password)
  await page.locator('form').getByRole('button', { name: 'Masuk', exact: true }).click()
  await expect(page).toHaveURL(/\/belajar$/)
  await expect
    .poll(() => server.tables.progress.get(RINA.id))
    .toMatchObject({ units, placement: { ...placement, kana: passedKana() } })
  expect(server.tables.srs.get(RINA.id)?.items).toMatchObject({ 'kana:kata:a': { lvl: 3 } })
  const linked = (await localState(page)).user
  expect(linked.badges['penakluk-kana']).toBe(earnedAt)
  expect(linked.closet).toMatchObject({ earned: 50, claims: { 'kana:hira': 1, 'kana:kata': 1 } })
})

test('akun: progres di akun ditarik saat masuk dan perubahan dikirim lagi', async ({ page }) => {
  const server = await fakeSupabase(page, [RINA])
  seedProfile(server, RINA.id, 'Rina')
  // Tahap 1 tamat, jadi katak yang dipakai memang dimiliki dan tetap dipakai setelah dipindah ke lemari.
  server.seed('progress', {
    user_id: RINA.id,
    lessons: {},
    units: completedUnits(1),
    placement: { kana: passedKana() },
    guest_lesson_used: false,
  })
  await start(page)
  await expect(page.getByText(/disimpan di akun/)).toHaveCount(0)
  await signInWithEmail(page, RINA.email, RINA.password)
  await toMap(page)
  const pulled = await localState(page)
  expect(pulled.auth).toMatchObject({ status: 'linked', provider: 'email', uid: RINA.id })
  expect(pulled.user).toMatchObject({
    displayName: 'Rina',
    mascot: 'miko',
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
  // Kolom costume lama tidak dipakai lagi: ditulis null.
  expect(server.tables.profiles.get(RINA.id)?.costume).toBeNull()
})

test('akun: nama panggilan baru dari Pengaturan terkirim ke akun', async ({ page }) => {
  const server = await fakeSupabase(page, [RINA])
  seedProfile(server, RINA.id, 'Rina')
  server.seed('progress', {
    user_id: RINA.id,
    lessons: {},
    units: completedUnits(1),
    placement: { kana: passedKana() },
    guest_lesson_used: false,
  })
  await start(page)
  await signInWithEmail(page, RINA.email, RINA.password)
  await toMap(page)

  await page.goto('/pengaturan')
  const nickname = page.getByRole('textbox', { name: 'Nama panggilan' })
  await expect(nickname).toHaveValue('Rina')
  await nickname.fill('Rinrin')
  await nickname.press('Enter')
  await expect.poll(() => server.tables.profiles.get(RINA.id)?.display_name).toBe('Rinrin')
})

test('akun: kembali ke aplikasi menarik akun sekali walau focus, visibilitychange, dan pageshow datang bersamaan', async ({
  page,
}) => {
  await page.clock.install()
  const server = await fakeSupabase(page, [RINA])
  seedProfile(server, RINA.id, 'Rina')
  await start(page)
  await signInWithEmail(page, RINA.email, RINA.password)
  await toMap(page)
  // Sinkron jalan lambat, supaya pemicu kedua dan ketiga datang selagi tarikan pertama berjalan.
  server.setLatency(300)
  // Kiriman tertunda sesudah masuk ikut jalan di majuan pertama; majuan kedua melewati jeda tarik ulang sesudahnya.
  await page.clock.fastForward('02:10')
  await page.waitForTimeout(1500)
  await page.clock.fastForward('02:10')
  await page.waitForTimeout(1500)
  const before = server.reads.filter((table) => table === 'profiles').length
  await page.evaluate(() => {
    document.dispatchEvent(new Event('visibilitychange'))
    window.dispatchEvent(new Event('focus'))
    window.dispatchEvent(new PageTransitionEvent('pageshow', { persisted: true }))
  })
  await expect
    .poll(() => server.reads.filter((table) => table === 'profiles').length)
    .toBe(before + 1)
  await page.waitForTimeout(2000)
  expect(server.reads.filter((table) => table === 'profiles').length).toBe(before + 1)
})

test('akun: membuka aplikasi satu permintaan, menyimpan perubahan dua permintaan', async ({
  page,
}) => {
  const server = await fakeSupabase(page, [RINA])
  seedProfile(server, RINA.id, 'Rina')
  await start(page)
  await signInWithEmail(page, RINA.email, RINA.password)
  await toMap(page)
  await expect
    .poll(() => page.evaluate(() => JSON.parse(localStorage.getItem('atum:sync') ?? 'null')))
    .toMatchObject({ uid: RINA.id, dirty: false })
  const sync = () => server.requests.filter((path) => !path.startsWith('rpc/poll'))

  server.requests.length = 0
  await page.goto('/pengaturan')
  const nickname = page.getByRole('textbox', { name: 'Nama panggilan' })
  await expect(nickname).toHaveValue('Rina')
  await expect.poll(sync).toEqual(['rpc/sync_pull'])

  server.requests.length = 0
  await nickname.fill('Rinrin')
  await nickname.press('Enter')
  await expect.poll(() => server.tables.profiles.get(RINA.id)?.display_name).toBe('Rinrin')
  expect(sync()).toEqual(['rpc/sync_pull', 'rpc/sync_push'])
})

test('akun: server tanpa fungsi sinkron tetap disinkronkan lewat tabelnya', async ({ page }) => {
  const server = await fakeSupabase(page, [RINA])
  server.withoutSyncFunctions()
  seedProfile(server, RINA.id, 'Rina')
  await start(page)
  await signInWithEmail(page, RINA.email, RINA.password)
  await toMap(page)

  await page.goto('/pengaturan')
  const nickname = page.getByRole('textbox', { name: 'Nama panggilan' })
  await expect(nickname).toHaveValue('Rina')
  server.requests.length = 0
  await nickname.fill('Rinrin')
  await nickname.press('Enter')
  await expect.poll(() => server.tables.profiles.get(RINA.id)?.display_name).toBe('Rinrin')
  expect(server.requests.filter((path) => path.startsWith('rpc/sync'))).toEqual([])
})

test('akun: kiriman yang gagal dicoba lagi sendiri tanpa menunggu perubahan berikutnya', async ({
  page,
}) => {
  const server = await fakeSupabase(page, [RINA])
  seedProfile(server, RINA.id, 'Rina')
  await start(page)
  await signInWithEmail(page, RINA.email, RINA.password)
  await toMap(page)

  await page.goto('/pengaturan')
  const nickname = page.getByRole('textbox', { name: 'Nama panggilan' })
  await expect(nickname).toHaveValue('Rina')
  server.failNextWrite('profiles')
  await nickname.fill('Rinrin')
  await nickname.press('Enter')
  // Kiriman pertama ditolak server; percobaan ulang 5 detik kemudian yang mengirimnya.
  await expect
    .poll(() => server.tables.profiles.get(RINA.id)?.display_name, { timeout: 15_000 })
    .toBe('Rinrin')
  // Sesudah terkirim tidak ada lagi tanda belum terkirim, jadi menutup aplikasi tidak memicu sinkron lagi.
  await expect
    .poll(() => page.evaluate(() => JSON.parse(localStorage.getItem('atum:sync') ?? 'null')))
    .toMatchObject({ uid: RINA.id, dirty: false })
})

test('akun: data versi lama dari perangkat lama tidak me-reset progres versi sekarang', async ({
  page,
}) => {
  const server = await fakeSupabase(page, [RINA])
  seedProfile(server, RINA.id, 'Rina')
  const played = {
    completedAt: Date.now() - 1000,
    bestAccuracy: 1,
    timesCompleted: 1,
    sessionsDone: 3,
  }
  server.seed('progress', {
    user_id: RINA.id,
    lessons: { 'paw-01:one': played },
    units: {},
    placement: { kana: passedKana() },
    guest_lesson_used: false,
  })
  await start(page)
  await signInWithEmail(page, RINA.email, RINA.password)
  await toMap(page)
  expect((await localState(page)).progress.lessons['paw-01:one']).toMatchObject(played)

  // Perangkat lama (aplikasi sebelum rilis N5) mendorong data versi 11 ke akun.
  const profile = server.tables.profiles.get(RINA.id)!
  profile.content_version = RESET_BEFORE_VERSION - 1
  profile.stats = { ...(profile.stats as object), xpTotal: 9999 }
  server.tables.progress.get(RINA.id)!.lessons = { 'k1-u1-l1': played }

  // Perangkat ini menyambung lagi: progres versi sekarang dipertahankan dan dikirim balik, tanpa reset.
  await page.reload()
  await toMap(page)
  await expect(page.getByRole('dialog', { name: 'Kurikulum atum diperbarui' })).toHaveCount(0)
  const kept = await localState(page)
  expect(kept.user.contentVersion).toBe(CURRICULUM_VERSION)
  expect(kept.user.stats.xpTotal).toBe(250)
  expect(kept.progress.lessons['paw-01:one']).toMatchObject(played)
  await expect
    .poll(() => server.tables.profiles.get(RINA.id)?.content_version)
    .toBe(CURRICULUM_VERSION)
  expect((server.tables.profiles.get(RINA.id)?.stats as { xpTotal: number }).xpTotal).toBe(250)
  expect(server.tables.progress.get(RINA.id)?.lessons).toMatchObject({ 'paw-01:one': played })
})

test('akun: kostum set lama dikembalikan jadi koban saat masuk lalu terkirim ke kolom closet', async ({
  page,
}) => {
  const server = await fakeSupabase(page, [RINA])
  // Kolom closet masih kosong (baris lama). Tahap 1 dan tahap 2 tamat: enam kostum set lama.
  seedProfile(server, RINA.id, 'Rina', CURRICULUM_VERSION, { closet: {} })
  server.seed('progress', {
    user_id: RINA.id,
    lessons: {},
    units: completedUnits(1, 2),
    placement: { kana: passedKana() },
    guest_lesson_used: false,
  })
  await start(page)
  await signInWithEmail(page, RINA.email, RINA.password)
  await toMap(page)

  const local = (await localState(page)).user
  expect(local.closet.migrated).toBe(4)
  // Hanya set eksklusif Kaligrafer Kana (retroaktif, kana akun ini lulus; b456ee7), bukan kostum set lama.
  expect(Object.keys(local.closet.owned)).toEqual(['kaligrafer-kana'])
  expect(local.closet.wear).toBeUndefined()
  expect(local.closet.bonus).toBe(900)
  expect('costume' in local).toBe(false)

  // Hasil migrasi dikirim balik ke akun tanpa menunggu perubahan lain.
  await expect
    .poll(() => (server.tables.profiles.get(RINA.id)?.closet as { migrated?: number })?.migrated)
    .toBe(4)
  const sent = server.tables.profiles.get(RINA.id)?.closet as {
    owned: Record<string, unknown>
    wear?: string
    bonus: number
    spent: number
  }
  expect(Object.keys(sent.owned)).toEqual(['kaligrafer-kana'])
  expect(sent.wear).toBeUndefined()
  expect(sent.bonus).toBe(900)
  expect(sent.spent).toBe(0)
  expect(server.tables.profiles.get(RINA.id)?.costume).toBeNull()
})

test('akun: lemari versi 2 (aksesori) diubah jadi satu set, dikembalikan penuh, lalu terkirim', async ({
  page,
}) => {
  const server = await fakeSupabase(page, [RINA])
  seedProfile(server, RINA.id, 'Rina', CURRICULUM_VERSION, {
    closet: {
      owned: {
        mahkota: { at: 5, price: 600, from: 'shop' },
        kabuto: { at: 6, price: 0, from: 'placement' },
      },
      wear: { head: 'mahkota' },
      spent: 600,
      bonus: 0,
      migrated: 2,
      seen: 1,
    },
  })
  server.seed('progress', {
    user_id: RINA.id,
    lessons: {},
    units: completedUnits(1, 2),
    placement: { kana: passedKana() },
    guest_lesson_used: false,
  })
  await start(page)
  await signInWithEmail(page, RINA.email, RINA.password)
  await toMap(page)

  const local = (await localState(page)).user
  expect(local.closet.migrated).toBe(4)
  // Set eksklusif Kaligrafer Kana diberikan retroaktif karena kana akun ini sudah lulus (b456ee7).
  expect(Object.keys(local.closet.owned).sort()).toEqual(['kaligrafer-kana', 'samurai'])
  expect(local.closet.wear).toBeUndefined()
  expect(local.closet.bonus).toBe(600)
  expect(local.closet.spent).toBe(600)
  await expect
    .poll(() => (server.tables.profiles.get(RINA.id)?.closet as { migrated?: number })?.migrated)
    .toBe(4)
  expect((server.tables.profiles.get(RINA.id)?.closet as { bonus: number }).bonus).toBe(600)
})

test('akun: lemari yang sudah ada di akun ditarik apa adanya dan tidak dimigrasi lagi', async ({
  page,
}) => {
  const server = await fakeSupabase(page, [RINA])
  const closet = {
    owned: { peri: { at: 5, price: 600, from: 'shop' } },
    wear: 'peri',
    spent: 600,
    bonus: 0,
    migrated: 3,
  }
  seedProfile(server, RINA.id, 'Rina', CURRICULUM_VERSION, { closet })
  server.seed('progress', {
    user_id: RINA.id,
    lessons: {},
    units: completedUnits(1, 2),
    placement: { kana: passedKana() },
    guest_lesson_used: false,
  })
  await start(page)
  await signInWithEmail(page, RINA.email, RINA.password)
  await toMap(page)

  // Lemari versi 3 naik ke versi 4: saldo XP dibekukan jadi legacy, bonus dan belanja tetap.
  const local = (await localState(page)).user
  const migrated = { ...closet, migrated: 4, legacy: local.stats.xpTotal, earned: 0, claims: {} }
  expect(local.closet).toMatchObject(migrated)
  await expect
    .poll(() => (server.tables.profiles.get(RINA.id)?.closet as { migrated?: number })?.migrated)
    .toBe(4)

  // Perubahan lain mengirim lemari yang sama, tanpa pengembalian.
  await page.goto('/pengaturan')
  await page.getByRole('radio', { name: 'Serius' }).click()
  await expect
    .poll(
      () => (server.tables.profiles.get(RINA.id)?.onboarding as { dailyGoal?: number })?.dailyGoal,
    )
    .toBe(4)
  expect(server.tables.profiles.get(RINA.id)?.closet).toMatchObject(migrated)
})

test('akun: sinkron mempertahankan kostum dari katalog lebih baru tanpa menghapusnya di server', async ({
  page,
}) => {
  const server = await fakeSupabase(page, [RINA])
  const futureA = { at: 2, price: 300, from: 'shop' }
  const futureB = { at: 3, price: 600, from: 'shop' }
  seedProfile(server, RINA.id, 'Rina', CURRICULUM_VERSION, {
    costume: null,
    closet: {
      owned: {
        ramen: { at: 1, price: 150, from: 'shop' },
        'kaligrafer-kana': { at: 1, price: 0, from: 'achievement' },
        'set-masa-depan': futureA,
      },
      wear: 'set-masa-depan',
      spent: 450,
      bonus: 0,
      legacy: 1200,
      earned: 0,
      claims: {},
      migrated: CLOSET_VERSION,
    },
  })
  await start(page)
  await signInWithEmail(page, RINA.email, RINA.password)
  await toMap(page)

  // State lokal hanya menyimpan set yang dikenal agar UI tidak mencoba merender set tak dikenal.
  const local = (await localState(page)).user
  expect(Object.keys(local.closet.owned).sort()).toEqual(['kaligrafer-kana', 'ramen'])
  expect(local.closet.wear).toBeUndefined()
  expect(local.closet.spent).toBe(450)

  // Simulasikan perangkat lebih baru membeli satu set tambahan saat tab ini sudah terbuka.
  const currentRow = server.tables.profiles.get(RINA.id)!
  const currentCloset = currentRow.closet as {
    owned: Record<string, unknown>
    wear?: string
    spent: number
  }
  expect(currentCloset.owned['set-masa-depan']).toEqual(futureA)
  expect(currentCloset.wear).toBe('set-masa-depan')
  server.seed('profiles', {
    ...currentRow,
    closet: {
      ...currentCloset,
      owned: { ...currentCloset.owned, 'set-batch-3': futureB },
      spent: 1050,
    },
  })

  await page.evaluate(() => window.dispatchEvent(new Event('online')))
  await expect.poll(async () => (await localState(page)).user.closet.spent).toBe(1050)

  // Perubahan pengaturan lokal memaksa upsert profil; kedua set tak dikenal dan `wear` tetap utuh.
  await page.evaluate(async () => {
    const path = '/src/services/local/progressService.ts'
    const { progressService } = await import(path)
    await progressService.updateSettings({ sfx: false })
  })
  await expect
    .poll(() => (server.tables.profiles.get(RINA.id)?.settings as { sfx?: boolean })?.sfx)
    .toBe(false)
  const afterSetting = server.tables.profiles.get(RINA.id)?.closet as {
    owned: Record<string, unknown>
    wear?: string
    spent: number
  }
  expect(afterSetting.owned['set-masa-depan']).toEqual(futureA)
  expect(afterSetting.owned['set-batch-3']).toEqual(futureB)
  expect(afterSetting.owned.ramen).toBeTruthy()
  expect(afterSetting.wear).toBe('set-masa-depan')
  expect(afterSetting.spent).toBe(1050)

  // Memakai set yang dikenal secara eksplisit mengganti `wear`, tetapi tetap menjaga kepemilikan set tak dikenal.
  await page.evaluate(async () => {
    const path = '/src/services/local/progressService.ts'
    const { progressService } = await import(path)
    await progressService.setWear('ramen')
  })
  await expect
    .poll(() => (server.tables.profiles.get(RINA.id)?.closet as { wear?: string })?.wear)
    .toBe('ramen')
  const afterWear = server.tables.profiles.get(RINA.id)?.closet as {
    owned: Record<string, unknown>
    wear?: string
    spent: number
  }
  expect(afterWear.owned['set-masa-depan']).toEqual(futureA)
  expect(afterWear.owned['set-batch-3']).toEqual(futureB)
  expect(afterWear.spent).toBe(1050)
})

test('akun: lupa kata sandi mengirim tautan, lalu sandi baru dipakai untuk masuk', async ({
  page,
}) => {
  const rina = { ...RINA }
  const server = await fakeSupabase(page, [rina])
  seedProfile(server, rina.id, 'Rina')
  await start(page)
  await page.goto('/masuk?mode=masuk')
  await button(page, 'Lupa kata sandi?').click()
  await expect(page.getByRole('heading', { name: 'Atur ulang kata sandi' })).toBeVisible()
  await page.getByLabel('Email').fill(rina.email)
  await button(page, 'Kirim tautan').click()
  // Pesannya sama untuk email terdaftar atau tidak.
  await expect(page.getByText(`Kalau ${rina.email} terdaftar`)).toBeVisible()
  expect(server.recoveries).toEqual([rina.email])

  // Tautan di email membuka /masuk/sandi-baru dengan sesi pemulihan.
  await page.goto('/mulai')
  await signInWithEmail(page, rina.email, RINA.password)
  await toMap(page)
  await page.goto('/masuk/sandi-baru')
  await page.getByLabel('Kata sandi baru').fill('pendek')
  await button(page, 'Simpan dan masuk').click()
  await expect(page.getByRole('alert').filter({ hasText: /minimal 8/i })).toBeVisible()
  await page.getByLabel('Kata sandi baru').fill('sandibaru123')
  await button(page, 'Simpan dan masuk').click()
  await toMap(page)
  expect(rina.password).toBe('sandibaru123')
})

test('akun: tautan sandi baru tanpa sesi meminta tautan baru', async ({ page }) => {
  await fakeSupabase(page, [{ ...RINA }])
  await start(page)
  await page.goto('/masuk/sandi-baru')
  await page.getByLabel('Kata sandi baru').fill('sandibaru123')
  await button(page, 'Simpan dan masuk').click()
  await expect(page.getByText(/Tautannya sudah kedaluwarsa/)).toBeVisible()
  await button(page, 'Minta tautan baru').click()
  await expect(page.getByRole('heading', { name: 'Atur ulang kata sandi' })).toBeVisible()
})

test('akun: admin bisa membuka pelajaran terkunci, memilih sesi, dan membuka obrolan unit mana pun', async ({
  page,
}) => {
  const server = await fakeSupabase(page, [RINA])
  seedProfile(server, RINA.id, 'Rina')
  server.seed('admins', { user_id: RINA.id })
  await start(page)
  await signInWithEmail(page, RINA.email, RINA.password)
  await toMap(page)
  expect((await localState(page)).auth).toMatchObject({ uid: RINA.id, admin: true })

  // Pelajaran 3 Unit 1 masih terkunci, tapi admin bisa membukanya dan memilih sesinya.
  await page
    .getByRole('button', { name: /^Pelajaran 3, .*, terkunci$/ })
    .first()
    .click()
  const sessions = page.getByRole('group', { name: 'Pilih sesi' })
  await sessions.getByRole('button', { name: 'Sesi 2' }).click()
  await expect(sessions.getByRole('button', { name: 'Sesi 2' })).toHaveAttribute(
    'aria-pressed',
    'true',
  )
  await page
    .getByRole('dialog')
    .getByRole('button', { name: /^Mulai/ })
    .click()
  // Peta Fukuoka kini peta Paw: jari ke-3 Paw 1 dengan sesi pilihan admin.
  await expect(page).toHaveURL(/\/pelajaran\/paw-01\?langkah=three&sesi=2/)

  // Pengaturan punya bagian Admin dengan obrolan tiap unit dan menu demo.
  await page.goto('/pengaturan')
  await expect(page.getByRole('heading', { name: 'Admin' })).toBeVisible()
  await expect(page.getByRole('heading', { name: 'Mode demo' })).toBeVisible()
  await button(page, 'Unit 3').first().click()
  await expect(page).toHaveURL(/\/ngobrol\?unit=f-u3/)
  await expect(
    page.getByRole('group', { name: 'Pilih balasanmu' }).or(page.getByLabel('Ketik balasanmu')),
  ).toBeVisible({ timeout: 10_000 })

  // Preset demo dari akun admin: menu admin tetap ada, datanya tidak dikirim, dan akun bisa dipulihkan.
  await page.goto('/pengaturan')
  const writes = server.writes.length
  await button(page, /^Pelajar aktif/).click()
  await toMap(page)
  await expect(page.getByText(/Kamu sedang memakai data demo/)).toBeVisible()
  // Simpul terkunci tetap bisa dibuka di data demo.
  await page
    .getByRole('button', { name: /^Pelajaran \d, .*, terkunci$/ })
    .first()
    .click()
  await expect(page.getByRole('group', { name: 'Pilih sesi' })).toBeVisible()
  await page.keyboard.press('Escape')
  await page.waitForTimeout(2000)
  expect(server.writes.length).toBe(writes)
  expect(server.tables.profiles.get(RINA.id)?.display_name).toBe('Rina')
  await page.getByRole('button', { name: 'Kembali ke akunku' }).click()
  await expect(page.getByText(/Kamu sedang memakai data demo/)).toHaveCount(0)
  await expect
    .poll(async () => (await localState(page)).auth)
    .toMatchObject({ uid: RINA.id, admin: true })
  expect((await localState(page)).user.displayName).toBe('Rina')
})

test('akun: admin ganti ke preset demo saat pull awal masih berjalan tidak menghilangkan progres belum terkirim', async ({
  page,
}) => {
  const server = await fakeSupabase(page, [RINA])
  // Peran admin dan isi akun hanya datang terpisah di server tanpa fungsi sinkron.
  server.withoutSyncFunctions()
  seedProfile(server, RINA.id, 'Rina')
  server.seed('admins', { user_id: RINA.id })
  await start(page)
  await signInWithEmail(page, RINA.email, RINA.password)
  await toMap(page)
  await expect
    .poll(async () => (await localState(page)).auth)
    .toMatchObject({ uid: RINA.id, admin: true })

  // Simulasikan progres offline yang belum terkirim dan `stripAdminFlags` saat tab baru dibuka.
  await page.evaluate((uid) => {
    const state = JSON.parse(localStorage.getItem('atum:v1')!)
    delete state.auth.admin
    state.progress.lessons['paw-01:one'] = {
      completedAt: Date.now(),
      bestAccuracy: 1,
      timesCompleted: 1,
      sessionsDone: 2,
    }
    localStorage.setItem('atum:v1', JSON.stringify(state))
    localStorage.setItem('atum:sync', JSON.stringify({ uid, dirty: true }))
  }, RINA.id)

  let releasePull!: () => void
  const pullHeld = new Promise<void>((resolve) => {
    releasePull = resolve
  })
  let heldOnce = false
  await page.route('**/rest/v1/profiles*', async (route) => {
    // Halaman lama masih menarik sekali saat ditutup; yang ditahan hanya tarikan halaman barunya.
    const fresh = page.url().endsWith('/pengaturan')
    if (!heldOnce && fresh && route.request().method() === 'GET') {
      heldOnce = true
      await pullHeld
    }
    await route.fallback()
  })

  await page.goto('/pengaturan')
  // `isAdmin` selesai lebih dulu sehingga Mode demo sudah muncul saat `profiles` GET masih tertahan.
  await expect(page.getByRole('heading', { name: 'Mode demo' })).toBeVisible()
  await expect.poll(() => heldOnce).toBe(true)

  await button(page, /^Pelajar aktif/).click()
  await expect.poll(async () => (await localState(page)).demo.preset).toBe(true)

  // Perangkat lain mengunggah pelajaran baru setelah pembacaan progress awal (sebelum backup).
  server.seed('progress', {
    user_id: RINA.id,
    lessons: {
      'paw-02:one': {
        completedAt: Date.now(),
        bestAccuracy: 1,
        timesCompleted: 1,
        sessionsDone: 1,
      },
    },
    units: {},
    placement: { kana: passedKana() },
    guest_lesson_used: false,
  })

  releasePull()
  await expect
    .poll(() => {
      const row = server.tables.progress.get(RINA.id) as
        { lessons?: Record<string, unknown> } | undefined
      return Boolean(row?.lessons?.['paw-01:one']) && Boolean(row?.lessons?.['paw-02:one'])
    })
    .toBe(true)

  // Mode demo yang baru dipilih tidak ikut tertimpa oleh pull lama, dan akun bisa dipulihkan utuh.
  expect((await localState(page)).demo.preset).toBe(true)
  await toMap(page)
  await page.getByRole('button', { name: 'Kembali ke akunku' }).click()
  await expect
    .poll(async () => Boolean((await localState(page)).progress.lessons['paw-01:one']))
    .toBe(true)
})

test('akun: admin di data demo yang masuk lagi ke akunnya mendapat progres akunnya kembali', async ({
  page,
}) => {
  const server = await fakeSupabase(page, [RINA])
  seedProfile(server, RINA.id, 'Rina')
  server.seed('admins', { user_id: RINA.id })
  await start(page)
  await signInWithEmail(page, RINA.email, RINA.password)
  await toMap(page)

  // Preset pengguna baru membuka layar sambutan tanpa akun; admin masuk lagi lewat "Aku sudah punya akun".
  await page.goto('/pengaturan')
  await button(page, /^Pengguna baru/).click()
  await expect(page).toHaveURL(/\/mulai/)
  await signInWithEmail(page, RINA.email, RINA.password)
  await toMap(page)
  await expect(page.getByText(/Kamu sedang memakai data demo/)).toHaveCount(0)
  const state = await localState(page)
  expect(state.auth).toMatchObject({ uid: RINA.id, admin: true })
  expect(state.user.displayName).toBe('Rina')
  expect(state.demo.admin).toBeUndefined()
})

test('akun: pengguna yang masuk lagi dari preset demo tamu tidak membawa saldo dan kana demo ke akunnya', async ({
  page,
}) => {
  const server = await fakeSupabase(page, [RINA])
  seedProfile(server, RINA.id, 'Rina', CURRICULUM_VERSION, { closet: emptyCloset(CLOSET_VERSION) })
  await start(page)
  await signInWithEmail(page, RINA.email, RINA.password)
  await toMap(page)

  // Preset tamu punya saldo koban dari XP dan bukti kana; itu data demo, bukan progres tamu sungguhan.
  await page.goto('/pengaturan')
  await button(page, /^Tamu setelah sesi pertama/).click()
  // Pindah ke halaman masuk tanpa memuat ulang, seperti dari tombol di aplikasi.
  await page.evaluate(() => {
    history.pushState(null, '', '/masuk?mode=masuk')
    dispatchEvent(new PopStateEvent('popstate'))
  })
  await page.getByLabel('Email').fill(RINA.email)
  await page.getByLabel('Kata sandi', { exact: true }).fill(RINA.password)
  await page.locator('form').getByRole('button', { name: 'Masuk', exact: true }).click()
  await expect(page).toHaveURL(/\/belajar$/)
  const state = await localState(page)
  expect(state.auth).toMatchObject({ status: 'linked', uid: RINA.id })
  expect(state.user.closet.legacy).toBe(0)
  expect(state.progress.kana).toEqual(passedKana())
  expect((server.tables.profiles.get(RINA.id)?.closet as { legacy?: number }).legacy).toBe(0)
  expect(server.tables.progress.get(RINA.id)?.placement).toEqual({ kana: passedKana() })
})

test('akun: admin melihat angka retensi di Pengaturan', async ({ page }) => {
  const server = await fakeSupabase(page, [RINA])
  seedProfile(server, RINA.id, 'Rina')
  server.seed('admins', { user_id: RINA.id })
  await start(page)
  await signInWithEmail(page, RINA.email, RINA.password)
  await toMap(page)

  await page.goto('/pengaturan')
  await button(page, 'Lihat angka retensi').click()
  const table = page.getByRole('table', { name: '50 akun' })
  await expect(table.getByRole('row', { name: /Hari ke-1 16 \/ 49 33%/ })).toBeVisible()
  await expect(table.getByRole('row', { name: /Hari ke-30 0 \/ 0 –/ })).toBeVisible()
  await expect(
    page.getByText('Aktif: 12 hari ini, 39 dalam 7 hari, 45 dalam 30 hari.'),
  ).toBeVisible()
})

test('akun: melaporkan soal tidak mengganggu soal yang sedang dikerjakan', async ({ page }) => {
  const server = await fakeSupabase(page, [RINA])
  seedProfile(server, RINA.id, 'Rina')
  await start(page)
  await signInWithEmail(page, RINA.email, RINA.password)
  await toMap(page)

  await page.goto('/pelajaran/f-u1-l2')
  // Sesi dibuka dengan kartu huruf baru; lanjut ke soal dulu sebelum melapor.
  await expect(page.getByText(/^Huruf baru/)).toBeVisible()
  await button(page, 'Oke, sudah kenal').click()
  await passMemoryHint(page)
  const flag = button(page, 'Laporkan soal')
  await expect(flag).toBeVisible()
  const progress = page.getByRole('progressbar')
  const before = await progress.getAttribute('aria-valuenow')

  await flag.click()
  const sheet = page.getByRole('dialog', { name: 'Ada yang salah di soal ini?' })
  await expect(sheet.getByRole('button', { name: 'Kirim laporan' })).toBeDisabled()
  await sheet.getByRole('button', { name: 'Terjemahan aneh' }).click()
  await sheet.getByLabel('Catatan (boleh kosong)').fill('Kalimatnya kaku')
  await sheet.getByRole('button', { name: 'Kirim laporan' }).click()
  await expect(sheet.getByRole('status')).toContainText('laporanmu sudah masuk')

  expect(server.reports).toHaveLength(1)
  expect(server.reports[0]).toMatchObject({
    user_id: RINA.id,
    kind: 'translation',
    note: 'Kalimatnya kaku',
    locale: 'id',
    context: '/pelajaran/f-u1-l2',
  })
  expect(String(server.reports[0]?.question_id).length).toBeGreaterThan(0)

  // Soal dan bilah kemajuan tetap seperti semula.
  await sheet.getByRole('button', { name: 'Tutup' }).first().click()
  await expect(progress).toHaveAttribute('aria-valuenow', before ?? '0')
})

/** Seperti akun pemilik: hanya sesi pertama jari 1 Paw 1 yang tersimpan. */
function seedEarlyPaw(server: Awaited<ReturnType<typeof fakeSupabase>>) {
  server.seed('progress', {
    user_id: RINA.id,
    lessons: {
      'paw-01:one': {
        completedAt: null,
        bestAccuracy: 0.8,
        timesCompleted: 0,
        sessionsDone: 1,
        xpEarned: 10,
      },
    },
    units: {},
    placement: { kana: passedKana() },
    guest_lesson_used: false,
  })
}

const LATER_PAWS = [paw05, paw26, paw52].map(({ id, title }) => ({ id, title: title.id }))

for (const viewport of [
  { width: 375, height: 660 },
  { width: 1280, height: 800 },
])
  test(`akun: admin membuka Paw mana pun dan soalnya milik Paw itu, bukan Paw 1 — ${viewport.width}`, async ({
    page,
  }) => {
    await page.setViewportSize(viewport)
    const server = await fakeSupabase(page, [RINA])
    seedProfile(server, RINA.id, 'Rina')
    seedEarlyPaw(server)
    server.seed('admins', { user_id: RINA.id })
    await start(page)
    await signInWithEmail(page, RINA.email, RINA.password)
    await toMap(page)
    for (const paw of LATER_PAWS) {
      await page.goto(`/pelajaran/${paw.id}?langkah=one`)
      await expect(page.getByText(paw.title, { exact: true })).toBeVisible()
      await expect(page.getByText(/^Selesaikan telapak/)).toHaveCount(0)
      await expect(page).toHaveURL(new RegExp(`/pelajaran/${paw.id}\\?langkah=one$`))
    }
    // Langkah yang dipilih tanpa sesi dimulai dari langkah itu, bukan dari jari pertama yang belum selesai.
    await page.goto(`/pelajaran/${paw26.id}?langkah=one`)
    const first = await page.locator('body').innerText()
    await page.goto(`/pelajaran/${paw26.id}?langkah=three`)
    await expect(page.getByText(paw26.title.id, { exact: true })).toBeVisible()
    await expect.poll(() => page.locator('body').innerText()).not.toBe(first)

    // Dari peta: jari terkunci Paw mana pun langsung diputar, tanpa layar kunci.
    await page.goto('/belajar')
    await page
      .getByRole('button', { name: /^Pelajaran 2, .*, terkunci$/ })
      .last()
      .click()
    await page
      .getByRole('dialog')
      .getByRole('button', { name: /^Mulai/ })
      .click()
    await expect(page).toHaveURL(/\/pelajaran\/paw-\d+\?langkah=two&sesi=1$/)
    expect(page.url()).not.toMatch(/paw-01\?/)
    await expect(page.getByText(/^Selesaikan telapak/)).toHaveCount(0)
    await expect(page.getByRole('progressbar').first()).toBeVisible()
  })

test('akun: pengguna biasa yang membuka Paw terkunci tetap diminta menyelesaikan Paw sebelumnya', async ({
  page,
}) => {
  const server = await fakeSupabase(page, [RINA])
  seedProfile(server, RINA.id, 'Rina')
  seedEarlyPaw(server)
  await start(page)
  await signInWithEmail(page, RINA.email, RINA.password)
  await toMap(page)
  await page.goto(`/pelajaran/${paw26.id}?langkah=one`)
  await expect(page.getByText(/^Selesaikan telapak/)).toBeVisible()
  await page.goto('/pelajaran/paw-02')
  await expect(page.getByText(/^Selesaikan telapak/)).toBeVisible()
})

test('akun: pengguna biasa tetap melihat pelajaran terkunci dan tidak punya menu admin', async ({
  page,
}) => {
  const server = await fakeSupabase(page, [RINA])
  seedProfile(server, RINA.id, 'Rina')
  await start(page)
  await signInWithEmail(page, RINA.email, RINA.password)
  await toMap(page)
  expect((await localState(page)).auth.admin).toBe(false)
  await page
    .getByRole('button', { name: /^Pelajaran 3, .*, terkunci$/ })
    .first()
    .click()
  await expect(page.getByText('Selesaikan pelajaran sebelumnya dulu')).toBeVisible()
  await page.goto('/pengaturan')
  await expect(page.getByRole('heading', { name: 'Admin' })).toHaveCount(0)
})

test('akun: penolakan sesaat tepat setelah masuk dicoba lagi, jadi masuk tetap berhasil', async ({
  page,
}) => {
  const server = await fakeSupabase(page, [RINA])
  seedProfile(server, RINA.id, 'Rina')
  server.rejectNextRead('srs')
  await start(page)
  await signInWithEmail(page, RINA.email, RINA.password)
  await toMap(page)
  expect((await localState(page)).auth).toMatchObject({ status: 'linked', uid: RINA.id })
})

test('akun: progres dari kurikulum lama diulang dari awal dan dikirim lagi', async ({ page }) => {
  const server = await fakeSupabase(page, [RINA])
  seedProfile(server, RINA.id, 'Rina', RESET_BEFORE_VERSION - 1)
  await start(page)
  await signInWithEmail(page, RINA.email, RINA.password)
  // Rilis N5: versi lama diulang total, kucing tetap, onboarding diisi lagi.
  await expect(page).toHaveURL(/\/onboarding/)
  const notice = page.getByRole('dialog', { name: 'Kurikulum atum diperbarui' })
  await expect(notice).toBeVisible()
  const pulled = await localState(page)
  expect(pulled.user).toMatchObject({
    displayName: 'Rina',
    onboarding: null,
    mascot: 'miko',
    contentVersion: CURRICULUM_VERSION,
  })
  expect(pulled.user.stats.xpTotal).toBe(0)
  expect(pulled.progress.lessons).toEqual({})
  expect(pulled.progress.placement).toBeNull()
  expect(pulled.srs.items).toEqual({})
  await expect
    .poll(() => server.tables.profiles.get(RINA.id)?.content_version)
    .toBe(CURRICULUM_VERSION)
  const profile = server.tables.profiles.get(RINA.id)!
  expect(profile.costume).toBeNull()
  expect(profile.mascot).toBe('miko')
  expect((profile.stats as { xpTotal: number }).xpTotal).toBe(0)
  expect(profile.onboarding).toBeNull()
  await notice.getByRole('button', { name: 'Mulai lagi' }).click()
  await expect(notice).toBeHidden()

  // Perangkat lain yang masih menyimpan data versi lama (belum terkirim) tidak bisa mengembalikannya ke akun:
  // datanya di-reset saat dimuat, sebelum dikirim.
  const legacy = accountState('migrated')
  legacy.auth = { status: 'linked', provider: 'email', uid: RINA.id }
  legacy.user!.contentVersion = RESET_BEFORE_VERSION - 1
  legacy.user!.stats.xpTotal = 4200
  await page.evaluate(
    ([state, uid]) => {
      localStorage.setItem('atum:v1', JSON.stringify(state))
      localStorage.setItem('atum:sync', JSON.stringify({ uid, dirty: true }))
    },
    [legacy, RINA.id] as const,
  )
  await page.reload()
  await expect(page.getByRole('dialog', { name: 'Kurikulum atum diperbarui' })).toBeVisible()
  await expect
    .poll(() => (server.tables.profiles.get(RINA.id)?.stats as { xpTotal?: number })?.xpTotal)
    .toBe(0)
  expect(server.tables.profiles.get(RINA.id)?.content_version).toBe(CURRICULUM_VERSION)
  expect(server.tables.progress.get(RINA.id)?.lessons).toEqual({})
})

test('akun: masuk dengan Google mengunggah progres tamu ke akun baru', async ({ page }) => {
  const server = await fakeSupabase(page, [BAYU])
  await start(page)
  await button(page, 'Mulai belajar').click()
  // Sapaan, lalu pilihan bahasa (bahasa Indonesia sudah terpilih).
  await button(page, 'Lanjut').click()
  await button(page, 'Lanjut').click()
  await button(page, 'Lewati').click()
  await page.getByRole('radio', { name: /^Lincah/ }).click()
  await button(page, /^Adopsi /).click()
  await page.goto('/masuk?mode=masuk&dari=%2Fpengaturan')
  await expect(page.getByText(/Progres tersimpan di akunmu/)).toBeVisible()
  await button(page, 'Masuk dengan Google').click()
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
    // Google selalu menampilkan pilihan akun, tidak langsung memakai akun terakhir di browser.
    prompt: 'select_account',
  })
  expect(asked?.searchParams.get('nonce')).toMatch(/^[0-9a-f]{64}$/)
  expect(page.url()).not.toContain('id_token')
  const linked = await localState(page)
  expect(linked.auth).toMatchObject({ status: 'linked', provider: 'google', uid: BAYU.id })
  expect(linked.user).toMatchObject({ displayName: 'Bayu', mascot: 'ace' })
  await expect.poll(() => server.tables.profiles.get(BAYU.id)?.mascot).toBe('ace')
  expect(server.tables.srs.has(BAYU.id)).toBe(true)
  // Hafalan kata berkanji ikut dikirim di kolom kanji.
  await expect.poll(() => server.tables.srs.get(BAYU.id)?.kanji).toEqual({})
})

const DIAN = {
  id: '33333333-3333-4333-8333-333333333333',
  email: 'dian@gmail.com',
  provider: 'google' as const,
  name: 'Dian',
}

// Kejadian produksi 3 Desember 2026: masuk Google akun A lalu, tanpa keluar, masuk Google akun B. Sinkron masih
// tersambung ke A, jadi baris A dikirim dengan token B (403) dan masuk B gagal ("Belum bisa masuk").
test('akun: ganti akun Google tanpa keluar tidak gagal dan tidak mencampur progres dua akun', async ({
  page,
}) => {
  const server = await fakeSupabase(page, [BAYU, DIAN])
  seedProfile(server, BAYU.id, 'Bayu')
  seedProfile(server, DIAN.id, 'Dian', CURRICULUM_VERSION, {
    stats: { xpTotal: 900, lessonsCompleted: 12, streakCurrent: 5, streakLongest: 5 },
  })
  server.seed('progress', {
    user_id: DIAN.id,
    lessons: {},
    units: completedUnits(1),
    placement: { kana: passedKana() },
    guest_lesson_used: false,
  })
  await start(page)
  server.chooseGoogle(BAYU.id)
  await page.goto('/masuk?mode=masuk')
  await button(page, 'Masuk dengan Google').click()
  await expect.poll(async () => (await localState(page))?.auth?.uid).toBe(BAYU.id)
  await toMap(page)

  // Perubahan akun A yang belum sempat terkirim saat akun B masuk.
  await page.goto('/pengaturan')
  await page.getByRole('radio', { name: 'Serius' }).click()
  // Jaringan lambat: sambungan ulang akun A saat halaman kembali dari Google masih berjalan ketika akun B masuk.
  server.setLatency(800)
  server.chooseGoogle(DIAN.id)
  await page.goto('/masuk?mode=masuk')
  await button(page, 'Masuk dengan Google').click()

  await expect(page.getByText('Belum bisa masuk')).toHaveCount(0)
  await expect.poll(async () => (await localState(page))?.auth?.uid).toBe(DIAN.id)
  await expect(page).not.toHaveURL(/onboarding|kenalan/)
  const linked = await localState(page)
  // Akun B yang sudah punya progres tidak dianggap kosong dan tidak tertimpa data akun A.
  expect(linked.user).toMatchObject({ displayName: 'Dian', email: DIAN.email })
  expect(linked.user.stats.xpTotal).toBe(900)
  expect(linked.progress.units).toMatchObject(completedUnits(1))
  await page.waitForTimeout(2500)
  expect(server.denied).toEqual([])
  expect(server.tables.profiles.get(DIAN.id)?.display_name).toBe('Dian')
  expect((server.tables.profiles.get(DIAN.id)?.stats as { xpTotal: number }).xpTotal).toBe(900)
  expect(server.tables.profiles.get(BAYU.id)?.display_name).toBe('Bayu')
  expect((server.tables.progress.get(BAYU.id)?.units as object) ?? {}).toEqual({})
})

// Laporan pemilik 3 Desember 2026: masuk Google dari layar Sambutan berakhir di akun lain (akun terakhir di browser).
// Google kini selalu menampilkan pilihan akun, dan sesi lama yang masih tersimpan tidak boleh menang atas akun pilihan.
test('akun: masuk Google dari Sambutan berakhir di akun yang dipilih, walau sesi akun lain masih tersimpan', async ({
  page,
}) => {
  const server = await fakeSupabase(page, [BAYU, DIAN])
  seedProfile(server, BAYU.id, 'Bayu')
  seedProfile(server, DIAN.id, 'Dian', CURRICULUM_VERSION, {
    stats: { xpTotal: 900, lessonsCompleted: 12, streakCurrent: 5, streakLongest: 5 },
  })
  await start(page)
  server.chooseGoogle(BAYU.id)
  await page.goto('/masuk?mode=masuk')
  await button(page, 'Masuk dengan Google').click()
  await expect.poll(async () => (await localState(page))?.auth?.uid).toBe(BAYU.id)
  // Data aplikasi hilang (misalnya dibersihkan), tapi sesi Supabase akun Bayu masih tersimpan di browser.
  await page.evaluate(() => {
    for (const key of Object.keys(localStorage))
      if (key.startsWith('atum:')) localStorage.removeItem(key)
    localStorage.setItem('atum:lang', 'id')
  })
  server.setLatency(800)
  server.chooseGoogle(DIAN.id)
  await page.goto('/mulai')
  await button(page, 'Aku sudah punya akun').click()
  await button(page, 'Masuk dengan Google').click()
  await expect.poll(async () => (await localState(page))?.auth?.uid).toBe(DIAN.id)
  const asked = server.google.at(-1)
  expect(asked?.searchParams.get('prompt')).toBe('select_account')
  const linked = await localState(page)
  expect(linked.user).toMatchObject({ displayName: 'Dian', email: DIAN.email })
  expect(linked.user.stats.xpTotal).toBe(900)
  await page.waitForTimeout(2500)
  expect(server.denied).toEqual([])
  expect(server.tables.profiles.get(BAYU.id)?.display_name).toBe('Bayu')
})

test('akun: ganti ke akun Google baru tanpa keluar mulai dari awal, tanpa membawa progres akun lama', async ({
  page,
}) => {
  const server = await fakeSupabase(page, [BAYU, DIAN])
  seedProfile(server, BAYU.id, 'Bayu')
  await start(page)
  server.chooseGoogle(BAYU.id)
  await page.goto('/masuk?mode=masuk')
  await button(page, 'Masuk dengan Google').click()
  await expect.poll(async () => (await localState(page))?.auth?.uid).toBe(BAYU.id)
  await toMap(page)
  server.setLatency(800)
  server.chooseGoogle(DIAN.id)
  await page.goto('/masuk?mode=masuk')
  await button(page, 'Masuk dengan Google').click()
  await expect.poll(async () => (await localState(page))?.auth?.uid).toBe(DIAN.id)
  const linked = await localState(page)
  expect(linked.user.displayName).toBe('Dian')
  expect(linked.user.stats.xpTotal).toBe(0)
  await expect.poll(() => server.tables.profiles.get(DIAN.id)?.display_name).toBe('Dian')
  expect((server.tables.profiles.get(DIAN.id)?.stats as { xpTotal: number }).xpTotal).toBe(0)
  expect(server.denied).toEqual([])
})

test('akun: ganti akun email tanpa keluar mengirim perubahan akun lama ke akunnya sendiri', async ({
  page,
}) => {
  const TONO = {
    ...RINA,
    id: '44444444-4444-4444-8444-444444444444',
    email: 'tono@contoh.com',
    name: 'Tono',
  }
  const server = await fakeSupabase(page, [RINA, TONO])
  seedProfile(server, RINA.id, 'Rina')
  seedProfile(server, TONO.id, 'Tono')
  await start(page)
  await signInWithEmail(page, RINA.email, RINA.password)
  await toMap(page)
  await page.goto('/pengaturan')
  await page.getByRole('radio', { name: 'Serius' }).click()
  server.setLatency(800)
  await page.goto('/masuk?mode=masuk')
  await page.getByLabel('Email').fill(TONO.email)
  await page.getByLabel('Kata sandi', { exact: true }).fill(TONO.password)
  await page.locator('form').getByRole('button', { name: 'Masuk', exact: true }).click()
  await expect.poll(async () => (await localState(page))?.auth?.uid).toBe(TONO.id)
  // Perubahan Rina terkirim ke akun Rina dengan token Rina sebelum Tono masuk.
  await expect
    .poll(
      () => (server.tables.profiles.get(RINA.id)?.onboarding as { dailyGoal?: number })?.dailyGoal,
    )
    .toBe(4)
  expect(
    (server.tables.profiles.get(TONO.id)?.onboarding as { dailyGoal?: number })?.dailyGoal,
  ).toBe(2)
  await page.waitForTimeout(2500)
  expect(server.denied).toEqual([])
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
  await button(page, 'Masuk dengan Google').click()
  await expect(page.getByRole('alert')).toHaveText(/dibatalkan/)
  expect(page.url()).not.toContain('#')

  reply = () => 'id_token=palsu&state=bukan-punyaku'
  await button(page, 'Coba lagi').click()
  await button(page, 'Masuk dengan Google').click()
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

// Buku Paw tidak dijaga RequireUser: akun yang belum kenalan tetap lewat kenalan walau ada ?dari=.
test('akun: akun baru dengan tujuan kembali tetap mulai dari kenalan', async ({ page }) => {
  await fakeSupabase(page, [RINA])
  await start(page)
  await page.goto(`/masuk?mode=masuk&dari=${encodeURIComponent('/buku-paw')}`)
  await page.getByLabel('Email').fill(RINA.email)
  await page.getByLabel('Kata sandi', { exact: true }).fill(RINA.password)
  await page.locator('form').getByRole('button', { name: 'Masuk', exact: true }).click()
  await expect(page).toHaveURL(/\/kenalan/)
  // Tautan konfirmasi email dengan sesi yang sama juga berakhir di kenalan, bukan di Buku Paw.
  await page.goto(`/masuk/lanjut?dari=${encodeURIComponent('/buku-paw')}`)
  await expect(page).toHaveURL(/\/kenalan/)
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
  await toMap(page)
  await page.goto('/pengaturan')
  await button(page, 'Hapus akun').click()
  await button(page, 'Hapus permanen').click()
  await expect(page).toHaveURL(/\/mulai/)
  expect(server.tables.profiles.has(RINA.id)).toBe(false)
  expect((await localState(page)).auth.status).toBe('signedOut')
})

test('akun: tautan konfirmasi daftar lewat email kembali ke halaman asal', async ({ page }) => {
  await fakeSupabase(page, [])
  let redirect = ''
  await page.route('**/auth/v1/signup**', (route) => {
    redirect = new URL(route.request().url()).searchParams.get('redirect_to') ?? ''
    // Tanpa sesi: Supabase menunggu konfirmasi email.
    return route.fulfill({
      status: 200,
      headers: { 'Access-Control-Allow-Origin': '*' },
      contentType: 'application/json',
      body: JSON.stringify({
        id: 'baru',
        aud: 'authenticated',
        email: 'baru@contoh.id',
        identities: [{ id: 'baru', provider: 'email' }],
      }),
    })
  })
  await start(page)
  await page.goto(`/masuk?mode=daftar&dari=${encodeURIComponent('/ujian-jlpt/n5')}`)
  await button(page, 'Pakai email saja').click()
  await page.getByLabel('Nama').fill('Baru')
  await page.getByLabel('Email').fill('baru@contoh.id')
  await page.getByLabel('Kata sandi', { exact: true }).fill('sandibaru123')
  await button(page, 'Buat akun').click()
  await expect(page.getByText('Cek emailmu')).toBeVisible()
  expect(new URL(redirect).searchParams.get('dari')).toBe('/ujian-jlpt/n5')
})

test('akun: galat callback otp_expired dan error_code lain tidak salah tampil sebagai batal Google', async ({
  page,
}) => {
  await fakeSupabase(page, [])
  await page.goto(
    '/masuk/lanjut?dari=%2Fbelajar&error=access_denied&error_code=otp_expired&error_description=Email+link+is+invalid+or+has+expired',
  )
  await expect(page.getByRole('alert')).toHaveText(/sudah terpakai atau kedaluwarsa/)
  await expect(page.getByRole('alert')).not.toContainText(/Google|dibatalkan/)

  await page.goto('/masuk/lanjut#error=access_denied&error_code=otp_expired')
  await expect(page.getByRole('alert')).toHaveText(/sudah terpakai atau kedaluwarsa/)

  await page.goto('/masuk/lanjut?error=access_denied&error_code=signup_disabled')
  await expect(page.getByRole('alert')).toHaveText(/Ada yang tidak beres/)
  await expect(page.getByRole('alert')).not.toContainText(/Google|dibatalkan/)

  await page.goto('/masuk/lanjut?error=access_denied')
  await expect(page.getByRole('alert')).toHaveText(/dibatalkan/)
})

const ROUTE_CORS = {
  'access-control-allow-origin': '*',
  'access-control-allow-headers': '*',
  'access-control-allow-methods': 'GET, POST, OPTIONS',
}

function fulfillJson(route: Route, status: number, body: unknown) {
  if (route.request().method() === 'OPTIONS')
    return route.fulfill({ status: 204, headers: ROUTE_CORS })
  return route.fulfill({
    status,
    headers: ROUTE_CORS,
    contentType: 'application/json',
    body: JSON.stringify(body),
  })
}

async function expectFitsViewport(page: Page) {
  await expectNoHorizontalScroll(page)
  const [scrollHeight, height] = await page.evaluate(() => [
    document.documentElement.scrollHeight,
    window.innerHeight,
  ])
  expect(scrollHeight).toBeLessThanOrEqual(height)
}

const LOGIN_COPY = {
  id: {
    googleDaftar: 'Daftar dengan Google',
    googleMasuk: 'Masuk dengan Google',
    googleHint: 'Langsung aktif, tanpa cek email.',
    emailToggle: 'Pakai email saja',
    tabSignUp: 'Daftar',
    tabSignIn: 'Masuk',
    name: 'Nama',
    email: 'Email',
    password: 'Kata sandi',
    submitSignUp: 'Buat akun',
    forgot: 'Lupa kata sandi?',
    sent: 'Cek emailmu',
    trySignIn: 'Coba masuk',
    full: 'Daftar pakai email lagi penuh hari ini, pakai Google dulu ya.',
    reset: 'Kuota dibuka lagi pukul 07.00 WIB.',
    sendFailed: 'Gagal mengirim email konfirmasi sekarang, pakai Google dulu ya.',
    guest: 'Coba dulu sebagai tamu',
    inAppHint: 'Safari atau Chrome',
  },
  en: {
    googleDaftar: 'Sign up with Google',
    googleMasuk: 'Sign in with Google',
    googleHint: 'Instant access, no confirmation email.',
    emailToggle: 'Use email instead',
    tabSignUp: 'Sign up',
    tabSignIn: 'Sign in',
    name: 'Name',
    email: 'Email',
    password: 'Password',
    submitSignUp: 'Create account',
    forgot: 'Forgot password?',
    sent: 'Check your email',
    trySignIn: 'Try signing in',
    full: 'Email sign-ups are full for today. Use Google for now.',
    reset: 'Opens again at 00:00 UTC.',
    sendFailed: 'Could not send the confirmation email right now. Use Google instead.',
    guest: 'Try as a guest first',
    inAppHint: 'Safari or Chrome',
  },
} as const

for (const lang of ['id', 'en'] as const) {
  test.describe(`layar masuk dan rem kuota (${lang})`, () => {
    test.use({ defaultLang: lang, viewport: { width: 375, height: 660 } })
    const copy = LOGIN_COPY[lang]
    const shots = process.env.LOGIN_SHOTS

    test('normal: Google utama, form daftar dilipat, dan pas di 375x660', async ({ page }) => {
      await fakeSupabase(page, [])
      const quotaCheck = page.waitForResponse('**/rest/v1/rpc/email_signup_open**')
      await page.goto('/masuk')
      await quotaCheck

      const tabs = page.getByRole('radiogroup')
      const google = button(page, copy.googleDaftar)
      const toggle = button(page, copy.emailToggle)
      await expect(tabs).toBeVisible()
      await expect(google).toBeVisible()
      await expect(page.getByText(copy.googleHint, { exact: true })).toBeVisible()
      await expect(toggle).toBeVisible()
      const tabsBox = await tabs.boundingBox()
      const googleBox = await google.boundingBox()
      const toggleBox = await toggle.boundingBox()
      expect(tabsBox!.y).toBeLessThan(googleBox!.y)
      expect(googleBox!.y).toBeLessThan(toggleBox!.y)

      await expect(page.getByLabel(copy.name)).toHaveCount(0)
      await expect(button(page, copy.guest)).toHaveCount(0)
      await expect(page.getByText(copy.inAppHint)).toHaveCount(0)
      await expectFitsViewport(page)
      if (shots) await page.screenshot({ path: join(shots, `login-normal-${lang}.png`) })

      await toggle.click()
      await expect(page.getByLabel(copy.name)).toBeVisible()
      await expect(page.getByLabel(copy.email)).toBeVisible()
      await expect(page.getByLabel(copy.password, { exact: true })).toBeVisible()
      await expect(button(page, copy.submitSignUp)).toBeVisible()
      await expectFitsViewport(page)
      if (shots) await page.screenshot({ path: join(shots, `login-expanded-${lang}.png`) })

      await page.getByRole('radio', { name: copy.tabSignIn, exact: true }).click()
      await expect(button(page, copy.googleMasuk)).toBeVisible()
      await expect(page.getByText(copy.googleHint, { exact: true })).toHaveCount(0)
      await expect(page.getByLabel(copy.name)).toHaveCount(0)
      await expect(button(page, copy.forgot)).toBeVisible()
      await expectNoHorizontalScroll(page)
    })

    test('rem aktif: tombol daftar email disembunyikan, tampilkan pesan dan tautan tamu', async ({
      page,
    }) => {
      await fakeSupabase(page, [])
      await page.route('**/rest/v1/rpc/email_signup_open**', (route) =>
        fulfillJson(route, 200, false),
      )
      await page.goto('/masuk?mode=daftar')

      const status = page.getByRole('status')
      await expect(status).toContainText(copy.full)
      await expect(status).toContainText(copy.reset)
      await expect(button(page, copy.emailToggle)).toHaveCount(0)
      await expect(page.getByLabel(copy.name)).toHaveCount(0)
      await expect(button(page, copy.googleDaftar)).toBeVisible()
      await expect(button(page, copy.guest)).toBeVisible()
      await expectFitsViewport(page)
      if (shots) await page.screenshot({ path: join(shots, `login-brake-${lang}.png`) })
    })

    test('gagal kirim email: tampilkan peringatan dan tawarkan Google tanpa Cek emailmu', async ({
      page,
    }) => {
      await fakeSupabase(page, [])
      await page.route('**/auth/v1/signup**', (route) =>
        fulfillJson(route, 500, {
          code: 'unexpected_failure',
          error_code: 'unexpected_failure',
          msg: 'Error sending confirmation mail',
        }),
      )
      await page.goto('/masuk?mode=daftar')
      await button(page, copy.emailToggle).click()
      await page.getByLabel(copy.name).fill('Nadia')
      await page.getByLabel(copy.email).fill('nadia@contoh.id')
      await page.getByLabel(copy.password, { exact: true }).fill('sandikuat123')
      await button(page, copy.submitSignUp).click()

      await expect(page.getByText(copy.sent)).toHaveCount(0)
      await expect(page.getByRole('alert')).toContainText(copy.sendFailed)
      await expect(button(page, copy.emailToggle)).toHaveCount(0)
      await expect(page.getByLabel(copy.name)).toHaveCount(0)
      await expect(button(page, copy.googleDaftar)).toBeVisible()
      await expect(button(page, copy.guest)).toBeVisible()
      await expectFitsViewport(page)
      if (shots) await page.screenshot({ path: join(shots, `login-failed-${lang}.png`) })
    })

    // Email yang sudah punya akun tidak dikirimi tautan; layarnya sama dengan akun baru dan memberi jalan masuk.
    test('email yang sudah punya akun: layar cek email memberi jalan masuk', async ({
      page,
    }, testInfo) => {
      const email = 'bayu.pembelajar.setia@gmail.com'
      await fakeSupabase(page, [])
      await page.route('**/auth/v1/signup**', (route) =>
        fulfillJson(route, 200, { id: 'lama', aud: 'authenticated', email, identities: [] }),
      )
      await page.goto('/masuk?mode=daftar')
      await button(page, copy.emailToggle).click()
      await page.getByLabel(copy.name).fill('Bayu')
      await page.getByLabel(copy.email).fill(email)
      await page.getByLabel(copy.password, { exact: true }).fill('sandibaru123')
      await button(page, copy.submitSignUp).click()

      await expect(page.getByRole('heading', { name: copy.sent })).toBeVisible()
      await expectFitsViewport(page)
      await page.screenshot({ path: testInfo.outputPath(`cek-email-${lang}.png`) })
      await button(page, copy.trySignIn).click()
      await expect(button(page, copy.googleMasuk)).toBeVisible()
      await expect(page.getByLabel(copy.email)).toHaveValue(email)
    })
  })
}

test('akun: rem kuota hanya tampilkan tautan tamu saat signedOut dan mode Masuk tetap jalan', async ({
  page,
}) => {
  await page.setViewportSize({ width: 375, height: 660 })
  const server = await fakeSupabase(page, [RINA])
  seedProfile(server, RINA.id, RINA.name)
  await page.route('**/rest/v1/rpc/email_signup_open**', (route) => fulfillJson(route, 200, false))

  await start(page)
  await page.goto('/masuk?mode=daftar')
  await expect(page.getByRole('status')).toContainText(LOGIN_COPY.id.full)
  await button(page, LOGIN_COPY.id.guest).click()
  await expect(page).toHaveURL(/\/kenalan/)
  expect((await localState(page))?.auth.status).toBe('guest')

  // Saat sudah tamu (mis. dari Profil), tautan tamu tidak ditampilkan lagi agar tidak membingungkan.
  await page.goto('/masuk?mode=daftar')
  await expect(page.getByRole('status')).toContainText(LOGIN_COPY.id.full)
  await expect(button(page, LOGIN_COPY.id.guest)).toHaveCount(0)

  // Mode Masuk dengan sandi tetap terbuka dan berfungsi.
  await page.getByRole('radio', { name: 'Masuk', exact: true }).click()
  await expect(page.getByRole('status')).toHaveCount(0)
  await page.getByLabel('Email').fill(RINA.email)
  await page.getByLabel('Kata sandi', { exact: true }).fill(RINA.password)
  await page.locator('form').getByRole('button', { name: 'Masuk', exact: true }).click()
  await toMap(page)
})

test('akun: RPC email_signup_open gagal atau offline tetap terbuka (fail open)', async ({
  page,
}) => {
  await page.setViewportSize({ width: 375, height: 660 })
  await fakeSupabase(page, [])
  await page.route('**/rest/v1/rpc/email_signup_open**', (route) =>
    fulfillJson(route, 500, { message: 'boom' }),
  )
  const failed500 = page.waitForResponse('**/rest/v1/rpc/email_signup_open**')
  await page.goto('/masuk?mode=daftar')
  await failed500
  await expect(button(page, LOGIN_COPY.id.emailToggle)).toBeVisible()
  await expect(page.getByRole('status')).toHaveCount(0)

  await page.unroute('**/rest/v1/rpc/email_signup_open**')
  await page.route('**/rest/v1/rpc/email_signup_open**', (route) => route.abort('failed'))
  await page.goto('/masuk?mode=daftar')
  await expect(button(page, LOGIN_COPY.id.emailToggle)).toBeVisible()
  await expect(page.getByRole('status')).toHaveCount(0)
})

test('akun: kuota dicek ulang saat kirim jika penuh setelah halaman dibuka', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 660 })
  await fakeSupabase(page, [])
  let open = true
  let signupCalls = 0
  await page.route('**/rest/v1/rpc/email_signup_open**', (route) => fulfillJson(route, 200, open))
  await page.route('**/auth/v1/signup**', (route) => {
    signupCalls += 1
    return fulfillJson(route, 200, {})
  })

  await page.goto('/masuk?mode=daftar')
  await button(page, LOGIN_COPY.id.emailToggle).click()
  await page.getByLabel('Nama').fill('Nadia')
  await page.getByLabel('Email').fill('nadia@contoh.id')
  await page.getByLabel('Kata sandi', { exact: true }).fill('sandikuat123')

  open = false
  await button(page, 'Buat akun').click()
  await expect(page.getByRole('status')).toContainText(LOGIN_COPY.id.full)
  await expect(page.getByRole('status')).toContainText(LOGIN_COPY.id.reset)
  expect(signupCalls).toBe(0)
})

test('akun: batas kirim 429 saat daftar memicu rem dan reset sandi tetap samarkan galat SMTP', async ({
  page,
}) => {
  await page.setViewportSize({ width: 375, height: 660 })
  await fakeSupabase(page, [RINA])
  await page.route('**/auth/v1/signup**', (route) =>
    fulfillJson(route, 429, {
      code: 'over_email_send_rate_limit',
      error_code: 'over_email_send_rate_limit',
      msg: 'Email rate limit exceeded',
    }),
  )
  await page.goto('/masuk?mode=daftar')
  await button(page, LOGIN_COPY.id.emailToggle).click()
  await page.getByLabel('Nama').fill('Sari')
  await page.getByLabel('Email').fill('sari@contoh.id')
  await page.getByLabel('Kata sandi', { exact: true }).fill('sandikuat123')
  await button(page, 'Buat akun').click()
  await expect(page.getByText('Cek emailmu')).toHaveCount(0)
  await expect(page.getByRole('alert')).toContainText(LOGIN_COPY.id.sendFailed)

  // Saat SMTP gagal pada reset sandi, respons tetap sama dengan email tak terdaftar agar akun tidak bisa ditebak.
  await page.route('**/auth/v1/recover**', (route) =>
    fulfillJson(route, 500, {
      code: 'unexpected_failure',
      error_code: 'unexpected_failure',
      msg: 'Error sending recovery mail',
    }),
  )
  await page.getByRole('radio', { name: 'Masuk', exact: true }).click()
  await button(page, 'Lupa kata sandi?').click()
  await page.getByLabel('Email').fill(RINA.email)
  await button(page, 'Kirim tautan').click()
  await expect(page.getByText('Cek emailmu')).toBeVisible()
  await expect(page.getByRole('alert')).toHaveCount(0)
})

test('akun: browser dalam aplikasi TikTok menampilkan petunjuk buka di browser utama', async ({
  browser,
}) => {
  const context = await browser.newContext({
    baseURL: 'http://localhost:5198',
    viewport: { width: 375, height: 660 },
    userAgent:
      'Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 Mobile/15E148 musical_ly_36.0.0',
  })
  await context.addInitScript(() => localStorage.setItem('atum:lang', 'id'))
  const page = await context.newPage()
  try {
    await fakeSupabase(page, [])
    await page.goto('/masuk?mode=daftar')
    await expect(page.getByText(/Safari atau Chrome/)).toBeVisible()
    await expectFitsViewport(page)
  } finally {
    await context.close()
  }
})
