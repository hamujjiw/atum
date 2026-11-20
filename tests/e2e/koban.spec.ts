import { expect, test, type Page } from './base.ts'
import { applyPreset, playUntil, summaryNext } from './helpers.ts'

const button = (page: Page, name: string) => page.getByRole('button', { name, exact: true })

/** Dua sesi pertama Unit 3 Pelajaran 1 sudah selesai; koban hari ini dan klaim diatur lewat `closet`. */
async function seed(page: Page, closet: { today?: number; claimed?: boolean; legacy?: number }) {
  await page.evaluate((options) => {
    const state = JSON.parse(localStorage.getItem('atum:v1') ?? '{}')
    const day = new Date().toLocaleDateString('sv-SE')
    state.progress.lessons['u3-l1'] = {
      completedAt: null,
      bestAccuracy: 1,
      timesCompleted: 0,
      sessionsDone: 2,
      xpEarned: 25,
    }
    const claims: Record<string, 1> = { ...state.user.closet.claims }
    if (options.claimed) {
      claims['sesi:u3-l1:3'] = 1
      claims['paw:u3-l1'] = 1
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
  }, closet)
}

async function finishLesson(page: Page, fitSummary = false) {
  await page.goto('/pelajaran/u3-l1')
  await playUntil(page, /Pelajaran selesai|Nilai sempurna/)
  await summaryNext(page)
  if (fitSummary) {
    // Ringkasan layar kedua dengan kalimat koban penuh tetap muat di semua ukuran.
    await expect(page.getByText(/Koban harian sudah penuh/)).toBeVisible()
    await fitsEverywhere(page, 'ringkasan')
    await page.setViewportSize({ width: 390, height: 844 })
  }
  await button(page, 'Lanjut').click()
  await expect(page.getByRole('heading', { name: 'Jari ke-1 selesai!' })).toBeVisible()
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
    await finishLesson(page)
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
    await finishLesson(page, true)
    await expect(page.getByText('+2 koban')).toBeVisible()
    await expect(page.getByText('15/15 koban hari ini')).toBeVisible()
    await expect(page.getByText('Koban hari ini sudah penuh')).toBeVisible()
    await expect(page.getByText(/Ulangan unit dan ujian tetap memberi koban/)).toBeVisible()
    await fitsEverywhere(page, 'sisa jatah')
  })

  test('jatah sudah penuh: tanpa tambahan, bilah 15/15 dan kalimat penuh', async ({ page }) => {
    await applyPreset(page, /^Mulai kanji/)
    await seed(page, { today: 15 })
    await finishLesson(page)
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
    await finishLesson(page)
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
  await expect(page.getByText(/Koban sekarang didapat dari pelajaran baru/)).toBeVisible()
  await button(page, 'Oke').click()
  await page.reload()
  await expect(page.getByText(/Koban sekarang didapat/)).toHaveCount(0)
  // Hari lain dianggap 0.
  await page.evaluate(() => {
    const state = JSON.parse(localStorage.getItem('atum:v1') ?? '{}')
    state.user.closet.today = { d: '2020-01-01', n: 9 }
    localStorage.setItem('atum:v1', JSON.stringify(state))
  })
  await page.reload()
  await expect(page.getByText('Hari ini: 0 dari 15 koban harian')).toBeVisible()
})
