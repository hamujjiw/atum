import { expect, test, type Page } from './base.ts'
import items from '../../content/items.json' with { type: 'json' }
import stages from '../../content/stages.json' with { type: 'json' }
import { accountState, seedAccount, seedVerifiedKana } from './accounts.ts'
import {
  applyPreset,
  DONT_KNOW,
  expectNoHorizontalScroll,
  freshStart,
  playUntil,
  summaryNext,
  settled,
  type Answerer,
  toMap,
} from './helpers.ts'

const button = (page: Page, name: string | RegExp) =>
  page.getByRole('button', { name, exact: typeof name === 'string' })

/** Tab di bar bawah. Nama tab bisa diikuti keterangan lencana, misalnya jumlah ulangan. */
const tab = (page: Page, name: string) =>
  page.getByRole('navigation').getByRole('link', { name: new RegExp(`^${name}`) })

/** Tautkan akun preset tamu di localStorage lalu muat ulang agar sesi tidak terhenti di kunci 1 sesi tamu. */
async function linkAccount(page: Page) {
  await page.evaluate(() => {
    const state = JSON.parse(localStorage.getItem('atum:v1') ?? '{}')
    state.auth = { status: 'linked', provider: 'email' }
    localStorage.setItem('atum:v1', JSON.stringify(state))
  })
  await page.reload()
}

/** Kosongkan SRS lain agar latihan kanji langsung membuka soal tulis dari ingatan untuk 人. */
async function seedKanjiTraceOnly(page: Page) {
  await page.evaluate(async () => {
    const path = '/src/services/local/contentService.ts'
    const { itemsById } = await import(/* @vite-ignore */ path)
    const words = (itemsById['kanji:人']?.words ?? []) as { jp: string }[]
    const state = JSON.parse(localStorage.getItem('atum:v1') ?? '{}')
    state.srs.items = { 'kanji:人': { lvl: 5, due: 0, ok: 4, ng: 0, last: 0 } }
    state.srs.words = {}
    state.srs.kanji = Object.fromEntries(
      words
        .filter((word) => word.jp !== '人')
        .map((word) => [`kanjiword:${word.jp}`, { lvl: 5, due: 0, ok: 4, ng: 0, last: 0 }]),
    )
    localStorage.setItem('atum:v1', JSON.stringify(state))
  })
}

async function onboard(page: Page, kana: RegExp) {
  await freshStart(page)
  await button(page, 'Mulai belajar').click()
  // Pilihan bahasa (bahasa Indonesia sudah terpilih).
  await button(page, 'Lanjut').click()
  await button(page, /^Adopsi /).click()
  await page.getByRole('radio', { name: /Budaya/ }).click()
  await button(page, 'Lanjut').click()
  await page.getByRole('radio', { name: /Normal/ }).click()
  await button(page, 'Lanjut').click()
  await page.getByRole('radio', { name: kana }).click()
  await button(page, 'Lanjut').click()
  await expect(page.getByRole('heading', { name: 'Rute belajarmu' })).toBeVisible()
  await button(page, 'Lanjut').click()
}

async function beginPlacement(page: Page) {
  await onboard(page, /^Hiragana$/)
  await seedVerifiedKana(page)
  await page.goto('/tes')
  await expect(page).toHaveURL(/\/tes$/)
  await expect(page.getByRole('heading', { name: 'Tes Fukuoka' })).toBeVisible()
}

/** Answers come from the live Paw city bank, not the legacy unit checkpoints. */
async function cityAnswers(page: Page, city: string, missFrom = Infinity): Promise<Answerer> {
  const answers = (await page.evaluate(async (city) => {
    const path = '/src/screens/lesson/pawExam.ts'
    const { pawExams } = await import(/* @vite-ignore */ path)
    const ids: Record<string, string> = {
      fukuoka: 'paw-fukuoka-ujian',
      hiroshima: 'paw-hiroshima-ujian',
      okayama: 'paw-okayama-ujian',
      osaka: 'paw-osaka-ujian',
    }
    const exam = pawExams[ids[city]!]
    return exam.questions.map((q: { answer: string }) => q.answer)
  }, city)) as string[]
  let index = 0
  return async () => (index >= missFrom ? (index++, DONT_KNOW) : answers[index++]!)
}

test('pengguna baru: pelajaran pertama, ringkasan, lalu ajakan login', async ({ page }) => {
  await onboard(page, /Belum sama sekali/)
  await expect(page).toHaveURL(/\/kana$/)
  await seedVerifiedKana(page)
  await button(page, 'Mulai dari dasar N5').click()
  await expect(page).toHaveURL(/\/pelajaran\/paw-01$/)
  await page.goto('/pelajaran/f-u1-l1')
  await expect(page).toHaveURL(/\/pelajaran\/f-u1-l1/)
  // Sesi pertama dibuka dengan kartu huruf baru (huruf selalu di awal sesi): Fukuoka mulai dari sapaan, dengan romaji.
  await expect(page.getByText(/(Kata|Huruf) baru/).first()).toBeVisible()
  await playUntil(page, /Siap tanpa bantuan/)
  await button(page, 'Lanjut').click()
  await expect(page.getByText('Tanpa bantuan')).toBeVisible()
  await expect(page.locator('rt')).toHaveCount(0)
  await playUntil(page, /Pelajaran selesai|Nilai sempurna/)
  await summaryNext(page)
  await button(page, 'Lanjut').click()
  await expect(page.getByRole('heading', { name: 'Simpan progresmu' })).toBeVisible()
  await button(page, 'Nanti saja').click()
  // Sambutan Fukuoka tampil sekali sebelum peta pertama (Keputusan: Sambutan kota).
  await toMap(page)
  await expect(page.getByRole('button', { name: /^Pelajaran 1, Sebutkan peranmu/ })).toBeVisible()
})

// Tes 'pengguna lama tanpa penanda kota langsung di peta' dihapus: reset rilis N5 sengaja mengosongkan penanda kota,
// jadi setiap akun melihat sambutan kota lagi (Keputusan bagian 2).
test('tes penempatan: lulus Fukuoka lalu mulai Hiroshima tanpa melewati Paw Hiroshima', async ({
  page,
}) => {
  await beginPlacement(page)
  const answers = await cityAnswers(page, 'fukuoka')
  // Kartu kanji tanpa bantuan menguji kanjinya, jadi tampil tanpa furigana walau kanjinya belum dipelajari.
  const { kanjiAt, pawCount, expectedKanji, expectedSize } = await page.evaluate(async () => {
    const examPath = '/src/screens/lesson/pawExam.ts'
    const mapPath = '/src/domain/pawMap.ts'
    const coursePath = '/src/domain/pawCourse.ts'
    const paw02Path = '/src/domain/paw02.ts'
    const { pawExams } = await import(/* @vite-ignore */ examPath)
    const { pawsOfCity, PAWS_PER_STAGE } = await import(/* @vite-ignore */ mapPath)
    const { coursePaw } = await import(/* @vite-ignore */ coursePath)
    const { paw02 } = await import(/* @vite-ignore */ paw02Path)
    const paws = pawsOfCity('fukuoka') as { id: string }[]
    let groupsWithKanji = 0
    for (let i = 0; i < paws.length; i += PAWS_PER_STAGE) {
      const hasKanji = paws
        .slice(i, i + PAWS_PER_STAGE)
        .some((paw) =>
          paw.id === 'paw-02'
            ? paw02.carriers.length > 0
            : (coursePaw(paw.id)?.carriers.length ?? 0) > 0,
        )
      if (hasKanji) groupsWithKanji += 1
    }
    const questions = pawExams['paw-fukuoka-ujian'].questions as { items: string[] }[]
    return {
      kanjiAt: questions.flatMap((q, n) =>
        q.items.some((id) => id.startsWith('kanji:')) ? [n] : [],
      ),
      pawCount: paws.length,
      expectedKanji: groupsWithKanji,
      expectedSize: paws.length * 2 + groupsWithKanji,
    }
  })
  expect(pawCount).toBe(24)
  expect(expectedKanji).toBeGreaterThanOrEqual(9)
  expect(kanjiAt.length).toBe(expectedKanji)
  let asked = 0
  const answer: Answerer = async (page) => {
    if (kanjiAt.includes(asked++)) {
      await expect(page.getByText('Tanpa bantuan', { exact: true })).toBeVisible()
      await expect(page.locator('rt')).toHaveCount(0)
    }
    return answers(page)
  }
  await button(page, 'Lanjut').click()
  await expect(page.getByText(`Fukuoka (1/${expectedSize})`, { exact: true })).toBeVisible()
  await playUntil(page, /Kamu lulus Fukuoka!/, answer)
  await expect(page.getByText('Setara N5 awal', { exact: true })).toBeVisible()
  await expect(
    page.getByText(`${expectedSize} dari ${expectedSize} benar`, { exact: true }),
  ).toBeVisible()
  await expectNoHorizontalScroll(page)
  await button(page, 'Lanjut').click()
  await button(page, 'Mulai awal Hiroshima').click()
  await expect(page.getByRole('heading', { name: 'Langsung ke Paw 25!' })).toBeVisible()
  await button(page, 'Pakai Samurai dan mulai').click()
  await expect(page).toHaveURL(/\/pelajaran\/paw-25$/)
  const saved = await page.evaluate(() => JSON.parse(localStorage.getItem('atum:v1')!).progress)
  expect(saved.placement.result).toBe('paw-25')
  expect(Object.keys(saved.units).filter((id) => id.startsWith('paw-'))).toHaveLength(24)
  expect(saved.units['paw-25']).toBeUndefined()
  await page.goto('/kota')
  const fukuoka = page.getByRole('button', { name: /Papan stasiun Fukuoka/ })
  await expect(fukuoka).toContainText('Selesai')
  await fukuoka.click()
  await expect(page.locator('#kota-fukuoka')).toContainText('24 dari 24 Paw')
  await button(page, /Papan stasiun Hiroshima/).click()
  await expect(page.locator('#kota-hiroshima')).toContainText('0 dari 24 Paw')
})

test('tes penempatan: daftar kota mempertahankan cakupan unit akun lama', async ({ page }) => {
  const state = accountState('new')
  state.progress.units['f-u1'] = { status: 'completed' }
  await seedAccount(page, state)
  await page.goto('/kota')
  await expect(page.locator('#kota-fukuoka')).toContainText('1 dari 16 unit')
})

