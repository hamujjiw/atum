import { expect, test, type Page } from './base.ts'
import { seedVerifiedKana } from './accounts.ts'
import { freshStart, settled, toMap } from './helpers'
import { expectLetterAccount, LETTER_ACCOUNTS, prepareLetterAccount } from './letterAccount'

/**
 * Layar satu langkah harus muat tanpa gulir di setiap ukuran HP yang didukung, dan tidak pernah bergulir ke
 * samping. 320 x 568 tidak termasuk: di ukuran itu boleh bergulir sedikit.
 */
const SIZES: [number, number][] = [
  [360, 640],
  [375, 660],
  [375, 667],
  [390, 844],
  [412, 915],
  [430, 932],
]

const button = (page: Page, name: string | RegExp) =>
  page.getByRole('button', typeof name === 'string' ? { name, exact: true } : { name })

async function expectFits(page: Page, screen: string, wait = 600) {
  await page.waitForTimeout(wait)
  const [height, width, innerHeight, innerWidth] = await page.evaluate(() => [
    document.documentElement.scrollHeight,
    document.documentElement.scrollWidth,
    window.innerHeight,
    window.innerWidth,
  ])
  expect(width, `${screen}: gulir ke samping`).toBeLessThanOrEqual(innerWidth)
  expect(height, `${screen}: gulir ke bawah`).toBeLessThanOrEqual(innerHeight)
}

for (const [width, height] of SIZES) {
  test(`layar satu langkah muat di ${width} x ${height}`, async ({ page }) => {
    await page.setViewportSize({ width, height })
    await freshStart(page)
    await expect(page).toHaveURL(/\/mulai/)
    // Rangkaian pembuka sambutan selesai sekitar 5 detik.
    await expectFits(page, 'sambutan', 5500)
    await button(page, 'Mulai belajar').click()
    await expectFits(page, 'sapaan')
    await button(page, 'Lanjut').click()
    await expectFits(page, 'pilih bahasa')
    await button(page, 'Lanjut').click()
    await expectFits(page, 'cerita')
    await button(page, 'Lewati').click()
    await expectFits(page, 'buat kucing')
    await page.getByRole('tab', { name: 'Bentuk' }).click()
    await expectFits(page, 'buat kucing: bentuk')
    await button(page, /^Adopsi /).click()
    await expectFits(page, 'alasan belajar')
    await page.getByRole('radio', { name: /Budaya/ }).click()
    await button(page, 'Lanjut').click()
    await expectFits(page, 'target harian')
    await page.getByRole('radio', { name: /Normal/ }).click()
    await button(page, 'Lanjut').click()
    await expectFits(page, 'huruf')
    await page.getByRole('radio', { name: /Belum sama sekali/ }).click()
    await button(page, 'Lanjut').click()
    await expectFits(page, 'rute belajar')
    await button(page, 'Lanjut').click()
    await expect(page).toHaveURL(/\/kana$/)
    await expect(page.getByRole('dialog', { name: 'Gerbang Kana' })).toBeVisible()
    await button(page, 'Lewati').click()
    await page.getByRole('radio', { name: 'Kanji', exact: true }).click({ force: true })
    // Lembar kunci kana berjudul "Menuju Fukuoka" sejak 9fd3bdc1 (gerbang kota dijelaskan).
    const lockSheet = page.getByRole('dialog', { name: 'Menuju Fukuoka', exact: true })
    await expect(lockSheet.getByRole('button', { name: 'Tes kana', exact: true })).toBeInViewport({
      ratio: 1,
    })
    await lockSheet.getByRole('button', { name: 'Tutup', exact: true }).click()
    await expect(lockSheet).toBeHidden()
    // Pelajaran "Huruf bertitik" (#136) dibuka sebelum tes; muatnya diperiksa kana-stage.spec, di sini dilewati.
    await page.evaluate(() => {
      const state = JSON.parse(localStorage.getItem('atum:v1') ?? 'null')
      state.progress.kana = { version: 1, passed: {}, ...state.progress.kana, marksLesson: true }
      localStorage.setItem('atum:v1', JSON.stringify(state))
    })
    await page.reload()
    await settled(page)
    await button(page, 'Tes kana').click()
    await expectFits(page, 'pengantar tes kana')
    await button(page, 'Lanjut').click()
    await expectFits(page, 'soal baca kana')
    await button(page, 'Kembali').click()
    await seedVerifiedKana(page)
    await expectFits(page, 'pilihan sesudah kana')
    await page.goto('/pelajaran/f-u1-l1')
    await settled(page)
    // Pemula: sesi pertama langsung soal kata baru (sapaan dengan romaji), tanpa kartu huruf.
    await expectFits(page, 'soal pertama')
  })
}

