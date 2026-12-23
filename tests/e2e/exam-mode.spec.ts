import { expect, test, type Page } from './base.ts'
import { expectNoHorizontalScroll } from './helpers.ts'
import { CURRICULUM_VERSION } from '../../src/domain/progressModel.ts'
import { CLOSET_VERSION, emptyCloset } from '../../src/domain/closet.ts'
import {
  nextSimulationRun,
  simulationSections,
  simulationSectionsForSet,
  type SimulationContent,
} from '../../src/domain/examMode.ts'
import simN5Json from '../../content/simulasi-n5.json' with { type: 'json' }
import simN4Json from '../../content/simulasi-n4.json' with { type: 'json' }
import simN3Json from '../../content/simulasi-n3.json' with { type: 'json' }
import simN2Json from '../../content/simulasi-n2.json' with { type: 'json' }
import { fakeSupabase } from './fakeSupabase.ts'
import { passedKana } from './accounts.ts'

// Mode ujian (docs/Rancangan_Ujian_atum.md bagian 2a dan 6): segmen Ulangan | Ujian, contoh soal, dan simulasi N5
// bagian 1. Admin membuka simulasi, pengguna biasa melihatnya terkunci dengan progres Paw.
test.use({ baseURL: 'http://localhost:5198' })

const RINA = {
  id: '11111111-1111-4111-8111-111111111111',
  email: 'rina@contoh.com',
  password: 'rahasia123',
  provider: 'email' as const,
  name: 'Rina',
}

type Server = Awaited<ReturnType<typeof fakeSupabase>>