// Keputusan pemilik 30 November 2026: gagal dengan sebagian benar membuka Paw sampai sebelum kelompok pertama yang
// banyak salah (menggantikan "gagal selalu mulai di Paw 01").
test('tes penempatan: gagal Fukuoka sebagian benar membuka Paw sebelum kelompok yang banyak salah', async ({
  page,
}) => {
  await beginPlacement(page)
  // Empat kelompok (Paw 01 sampai 08, lima soal per kelompok) benar kecuali satu soal terakhir kelompok keempat.
  const answer = await cityAnswers(page, 'fukuoka', 19)
  await button(page, 'Lanjut').click()
  await playUntil(page, /Mulai dari Paw 09/, answer)
  await expect(page.getByText(/Setara N/)).toHaveCount(0)
  await expectNoHorizontalScroll(page)
  await button(page, 'Mulai Paw 09').click()
  await expect(page.getByRole('heading', { name: 'Langsung ke Paw 09!' })).toBeVisible()
  await button(page, 'Pakai Samurai dan mulai').click()
  await expect(page).toHaveURL(/\/pelajaran\/paw-09$/)
  const saved = await page.evaluate(() => JSON.parse(localStorage.getItem('atum:v1')!).progress)
  expect(saved.placement.result).toBe('paw-09')
  expect(Object.keys(saved.units).sort()).toEqual(
    Array.from({ length: 8 }, (_, n) => 'paw-0' + (n + 1)),
  )
})

test('tes penempatan: banyak salah di kelompok pertama tetap mulai Paw 01', async ({ page }) => {
  await beginPlacement(page)
  const answer = await cityAnswers(page, 'fukuoka', 3)
  await button(page, 'Lanjut').click()
  await playUntil(page, /Mulai dari awal Fukuoka/, answer)
  await button(page, 'Mulai Fukuoka').click()
  await expect(page).toHaveURL(/\/pelajaran\/paw-01$/)
  const saved = await page.evaluate(() => JSON.parse(localStorage.getItem('atum:v1')!).progress)
  expect(saved.units).toEqual({})
  expect(saved.lessons).toEqual({})
})

test('tes penempatan: lanjut sampai Okayama, gagal mulai Paw 49; kota gagal tidak diselesaikan', async ({
  page,
}) => {
  await beginPlacement(page)
  await button(page, 'Lanjut').click()
  for (const city of ['Fukuoka', 'Hiroshima']) {
    await playUntil(
      page,
      new RegExp('Kamu lulus ' + city + '!'),
      await cityAnswers(page, city.toLowerCase()),
    )
    await expect(
      page.getByText(city === 'Fukuoka' ? 'Setara N5 awal' : 'Setara N5', { exact: true }),
    ).toBeVisible()
    await button(page, 'Lanjut').click()
    await button(page, city === 'Fukuoka' ? 'Lanjut tes Hiroshima' : 'Lanjut tes Okayama').click()
  }
  await playUntil(page, /Mulai dari awal Okayama/, async () => DONT_KNOW)
  await button(page, 'Mulai Okayama').click()
  await button(page, 'Mulai tanpa aksesori').click()
  await expect(page).toHaveURL(/\/pelajaran\/paw-49$/)
  const saved = await page.evaluate(() => JSON.parse(localStorage.getItem('atum:v1')!).progress)
  expect(saved.placement.result).toBe('paw-49')
  expect(Object.keys(saved.units).filter((id) => id.startsWith('paw-'))).toHaveLength(48)
  expect(saved.units['paw-49']).toBeUndefined()
})

// Keputusan pemilik 19 Desember 2026 (Paket 1): Kobe, Osaka, Kyoto, Nagoya ikut masuk tes penempatan;
// lulus Okayama kini menawarkan lanjut tes Kobe atau mulai awal Kobe (Paw 73).
test('tes penempatan: tiga kota lulus, N4 awal, menawarkan lanjut tes Kobe atau mulai awal Kobe', async ({
  page,
}) => {
  await beginPlacement(page)
  await button(page, 'Lanjut').click()
  for (const city of ['Fukuoka', 'Hiroshima', 'Okayama']) {
    await playUntil(
      page,
      new RegExp('Kamu lulus ' + city + '!'),
      await cityAnswers(page, city.toLowerCase()),
    )
    if (city !== 'Okayama') {
      await button(page, 'Lanjut').click()
      await button(page, city === 'Fukuoka' ? 'Lanjut tes Hiroshima' : 'Lanjut tes Okayama').click()
    }
  }
  await expect(page.getByText('Setara N4 awal', { exact: true })).toBeVisible()
  await page.setViewportSize({ width: 360, height: 640 })
  await button(page, 'Lanjut').click()
  await expect(button(page, 'Lanjut tes Kobe')).toBeVisible()
  await button(page, 'Mulai awal Kobe').click()
  await expect(page.getByRole('heading', { name: 'Langsung ke Paw 73!' })).toBeVisible()
  await expect
    .poll(() => page.evaluate(() => document.documentElement.scrollHeight - innerHeight))
    .toBeLessThanOrEqual(1)
  await button(page, 'Mulai tanpa aksesori').click()
  await expect(page).toHaveURL(/\/pelajaran\/paw-73$/)
  const saved = await page.evaluate(() => JSON.parse(localStorage.getItem('atum:v1')!).progress)
  expect(Object.keys(saved.units).filter((id) => id.startsWith('paw-'))).toHaveLength(72)
  // Paw pertama Kobe (73; Okayama 49–72) belum ditandai selesai.
  expect(saved.units['paw-73']).toBeUndefined()
  await page.goto('/kota')
  for (const [level, name, id, total] of [
    ['N5', 'Fukuoka', 'fukuoka', 24],
    ['N5', 'Hiroshima', 'hiroshima', 24],
    ['N4', 'Okayama', 'okayama', 24],
  ] as const) {
    const levelTab = page.getByRole('radio', { name: level, exact: true })
    if ((await levelTab.getAttribute('aria-checked')) !== 'true') await levelTab.click()
    const card = page.getByRole('button', { name: new RegExp('Papan stasiun ' + name) })
    await expect(card).toContainText('Selesai')
    if ((await card.getAttribute('aria-expanded')) !== 'true') await card.click()
    await expect(page.locator('#kota-' + id)).toContainText(`${total} dari ${total} Paw`)
  }
})

// Keputusan pemilik 19 Desember 2026 (Paket 1+2): pintu masuk Cari levelmu di /kota dan /pengaturan
// melompati kota yang sudah selesai, kembali ke halaman asal saat ditutup, tersembunyi di N2 & saat 168 Paw selesai.
test('tes penempatan: pintu Cari levelmu di /kota dan /pengaturan kembali ke asal dan mulai dari kota belum selesai', async ({
  page,
}) => {
  const state = accountState('new')
  for (let i = 1; i <= 24; i += 1) {
    state.progress.units[`paw-${String(i).padStart(2, '0')}`] = { status: 'completed' }
  }
  await seedAccount(page, state)

  await page.goto('/kota')
  await expect(button(page, 'Cari levelmu')).toBeVisible()
  await button(page, 'Cari levelmu').click()
  await expect(page).toHaveURL(/\/tes$/)
  await expect(page.getByRole('heading', { name: 'Mau tes level mana?' })).toBeVisible()
  await expect(page.getByRole('button', { name: /^N5:/ })).toHaveAttribute('aria-pressed', 'true')
  await button(page, 'Lanjut').click()
  await expect(page.getByRole('heading', { name: 'Tes Hiroshima' })).toBeVisible()
  await expect(page.getByText(/otomatis berhenti begitu levelmu ketemu/)).toBeVisible()
  await button(page, 'Kembali').click()
  await expect(page.getByRole('heading', { name: 'Mau tes level mana?' })).toBeVisible()
  await button(page, 'Kembali').click()
  await expect(page).toHaveURL(/\/kota$/)

  // Tidak tampil pada tab N2 yang masih terkunci.
  await page.getByRole('radio', { name: /N2/ }).click()
  await expect(button(page, 'Cari levelmu')).toHaveCount(0)

  await page.goto('/pengaturan')
  await page.getByRole('button', { name: /Cari levelmu/ }).click()
  await expect(page).toHaveURL(/\/tes$/)
  await expect(page.getByRole('heading', { name: 'Mau tes level mana?' })).toBeVisible()
  await button(page, 'Kembali').click()
  await expect(page).toHaveURL(/\/pengaturan$/)

  // Tersembunyi ketika seluruh 7 kota aktif (168 Paw) sudah selesai.
  await page.evaluate(() => {
    const saved = JSON.parse(localStorage.getItem('atum:v1')!)
    for (let i = 1; i <= 168; i += 1) {
      saved.progress.units[`paw-${String(i).padStart(2, '0')}`] = { status: 'completed' }
    }
    localStorage.setItem('atum:v1', JSON.stringify(saved))
  })
  await page.reload()
  await expect(page.getByRole('button', { name: /Cari levelmu/ })).toHaveCount(0)
  await page.goto('/kota')
  await expect(button(page, 'Cari levelmu')).toHaveCount(0)
})

async function levelTest(page: Page, done: number, level: RegExp, from = '/pengaturan') {
  const state = accountState('new')
  for (let i = 1; i <= done; i += 1)
    state.progress.units[`paw-${String(i).padStart(2, '0')}`] = { status: 'completed' }
  await seedAccount(page, state)
  await page.goto(from)
  await page.getByRole('button', { name: /Cari levelmu/ }).click()
  await page.getByRole('button', { name: level }).click()
  await button(page, 'Lanjut').click()
  const read = () =>
    page.evaluate(() => {
      const { progress, srs } = JSON.parse(localStorage.getItem('atum:v1')!)
      return { units: progress.units, placement: progress.placement, srs: srs.items }
    })
  return { before: await read(), read }
}
const paws = (units: object) => Object.keys(units).filter((id) => id.startsWith('paw-'))