/** Surat dibuka dengan menandai ujian tahap pemicunya lulus, lalu membuka rutenya langsung. */
async function openLetter(page: Page, letterId: string) {
  await freshStart(page)
  await page.getByRole('button', { name: 'Coba mode demo' }).click()
  await page.getByRole('button', { name: /Mulai Hiroshima/ }).click()
  await page.evaluate(() => {
    const state = JSON.parse(localStorage.getItem('atum:v1') ?? 'null')
    state.progress.units['tahap-4-ujian'] = { status: 'completed' }
    state.user.settings.arrivals = [
      ...new Set([...(state.user.settings.arrivals ?? []), 'hiroshima']),
    ]
    localStorage.setItem('atum:v1', JSON.stringify(state))
  })
  await page.goto(`/surat/${letterId}`)
}

/** Soal paham (pilihan pertama), balasan dilewati, sampai kartu selesai; `fit` memeriksa tiap layar muat. */
async function answerLetter(page: Page, fit: boolean, reread = false) {
  const heading = page.getByText('Paham suratnya?')
  await expect(heading).toBeVisible()
  for (let n = 1; n <= 3; n += 1) {
    if (fit) await expectFits(page, `soal paham ${n}`, 450)
    await page.getByRole('group').last().getByRole('button').first().click()
    if (fit) await expectFits(page, `soal paham ${n} dijawab`, 450)
    await button(page, 'Lanjut').click()
  }
  await expect(page.getByText('Balas surat').first()).toBeVisible()
  if (fit) await expectFits(page, 'balasan', 450)
  await page.getByRole('textbox').fill('nichiyoubi ni eiga wo mimashita')
  await button(page, 'Kirim').click()
  if (fit) await expectFits(page, 'balasan dinilai', 450)
  await button(page, 'Lanjut').click()
  await expect(page.locator('[data-summary-step="score"]')).toBeVisible()
  await expect(page.getByRole('heading', { name: 'Surat selesai!' })).toBeVisible()
  await expect(page.getByRole('group', { name: /^(Waktu|Rekor baru!):/ })).toBeVisible()
  if (fit) await expectFits(page, 'nilai surat', 450)
  await button(page, 'Lanjut').click()
  await expect(page.locator('[data-summary-step="progress"]')).toBeVisible()
  await expect(page.getByText('Tersimpan di Profil', { exact: true })).toBeVisible()
  await expect(page.getByText(/\d\/3 benar · \d kata disimpan/)).toBeVisible()
  if (fit) await expectFits(page, 'kemajuan surat', 450)
  const summary = page.locator('[data-summary-step]')
  if (!reread) {
    await button(page, 'Lanjut').click()
    // Langkah kebiasaan: streak kalau streak naik hari ini, selain itu target harian.
    await expect(
      page.locator('[data-summary-step="streak"], [data-summary-step="goal"]'),
    ).toBeVisible()
    if (fit) await expectFits(page, 'streak surat', 450)
  }
  // Lencana baru tampil di layarnya sendiri sebelum hadiah (permintaan pemilik 30 November 2026, ed946140);
  // preset Mulai Hiroshima berstreak 6, jadi surat pertamanya memberi streak-7.
  while ((await summary.getAttribute('data-summary-final')) !== 'true') {
    const before = await summary.getAttribute('data-summary-step')
    await button(page, 'Lanjut').click()
    await expect(summary).not.toHaveAttribute('data-summary-step', before!)
  }
  // Surat pertama memberi hadiah; baca ulang (target harian sudah tercapai) selesai di progres tanpa hadiah ulang.
  await expect(summary).toHaveAttribute('data-summary-step', reread ? 'progress' : 'rewards')
  await expect(page.locator('[data-koban-anim="play"]')).toHaveCount(reread ? 0 : 1)
  await expect(page.locator('[data-summary-final="true"]')).toBeVisible()
  if (fit) await expectFits(page, 'surat selesai', 450)
}

