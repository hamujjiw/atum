import { readFileSync } from 'node:fs'
import { expect, test, type Page } from './base.ts'
import { applyPreset, playUntil, summaryNext } from './helpers.ts'
import unit from '../../content/units/h-u1.json' with { type: 'json' }

const button = (page: Page, name: string) => page.getByRole('button', { name, exact: true })

/** Tinggal satu sesi di pelajaran pertama Hiroshima; koban dan klaim diatur lewat `closet`. */
async function seed(page: Page, closet: { today?: number; claimed?: boolean; legacy?: number }) {
  await page.evaluate(
    (options) => {
      const state = JSON.parse(localStorage.getItem('atum:v1') ?? '{}')
      const day = new Date().toLocaleDateString('sv-SE')
      state.progress.lessons['h-u1-l1'] = {
        completedAt: null,
        bestAccuracy: 1,
        timesCompleted: 0,
        sessionsDone: options.sessions - 1,
        xpEarned: 25,
      }
      const claims: Record<string, 1> = { ...state.user.closet.claims }
      // Pencapaian minggu aktif bergantung tanggal; diklaim dulu supaya koban tes hanya dari pelajaran.
      const year = new Date().getFullYear()
      for (const y of [year - 1, year, year + 1])
        for (let w = 1; w <= 53; w += 1) claims[`minggu:${y}-W${String(w).padStart(2, '0')}`] = 1
      if (options.claimed) {
        claims[`sesi:h-u1-l1:${options.sessions}`] = 1
        claims['paw:h-u1-l1'] = 1
        claims[`target:${day}`] = 1
      }
      state.user.closet = {
        ...state.user.closet,
        claims,
        earned: 0,
        ...(options.legacy === undefined ? {} : { legacy: options.legacy }),
        ...(options.today === undefined ? {} : { today: { d: day, n: options.today } }),
      }
      localStorage.setItem('atum:v1', JSON.stringify(state))
    },
    { ...closet, sessions: unit.lessons[0]!.sessions.length },
  )
}

const anim = (page: Page, mode: 'play' | 'still') => page.locator(`[data-koban-anim="${mode}"]`)

/** Menyelesaikan pelajaran sampai layar jari selesai; mengembalikan apakah ringkasan sesi memutar animasi koban. */
async function finishLesson(page: Page, fitSummary = false) {
  await page.goto('/pelajaran/h-u1-l1')
  await playUntil(page, /Pelajaran selesai|Nilai sempurna/)
  await summaryNext(page)
  const played = (await anim(page, 'play').count()) === 1
  if (fitSummary) {
    // Ringkasan layar kedua dengan kalimat koban penuh tetap muat di semua ukuran.
    await expect(page.getByText('Koban hari ini sudah penuh')).toBeVisible()
    await fitsEverywhere(page, 'ringkasan')
    await page.setViewportSize({ width: 390, height: 844 })
  }
  await button(page, 'Lanjut').click()
  await expect(page.getByRole('heading', { name: 'Jari ke-1 selesai!' })).toBeVisible()
  // Layar jari selesai tidak mengulang animasi yang sudah tampil di ringkasan.
  await expect(anim(page, 'play')).toHaveCount(0)
  return played
}

const SIZES = [
  [360, 640],
  [375, 660],
  [375, 667],
  [390, 844],
  [412, 915],
  [430, 932],
] as const

/** Layar satu langkah muat tanpa gulir di semua ukuran HP yang diuji (CLAUDE.md aturan 9). */
async function fitsEverywhere(page: Page, label: string) {
  for (const [width, height] of SIZES) {
    await page.setViewportSize({ width, height })
    // Ukuran baru dipasang dulu, lalu tata letak diberi waktu menyesuaikan sebelum diukur.
    await expect
      .poll(
        () =>
          page.evaluate(() => [
            document.documentElement.scrollWidth <= window.innerWidth,
            document.documentElement.scrollHeight <= window.innerHeight,
          ]),
        { message: `${label} ${width}x${height}: gulir`, timeout: 3000 },
      )
      .toEqual([true, true])
  }
}

const saved = (page: Page) =>
  page.evaluate(
    () =>
      (
        JSON.parse(localStorage.getItem('atum:v1') ?? '{}') as {
          user: { closet: { earned: number; today?: { n: number } } }
        }
      ).user.closet,
  )