test('tes penempatan per level: gagal total di N3 tidak menandai Paw yang dilompati', async ({
  page,
}) => {
  const { before, read } = await levelTest(page, 5, /^N3:/, '/kota')
  await expect(page.getByRole('heading', { name: 'Tes Osaka' })).toBeVisible()
  await button(page, 'Lanjut').click()
  await playUntil(page, /Lanjut dari Paw kamu/, async () => DONT_KNOW)
  await button(page, 'Pilih level lain').click()
  await expect(page.getByRole('heading', { name: 'Mau tes level mana?' })).toBeVisible()
  expect(await read()).toEqual(before)
  await page.getByRole('button', { name: /^N4:/ }).click()
  await button(page, 'Lanjut').click()
  await expect(page.getByRole('heading', { name: 'Tes Okayama' })).toBeVisible()
  await button(page, 'Lanjut').click()
  await playUntil(page, /Lanjut dari Paw kamu/, async () => DONT_KNOW)
  await button(page, 'Lanjut belajar').click()
  await expect(page).toHaveURL(/\/belajar$/)
  expect(await read()).toEqual(before)
})

test('tes penempatan per level: sebagian N3 dikuasai membuka sampai Paw itu', async ({ page }) => {
  const { read } = await levelTest(page, 5, /^N3:/)
  await button(page, 'Lanjut').click()
  await playUntil(page, /^Mulai dari Paw 99$/, await cityAnswers(page, 'osaka', 5))
  await button(page, 'Mulai Paw 99').click()
  // Layar "Lanjut dari Paw kamu" tidak boleh muncul saat hasilnya disimpan.
  await expect(page.getByRole('heading', { name: 'Lanjut dari Paw kamu' })).toHaveCount(0)
  await button(page, 'Mulai tanpa aksesori').click()
  await expect(page).toHaveURL(/\/pelajaran\/paw-99$/)
  expect(paws((await read()).units)).toHaveLength(98)
})

// Keputusan pemilik 25 Desember 2026: tertempat di N3 tanpa paket hanya membuka Paw contoh N3, N4 tetap terkunci.
test('tes penempatan per level: tanpa paket, N3 dimulai dari Paw contoh dan kota yang dilewati tetap terkunci', async ({
  page,
}) => {
  await page.addInitScript(() => {
    const uid = JSON.parse(localStorage.getItem('atum:v1') ?? '{}').auth?.uid ?? null
    const access = { lockAt: Date.now() - 86_400_000, createdAt: Date.now(), plans: [] }
    localStorage.setItem('atum:akses', JSON.stringify({ uid, access }))
  })
  const { read } = await levelTest(page, 5, /^N3:/)
  await button(page, 'Lanjut').click()
  await playUntil(page, /^Mulai dari awal Osaka$/, await cityAnswers(page, 'osaka', 5))
  await button(page, 'Mulai Osaka').click()
  await button(page, 'Mulai tanpa aksesori').click()
  await expect(page).toHaveURL(/\/pelajaran\/paw-97$/)
  await expect(page.getByRole('progressbar').first()).toBeVisible()
  const { units } = (await read()) as { units: Record<string, unknown> }
  expect(paws(units)).toHaveLength(24)
  expect(Object.keys(units).filter((id) => id.startsWith('tiket-'))).toEqual(['tiket-osaka'])

  await page.goto('/kota')
  await page.getByRole('radio', { name: /N4/ }).first().click()
  for (const name of ['Okayama', 'Kobe'])
    await expect(page.getByRole('button', { name: `Masuk ke ${name}` })).toHaveCount(0)
  // Paw N4, Paw N3 sesudah contohnya, Latihan soal, dan Kotoba N3 semuanya tetap butuh paket.
  for (const path of [
    '/pelajaran/paw-50',
    '/pelajaran/paw-98',
    '/ujian/latsol/n4/kosakata',
    '/ujian/latsol/n3/kosakata',
    '/kata/n3',
  ]) {
    await page.goto(path)
    await expect(
      page.getByRole('heading', { name: 'Lanjutannya ada di Atum Pass' }),
      path,
    ).toBeVisible()
  }
  // Simulasi JLPT baru terbuka sesudah semua Paw levelnya lulus, jadi tes penempatan tidak membukanya.
  for (const level of ['n4', 'n3']) {
    await page.goto(`/ujian/simulasi-${level}`)
    await expect(page).not.toHaveURL(/simulasi/)
  }
})

test('tes penempatan per level: yang sudah lebih jauh tidak dikirim mundur', async ({ page }) => {
  const { before, read } = await levelTest(page, 40, /^N5:/)
  await button(page, 'Lanjut').click()
  await playUntil(page, /Lanjut dari Paw kamu/, await cityAnswers(page, 'hiroshima', 10))
  await button(page, 'Lanjut belajar').click()
  await expect(page).toHaveURL(/\/belajar$/)
  expect(await read()).toEqual(before)
})

test('tes penempatan per level: lulus Okayama lalu gagal Kobe tetap menyimpan Okayama', async ({
  page,
}) => {
  test.slow()
  const { read } = await levelTest(page, 5, /^N4:/)
  await button(page, 'Lanjut').click()
  await playUntil(page, /Kamu lulus Okayama!/, await cityAnswers(page, 'okayama'))
  await button(page, 'Lanjut').click()
  await button(page, 'Lanjut tes Kobe').click()
  await playUntil(page, /Mulai dari awal Kobe/, async () => DONT_KNOW)
  await button(page, 'Mulai Kobe').click()
  await button(page, 'Mulai tanpa aksesori').click()
  await expect(page).toHaveURL(/\/pelajaran\/paw-73$/)
  expect(paws((await read()).units)).toHaveLength(72)
})

test('tes penempatan: gagal Hiroshima pada admin menjaga progres lama dan mulai Paw 25', async ({
  page,
}) => {
  const state = accountState('new')
  state.auth = { ...state.auth, admin: true }
  state.progress.units['paw-62'] = { status: 'completed' }
  state.progress.lessons['paw-62:toe1'] = {
    completedAt: 123,
    bestAccuracy: 0.9,
    timesCompleted: 1,
    sessionsDone: 3,
  }
  await seedAccount(page, state)
  await page.goto('/tes')
  await button(page, 'Lanjut').click()
  await playUntil(page, /Kamu lulus Fukuoka!/, await cityAnswers(page, 'fukuoka'))
  await button(page, 'Lanjut').click()
  await button(page, 'Lanjut tes Hiroshima').click()
  await playUntil(page, /Mulai dari awal Hiroshima/, async () => DONT_KNOW)
  await button(page, 'Mulai Hiroshima').click()
  await button(page, 'Mulai tanpa aksesori').click()
  await expect(page).toHaveURL(/\/pelajaran\/paw-25$/)
  const saved = await page.evaluate(() => JSON.parse(localStorage.getItem('atum:v1')!).progress)
  expect(saved.units['paw-25']).toBeUndefined()
  expect(Object.keys(saved.units).filter((id) => id.startsWith('paw-'))).toHaveLength(25)
  expect(saved.units['paw-62']).toEqual(state.progress.units['paw-62'])
  expect(saved.lessons['paw-62:toe1']).toEqual(state.progress.lessons['paw-62:toe1'])
})

test('tes penempatan: bank setiap kota menguji semua Paw kota itu saja', async ({ page }) => {
  await seedAccount(page, accountState('new'))
  await page.goto('/tes')
  const banks = (await page.evaluate(async () => {
    const path = '/src/screens/lesson/pawExam.ts'
    const { pawExams } = await import(/* @vite-ignore */ path)
    return ['fukuoka', 'hiroshima', 'okayama'].map((city) => {
      const exam = pawExams['paw-' + city + '-ujian']
      return { city, ids: exam.questions.map((q: { id: string }) => q.id.split(':')[0]) }
    })
  })) as { city: string; ids: string[] }[]
  for (const [index, bank] of banks.entries()) {
    const [first, count] = [
      [1, 24],
      [25, 24],
      [49, 24],
    ][index]!
    expect([...new Set(bank.ids)].sort()).toEqual(
      Array.from({ length: count! }, (_, n) => 'paw-' + String(first! + n).padStart(2, '0')).sort(),
    )
  }
})

test('tes penempatan: merasa bisa hiragana belum cukup untuk membuka paw', async ({ page }) => {
  await onboard(page, /^Hiragana$/)
  await expect(page).toHaveURL(/\/kana$/)
  await page.goto('/pelajaran/paw-01')
  await expect(page).toHaveURL(/\/kana$/)
  await expect(
    page
      .getByRole('dialog')
      .getByRole('button', { name: 'Sudah hafal? Tes lewati kana', exact: true }),
  ).toBeVisible()
})

test('jari paw selesai: koban di bilah harian dan hadiah XP tetap terbang di peta', async ({
  page,
}) => {
  await applyPreset(page, /^Mulai kanji/)
  // Tinggal satu sesi untuk menuntaskan jari pertama Hiroshima.
  const lastSession = stages.stages.find((stage) => stage.city === 'hiroshima')!.units[0]!
    .lessons[0]!.sessions
  await page.evaluate((sessions) => {
    const state = JSON.parse(localStorage.getItem('atum:v1') ?? '{}')
    state.progress.lessons['h-u1-l1'] = {
      completedAt: null,
      bestAccuracy: 1,
      timesCompleted: 0,
      sessionsDone: sessions - 1,
      xpEarned: 25,
    }
    // Pencapaian minggu aktif bergantung tanggal; diklaim dulu supaya koban tes hanya dari pelajaran.
    const year = new Date().getFullYear()
    for (const y of [year - 1, year, year + 1])
      for (let w = 1; w <= 53; w += 1)
        state.user.closet.claims[`minggu:${y}-W${String(w).padStart(2, '0')}`] = 1
    localStorage.setItem('atum:v1', JSON.stringify(state))
  }, lastSession)
  await page.goto('/pelajaran/h-u1-l1')
  await playUntil(page, /Pelajaran selesai|Nilai sempurna/)
  await summaryNext(page)
  // Kobannya terbang di ringkasan sesi; layar jari selesai menampilkannya diam.
  await expect(page.locator('[data-koban-anim="play"]')).toHaveCount(1)
  await button(page, 'Lanjut').click()
  await expect(page.getByRole('heading', { name: 'Jari ke-1 selesai!' })).toBeVisible()
  await expect(page.locator('[data-koban-anim="still"]')).toHaveCount(1)
  // Sesi baru (2) dan paw selesai pertama kali (4), ditambah target harian (5) kalau tercapai: bilah harian
  // berakhir di jumlah yang sama.
  const gained = Number((await page.getByText(/^\+\d+ koban$/).innerText()).replace(/\D/g, ''))
  expect(gained).toBeGreaterThanOrEqual(6)
  await expect(page.getByText(`${gained}/15 koban hari ini`)).toBeVisible()
  await button(page, 'Lanjut').click()
  await expect(page).toHaveURL(/\/belajar/)
  // XP sesi terbang ke bar atas, lalu hadiahnya hilang sendiri.
  await expect(page.getByRole('status').filter({ hasText: /^Dapat \d+ XP/ })).toBeAttached()
  await expect(page.getByText(/^Dapat \d+ XP/)).toHaveCount(0, { timeout: 10_000 })
})