for (const [width, height] of SIZES) {
  test(`surat-h3: soal paham, balasan, dan selesai muat di ${width} x ${height}`, async ({
    page,
  }) => {
    await page.setViewportSize({ width, height })
    await openLetter(page, 'surat-h3')
    const dialog = page.getByRole('dialog', { name: /Surat dari Atum/ })
    await expect(dialog).toBeVisible()
    const sheets = await dialog.getByRole('button', { name: /^Ke lembar/ }).count()
    await dialog.getByRole('button', { name: `Ke lembar ${sheets}` }).click()
    await button(page, 'Selesai membaca').click()
    await answerLetter(page, true)
    await button(page, 'Kembali ke peta').click()
    await expect(page).toHaveURL(/\/belajar/)
  })

  test.describe(`${width} x ${height}`, () => {
    test.use({ viewport: { width, height }, isMobile: true, hasTouch: true })
    for (const account of LETTER_ACCOUNTS)
      test(`surat-h3: tiap lembar muat tanpa gulir, akun ${account}`, async ({ page }) => {
        await prepareLetterAccount(page, account)
        await page.goto('/surat/surat-h3')
        const dialog = page.getByRole('dialog', { name: /Surat dari Atum/ })
        await expect(dialog).toBeVisible()
        await expectLetterAccount(page, account)
        const sheets = await dialog.getByRole('button', { name: /^Ke lembar/ }).count()
        expect(sheets).toBeGreaterThan(1)
        for (let index = 0; index < sheets; index += 1) {
          await dialog.getByRole('button', { name: `Ke lembar ${index + 1}` }).click()
          await expectFits(page, `surat lembar ${index + 1}`, 450)
          const measure = await page.evaluate(() => {
            const text = document.querySelector<HTMLElement>('[lang="ja"][class*="text"]')
            const probe = text?.querySelector<HTMLElement>('[data-probe]')
            if (!text || !probe) return null
            const lineHeight = 34
            const top = text.getBoundingClientRect().top
            const baseline = probe.getBoundingClientRect().bottom - top
            const shift = parseFloat(getComputedStyle(text).getPropertyValue('--rule-shift'))
            const paras = [...text.querySelectorAll('p')].map(
              (p) => p.getBoundingClientRect().height,
            )
            return {
              overflow: text.scrollHeight - text.clientHeight,
              // Garis ada di tiap 34 px mulai 32,5 px, digeser sebesar --rule-shift.
              gap: shift + (lineHeight - 1.5) - baseline,
              lineMultiples: paras.every(
                (h) => Math.abs(h / lineHeight - Math.round(h / lineHeight)) < 0.02,
              ),
            }
          })
          expect(measure, 'teks surat ada').not.toBeNull()
          expect(measure?.overflow, `lembar ${index + 1} meluap`).toBeLessThanOrEqual(0)
          expect(measure?.lineMultiples, 'tinggi baris tetap 34 px').toBe(true)
          expect(measure?.gap, 'garis menempel di bawah huruf').toBeGreaterThanOrEqual(0)
          expect(measure?.gap).toBeLessThanOrEqual(3)
        }
      })
  })
}

test('surat-h3: ketuk kata membuka arti, Simpan dan batal Simpan', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 660 })
  await openLetter(page, 'surat-h3')
  const dialog = page.getByRole('dialog', { name: /Surat dari Atum/ })
  // Pembuka surat: へ kata baru dari surat.
  await dialog.getByRole('button', { name: 'へ', exact: true }).first().click()
  const pop = page.getByRole('dialog', { name: 'へ' })
  await expect(pop).toContainText('untuk, kepada')
  await expect(pop).toContainText('Kata baru')
  await pop.getByRole('button', { name: 'Simpan' }).click()
  await expect(pop.getByRole('button', { name: 'Disimpan' })).toBeVisible()
  const due = () =>
    page.evaluate(
      () => JSON.parse(localStorage.getItem('atum:v1') ?? '{}').srs.items['vocab:letter-he'],
    )
  expect((await due())?.lvl).toBe(1)
  await pop.getByRole('button', { name: 'Disimpan' }).click()
  expect(await due()).toBeUndefined()
  await page.keyboard.press('Escape')
  await expect(pop).toHaveCount(0)
})