function seed(server: Server, admin: boolean) {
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

async function signIn(page: Page, admin: boolean) {
  const server = await fakeSupabase(page, [RINA])
  seed(server, admin)
  await page.goto('/mulai')
  await page.getByRole('button', { name: 'Aku sudah punya akun', exact: true }).click()
  await page.getByLabel('Email').fill(RINA.email)
  await page.getByLabel('Kata sandi', { exact: true }).fill(RINA.password)
  await page.locator('form').getByRole('button', { name: 'Masuk', exact: true }).click()
  await page.waitForURL((url) => !url.pathname.startsWith('/masuk') && url.pathname !== '/mulai')
  return server
}

async function openExamSegment(page: Page) {
  await page.goto('/ulangan')
  await page.getByRole('radio', { name: 'Ujian' }).click()
}

async function fitsWithoutScroll(page: Page) {
  const { scroll, client } = await page.evaluate(() => ({
    scroll: document.documentElement.scrollHeight,
    client: document.documentElement.clientHeight,
  }))
  expect(scroll, 'layar satu langkah harus muat tanpa gulir').toBeLessThanOrEqual(client + 1)
}

/** Nomor soal: tombol di atas (HP) atau judul panel kanan (desktop). */
const atQuestion = (page: Page, current: number, total: number) =>
  expect(
    page.getByText(`Soal ${current}/${total}`, { exact: true }).filter({ visible: true }).first(),
  ).toBeVisible()

/** Tidak ada furigana, romaji, atau petunjuk ketuk di soal ujian. */
async function noAids(page: Page) {
  await expect(page.locator('main ruby, main rt')).toHaveCount(0)
  const japanese = await page.locator('main [lang="ja"]').allInnerTexts()
  expect(japanese.join('')).not.toMatch(/[A-Za-z]/)
}

for (const viewport of [
  { width: 375, height: 660 },
  { width: 1280, height: 800 },
]) {
  test(`ujian: pengguna biasa melihat simulasi terkunci dan bisa mencoba contoh soal — ${viewport.width}`, async ({
    page,
  }) => {
    await page.setViewportSize(viewport)
    await signIn(page, false)
    await openExamSegment(page)

    // Segmen diingat di perangkat ini.
    await page.reload()
    await expect(page.getByRole('radio', { name: 'Ujian' })).toHaveAttribute('aria-checked', 'true')

    // Simulasi JLPT: N5, N4, dan N3 terkunci dengan progres Paw; contoh soal terbuka untuk semua level.
    await page.getByRole('button', { name: 'Simulasi N5' }).click()
    await expect(page).toHaveURL(/\/ujian\/jlpt\?level=N5$/)
    await expect(page.getByText('Selesaikan Paw N5 dulu (0/48)')).toBeVisible()
    await expect(page.getByRole('button', { name: 'Mulai simulasi' })).toHaveCount(0)
    await page.getByRole('radio', { name: 'N4' }).click()
    await expect(page.getByText('Selesaikan Paw N4 dulu (0/48)')).toBeVisible()
    await expect(page.getByText('Simulasi N4 segera hadir.')).toHaveCount(0)
    await expect(page.getByRole('button', { name: 'Mulai simulasi' })).toHaveCount(0)
    await expect(page.getByRole('button', { name: 'Coba contoh soal' })).toBeVisible()
    await page.getByRole('radio', { name: 'N3' }).click()
    await expect(page.getByText('Selesaikan Paw N3 dulu (0/72)')).toBeVisible()
    await expect(page.getByText('Simulasi N3 segera hadir.')).toHaveCount(0)
    await expect(page.getByRole('button', { name: 'Mulai simulasi' })).toHaveCount(0)
    await expect(page.getByRole('button', { name: 'Coba contoh soal' })).toBeVisible()
    await page.getByRole('radio', { name: 'N5' }).click()

    // Simulasi resmi baru terbuka setelah Paw levelnya tuntas; contoh soal N4 dan N3 terbuka.
    for (const path of ['/ujian/simulasi-n5', '/ujian/simulasi-n4', '/ujian/simulasi-n3']) {
      await page.goto(path)
      await expect(page).toHaveURL(/\/ujian\/jlpt$/)
    }
    for (const path of ['/ujian/contoh-n4', '/ujian/contoh-n3']) {
      await page.goto(path)
      await expect(page).toHaveURL(new RegExp(`${path}$`))
      await expect(page.getByRole('heading', { name: 'Contoh soal' })).toBeVisible()
    }
    await page.goto('/ujian/jlpt')

    await page.getByRole('button', { name: 'Coba contoh soal' }).click()
    await expect(page.getByRole('heading', { name: 'Contoh soal' })).toBeVisible()
    await fitsWithoutScroll(page)
    await page.getByRole('button', { name: 'Mulai', exact: true }).click()

    await atQuestion(page, 1, 5)
    await fitsWithoutScroll(page)
    await noAids(page)
    // Jawaban tersimpan saat dipilih, tanpa benar atau salah.
    const first = page.getByRole('group').getByRole('button').first()
    await first.click()
    await expect(first).toHaveAttribute('aria-pressed', 'true')
    await expect(
      page.getByText('Jawaban tersimpan. Benar atau salahnya muncul di akhir.'),
    ).toBeVisible()
    await expect(page.getByText(/^Benar$|^Salah$/)).toHaveCount(0)

    await page.getByRole('button', { name: 'Tandai soal 1' }).click()
    await page.getByRole('button', { name: 'Berikutnya' }).click()
    await atQuestion(page, 2, 5)
    await page.getByRole('button', { name: 'Sebelumnya' }).click()
    await expect(first).toHaveAttribute('aria-pressed', 'true')

    // Daftar soal: lembar bawah di HP, panel kanan di desktop.
    if (viewport.width < 1024) {
      await page.getByRole('button', { name: /^Soal 1 dari 5/ }).click()
      const sheet = page.getByRole('dialog', { name: 'Daftar soal' })
      await expect(sheet.getByText('1 dijawab, 4 belum, 1 ditandai')).toBeVisible()
      await sheet.getByRole('button', { name: 'Soal 5, Belum' }).click()
    } else {
      const panel = page.getByRole('complementary', { name: 'Daftar soal' })
      await expect(panel.getByText('1 dijawab, 4 belum, 1 ditandai')).toBeVisible()
      await panel.getByRole('button', { name: 'Soal 5, Belum' }).click()
    }
    await atQuestion(page, 5, 5)
    await page.getByRole('button', { name: 'Cek bagian' }).first().click()

    await expect(page.getByRole('heading', { name: 'Cek sebelum selesai' })).toBeVisible()
    await expect(page.getByText('4 belum dijawab')).toBeVisible()
    await fitsWithoutScroll(page)
    await page.getByRole('button', { name: 'Selesai', exact: true }).click()

    await expect(page.getByRole('heading', { name: 'Hasil contoh soal' })).toBeVisible()
    await expect(page.getByText(/dilewati/).first()).toBeVisible()
    await page.getByRole('button', { name: 'Selesai', exact: true }).click()
    await expect(page).toHaveURL(/\/ujian\/jlpt$/)
  })

  test(`ujian: admin mengerjakan simulasi N5 bagian 1 dan 2 tanpa bantuan — ${viewport.width}`, async ({
    page,
  }) => {
    await page.setViewportSize(viewport)
    const server = await signIn(page, true)
    await openExamSegment(page)
    await page.getByRole('button', { name: 'Simulasi N5' }).click()
    await page.getByRole('button', { name: 'Mulai simulasi' }).click()

    await expect(page.getByRole('heading', { name: 'Kosakata dan huruf' })).toBeVisible()
    await expect(page.getByText('13 soal, 10 menit')).toBeVisible()
    await fitsWithoutScroll(page)
    await page.getByRole('button', { name: 'Mulai bagian 1' }).click()

    await expect(page.getByRole('timer')).toHaveText(/^(10:00|09:5\d)$/)
    // Bilah kemajuan berupa jejak paw: hanya menghitung yang dijawab, tanpa benar atau salah.
    await expect(page.getByRole('progressbar', { name: 'Kemajuan bagian' })).toHaveAttribute(
      'aria-valuenow',
      '0',
    )
    for (let index = 0; index < 13; index += 1) {
      await atQuestion(page, index + 1, 13)
      await fitsWithoutScroll(page)
      await noAids(page)
      if (index < 10) await page.getByRole('group').getByRole('button').first().click()
      await page
        .getByRole('button', { name: index === 12 ? 'Cek bagian' : 'Berikutnya' })
        .first()
        .click()
    }
    await expect(page.getByText('3 belum dijawab')).toBeVisible()
    await page.getByRole('button', { name: 'Selesaikan bagian' }).click()
    // Jeda antarbagian (UX ujian): kucing meregang dan bagian berikutnya, tanpa skor.
    await expect(page.getByRole('heading', { name: 'Bagian 1 beres!' })).toBeVisible()
    await fitsWithoutScroll(page)
    await page.getByRole('button', { name: 'Lanjut', exact: true }).click()

    // Bagian 2 Tata bahasa dan membaca (Rancangan Ujian bagian 2): 20 soal, 20 menit, dengan teks bacaan.
    await expect(page.getByRole('heading', { name: 'Tata bahasa dan membaca' })).toBeVisible()
    await expect(page.getByText('20 soal, 20 menit')).toBeVisible()
    await fitsWithoutScroll(page)
    await page.getByRole('button', { name: 'Mulai bagian 2' }).click()
    await expect(page.getByRole('timer')).toHaveText(/^(20:00|19:5\d)$/)
    for (let index = 0; index < 20; index += 1) {
      await atQuestion(page, index + 1, 20)
      await fitsWithoutScroll(page)
      await noAids(page)
      await page.getByRole('group').getByRole('button').first().click()
      await page
        .getByRole('button', { name: index === 19 ? 'Cek bagian' : 'Berikutnya' })
        .first()
        .click()
    }
    await expect(page.getByRole('heading', { name: 'Semua soal sudah dijawab' })).toBeVisible()
    await page.getByRole('button', { name: 'Selesaikan bagian' }).click()
    // Jeda antarbagian (UX ujian): kucing meregang dan bagian berikutnya, tanpa skor.
    await expect(page.getByRole('heading', { name: 'Bagian 2 beres!' })).toBeVisible()
    await fitsWithoutScroll(page)
    await page.getByRole('button', { name: 'Lanjut', exact: true }).click()

    // Bagian 3 Mendengar (Rancangan Ujian bagian 2a): rekaman diputar sekali, maju saja tanpa tandai dan tanpa
    // kembali, dan "Nggak tahu, lanjut" melewati soal.
    await expect(page.getByRole('heading', { name: 'Mendengar' })).toBeVisible()
    await expect(page.getByText('13 soal, 10 menit')).toBeVisible()
    await fitsWithoutScroll(page)
    await page.getByRole('button', { name: 'Mulai bagian 3' }).click()
    await expect(page.getByRole('timer')).toHaveText(/^(10:00|09:5\d)$/)
    for (let index = 0; index < 13; index += 1) {
      await expect(page.getByText(`Soal ${index + 1}/13`).first()).toBeVisible()
      await fitsWithoutScroll(page)
      await noAids(page)
      await expect(page.getByRole('status').filter({ hasText: /Rekaman/ })).toBeVisible()
      await expect(page.getByRole('button', { name: 'Sebelumnya' })).toHaveCount(0)
      await expect(page.getByRole('button', { name: /^Tandai soal/ })).toHaveCount(0)
      if (index % 4 === 3) {
        await page.getByRole('button', { name: 'Nggak tahu, lanjut' }).click()
        continue
      }
      const next = page.getByRole('button', {
        name: index === 12 ? 'Selesaikan bagian' : 'Berikutnya',
      })
      await expect(next).toBeDisabled()
      await page.getByRole('group').getByRole('button').first().click()
      await next.click()
    }

    await expect(page.getByRole('heading', { name: 'Hasil simulasi N5' })).toBeVisible()
    await expect(page.getByText(/^\d+\/13$/)).toHaveCount(2)
    await expect(page.getByText(/^\d+\/20$/)).toBeVisible()
    await expect(page.getByText('Perlu diulang')).toBeVisible()
    await page.getByRole('button', { name: 'Lihat soal' }).click()
    await expect(page.getByText('Dilewati').first()).toBeVisible()

    // Ketiga bagian ada, jadi percobaan resmi tersimpan di riwayat (sebelumnya simulasi belum menyimpan progres).
    await expect
      .poll(() => {
        const units = server.tables.progress.get(RINA.id)?.units as
          Record<string, { attempts?: { official: boolean; set: string }[] }> | undefined
        return units?.['jlpt-n5']?.attempts?.map(({ official, set }) => ({ official, set }))
      })
      .toEqual([{ official: true, set: 'a' }])
    await page.getByRole('button', { name: 'Selesai', exact: true }).click()
    await expect(page.getByText('Percobaan sebelumnya')).toBeVisible()
    // Percobaan resmi berikutnya berjeda 24 jam (atau sudah lulus): tombolnya jadi latihan.
    await expect(page.getByRole('button', { name: 'Mulai latihan' })).toBeVisible()
  })

  test(`ujian: admin mengerjakan simulasi N4 dari awal sampai hasil — ${viewport.width}`, async ({
    page,
  }) => {
    await page.setViewportSize(viewport)
    const server = await signIn(page, true)
    // Level yang dipilih di tab Ujian ikut terbawa.
    await page.goto('/ulangan?bagian=ujian')
    await page.getByRole('radio', { name: 'N4' }).click()
    await page.getByRole('button', { name: 'Simulasi N4' }).click()
    await expect(page.getByRole('heading', { name: 'Simulasi N4' })).toBeVisible()
    await expect(page.getByText('52 menit, 3 bagian, tanpa petunjuk')).toBeVisible()
    await page.getByRole('button', { name: 'Mulai simulasi' }).click()

    const parts = [
      { title: 'Kosakata dan huruf', count: 15, minutes: 12 },
      { title: 'Tata bahasa dan membaca', count: 20, minutes: 25 },
      { title: 'Mendengar', count: 13, minutes: 15 },
    ]
    for (const [part, { title, count, minutes }] of parts.entries()) {
      await expect(page.getByRole('heading', { name: title })).toBeVisible()
      await expect(page.getByText(`${count} soal, ${minutes} menit`)).toBeVisible()
      await page.getByRole('button', { name: `Mulai bagian ${part + 1}` }).click()
      for (let index = 0; index < count; index += 1) {
        await atQuestion(page, index + 1, count)
        await fitsWithoutScroll(page)
        await noAids(page)
        const last = index === count - 1
        if (title === 'Mendengar') {
          await page.getByRole('button', { name: 'Nggak tahu, lanjut' }).click()
          continue
        }
        await page.getByRole('group').getByRole('button').first().click()
        await page
          .getByRole('button', { name: last ? 'Cek bagian' : 'Berikutnya' })
          .first()
          .click()
      }
      if (title === 'Mendengar') break
      await page.getByRole('button', { name: 'Selesaikan bagian' }).click()
      await page.getByRole('button', { name: 'Lanjut', exact: true }).click()
    }

    await expect(page.getByRole('heading', { name: 'Hasil simulasi N4' })).toBeVisible()
    await expect
      .poll(() => {
        const units = server.tables.progress.get(RINA.id)?.units as
          Record<string, { attempts?: { official: boolean }[] }> | undefined
        return [units?.['jlpt-n4']?.attempts?.length, units?.['jlpt-n5']?.attempts?.length]
      })
      .toEqual([1, undefined])
  })
}

test('ujian: waktu habis menutup bagian dan soal yang belum dijawab dihitung', async ({ page }) => {
  await page.clock.install()
  await signIn(page, true)
  await page.goto('/ujian/simulasi-n5')
  await page.getByRole('button', { name: 'Mulai bagian 1' }).click()
  await page.getByRole('group').getByRole('button').first().click()
  await page.clock.fastForward(10 * 60_000 + 2000)
  // Bagian 1 ditutup sendiri dan bagian 2 dibuka dengan pemberitahuan waktu habis.
  await expect(page.getByRole('heading', { name: 'Bagian 1 beres!' })).toBeVisible()
  await expect(page.getByText('Waktu habis. Bagian ini ditutup.')).toBeVisible()
  await page.getByRole('button', { name: 'Lanjut', exact: true }).click()
  await expect(page.getByRole('heading', { name: 'Tata bahasa dan membaca' })).toBeVisible()
  await page.getByRole('button', { name: 'Mulai bagian 2' }).click()
  await expect(page.getByRole('timer')).toBeVisible()
  await page.clock.fastForward(20 * 60_000 + 2000)
  await page.getByRole('button', { name: 'Lanjut', exact: true }).click()
  await expect(page.getByRole('heading', { name: 'Mendengar' })).toBeVisible()
  await page.getByRole('button', { name: 'Mulai bagian 3' }).click()
  await expect(page.getByRole('timer')).toBeVisible()
  await page.clock.fastForward(10 * 60_000 + 2000)
  await expect(page.getByRole('heading', { name: 'Hasil simulasi N5' })).toBeVisible()
  await expect(page.getByText('0/20', { exact: true })).toBeVisible()
  await expect(page.getByText(/dilewati/).first()).toBeVisible()
  await expect(page.locator('[data-feed-note="exam"]')).toHaveCount(0)
})

test('ujian: lulus simulasi JLPT N5 menampilkan kartu dukungan Feed Atum yang sopan', async ({
  page,
}) => {
  await page.setViewportSize({ width: 375, height: 660 })
  await signIn(page, true)
  const sections = simulationSections(simN5Json as unknown as SimulationContent, 0)
  await page.goto('/ujian/simulasi-n5')

  for (const [partIndex, section] of sections.entries()) {
    await page.getByRole('button', { name: `Mulai bagian ${partIndex + 1}` }).click()
    for (let index = 0; index < section.questions.length; index += 1) {
      const q = section.questions[index]!
      const last = index === section.questions.length - 1
      await page.getByRole('group').getByRole('button').nth(q.answer).click()
      if (section.id === 'mendengar') {
        await page.getByRole('button', { name: last ? 'Selesaikan bagian' : 'Berikutnya' }).click()
      } else {
        await page
          .getByRole('button', { name: last ? 'Cek bagian' : 'Berikutnya' })
          .first()
          .click()
      }
    }
    if (section.id !== 'mendengar') {
      await page.getByRole('button', { name: 'Selesaikan bagian' }).click()
      await page.getByRole('button', { name: 'Lanjut', exact: true }).click()
    }
  }

  await expect(page.getByRole('heading', { name: 'Hasil simulasi N5' })).toBeVisible()
  await expect(page.getByText('Lulus', { exact: true })).toBeVisible()
  const supportCard = page.locator('[data-feed-note="exam"]')
  await expect(supportCard).toBeVisible()
  await expectNoHorizontalScroll(page)
  await supportCard.getByRole('button', { name: 'Feed Atum', exact: true }).click()
  await expect(page).toHaveURL('/feed-atum')
})

test('simulasi multi-set: 3 set per level, rotasi melewati batas 20, dan acak soal jaga blok bacaan', () => {
  const sims = [
    { label: 'N5', data: simN5Json as unknown as SimulationContent, total: 46 },
    { label: 'N4', data: simN4Json as unknown as SimulationContent, total: 48 },
    { label: 'N3', data: simN3Json as unknown as SimulationContent, total: 48 },
    { label: 'N2', data: simN2Json as unknown as SimulationContent, total: 48 },
  ]
  for (const { data, total } of sims) {
    expect(data.sets.map((s) => s.id)).toEqual(['a', 'b', 'c'])
    for (let attempt = 0; attempt < 3; attempt += 1) {
      const sections = simulationSections(data, attempt)
      const count = sections.reduce((sum, s) => sum + s.questions.length, 0)
      expect(count).toBe(total)
      // Setiap jenis tetap kontigu dan setiap blok passage tetap utuh serta berurutan.
      for (const section of sections) {
        const seenKinds = new Set<string>()
        let prevKind = ''
        for (const q of section.questions) {
          if (q.kind !== prevKind) {
            expect(seenKinds.has(q.kind)).toBe(false)
            seenKinds.add(q.kind)
            prevKind = q.kind
          }
        }
        const seenPassages = new Set<string>()
        let prevPassage: string | undefined
        for (const q of section.questions) {
          if (q.passage !== prevPassage) {
            if (q.passage) {
              expect(seenPassages.has(q.passage)).toBe(false)
              seenPassages.add(q.passage)
            }
            prevPassage = q.passage
          }
        }
        const paragraf = section.questions.filter((q) => q.kind === 'paragraf')
        if (paragraf.length)
          expect(paragraf.map((q) => q.text)).toEqual(['（１）', '（２）', '（３）', '（４）'])
      }
    }
    // Deterministik untuk percobaan sama, dan urutan soal bergeser saat kembali ke set A (attempt 0 vs 3).
    const ids = (attempt: number) =>
      simulationSections(data, attempt).flatMap((s) => s.questions.map((q) => q.id))
    expect(ids(0)).toEqual(ids(0))
    expect(ids(0)).not.toEqual(ids(3))
  }

  // Rotasi tetap bergerak saat riwayat mencapai batas 20 percobaan.
  const n5 = sims[0]!.data
  expect(nextSimulationRun(n5.sets, [])).toMatchObject({ set: { id: 'a' }, seed: 0 })
  expect(nextSimulationRun(n5.sets, [{ at: 1, set: 'a' }]).set?.id).toBe('b')
  expect(
    nextSimulationRun(n5.sets, [
      { at: 1, set: 'a' },
      { at: 2, set: 'b' },
    ]).set?.id,
  ).toBe('c')
  const capped = Array.from({ length: 20 }, (_, i) => ({
    at: 1000 + i,
    set: ['a', 'b', 'c'][i % 3]!,
  }))
  const run1 = nextSimulationRun(n5.sets, capped)
  expect(run1.set?.id).toBe('c')
  const cappedNext = [...capped.slice(1), { at: 2000, set: 'c' }]
  const run2 = nextSimulationRun(n5.sets, cappedNext)
  expect(run2.set?.id).toBe('a')
  expect(run1.seed).not.toBe(run2.seed)
  expect(simulationSectionsForSet(n5, run2.set!, run2.seed).length).toBe(3)
})