test.describe('layar jari selesai: koban harian', () => {
  test('dapat koban: koban terbang ke bilah dan angka harian naik sampai nilai akhir', async ({
    page,
  }) => {
    await applyPreset(page, /^Mulai kanji/)
    await seed(page, { today: 3 })
    expect(await finishLesson(page)).toBe(true)
    await expect(anim(page, 'still')).toHaveCount(1)
    // Sesi (2) + paw (4) + target harian (5, kalau tercapai) mulai dari 3 hari ini.
    const gained = Number((await page.getByText(/^\+\d+ koban$/).innerText()).replace(/\D/g, ''))
    expect(gained).toBeGreaterThanOrEqual(6)
    await expect(page.getByText(`${3 + gained}/15 koban hari ini`)).toBeVisible()
    await expect(page.getByText('Koban hari ini sudah penuh')).toHaveCount(0)
    expect((await saved(page)).today?.n).toBe(3 + gained)
    await fitsEverywhere(page, 'dapat koban')
  })

  test('sisa jatah terpotong, lalu kalimat penuh tampil', async ({ page }) => {
    await applyPreset(page, /^Mulai kanji/)
    await seed(page, { today: 13 })
    expect(await finishLesson(page, true)).toBe(true)
    await expect(page.getByText('+2 koban')).toBeVisible()
    await expect(page.getByText('15/15 koban hari ini')).toBeVisible()
    await expect(page.getByText('Koban hari ini sudah penuh')).toBeVisible()
    await expect(page.getByText(/Ulangan Paw dan ujian tetap memberi koban/)).toBeVisible()
    await fitsEverywhere(page, 'sisa jatah')
  })

  test('jatah sudah penuh: tanpa tambahan, bilah 15/15 dan kalimat penuh', async ({ page }) => {
    await applyPreset(page, /^Mulai kanji/)
    await seed(page, { today: 15 })
    // Jatah terpotong tetap ditampilkan (bilah penuh dan kalimatnya).
    expect(await finishLesson(page)).toBe(true)
    await expect(page.getByText(/^\+\d+ koban$/)).toHaveCount(0)
    await expect(page.getByText('15/15 koban hari ini')).toBeVisible()
    await expect(page.getByText('Koban hari ini sudah penuh')).toBeVisible()
    // Koban dari sesi ini tidak masuk saldo sama sekali, tapi pencapaian tetap bisa nanti.
    expect((await saved(page)).earned).toBe(0)
    await fitsEverywhere(page, 'penuh')
  })

  test('mengulang: baris koban tidak tampil, hanya XP', async ({ page }) => {
    await applyPreset(page, /^Mulai kanji/)
    await seed(page, { today: 4, claimed: true })
    // Tanpa koban dan tidak terpotong: animasi tidak tampil di mana pun.
    expect(await finishLesson(page)).toBe(false)
    await expect(anim(page, 'still')).toHaveCount(0)
    await expect(page.getByText(/koban hari ini/)).toHaveCount(0)
    await expect(page.getByText(/^\+\d+ koban$/)).toHaveCount(0)
    await expect(page.getByText(/^\+\d+ XP$/)).toBeVisible()
    expect((await saved(page)).earned).toBe(0)
    await fitsEverywhere(page, 'ulang')
  })

  test('gerak dikurangi: langsung keadaan akhir', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' })
    await applyPreset(page, /^Mulai kanji/)
    await seed(page, { today: 13 })
    await finishLesson(page)
    // Tanpa menunggu penerbangan: bilah, angka, dan kalimat penuh sudah di nilai akhir.
    await expect(page.getByText('15/15 koban hari ini')).toBeVisible({ timeout: 800 })
    await expect(page.getByText('Koban hari ini sudah penuh')).toBeVisible({ timeout: 800 })
  })
})

test('ringkasan sesi biasa: +2 koban terbang ke bilah harian, koban tidak ikut terbang ke peta', async ({
  page,
}) => {
  await applyPreset(page, /^Mulai kanji/)
  // Target harian dan paw sudah diklaim, jadi sesi pertama ini hanya memberi koban sesi baru (2).
  await seed(page, { today: 3, claimed: true })
  await page.evaluate(() => {
    const state = JSON.parse(localStorage.getItem('atum:v1') ?? '{}')
    state.progress.lessons['h-u1-l1'].sessionsDone = 0
    localStorage.setItem('atum:v1', JSON.stringify(state))
  })
  await page.setViewportSize({ width: 375, height: 660 })
  await page.goto('/pelajaran/h-u1-l1')
  await playUntil(page, /Pelajaran selesai|Nilai sempurna/)
  await summaryNext(page)
  await expect(anim(page, 'play')).toHaveCount(1)
  await expect(page.getByText('+2 koban')).toBeVisible()
  await expect(page.getByText(/^5\/15 koban hari ini$/)).toBeVisible()
  if (process.env.SHOT) {
    await page.waitForTimeout(2500)
    await page.screenshot({ path: `${process.env.SHOT}/ringkasan-koban.png` })
    await page.setViewportSize({ width: 360, height: 640 })
    await page.waitForTimeout(300)
    await page.screenshot({ path: `${process.env.SHOT}/ringkasan-koban-360.png` })
  }
  await fitsEverywhere(page, 'ringkasan +2 koban')
  await button(page, 'Lanjut').click()
  await expect(page).toHaveURL(/\/belajar/)
  await expect(page.getByRole('status').filter({ hasText: /koban/ })).toHaveCount(0)
})