test('kana: pelajari huruf baru dengan kartu kenalan', async ({ page }) => {
  await applyPreset(page, /^Tamu setelah sesi pertama/)
  await linkAccount(page)
  await tab(page, 'Huruf').click()
  await expect(page.getByRole('heading', { name: 'Ayo belajar hiragana!' })).toBeVisible()
  await button(page, /^Pelajari/).click()
  await expect(page.getByText('Huruf baru').first()).toBeVisible()
  await playUntil(page, /Huruf baru dipelajari|Nilai sempurna/)
  await summaryNext(page)
  await button(page, 'Lanjut').click()
  await expect(page.getByRole('progressbar', { name: '5 dari 104 huruf dipelajari' })).toBeVisible()
})

test('huruf: kanji menu signs use their own reading without changing lesson vocabulary', async ({
  page,
}) => {
  await applyPreset(page, /^Mulai kanji/)
  await page.evaluate(() => {
    const state = JSON.parse(localStorage.getItem('atum:v1')!)
    delete state.srs.items['kanji:中']
    localStorage.setItem('atum:v1', JSON.stringify(state))
  })
  await page.goto('/kana')
  await page.getByRole('radio', { name: 'Kanji' }).click()
  await page.getByRole('radio', { name: 'Fukuoka', exact: true }).click()
  await button(page, /^中[,、]/).click()
  const menu = page.getByRole('listitem').filter({ hasText: /Menu restoran.*porsi sedang/ })
  await expect(menu.locator('rt')).toHaveText('ちゅう')

  const lessonWord = await page.evaluate(async () => {
    const contentPath = '/src/services/local/contentService.ts'
    const hintsPath = '/src/domain/hints.ts'
    const { displayGlossary } = await import(/* @vite-ignore */ contentPath)
    const { tokenize } = await import(/* @vite-ignore */ hintsPath)
    return tokenize('かばんの中に本やケータイがあります。', displayGlossary).find(
      ({ text }: { text: string }) => text === '中',
    )?.gloss
  })
  expect(lessonWord).toMatchObject({ id: 'vocab:naka', kana: 'なか', meaning: 'dalam' })
})

test('huruf: kanji dikenalkan lewat kartu kenalan dan dilatih di dalam kata', async ({
  page,
}, testInfo) => {
  await page.setViewportSize({ width: 375, height: 660 })
  await applyPreset(page, /^Mulai kanji/)
  await tab(page, 'Huruf').click()
  await page.getByRole('radio', { name: 'Kanji' }).click()
  await page.getByRole('radio', { name: 'Fukuoka', exact: true }).click()
  await expect(page.getByRole('heading', { name: 'Kanji', exact: true })).toBeVisible()
  await expect(page.getByText('BETA', { exact: true })).toHaveCount(0)
  await expect(page.getByText('0 / 54', { exact: true })).toBeVisible()
  await page.screenshot({
    path: testInfo.outputPath('kanji-library-375x660.png'),
    animations: 'disabled',
  })
  await page.getByRole('button', { name: /^人,/ }).click()
  await expect(page.getByRole('dialog').locator('[lang="ja-Latn"]')).toHaveCount(0)
  await expect(page.getByRole('dialog').locator('[class*="sheetKana"] rt')).toHaveText('ひと')
  await expect(
    page
      .getByRole('dialog')
      .locator('[class*="exampleJp"]')
      .filter({ hasText: /^人/ })
      .first()
      .locator('rt'),
  ).toHaveText('ひと')
  await page.keyboard.press('Escape')
  await button(page, /^Pelajari 2 kanji/).click()
  await expect(page.getByText('Kata baru').first()).toBeVisible()
  await expect(page.getByText('ひと', { exact: true })).toBeVisible()
  await expect(page.locator('[lang="ja-Latn"]')).toHaveCount(0)
  await button(page, 'Oke, sudah kenal').click()
  await settled(page)
  await expect(page.locator('[lang="ja-Latn"]')).toHaveCount(0)
  await expect(page.getByRole('group', { name: 'Jawabanmu' })).toBeVisible()
  await page.screenshot({
    path: testInfo.outputPath('kanji-learn-375x660.png'),
    animations: 'disabled',
  })
  await page
    .locator('button')
    .filter({ hasText: /^orang$/ })
    .click()
  await button(page, 'Periksa').click()
  await expect(page.locator('[lang="ja-Latn"]')).toHaveCount(0)
  await button(page, 'Lanjut').click()
  await expect(page.getByText('Kanji baru').first()).toBeVisible()
  await expect(page.getByText('Bacaan on', { exact: true })).toBeVisible()
  await expect(page.getByText('Bacaan kun', { exact: true })).toBeVisible()
  await expect(page.getByText('Dipakai di', { exact: true })).toBeVisible()
  await expect(page.getByText('ひと').first()).toBeVisible()
  await playUntil(page, /Kanji baru dipelajari|Nilai sempurna/)
  await summaryNext(page)
  await button(page, 'Lanjut').click()
  await page.getByRole('radio', { name: 'Kanji' }).click()
  await page.getByRole('radio', { name: 'Fukuoka', exact: true }).click()
  await expect(page.getByRole('progressbar', { name: 'Fukuoka: 2 / 54 tercap' })).toBeVisible()
  await expect(page.getByText('2 / 54', { exact: true })).toBeVisible()
  // Furigana kanji baru hilang di tingkat KANJI_READ_LEVEL (4), bukan sesudah sesi kenalan (lvl 1).
  for (const char of ['人', '名'])
    await expect(button(page, new RegExp(`^${char},`)).locator('rt')).toHaveCount(1)
  await page.evaluate(() => {
    const state = JSON.parse(localStorage.getItem('atum:v1') ?? '{}')
    for (const char of ['人', '名'])
      state.srs.items[`kanji:${char}`] = { ...state.srs.items[`kanji:${char}`], lvl: 4 }
    localStorage.setItem('atum:v1', JSON.stringify(state))
  })
  await page.reload()
  await page.getByRole('radio', { name: 'Kanji' }).click()
  await page.getByRole('radio', { name: 'Fukuoka', exact: true }).click()
  for (const char of ['人', '名'])
    await expect(button(page, new RegExp(`^${char},`)).locator('rt')).toHaveCount(0)
  await expect(button(page, /^国,/).locator('rt')).toHaveText('くに')
  // Paw yang belum dikirim tetap tersedia dari tab Kanji.
  await expect(page.getByText(/dibuka setelah Unit \d+/)).toHaveCount(0)
  // Kata berkanji yang dijawab punya hafalan sendiri, terpisah dari butir pelajaran.
  const srs = await page.evaluate(() => JSON.parse(localStorage.getItem('atum:v1') ?? '{}').srs)
  expect(Object.keys(srs.kanji ?? {}).some((id) => id.startsWith('kanjiword:'))).toBe(true)
  expect(Object.keys(srs.items).some((id) => id.startsWith('kanjiword:'))).toBe(false)
})

test('huruf: kanji baru tetap berfurigana dengan bantuan baca mati', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 660 })
  const state = accountState('new')
  Object.assign(state.user!.settings, { romaji: 'always', furigana: 'never' })
  await seedAccount(page, state)
  await page.goto('/kana')
  await page.getByRole('radio', { name: 'Kanji' }).click()
  const tiles = page.getByRole('button').filter({ has: page.locator('[lang="ja"] ruby') })
  // rt sengaja selebar 0 supaya huruf dasar tidak melebar (Jp.module.css); teks bacaannya di rt > span.
  await expect(tiles.first().locator('rt > span')).toBeVisible()
  const clipped = await tiles.evaluateAll((nodes) =>
    nodes.flatMap((node) => {
      const reading = node.querySelector('rt > span') ?? node.querySelector('rt')
      const tileBox = node.getBoundingClientRect()
      const box = reading?.getBoundingClientRect()
      return !reading?.textContent?.trim() ||
        !box ||
        box.left < tileBox.left - 1 ||
        box.right > tileBox.right + 1
        ? [node.getAttribute('aria-label')]
        : []
    }),
  )
  expect(clipped).toEqual([])
  await expect(button(page, /^月,/).locator('rt')).toHaveText('げつ')
  await button(page, /^人,/).click()
  const sheet = page.getByRole('dialog')
  await expect(sheet.locator('rt').first()).toHaveText(/\S/)
  await expect(sheet.locator('rt[lang="ja-Latn"]')).toHaveCount(0)
  await button(page, 'Tutup').click()
  await button(page, /^Pelajari 2 kanji/).click()
  const listen = button(page, 'Dengarkan')
  const continueButton = button(page, 'Oke, sudah kenal')
  await expect(page.getByText('Kata baru', { exact: true })).toBeVisible()
  await continueButton.click()
  await page.getByRole('group', { name: 'Jawabanmu' }).getByText('orang', { exact: true }).click()
  await button(page, 'Periksa').click()
  await button(page, 'Lanjut').click()
  await expect(page.getByText('Kanji baru', { exact: true })).toBeVisible()
  const glyphReading = page.locator('[class*="kana"][lang="ja"] ruby rt')
  await expect(glyphReading).toHaveText('ひと')
  const sizes = await glyphReading.evaluate((rt) => ({
    reading: parseFloat(getComputedStyle(rt).fontSize),
    glyph: parseFloat(getComputedStyle(rt.closest('ruby')!).fontSize),
  }))
  expect(sizes.reading).toBeCloseTo(Math.max(11, sizes.glyph * 0.5), 1)
  for (const [width, height] of [
    [375, 660],
    [360, 640],
  ] as const) {
    await page.setViewportSize({ width, height })
    await expect(listen).toBeInViewport({ ratio: 1 })
    await expect(continueButton).toBeInViewport({ ratio: 1 })
    const listenBounds = (await listen.boundingBox())!
    const dockBounds = (await continueButton.locator('..').boundingBox())!
    expect(listenBounds.y + listenBounds.height).toBeLessThan(dockBounds.y)
    expect(await page.evaluate(() => document.documentElement.scrollHeight)).toBeLessThanOrEqual(
      height,
    )
  }
})

