import { expect, test, type Page } from './base.ts'
import { accountState, seedAccount } from './accounts.ts'
import { expectNoHorizontalScroll } from './helpers.ts'
import { play01, session01, teach01 } from './paw01Play.ts'
import { pawWords } from '../../src/domain/paw01.ts'
import { pawWordSections, visiblePawWordSections } from '../../src/domain/pawWords.ts'
import { coursePawWordId } from '../../src/domain/pawCourse.ts'
import { initialState } from '../../src/services/local/store.ts'

const evidence = { completedAt: 1, bestAccuracy: 1, timesCompleted: 1, sessionsDone: 1 }
const cell = (page: Page, word: string) =>
  page.getByRole('button', { name: new RegExp(`^${word}, `) }).first()

test('isi tab Kata: kata kartu Paw, tiap kata sekali, dengan id SRS yang sama dengan peta', () => {
  const ids = pawWordSections.flatMap((section) => section.words.map((word) => word.id))
  expect(new Set(ids).size).toBe(ids.length)
  expect(pawWordSections.map((section) => section.number)).toEqual(
    Array.from({ length: 52 }, (_, index) => index + 1),
  )
  for (const section of pawWordSections)
    for (const word of section.words) expect(word.id).toBe(coursePawWordId(word.key))
  // Akun baru: Paw aktif (1) dan satu sesudahnya; Hiroshima dan Okayama belum terbuka.
  const { progress } = initialState()
  const { shown, hidden } = visiblePawWordSections(
    progress,
    () => false,
    new Set(['fukuoka']),
    'fukuoka',
  )
  expect(shown.map((section) => section.pawId)).toEqual(['paw-01', 'paw-02'])
  expect(hidden).toBe(16)
})

test('akun baru: tab Kata dari Paw, tanpa Pelajari kata, kata tercatat setelah jari 1 Paw 01', async ({
  page,
}) => {
  test.setTimeout(300_000)
  await page.setViewportSize({ width: 375, height: 667 })
  await seedAccount(page, accountState('new'))
  await page.goto('/kata')
  await expect(page.getByRole('heading', { name: 'Koleksi kata' })).toBeVisible()
  // Judul Paw tidak mengulang nama kota yang sudah ada di judul kotanya.
  await expect(
    page.getByRole('heading', { level: 3, name: 'Paw 1 · Kenalkan diri', exact: true }),
  ).toBeVisible()
  await expect(page.getByText(/Paw 2 · /)).toBeVisible()
  await expect(page.getByText(/Paw 3 · /)).toHaveCount(0)
  await expect(page.getByRole('heading', { name: /Hiroshima/ })).toHaveCount(0)
  await expect(page.getByRole('button', { name: /Pelajari kata/ })).toHaveCount(0)
  await expect(page.getByRole('button', { name: 'Latihan kata' })).toHaveCount(0)
  const first = pawWords[session01('one', 0).cards.find((card) => 'words' in card)!.words[0]!]!
  await expect(cell(page, first.jp)).toHaveAccessibleName(/Belum dikenalkan$/)
  await expectNoHorizontalScroll(page)
  await page.goto('/pelajari-kata')
  await expect(page).not.toHaveURL(/pelajari-kata/)

  // Jari 1 Paw 01: tiga sesi di peta.
  for (let index = 0; index < 3; index += 1) {
    await page.goto('/belajar')
    await page.locator('button[data-toe][data-current]').click()
    await page.locator('[data-start]').click()
    await expect(page).toHaveURL(/\/pelajaran\/paw-01\?langkah=one/)
    const next = page.getByRole('button', { name: 'Lanjut', exact: true })
    await teach01(page, 'one', index)
    if (session01('one', index).cards.some((card) => 'pattern' in card)) await next.click()
    await play01(page, 'one', index)
    for (let round = 0; round < 8 && !page.url().endsWith('/belajar'); round++)
      await next.click({ timeout: 3000 }).catch(() => {})
    await expect(page).toHaveURL(/\/belajar$/)
  }
  await expect
    .poll(() =>
      page.evaluate(
        () =>
          JSON.parse(localStorage.getItem('atum:v1')!).progress.lessons['paw-01:one']?.completedAt,
      ),
    )
    .toBeTruthy()
  const taught = [
    ...new Set(
      [0, 1, 2].flatMap((index) =>
        session01('one', index).cards.flatMap((card) => ('words' in card ? card.words : [])),
      ),
    ),
  ]
  expect(taught.length).toBeGreaterThan(0)
  await page.goto('/kata')
  for (const key of taught)
    await expect(cell(page, pawWords[key]!.jp)).not.toHaveAccessibleName(/Belum dikenalkan$/)
  await expect(
    page.getByRole('progressbar', { name: new RegExp(`^${taught.length} dari \\d+ kata`) }),
  ).toBeVisible()
  await expect(page.getByRole('button', { name: 'Latihan kata' })).toBeVisible()
})