test('ujian tahap lulus: animasi koban di layar lulus dan layar tetap muat', async ({ page }) => {
  // Soal ujian diganti soal satu pilihan supaya pasti lulus (sama dengan tes lompat tahap di flows.spec).
  const exam = JSON.parse(readFileSync('content/exams/tahap-1-ujian.json', 'utf8')) as {
    questions: { id: string; items: string[] }[]
  }
  exam.questions = exam.questions.map((question) => ({
    id: question.id,
    items: question.items,
    type: 'L09',
    prompt: { before: 'これは', after: 'です' },
    choices: ['ほん'],
    answer: 'ほん',
  }))
  await page.route('**/content/exams/tahap-1-ujian.json*', (route) =>
    route.fulfill({
      contentType: 'application/javascript',
      body: `export default ${JSON.stringify(exam)}`,
    }),
  )
  await applyPreset(page, /^Siap ujian tahap/)
  await page.goto('/ujian-tahap/1')
  await playUntil(page, /Tahap 1 selesai/)
  // Ringkasan ujian bertahap (skor, bukti, streak, hadiah): koban terbang di langkah hadiah.
  // Lencana baru (streak 7 hari dari preset) punya layar sendiri di ringkasan (ed946140), jadi langkahnya bisa lebih dari empat.
  for (let step = 0; step < 6 && !(await anim(page, 'play').count()); step++)
    await button(page, 'Lanjut').click()
  await expect(anim(page, 'play')).toHaveCount(1)
  await expect(page.getByText(/^\+\d+ koban$/)).toBeVisible()
  await fitsEverywhere(page, 'ujian tahap lulus')
})

test('cerita: animasi koban di layar selesai, tidak tampil saat diulang tanpa koban', async ({
  page,
}) => {
  await applyPreset(page, /^Mulai kanji/)
  for (const round of [1, 2]) {
    await page.goto('/cerita/f-u4')
    // Panel cerita kini dibaca per dialog, jadi Lanjut ditekan sampai soal paham pertama tampil.
    for (let part = 0; part < 12 && !(await button(page, 'Ace').isVisible()); part += 1)
      await button(page, 'Lanjut').click()
    for (const answer of ['Ace', 'Sedikit']) {
      await button(page, answer).click()
      await button(page, 'Lanjut').click()
    }
    await expect(page.getByRole('heading', { name: 'Cerita selesai!' })).toBeVisible()
    // Ringkasan bertahap: koban di langkah hadiah, tombol ke peta di langkah terakhir.
    const back = button(page, 'Kembali ke peta')
    let played = 0
    for (let step = 0; step < 4 && !(await back.isVisible()); step++) {
      played += await anim(page, 'play').count()
      if (played) break
      await button(page, 'Lanjut').click()
    }
    if (round === 1) {
      await expect(anim(page, 'play')).toHaveCount(1)
      await expect(page.getByText('Pencapaian', { exact: true })).toBeVisible()
      await expect(page.getByText('+5 koban', { exact: true })).toBeVisible()
      await expect(page.locator('[data-koban-wallet="play"]')).toBeVisible()
      await expect(page.locator('[data-koban-daily]')).toHaveCount(0)
      await fitsEverywhere(page, 'cerita selesai')
      await page.setViewportSize({ width: 1280, height: 800 })
    } else {
      expect(played).toBe(0)
    }
    for (let step = 0; step < 4 && !(await back.isVisible()); step++)
      await button(page, 'Lanjut').click()
    await back.click()
    await expect(page).toHaveURL(/\/belajar/)
    // Koban tidak ikut terbang ke peta: animasinya sudah di layar selesai.
    await expect(page.getByRole('status').filter({ hasText: /koban/ })).toHaveCount(0)
  }
})

test('Toko: baris koban harian dan kartu migrasi sekali untuk pengguna lama', async ({ page }) => {
  await applyPreset(page, /^Siap ujian tahap/)
  await page.evaluate(() => {
    const state = JSON.parse(localStorage.getItem('atum:v1') ?? '{}')
    const day = new Date().toLocaleDateString('sv-SE')
    state.user.closet.today = { d: day, n: 9 }
    state.user.closet.legacy = 500
    delete state.user.closet.seen
    localStorage.setItem('atum:v1', JSON.stringify(state))
  })
  await page.goto('/lemari?tab=toko')
  await expect(page.getByText('Hari ini: 9 dari 15 koban harian')).toBeVisible()
  await expect(page.getByText(/Koban didapat dari pelajaran, ulangan Paw/)).toBeVisible()
  await button(page, 'Oke').click()
  await page.reload()
  await expect(page.getByText(/Koban didapat dari pelajaran/)).toHaveCount(0)
  // Hari lain dianggap 0.
  await page.evaluate(() => {
    const state = JSON.parse(localStorage.getItem('atum:v1') ?? '{}')
    state.user.closet.today = { d: '2020-01-01', n: 9 }
    localStorage.setItem('atum:v1', JSON.stringify(state))
  })
  await page.reload()
  await expect(page.getByText('Hari ini: 0 dari 15 koban harian')).toBeVisible()
})