test('huruf: tes baca tidak memberi furigana pada gabungan kanji yang sudah dikenal', async ({
  page,
}) => {
  await page.addInitScript(() => {
    Math.random = () => 0.999
  })
  const state = accountState('new')
  for (const [char, lvl] of [
    ['人', 1],
    ['今', 1],
    ['日', 2],
  ] as const)
    state.srs.items[`kanji:${char}`] = { lvl, due: 0, ok: 1, ng: 0, last: 0 }
  await seedAccount(page, state)
  await page.goto('/latihan-kana/kanji')
  await playUntil(page, /^Pilih cara bacanya$/)
  const prompt = page.locator('[class*="bubbleStack"] [lang="ja"]')
  await expect(prompt).toContainText('今日')
  await expect(prompt.locator('rt')).toHaveCount(0)
  await expect(page.getByRole('group', { name: 'Jawabanmu' }).getByText('きょう')).toBeVisible()
})

for (const [char, reading] of [
  ['日', 'にち'],
  ['大', 'だい'],
]) {
  test(`huruf: kanji tunggal ${char} memakai bacaannya sendiri`, async ({ page }) => {
    const state = accountState('new')
    for (const item of items)
      if (item.type === 'kanji' && item.jp !== char)
        state.srs.items[item.id] = { lvl: 1, due: 0, ok: 1, ng: 0, last: 0 }
    await seedAccount(page, state)
    await page.goto('/pelajari-kana/kanji')
    const next = button(page, 'Oke, sudah kenal')
    await expect(next).toBeVisible()
    if (await page.getByText('Kata baru', { exact: true }).isVisible()) {
      await next.click()
      await page.getByRole('group', { name: 'Jawabanmu' }).getByRole('button').first().click()
      await button(page, 'Periksa').click()
      await button(page, 'Lanjut').click()
    }
    await expect(page.getByText('Kanji baru', { exact: true })).toBeVisible()
    const glyph = page.locator('[class*="kana"][lang="ja"] ruby')
    await expect(glyph).toContainText(char)
    await expect(glyph.locator('rt')).toHaveText(reading)
  })
}

/**
 * Bank soal lompat Paw diganti soal pasti (jawaban ほん, pengecoh えき), seperti tes lompat tahap lama yang mengganti
 * JSON ujiannya: penjawab memilih ほん untuk lulus dan えき untuk gagal.
 */
const routeSkipExam = (page: Page) =>
  page.route('**/src/screens/lesson/pawExam.ts*', (route) =>
    route.fulfill({
      contentType: 'application/javascript',
      body: `const exam = { id: 'paw-25:lompat', passScore: 0.8, questions: [1, 2, 3, 4].map((n) => ({
        id: 'q' + n, items: [], type: 'L09', prompt: { before: 'これは', after: 'です' }, choices: ['ほん', 'えき'], answer: 'ほん' })) }
        export const pawExams = {}
        export const pawSkipExam = () => exam
        export const loadExam = () => Promise.resolve(null)
        export const PHASES = {}
        export const phaseExam = () => []
        export const homeCheckExam = () => []`,
    }),
  )

/** Langkah Paw 25 yang tercatat di progres. */
const paw25Steps = (page: Page) =>
  page.evaluate(() =>
    Object.keys(
      (JSON.parse(localStorage.getItem('atum:v1') ?? '{}') as { progress: { lessons: object } })
        .progress.lessons,
    ).filter((id) => id.startsWith('paw-25:')),
  )

test('lompat unit: tes Paw dari lembar unit, gagal tetap di unit itu', async ({ page }) => {
  await routeSkipExam(page)
  await applyPreset(page, /^Mulai kanji/)
  // Peta Hiroshima kini peta Paw: unit pertamanya Paw 25.
  await button(page, 'Panduan unit 25').click()
  await button(page, 'Sudah paham? Lompati unit ini').click()
  await expect(page).toHaveURL(/\/ulangan-unit\/paw-25\?lompat=1/)
  await playUntil(page, /^Belum lulus$/, async () => 'えき')
  expect(await paw25Steps(page)).toEqual([])
})

test('lompat unit: tes Paw lulus menandai semua langkah Paw itu selesai', async ({ page }) => {
  await routeSkipExam(page)
  await applyPreset(page, /^Mulai kanji/)
  await button(page, 'Panduan unit 25').click()
  await button(page, 'Sudah paham? Lompati unit ini').click()
  await expect(page).toHaveURL(/\/ulangan-unit\/paw-25\?lompat=1/)
  await playUntil(page, /Unit 25 selesai/, async () => 'ほん')
  const steps = await paw25Steps(page)
  for (const key of ['one', 'two', 'three', 'four', 'palm'])
    expect(steps).toContain(`paw-25:${key}`)
})

test('lompat tahap: tes peta Paw memuat bank ujian Paw tahap yang dilewati', async ({ page }) => {
  // Pelajar aktif berada di peta Paw Hiroshima Tahap 1 (id 2001). Lompat ke Tahap 3 (id 2003) menguji bank ujian Paw
  // Tahap 1 dan 2, bukan ujian tahap unit lama. Penandaan Paw yang dilewati saat lulus diuji di
  // placement-migration-safety.spec.ts (T31b); bank Paw dibangun di kode, jadi tidak bisa dibuat pasti lulus di sini.
  const loaded: string[] = []
  page.on('request', (request) => loaded.push(request.url()))
  await applyPreset(page, /^Pelajar aktif/)
  await expect(button(page, 'Lompat ke sini, Tahap 1')).toHaveCount(0)
  await button(page, 'Lompat ke sini, Tahap 3').click()
  await expect(page.getByText('Kerjakan tes berisi materi Tahap 1 sampai 2.')).toBeVisible()
  await button(page, 'Mulai tes').click()
  await expect(page).toHaveURL(/\/lompat-tahap\/2003/)
  await expect(page.locator('[role="group"][aria-label="Jawabanmu"] button').first()).toBeVisible()
  expect(loaded.some((url) => /content\/exams\/tahap-/.test(url))).toBe(false)
})

test('ngobrol dengan kucing lain ditawarkan setelah pelajaran percakapan', async ({ page }) => {
  // Pelajar aktif sudah menyelesaikan Unit 1 dan 2, jadi dua obrolan terbuka.
  await applyPreset(page, /^Pelajar aktif/)
  await page.getByRole('button', { name: /^Ngobrol sama/ }).click()
  await expect(page).toHaveURL(/\/ngobrol/)
  const replies = page.getByRole('group', { name: 'Pilih balasanmu' })
  const typing = page.getByLabel('Ketik balasanmu')
  for (let turn = 0; turn < 5; turn += 1) {
    const done = page.getByText('Obrolan selesai!')
    // Kucing berjalan masuk dan lawan bicara mengetik dulu, jadi di mesin yang sibuk butuh lebih dari 5 detik.
    await expect(replies.or(typing).or(done)).toBeVisible({ timeout: 15_000 })
    if (await done.isVisible()) break
    if (await typing.isVisible()) {
      // Balasan ketik tidak dinilai salah: yang meleset jauh tetap diberi contoh cara bilangnya.
      await typing.fill('hai')
      await button(page, 'Kirim').click()
      await expect(page.getByText(/^(Pas!|Hampir benar!|Begini cara bilangnya)$/)).toBeVisible()
    } else {
      await replies.getByRole('button').first().click()
      await button(page, 'Periksa').click()
    }
    await button(page, 'Lanjut').click()
  }
  await expect(page.getByText('Obrolan selesai!')).toBeVisible()
  await summaryNext(page)
  await button(page, 'Lanjut').click()
  await expect(page).toHaveURL(/\/belajar/)
  const chats = await page.evaluate(
    () =>
      (
        JSON.parse(localStorage.getItem('atum:v1') ?? '{}') as {
          progress: { lessons: Record<string, { timesCompleted: number }> }
        }
      ).progress.lessons.ngobrol?.timesCompleted,
  )
  expect(chats).toBe(1)
  // Obrolan kedua tetap tersedia tanpa membuka dialog otomatis.
  const offer = page.getByRole('dialog', { name: /^Mau coba ngobrol dengan/ })
  await expect(page.getByRole('button', { name: /^Ngobrol sama/ })).toBeVisible()
  await expect(offer).toBeHidden()
  await tab(page, 'Profil').click()
  await tab(page, 'Belajar').click()
  await page.waitForTimeout(1000)
  await expect(offer).toBeHidden()
})

test('ujian tahap 1 bisa dimainkan setelah semua unit lulus', async ({ page }) => {
  await applyPreset(page, /^Siap ujian tahap/)
  // Semua unit Kota 1 lulus, jadi peta sudah pindah ke Hiroshima; ujian tahapnya dibuka langsung.
  await page.goto('/ujian-tahap/1')
  await playUntil(page, /Tahap 1 selesai|Belum lulus/)
})

test('keluar akun dari profil', async ({ page }) => {
  await applyPreset(page, /^Pelajar aktif/)
  await tab(page, 'Profil').click()
  await button(page, 'Keluar').click()
  await page.getByRole('alertdialog').getByRole('button', { name: 'Keluar' }).click()
  await expect(page).toHaveURL(/\/mulai/)
})

test('profil: kucing bisa dielus', async ({ page }) => {
  await applyPreset(page, /^Pelajar aktif/)
  await tab(page, 'Profil').click()
  const cat = page.getByRole('button', { name: /Ketuk untuk mengelus/ })
  await cat.click()
  await expect(page.getByText('Ayo semangat!').first()).toBeVisible()
  for (let tap = 0; tap < 4; tap += 1) await cat.click()
  await expect(page.getByText('Sayang kamu!').first()).toBeVisible()
})