test('surat: belum terbuka dialihkan ke peta', async ({ page }) => {
  await freshStart(page)
  await page.getByRole('button', { name: 'Coba mode demo' }).click()
  await page.getByRole('button', { name: /Mulai Hiroshima/ }).click()
  await page.goto('/surat/surat-h3')
  // Surat dimuat dulu (kompilasi pertama di server pengembangan bisa lama), baru dialihkan.
  await page.waitForURL((url) => !url.pathname.startsWith('/surat/'), { timeout: 30_000 })
})

/** Peta Belajar sesudah ujian Tahap 3 Hiroshima lulus, supaya popup surat muncul. */
async function toMapWithLetter(page: Page) {
  await freshStart(page)
  await page.getByRole('button', { name: 'Coba mode demo' }).click()
  await page.getByRole('button', { name: /Mulai Hiroshima/ }).click()
  await toMap(page)
  await page.addInitScript(() => {
    if (sessionStorage.getItem('atum:test:letter-map')) return
    const state = JSON.parse(localStorage.getItem('atum:v1') ?? 'null')
    state.progress.units['tahap-4-ujian'] = { status: 'completed' }
    localStorage.setItem('atum:v1', JSON.stringify(state))
    sessionStorage.setItem('atum:test:letter-map', '1')
  })
  await page.reload()
}

test('surat: popup amplop muncul sekali dan didahulukan dari ngobrol, titik di tab Profil', async ({
  page,
}) => {
  await page.setViewportSize({ width: 375, height: 660 })
  await toMapWithLetter(page)
  const popup = page.getByRole('dialog', { name: 'Surat dari Atum' })
  // Popup menunggu animasi pembuka selesai (useSplashDone), sekitar 3 detik.
  await expect(popup).toBeVisible({ timeout: 30_000 })
  await expect(page.getByRole('dialog')).toHaveCount(1)
  await expect(popup.getByText('Dikirim dari Fukuoka')).toBeVisible()
  await expect(page.getByRole('link', { name: /Profil.*ada surat baru/i })).toBeVisible()

  // Nanti saja menutupnya; tawaran ngobrol tidak ikut muncul di kunjungan peta yang sama.
  await button(page, 'Nanti saja').click()
  await expect(popup).toHaveCount(0)
  await page.waitForTimeout(1500)
  await expect(page.getByRole('dialog')).toHaveCount(0)

  // Dibuka ulang: tawarannya datang lagi, dibuka, lalu surat terbaca sampai selesai.
  await page.reload()
  await expect(popup).toBeVisible()
  await button(page, 'Buka surat').click()
  await expect(page.getByRole('dialog', { name: 'Surat dari Atum' })).toBeVisible()
  await expect(page.getByText('Lembar 1 dari 2')).toBeVisible({ timeout: 4000 })
  await button(page, 'Lanjut').click()
  await button(page, 'Selesai membaca').click()
  await answerLetter(page, false)
  await button(page, 'Kembali ke peta').click()
  await expect(page.getByRole('dialog')).toHaveCount(0)
  // Sudah dibuka: tidak ditawarkan lagi dan titik di Profil hilang.
  await expect(page.getByRole('link', { name: /Profil.*ada surat baru/i })).toHaveCount(0)
  await page.reload()
  await page.waitForTimeout(1500)
  await expect(page.getByRole('dialog', { name: 'Surat dari Atum' })).toHaveCount(0)
})

test('surat: popup amplop muat tanpa gulir di semua ukuran', async ({ page }) => {
  await toMapWithLetter(page)
  for (const [width, height] of SIZES) {
    await page.setViewportSize({ width, height })
    await expect(page.getByRole('dialog', { name: 'Surat dari Atum' })).toBeVisible({
      timeout: 15_000,
    })
    const box = await page.getByRole('dialog', { name: 'Surat dari Atum' }).boundingBox()
    expect(box?.y, `${width}x${height}: popup terpotong di atas`).toBeGreaterThanOrEqual(0)
    expect(
      (box?.y ?? 0) + (box?.height ?? 0),
      `${width}x${height}: popup terpotong di bawah`,
    ).toBeLessThanOrEqual(height)
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(
      width,
    )
  }
})