test('Okayama belum tampil di tab Kata sebelum Paw 36 selesai', async ({ page }) => {
  await seedAccount(page, accountState('new'))
  await page.goto('/kata')
  await page.getByRole('button', { name: /^Lihat \d+ Paw berikutnya$/ }).click()
  await expect(page.getByRole('heading', { name: /Fukuoka/ })).toBeVisible()
  await expect(page.getByRole('heading', { name: /Hiroshima|Okayama/ })).toHaveCount(0)
})

test('Okayama tampil di tab Kata setelah Paw 36 selesai', async ({ page }) => {
  const state = accountState('new')
  for (let paw = 1; paw <= 36; paw += 1)
    state.progress.lessons[`paw-${String(paw).padStart(2, '0')}:palm`] = evidence
  await seedAccount(page, state)
  await page.goto('/kata')
  await expect(page.getByRole('heading', { level: 2, name: /Okayama/ })).toBeVisible()
  await expect(page.getByText(/Paw 37 · /)).toBeVisible()
  await expect(page.getByText(/Paw 38 · /)).toBeVisible()
  await expect(page.getByText(/Paw 39 · /)).toHaveCount(0)
})

for (const size of [
  { width: 360, height: 640 },
  { width: 1280, height: 800 },
])
  test(`tab Kata muat tanpa gulir samping dan tanpa romaji, ${size.width}`, async ({ page }) => {
    await page.setViewportSize(size)
    const state = accountState('new')
    state.user!.settings.romaji = 'always'
    await seedAccount(page, state)
    await page.goto('/kata')
    await page.getByRole('button', { name: /^Lihat \d+ Paw berikutnya$/ }).click()
    await expectNoHorizontalScroll(page)
    await expect(page.locator('main rt[lang="ja-Latn"]')).toHaveCount(0)
  })

// Kota terbuka di tab Kata memakai aturan yang sama dengan pemilih kota: admin dan tes tiket membuka Hiroshima
// (laporan pemilik 28 November 2026: Hiroshima dibuka lewat Ganti kota, tab Kata tetap Fukuoka).
test('Hiroshima yang terbuka di pemilih kota juga tampil di tab Kata, kota pilihan paling atas', async ({
  page,
}) => {
  const admin = accountState('new')
  admin.demo.admin = true
  admin.user!.settings.city = 'hiroshima'
  await seedAccount(page, admin)
  await page.goto('/kota')
  await expect(page.getByRole('button', { name: /Hiroshima/ }).first()).toBeVisible()
  await page.goto('/kata')
  await expect(page.getByRole('heading', { level: 2 }).first()).toHaveText(/Hiroshima/)
  await expect(page.getByText(/^Paw 19 · /)).toBeVisible()
})

test('Hiroshima yang terbuka lewat tes tiket tampil di tab Kata', async ({ page }) => {
  const ticket = accountState('new')
  ticket.progress.units['tiket-hiroshima'] = { status: 'completed' }
  await seedAccount(page, ticket)
  await page.goto('/kata')
  const more = page.getByRole('button', { name: /^Lihat \d+ Paw berikutnya$/ })
  if (await more.isVisible()) await more.click()
  await expect(page.getByRole('heading', { level: 2, name: /Hiroshima/ })).toBeVisible()
  await expect(page.getByRole('heading', { level: 2, name: /Okayama/ })).toHaveCount(0)
})

test('tab Huruf Kanji: kartu per tingkat dari data, N4 terkunci sampai kotanya terbuka', async ({
  page,
}) => {
  await seedAccount(page, accountState('new'))
  await page.goto('/kana')
  await page
    .getByRole('radio', { name: 'Kanji' })
    .or(page.getByRole('tab', { name: 'Kanji' }))
    .first()
    .click()
  await expect(page.getByRole('progressbar', { name: 'Kanji N5: 0 dari 100 tercap' })).toBeVisible()
  await expect(page.getByRole('progressbar', { name: 'Kanji N4 terkunci, 96 kanji' })).toBeVisible()
})

test('tab Huruf Kanji: kartu N4 terbuka setelah Okayama terbuka', async ({ page }) => {
  const okayama = accountState('new')
  for (let paw = 1; paw <= 36; paw += 1)
    okayama.progress.lessons[`paw-${String(paw).padStart(2, '0')}:palm`] = evidence
  await seedAccount(page, okayama)
  await page.goto('/kana')
  await page
    .getByRole('radio', { name: 'Kanji' })
    .or(page.getByRole('tab', { name: 'Kanji' }))
    .first()
    .click()
  await expect(page.getByRole('progressbar', { name: 'Kanji N4: 0 dari 96 tercap' })).toBeVisible()
})