test('profil: kucing bisa dielus dengan menggeser, hatinya tidak tertutup gelembung', async ({
  page,
}) => {
  await applyPreset(page, /^Pelajar aktif/)
  await tab(page, 'Profil').click()
  const box = (await page.getByRole('button', { name: /Ketuk untuk mengelus/ }).boundingBox())!
  const [x, y] = [box.x + box.width / 2, box.y + box.height * 0.5]
  await page.mouse.move(x - 40, y)
  await page.mouse.down()
  await page.mouse.move(x + 40, y, { steps: 6 })
  const heart = page.locator('[class*="heart"]').first()
  await expect(heart).toBeAttached()
  await expect(page.getByText('Ayo semangat!').first()).toBeVisible()
  const bubble = (await page.locator('[class*="bubble_"]').first().boundingBox())!
  expect((await heart.boundingBox())!.y).toBeGreaterThanOrEqual(bubble.y + bubble.height - 4)
  // Lepas jari setelah menggeser tidak dihitung sebagai ketukan tambahan.
  await page.mouse.up()
  await expect(page.getByText('Ayo semangat!').first()).toBeVisible()
  for (let turn = 0; turn < 4; turn += 1) {
    await page.mouse.down()
    await page.mouse.move(x + (turn % 2 ? 40 : -40), y, { steps: 6 })
    await page.mouse.up()
  }
  await expect(page.getByText('Sayang kamu!').first()).toBeVisible()
})

test('kenalan: pilih bahasa lalu adopsi kucing', async ({ page }) => {
  await freshStart(page)
  await button(page, 'Mulai belajar').click()
  await expect(page.getByRole('heading', { name: 'Pilih bahasa aplikasi' })).toBeVisible()
  await expect(page.getByRole('radio', { name: /Bahasa Indonesia/ })).toBeChecked()
  await button(page, 'Lanjut').click()
  await expect(page.getByRole('heading', { name: 'Buat kucingmu' })).toBeVisible()
  // Empat kartu karakter sudah tidak ada: yang dipilih sifatnya, dan nama kucing wajib diisi.
  await expect(page.getByRole('radio', { name: /^Ace/ })).toHaveCount(0)
  await page.getByRole('radio', { name: /^Lincah/ }).click()
  await page.getByLabel('Nama kucingmu').fill('')
  await expect(button(page, 'Kasih nama dulu')).toBeDisabled()
  await page.getByLabel('Nama kucingmu').fill('Kuro')
  await button(page, 'Adopsi Kuro').click()
  await expect(page).toHaveURL(/\/onboarding/)
  const saved = await page.evaluate(
    () =>
      (JSON.parse(localStorage.getItem('atum:v1') ?? '{}') as { user?: { mascot?: string } }).user,
  )
  expect(saved?.mascot).toBe('ace')
})

test('adopsi: corak, warna, mata, bentuk, dan nama kucing disimpan', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 660 })
  await freshStart(page)
  await button(page, 'Mulai belajar').click()
  // Pilihan bahasa (bahasa Indonesia sudah terpilih).
  await button(page, 'Lanjut').click()
  await expect(page.getByRole('heading', { name: 'Buat kucingmu' })).toBeVisible()
  for (const trait of ['Rajin', 'Mager', 'Lincah', 'Manja']) {
    await expect(page.getByRole('radio', { name: new RegExp(`^${trait}`) })).toBeInViewport({
      ratio: 1,
    })
  }
  await page.getByRole('tab', { name: 'Corak' }).click()
  await page.getByRole('radio', { name: 'Loreng', exact: true }).click()
  await page.getByRole('tab', { name: 'Warna' }).click()
  await page.getByRole('radio', { name: 'Krem' }).click()
  await page.getByRole('tab', { name: 'Mata' }).click()
  for (const choice of await page.getByRole('tabpanel').getByRole('radio').all()) {
    const thumbnailIsUnclipped = await choice.locator('svg[data-face-box]').evaluate((svg) => {
      const face = svg.getBoundingClientRect()
      for (let parent = svg.parentElement; parent; parent = parent.parentElement) {
        const box = parent.getBoundingClientRect()
        const style = getComputedStyle(parent)
        if (/(hidden|clip|auto|scroll)/.test(style.overflowY)) {
          if (face.top < box.top - 1 || face.bottom > box.bottom + 1) return false
        }
        if (/(hidden|clip|auto|scroll)/.test(style.overflowX)) {
          if (face.left < box.left - 1 || face.right > box.right + 1) return false
        }
      }
      return true
    })
    expect(thumbnailIsUnclipped, 'Eye color choices must show the complete face').toBe(true)
  }
  await page.getByRole('radio', { name: 'Hijau' }).click()
  await page.getByRole('tab', { name: 'Bentuk' }).click()
  for (const choice of await page.getByRole('tabpanel').getByRole('radio').all()) {
    await expect(choice).toBeInViewport({ ratio: 1 })
  }
  await page
    .getByRole('radiogroup', { name: 'Bulu' })
    .getByRole('radio', { name: 'Panjang' })
    .click()
  await page
    .getByRole('radiogroup', { name: 'Telinga' })
    .getByRole('radio', { name: 'Lipat' })
    .click()
  await page
    .getByRole('radiogroup', { name: 'Ekor' })
    .getByRole('radio', { name: 'Pendek' })
    .click()
  await page.getByLabel('Nama kucingmu').fill('Tama')
  await expectNoHorizontalScroll(page)
  // Semua pilihan tetap muat satu layar di HP kecil.
  await expect(button(page, 'Adopsi Tama')).toBeInViewport()
  await button(page, 'Adopsi Tama').click()
  await expect(page).toHaveURL(/\/onboarding/)
  const saved = await page.evaluate(
    () =>
      (
        JSON.parse(localStorage.getItem('atum:v1') ?? '{}') as {
          user?: { mascot?: string; settings?: { look?: unknown; catName?: string } }
        }
      ).user,
  )
  expect(saved?.mascot).toBe('atum')
  expect(saved?.settings?.look).toEqual({
    pattern: 'tabby',
    color: 'krem',
    eyes: 'hijau',
    coat: 'panjang',
    ears: 'lipat',
    tail: 'pendek',
  })
  expect(saved?.settings?.catName).toBe('Tama')
})

test('profil: penampilan kucing bisa diubah dan nama dipakai di kartu kucing', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 660 })
  await applyPreset(page, /^Pelajar aktif/)
  await tab(page, 'Profil').click()
  await button(page, /^Ubah penampilan/).click()
  await expect(button(page, 'Simpan')).toBeInViewport({ ratio: 1 })
  await page.getByRole('tab', { name: 'Sifat' }).focus()
  await page.keyboard.press('End')
  await expect(page.getByRole('tab', { name: 'Bentuk' })).toBeFocused()
  await expect(page.getByRole('tab', { name: 'Bentuk' })).toHaveAttribute('aria-selected', 'true')
  await expect(button(page, 'Simpan')).toBeInViewport({ ratio: 1 })
  await page.getByRole('tab', { name: 'Corak' }).click()
  await page.getByRole('radio', { name: 'Loreng', exact: true }).click()
  await page.getByRole('tab', { name: 'Warna' }).click()
  await page.getByRole('radio', { name: 'Oranye' }).click()
  await page.getByLabel('Nama kucingmu').fill('Bubu')
  await button(page, 'Simpan').click()
  await expect(page.getByRole('heading', { name: /^Bubu/ })).toBeVisible()
  const saved = await page.evaluate(
    () =>
      (
        JSON.parse(localStorage.getItem('atum:v1') ?? '{}') as {
          user?: { settings?: { look?: unknown; catName?: string } }
        }
      ).user,
  )
  expect(saved?.settings?.look).toMatchObject({ pattern: 'tabby', color: 'oranye', eyes: 'asli' })
  expect(saved?.settings?.catName).toBe('Bubu')
})

test.describe('cat creator landscape', () => {
  // Mobile WebKit does not expose wheel input; exercise real scroll chaining in both desktop engines.
  test.use({ isMobile: false, hasTouch: false })

  test('profil: pilihan kucing tetap bisa digulir di layar mendatar', async ({ page }) => {
    await page.setViewportSize({ width: 667, height: 375 })
    await applyPreset(page, /^Pelajar aktif/)
    await tab(page, 'Profil').click()
    await button(page, /^Ubah penampilan/).click()
    const sheet = page.getByRole('dialog', { name: 'Buat kucingmu' })
    await sheet.evaluate(async (dialog) => {
      await Promise.all(dialog.getAnimations().map((animation) => animation.finished))
    })
    const bounds = (await sheet.boundingBox())!
    await page.mouse.move(bounds.x + bounds.width / 2, bounds.y + bounds.height / 2)
    await page.mouse.wheel(0, 600)
    const choice = sheet.getByRole('radio', { name: /^Manja/ })
    await expect(choice).toBeInViewport({ ratio: 1 })
    await choice.hover()
    // End the first wheel gesture so the next one hit-tests the choices, not the previous scroller.
    await page.waitForTimeout(300)
    await page.mouse.wheel(0, -600)
    await expect(sheet.getByRole('tab', { name: 'Sifat' })).toBeInViewport({ ratio: 1 })
    await page.mouse.move(bounds.x + bounds.width / 2, bounds.y + bounds.height / 2)
    await page.mouse.wheel(0, 600)
    await expect(choice).toBeInViewport({ ratio: 1 })
    await choice.click()
    await expect(button(page, 'Simpan')).toBeInViewport({ ratio: 1 })
    await button(page, 'Simpan').click()
    await button(page, /^Ubah penampilan/).click()
    await expect(sheet.getByRole('radio', { name: /^Manja/ })).toHaveAttribute(
      'aria-checked',
      'true',
    )
  })
})

test('onboarding: pilihan alasan muat satu layar di HP kecil', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 660 })
  await freshStart(page)
  await button(page, 'Mulai belajar').click()
  // Pilihan bahasa (bahasa Indonesia sudah terpilih).
  await button(page, 'Lanjut').click()
  await button(page, /^Adopsi /).click()
  await page.getByRole('radio', { name: /Budaya/ }).waitFor()
  await settled(page)
  expect(
    await page.evaluate(() => document.documentElement.scrollHeight <= window.innerHeight),
  ).toBe(true)
  await expect(page.getByRole('radio', { name: /Menjadi anime/ })).toHaveCount(0)
  await expect(button(page, 'Lanjut')).toBeDisabled()
})

test('tentang, sumber, dan privasi punya halaman sendiri', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 740 })
  await applyPreset(page, /^Pelajar aktif/)
  await page.goto('/pengaturan')
  const pages = [
    ['Tentang atum', 'Cara belajarnya'],
    ['Sumber materi dan lisensi', 'KanjiVG'],
    ['Privasi dan data', 'Hak kamu'],
  ]
  for (const [title, marker] of pages) {
    await button(page, new RegExp(`^${title}`)).click()
    await expect(page.getByRole('heading', { level: 1, name: title })).toBeVisible()
    await expect(page.getByText(marker, { exact: true }).first()).toBeVisible()
    await expectNoHorizontalScroll(page)
    await page.getByRole('button', { name: 'Kembali' }).click()
  }
})