test('surat: kartu Surat di Profil, baca ulang dengan waktu terbaik, daftar lembar bawah', async ({
  page,
}) => {
  await page.setViewportSize({ width: 375, height: 660 })
  await toMapWithLetter(page)
  await expect(button(page, 'Nanti saja')).toBeVisible({ timeout: 30_000 })
  await button(page, 'Nanti saja').click()
  await page
    .getByRole('navigation')
    .getByRole('link', { name: /Profil/ })
    .click()
  await expect(page.getByRole('heading', { name: 'Surat', exact: true })).toBeVisible()
  await expect(page.getByText('1 surat', { exact: true })).toBeVisible()

  // Amplop baru masih bersegel; dibuka dari Profil, selesai kembali ke Profil.
  await page.getByRole('button', { name: /Surat dari Atum, Surat baru/ }).click()
  await expect(page).toHaveURL(/\/surat\/surat-h3/)
  await button(page, 'Lanjut').click()
  await button(page, 'Selesai membaca').click()
  await answerLetter(page, false)
  await button(page, 'Kembali ke Profil').click()
  await expect(page).toHaveURL(/\/profil/)

  // Sudah dibuka: tanpa titik baru; baca ulang membandingkan dengan waktu terbaik.
  await page.getByRole('button', { name: 'Surat dari Atum', exact: true }).click()
  await button(page, 'Lanjut').click()
  await button(page, 'Selesai membaca').click()
  await answerLetter(page, false, true)
  await button(page, 'Kembali ke Profil').click()

  await button(page, 'Lihat semua surat').click()
  const sheet = page.getByRole('dialog')
  await expect(sheet.getByText(/Terbaik \d/)).toBeVisible()
  await sheet.getByRole('button', { name: /Surat dari Atum/ }).click()
  await expect(page).toHaveURL(/\/surat\/surat-h3/)
})

test('surat: preset demo Siap surat menawarkan surat pertama', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 660 })
  await freshStart(page)
  await page.getByRole('button', { name: 'Coba mode demo' }).click()
  await page.getByRole('button', { name: /Siap surat/ }).click()
  await expect(page.getByRole('dialog', { name: 'Surat dari Atum' })).toBeVisible({
    timeout: 8000,
  })
})

test('bacaan ubin: kanji selalu berfurigana kana, romaji hanya di atas kana', async ({ page }) => {
  // Uraian romaji per huruf dan romaji di atas kanji dihapus dari Keputusan (26 November 2026), digantikan
  // Batas romaji dan Aturan kanji (Keputusan bagian 2): kanji yang belum dipelajari selalu diberi furigana kana.
  await page.goto('/_komponen')
  const [romaji, furigana] = [page.getByTestId('tiles').first(), page.getByTestId('tiles').nth(1)]
  await expect(romaji.locator('rt').first()).toBeVisible()
  const readings = await romaji
    .locator('rt:not([class*="rtBlank"])')
    .evaluateAll((nodes) => nodes.map((node) => [node.getAttribute('lang'), node.textContent]))
  const kana = readings.filter(([, text]) =>
    /[\p{Script=Hiragana}\p{Script=Katakana}]/u.test(text ?? ''),
  )
  const latin = readings.filter(([, text]) => /^[a-z]+$/.test(text ?? ''))
  expect(kana.map(([, text]) => text)).toEqual(['み'])
  expect(latin.length + kana.length).toBe(readings.length)
  expect(latin.length).toBeGreaterThan(0)
  expect(new Set(latin.map(([lang]) => lang))).toEqual(new Set(['ja-Latn']))
  // Romaji mati: hanya kanji yang diberi furigana kana.
  // Satuan tanpa furigana punya bacaan kosong (rtBlank) supaya garis dasar dan tinggi sama.
  await expect(furigana.locator('rt:not([class*="rtBlank"])')).toHaveText(['み'])
})