test('soal muat satu layar di HP kecil tanpa perlu digulir', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 667 })
  await applyPreset(page, /^Pelajar aktif/)
  const fits = async () => {
    await page.locator('h1').first().waitFor()
    await settled(page)
    return page.evaluate(() => document.documentElement.scrollHeight <= window.innerHeight)
  }
  await page.goto('/pelajaran/h-u1-l1')
  expect(await fits()).toBe(true)
})

test('tidak ada gulir ke samping di layar 360 px', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 740 })
  await applyPreset(page, /^Pelajar aktif/)
  for (const name of ['Belajar', 'Ulangan', 'Huruf', 'Profil']) {
    await tab(page, name).click()
    await expectNoHorizontalScroll(page)
  }
})

test('tema bawaan terang walau HP gelap; Ikuti HP dan Gelap tetap bisa dipilih', async ({
  page,
}) => {
  await page.emulateMedia({ colorScheme: 'dark' })
  await applyPreset(page, /^Pelajar aktif/)
  const background = () => page.evaluate(() => getComputedStyle(document.body).backgroundColor)
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'light')
  expect(await background()).toBe('rgb(255, 249, 242)')
  await page.goto('/pengaturan')
  await expect(page.getByRole('radio', { name: 'Terang' })).toBeChecked()
  await page.getByRole('radio', { name: 'Ikuti HP' }).click()
  await expect(page.locator('html')).not.toHaveAttribute('data-theme')
  expect(await background()).toBe('rgb(15, 28, 36)')
  await page.reload()
  await expect(page.locator('html')).not.toHaveAttribute('data-theme')
  await page.getByRole('radio', { name: 'Gelap' }).click()
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark')
  await page.getByRole('radio', { name: 'Terang' }).click()
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'light')
  expect(await background()).toBe('rgb(255, 249, 242)')
})

test('tema tersimpan dipasang sejak dokumen dimuat, sebelum aplikasi', async ({ page }) => {
  await page.emulateMedia({ colorScheme: 'dark' })
  await applyPreset(page, /^Pelajar aktif/)
  for (const [theme, expected] of [
    ['dark', 'dark'],
    ['system', null],
    ['light', 'light'],
  ] as const) {
    await page.evaluate((value) => {
      const state = JSON.parse(localStorage.getItem('atum:v1')!)
      state.user.settings.theme = value
      localStorage.setItem('atum:v1', JSON.stringify(state))
    }, theme)
    // Aplikasi tidak dimuat sama sekali: atributnya hanya bisa dari skrip awal di index.html.
    await page.route('**/src/main.tsx', (route) => route.abort())
    await page.reload()
    // Hanya layar pembuka statis dari index.html, belum ada isi aplikasi.
    await expect(page.locator('#root > .boot')).toBeVisible()
    expect(await page.locator('html').getAttribute('data-theme')).toBe(expected)
    await page.unroute('**/src/main.tsx')
  }
})

test('akun baru di HP gelap: halaman dimuat terang tanpa kedipan gelap', async ({ page }) => {
  await page.emulateMedia({ colorScheme: 'dark' })
  await page.goto('/')
  // Sebelum aplikasi terpasang pun atributnya sudah terang (dipasang di index.html).
  const html = await (await page.request.get('/')).text()
  expect(html).toContain('data-theme="light"')
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'light')
  expect(await page.evaluate(() => getComputedStyle(document.body).backgroundColor)).toBe(
    'rgb(255, 249, 242)',
  )
})

test('ulangan: latihan pilihan dan daftar kosakata', async ({ page }) => {
  await applyPreset(page, /^Pelajar aktif/)
  await tab(page, 'Ulangan').click()
  await expect(page.getByRole('heading', { name: 'Kosakatamu' })).toBeVisible()
  await page.getByRole('radio', { name: 'Lemah' }).click()
  await button(page, 'Latihan').click()
  await button(page, /Pasangkan cepat/).click()
  await playUntil(page, /Latihan selesai|Nilai sempurna/)
})

/** Menggores satu goresan: ikuti jalurnya, atau jalan terbalik kalau `reverse`. */
async function drawStroke(page: Page, index: number, reverse = false, sameFrame = false) {
  const points = await page.evaluate(
    ([strokeIndex, backwards]) => {
      const svg = document.querySelector<SVGSVGElement>('svg[aria-label^="Area menulis"]')
      const path = svg?.querySelectorAll<SVGPathElement>('path')[Number(strokeIndex) + 1]
      const matrix = svg?.getScreenCTM()
      if (!path || !matrix) return []
      const total = path.getTotalLength()
      const list = Array.from({ length: 20 }, (_, i) => {
        const point = path.getPointAtLength((total * i) / 19)
        const screen = new DOMPoint(point.x, point.y).matrixTransform(matrix)
        return { x: screen.x, y: screen.y }
      })
      return backwards ? list.reverse() : list
    },
    [index, reverse] as const,
  )
  const [first, ...rest] = points
  if (!first) throw new Error('Area menulis tidak ada')
  await page.mouse.move(first.x, first.y)
  await page.mouse.down()
  if (sameFrame) {
    await page.evaluate((points) => {
      const svg = document.querySelector('svg[aria-label^="Area menulis"]')!
      for (const point of points)
        svg.dispatchEvent(
          new PointerEvent('pointermove', {
            bubbles: true,
            pointerId: 1,
            pointerType: 'mouse',
            buttons: 1,
            clientX: point.x,
            clientY: point.y,
          }),
        )
      svg.dispatchEvent(
        new PointerEvent('pointerup', {
          bubbles: true,
          pointerId: 1,
          pointerType: 'mouse',
          buttons: 0,
        }),
      )
    }, rest)
  } else for (const point of rest) await page.mouse.move(point.x, point.y, { steps: 2 })
  await page.mouse.up()
}

test('kana: menulis huruf mengikuti urutan goresan', async ({ page }) => {
  // Bunyi efek dihitung dari osilator Web Audio yang dibuat `audioService.cue`.
  await page.addInitScript(() => {
    const counter = { oscillators: 0 }
    Object.assign(window, { counter })
    const original = AudioContext.prototype.createOscillator
    AudioContext.prototype.createOscillator = function (...args) {
      counter.oscillators += 1
      return original.apply(this, args)
    }
  })
  await applyPreset(page, /^Tamu setelah sesi pertama/)
  await linkAccount(page)
  await tab(page, 'Huruf').click()
  await button(page, /^Pelajari/).click()
  for (let step = 0; step < 40; step += 1) {
    await settled(page)
    if (await page.getByRole('heading', { name: 'Tulis huruf ini' }).isVisible()) break
    if (await button(page, 'Oke, sudah kenal').isVisible())
      await button(page, 'Oke, sudah kenal').click()
    else if (await button(page, 'Lanjut').isVisible()) await button(page, 'Lanjut').click()
    else if (await page.locator('[role="group"][aria-label="Jawabanmu"] button').count()) {
      await page.locator('[role="group"][aria-label="Jawabanmu"] button').first().click()
      await button(page, 'Periksa').click()
    } else await page.waitForTimeout(200)
  }
  await expect(page.getByText('Goresan 1 dari 3')).toBeVisible()
  await drawStroke(page, 0, true)
  await expect(page.getByText('Goresan 1 dari 3')).toBeVisible()
  const sounds = () =>
    page.evaluate(
      () => (window as unknown as { counter: { oscillators: number } }).counter.oscillators,
    )
  for (const index of [0, 1, 2]) await drawStroke(page, index)
  const before = await sounds()
  await expect(page.getByText('Rapi!')).toBeVisible()
  await expect(page.getByText('Urutan goresannya sudah benar.')).toBeVisible()
  // Benar di soal menulis huruf juga berbunyi lewat layanan yang sama dengan soal lain.
  await expect.poll(sounds).toBeGreaterThan(before)
})

test('kana: urutan goresan keliru dikoreksi tanpa membuat jawaban salah', async ({ page }) => {
  await applyPreset(page, /^Tamu setelah sesi pertama/)
  await linkAccount(page)
  await tab(page, 'Huruf').click()
  await button(page, /^Pelajari/).click()
  for (let step = 0; step < 40; step += 1) {
    await settled(page)
    if (await page.getByRole('heading', { name: 'Tulis huruf ini' }).isVisible()) break
    if (await button(page, 'Oke, sudah kenal').isVisible())
      await button(page, 'Oke, sudah kenal').click()
    else if (await button(page, 'Lanjut').isVisible()) await button(page, 'Lanjut').click()
    else if (await page.locator('[role="group"][aria-label="Jawabanmu"] button').count()) {
      await page.locator('[role="group"][aria-label="Jawabanmu"] button').first().click()
      await button(page, 'Periksa').click()
    } else await page.waitForTimeout(200)
  }
  await expect(page.getByText('Goresan 1 dari 3')).toBeVisible()
  await page.waitForTimeout(600) // soal masuk dengan gerak; menggores sebelum selesai meleset dari jalurnya
  await drawStroke(page, 2)
  await expect(page.getByText('Goresan itu nanti. Mulai dari titik biru.')).toBeVisible()
  for (const index of [0, 1, 2]) await drawStroke(page, index)
  await expect(page.getByText('Rapi!')).toBeVisible()
  await expect(page.getByText('Ingat urutan goresan tadi.')).toBeVisible()
  await expect(page.getByText(/Hurufnya jadi, tapi/)).toHaveCount(0)
})

test('kanji: menulis kanji mengikuti urutan goresan dan memperlihatkan artinya', async ({
  page,
}) => {
  await applyPreset(page, /^Mulai kanji/)
  await tab(page, 'Huruf').click()
  await page.getByRole('radio', { name: 'Kanji' }).click()
  await button(page, /^Pelajari 2 kanji/).click()
  for (let step = 0; step < 40; step += 1) {
    await settled(page)
    if (await page.getByRole('heading', { name: 'Tulis huruf ini' }).isVisible()) break
    if (await button(page, 'Oke, sudah kenal').isVisible())
      await button(page, 'Oke, sudah kenal').click()
    else if (await button(page, 'Lanjut').isVisible()) await button(page, 'Lanjut').click()
    else if (await page.locator('[role="group"][aria-label="Jawabanmu"] button').count()) {
      await page.locator('[role="group"][aria-label="Jawabanmu"] button').first().click()
      await button(page, 'Periksa').click()
    } else await page.waitForTimeout(200)
  }
  // 人 dikenalkan di paw pertama; kedua goresannya dipandu.
  await expect(page.getByRole('heading', { name: 'Tulis huruf ini' })).toBeVisible()
  await expect(page.getByText('Goresan 1 dari 2')).toBeVisible()
  await expect(page.getByText('orang', { exact: true }).first()).toBeVisible()
  await page.waitForTimeout(600) // soal masuk dengan gerak; menggores sebelum selesai meleset dari jalurnya
  await drawStroke(page, 0)
  await expect(page.getByText('Goresan 2 dari 2')).toBeVisible()
  await drawStroke(page, 1)
  await expect(page.getByText('Rapi!')).toBeVisible()
})

test('kanji: titik goresan dalam satu frame tidak hilang', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 660 })
  await applyPreset(page, /^Mulai kanji/)
  await seedKanjiTraceOnly(page)
  await page.goto('/latihan-kana/kanji')
  await expect(page.getByRole('heading', { name: 'Tulis dari ingatan' })).toBeVisible()
  await page.locator('svg[aria-label^="Area menulis"]').hover()
  await drawStroke(page, 0, false, true)
  await expect(page.getByText('Goresan 2 dari 2')).toBeVisible()
  await drawStroke(page, 1, false, true)
  await expect(button(page, 'Lanjut')).toBeVisible()
})

for (const mistake of [false, true]) {
  test(`kanji: produksi mandiri ${mistake ? 'dengan kesalahan tidak' : 'tanpa kesalahan'} menguasai huruf`, async ({
    page,
  }) => {
    await page.setViewportSize({ width: 375, height: 660 })
    await applyPreset(page, /^Mulai kanji/)
    await seedKanjiTraceOnly(page)
    await page.goto('/latihan-kana/kanji')
    await expect(page.getByRole('heading', { name: 'Tulis dari ingatan' })).toBeVisible()
    const canvas = page.locator('svg[aria-label^="Area menulis"]')
    await expect(canvas).toBeVisible()
    await expect(canvas).toHaveAttribute('aria-label', /orang/)
    await expect(page.locator('[class*="traceKana"]')).toHaveCount(0)
    await expect(canvas.locator('[class*="traceBase"]:visible')).toHaveCount(0)
    await expect(canvas.locator('[class*="traceGuide"]')).toHaveCount(0)
    await page.waitForTimeout(600)
    if (mistake) await drawStroke(page, 0, true)
    await drawStroke(page, 0)
    await expect(page.getByText('Goresan 2 dari 2')).toBeVisible()
    const nativeDragAllowed = await canvas.evaluate((svg) =>
      [svg, svg.querySelector('[class*="traceDone"]')!].map((target) =>
        target.dispatchEvent(new DragEvent('dragstart', { bubbles: true, cancelable: true })),
      ),
    )
    expect(nativeDragAllowed).toEqual([false, false])
    await drawStroke(page, 1)
    await expect(button(page, 'Lanjut')).toBeVisible()
    await expect(page.getByText(/Hurufnya jadi, tapi/)).toHaveCount(0)
    await playUntil(page, /Latihan selesai|Nilai sempurna/)
    const item = await page.evaluate(
      () => JSON.parse(localStorage.getItem('atum:v1') ?? '{}').srs.items['kanji:人'],
    )
    expect(item.lvl).toBe(mistake ? 3 : 6)
    expect(item.ng).toBe(mistake ? 1 : 0)
  })
}

// Pemilik, 29 November 2026: urutan goresan yang keliru tetap dianggap benar, tapi urutan yang benar ditunjukkan
// dan goresannya baru diterima sesuai urutan.
test('kanji: urutan goresan keliru dikoreksi tanpa membuat jawaban salah', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 660 })
  await applyPreset(page, /^Mulai kanji/)
  await seedKanjiTraceOnly(page)
  await page.goto('/latihan-kana/kanji')
  await expect(page.getByRole('heading', { name: 'Tulis dari ingatan' })).toBeVisible()
  const canvas = page.locator('svg[aria-label^="Area menulis"]')
  await page.waitForTimeout(600)
  await drawStroke(page, 1)
  await expect(page.getByText('Goresan itu nanti. Mulai dari titik biru.')).toBeVisible()
  await expect(canvas.locator('[class*="traceDone"]')).toHaveCount(0)
  await expect(canvas.locator('[class*="traceGuide"]')).toHaveCount(1)
  await drawStroke(page, 0)
  await expect(page.getByText('Goresan 2 dari 2')).toBeVisible()
  await expect(canvas.locator('[class*="traceGuide"]')).toHaveCount(0)
  await drawStroke(page, 1)
  await expect(button(page, 'Lanjut')).toBeVisible()
  await expect(page.getByText(/Hurufnya jadi, tapi/)).toHaveCount(0)
  await playUntil(page, /Latihan selesai|Nilai sempurna/)
  const item = await page.evaluate(
    () => JSON.parse(localStorage.getItem('atum:v1') ?? '{}').srs.items['kanji:人'],
  )
  expect(item.lvl).toBe(6)
  expect(item.ng).toBe(0)
})

test('tantangan kilat: 60 detik, hasil tersimpan, dan bisa main lagi', async ({ page }) => {
  await page.clock.install()
  await applyPreset(page, /^Mulai Tahap 3/)
  await page.goto('/ulangan')
  await button(page, 'Latihan').click()
  await button(page, /Tantangan kilat/).click()
  await expect(page.getByRole('heading', { name: 'Tantangan kilat' })).toBeVisible()
  await page.getByRole('radio', { name: 'Semua' }).click()
  await page.getByRole('button', { name: 'Mulai', exact: true }).click()
  await expect(page.getByText(/^Skor/)).toBeVisible()
  await page.keyboard.press('1')
  await page.clock.fastForward(1000)
  await page.clock.fastForward(61_000)
  await expect(page.getByText(/Waktu habis!|Rekor baru!/)).toBeVisible()
  const kilat = await page.evaluate(
    () => JSON.parse(localStorage.getItem('atum:v1') ?? '{}').progress.lessons.kilat,
  )
  expect(kilat.timesCompleted).toBe(1)
  // Kegiatan pertama hari itu menaikkan streak, jadi layar streak muncul sekali (pemilik, 30 November 2026).
  await page.getByRole('button', { name: 'Lanjut', exact: true }).click()
  await expect(page.locator('[data-summary-step="streak"]')).toBeVisible()
  await page.getByRole('button', { name: 'Main lagi' }).click()
  await expect(page.getByText(/^Skor/)).toBeVisible()
  await page.clock.fastForward(61_000)
  await expect(page.getByText(/Waktu habis!|Rekor baru!/)).toBeVisible()
  await expect(page.getByRole('button', { name: 'Lanjut', exact: true })).toHaveCount(0)
  await page.getByRole('button', { name: 'Main lagi' }).click()
  await expect(page.getByText(/^Skor/)).toBeVisible()
})

test('cerita bergambar: dibuka dari lembar unit yang lulus, dibaca, lalu dijawab', async ({
  page,
}) => {
  await applyPreset(page, /^Mulai kanji/)
  await page.goto('/cerita/f-u4')
  await expect(page.getByText('Hari pertama di kelas')).toBeVisible()
  // Romaji per huruf menyela teks Jepang, jadi bandingkan tanpa rt.
  await expect
    .poll(() =>
      page.evaluate(() =>
        [...document.querySelectorAll('[lang="ja"]')].some((node) => {
          const copy = node.cloneNode(true) as HTMLElement
          copy.querySelectorAll('rt').forEach((rt) => rt.remove())
          return copy.textContent?.includes('はじめまして')
        }),
      ),
    )
    .toBe(true)
  await page.getByRole('button', { name: 'Lihat artinya' }).click()
  await expect(page.getByText('Salam kenal.').first()).toBeVisible()
  // Satu panel, dengan artinya terbuka, muat di 375 x 660 tanpa gulir.
  await page.setViewportSize({ width: 375, height: 660 })
  await page.waitForTimeout(300)
  const overflow = await page.evaluate(
    () => document.documentElement.scrollHeight - window.innerHeight,
  )
  expect(overflow).toBeLessThanOrEqual(1)
  // Panel cerita kini dibaca per dialog (6 bagian), jadi Lanjut ditekan sampai soal paham pertama muncul.
  for (
    let part = 0;
    part < 12 && !(await page.getByText('Paham ceritanya?').isVisible());
    part += 1
  ) {
    await expect(page.getByRole('button', { name: 'Lanjut', exact: true })).toBeEnabled()
    await page.getByRole('button', { name: 'Lanjut', exact: true }).click()
  }
  for (const answer of ['Ace', 'Sedikit']) {
    await expect(page.getByText('Paham ceritanya?')).toBeVisible()
    await expect(page.getByRole('button', { name: 'Lanjut', exact: true })).toBeDisabled()
    await page.getByRole('button', { name: answer, exact: true }).click()
    await page.getByRole('button', { name: 'Lanjut', exact: true }).click()
  }
  await expect(page.getByRole('heading', { name: 'Cerita selesai!' })).toBeVisible()
  // Ringkasan bertahap (Summary): akurasi di langkah pertama, tombol ke peta di langkah terakhir.
  await expect(page.getByRole('group', { name: 'Akurasi: 2/2' })).toBeVisible()
  const kept = await page.evaluate(
    () => JSON.parse(localStorage.getItem('atum:v1') ?? '{}').progress.lessons['cerita-f-u4'],
  )
  expect(kept).toMatchObject({ timesCompleted: 1, bestAccuracy: 1 })
  const back = page.getByRole('button', { name: 'Kembali ke peta' })
  for (let step = 0; step < 4 && !(await back.isVisible()); step++)
    await page.getByRole('button', { name: 'Lanjut', exact: true }).click()
  await back.click()
  await expect(page).toHaveURL(/\/belajar/)
})

// Tes pemberitahuan romaji berhenti dihapus: RomajiNotice tidak lagi ditawarkan (Keputusan bagian 1, Batas romaji).
