import { expect, test, type Page } from './base.ts'
import { accountState, realProgressView, seedAccount } from './accounts.ts'
import { applyPreset, expectNoHorizontalScroll } from './helpers.ts'
import { play01, session01, step01, teach01 } from './paw01Play.ts'
import { pawWords } from '../../src/domain/paw01.ts'
import { pawWordSections, visiblePawWordSections } from '../../src/domain/pawWords.ts'
import { coursePawWordId } from '../../src/domain/pawCourse.ts'
import { initialState } from '../../src/services/local/store.ts'

const evidence = { completedAt: 1, bestAccuracy: 1, timesCompleted: 1, sessionsDone: 1 }
const known = { lvl: 1, due: 0, ok: 1, ng: 0, last: 0 }
const cell = (page: Page, word: string) =>
  page.getByRole('button', { name: new RegExp(`^${word}, `) }).first()
const city = (page: Page, name: string) => page.getByRole('radio', { name, exact: true })
const cityWords = (city: string) =>
  pawWordSections
    .filter((section) => section.city === city)
    .reduce((sum, section) => sum + section.words.length, 0)
const okayamaWords = cityWords('okayama')
const n5Words = cityWords('fukuoka') + cityWords('hiroshima')
const level = (page: Page, name: string) =>
  page.getByRole('radiogroup', { name: 'Tingkat JLPT' }).getByRole('radio', { name, exact: true })

test('isi tab Kata: kata kartu Paw, tiap kata sekali, dengan id SRS yang sama dengan peta', () => {
  const ids = pawWordSections.flatMap((section) => section.words.map((word) => word.id))
  expect(new Set(ids).size).toBe(ids.length)
  // Paw 1 sampai 96 (N5+N4) urut sesuai peta; Paw N3 dan N2 (97 sampai 264) ikut tercatat.
  const numbers = pawWordSections.map((section) => section.number)
  expect(numbers.slice(0, 96)).toEqual(Array.from({ length: 96 }, (_, index) => index + 1))
  expect([...numbers].sort((a, b) => a - b)).toEqual(
    Array.from({ length: 264 }, (_, index) => index + 1),
  )
  for (const section of pawWordSections)
    for (const word of section.words) expect(word.id).toBe(coursePawWordId(word.key))
  // Akun baru: Paw aktif (1) dan satu sesudahnya; Hiroshima dan Okayama belum terbuka.
  const { progress } = initialState()
  const { shown, hidden } = visiblePawWordSections(progress, () => false, 'fukuoka')
  expect(shown.map((section) => section.pawId)).toEqual(['paw-01', 'paw-02'])
  expect(hidden).toBe(22)
})

test('akun baru: tab Kata dari Paw, tanpa Pelajari kata, kata tercatat setelah jari 1 Paw 01', async ({
  page,
}) => {
  test.setTimeout(300_000)
  await page.setViewportSize({ width: 375, height: 667 })
  const state = accountState('new')
  state.auth = { status: 'linked', provider: 'email' }
  state.user!.settings.feedPrompt = { handled: ['first-lesson'], lastShownAt: Date.now() }
  await seedAccount(page, state)
  await page.goto('/kata')
  await expect(page.getByRole('heading', { name: 'Koleksi kata' })).toBeVisible()
  // Judul Paw tidak mengulang nama kota yang sudah ada di pemilih kota.
  await expect(
    page.getByRole('heading', { level: 2, name: 'Paw 1 · Kenalkan diri', exact: true }),
  ).toBeVisible()
  await expect(page.getByText(/Paw 2 · /)).toBeVisible()
  await expect(page.getByText(/Paw 3 · /)).toHaveCount(0)
  await expect(city(page, 'Hiroshima')).toHaveCount(0)
  await expect(page.getByRole('button', { name: /Pelajari kata/ })).toHaveCount(0)
  await expect(page.getByRole('button', { name: 'Latihan kata' })).toHaveCount(0)
  const first = pawWords[session01('one', 0).cards.find((card) => 'words' in card)!.words[0]!]!
  await expect(cell(page, first.jp)).toHaveAccessibleName(/Belum dikenalkan$/)
  await expectNoHorizontalScroll(page)
  await page.goto('/pelajari-kata')
  await expect(page).not.toHaveURL(/pelajari-kata/)

  // Jari 1 Paw 01: semua sesinya di peta.
  const sessionCount = step01('one').sessions!.length
  for (let index = 0; index < sessionCount; index += 1) {
    await page.goto('/belajar')
    await page.locator('button[data-toe][data-current]').click()
    await page.locator('[data-start]').click()
    await expect(page).toHaveURL(/\/pelajaran\/paw-01\?langkah=one/)
    const next = page.getByRole('button', { name: 'Lanjut', exact: true })
    await teach01(page, 'one', index)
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
      Array.from({ length: sessionCount }, (_, index) => index).flatMap((index) =>
        session01('one', index).cards.flatMap((card) => ('words' in card ? card.words : [])),
      ),
    ),
  ]
  expect(taught.length).toBeGreaterThan(0)
  await page.goto('/kata')
  for (const key of taught)
    await expect(cell(page, pawWords[key]!.jp)).not.toHaveAccessibleName(/Belum dikenalkan$/)
  await expect(
    page.getByRole('progressbar', {
      name: new RegExp(`^Fukuoka: ${taught.length} dari \\d+ kata`),
    }),
  ).toBeVisible()
  await expect(page.getByRole('button', { name: 'Latihan kata' })).toBeVisible()
})

test('tab Kata preset Mulai Okayama langsung menampilkan total dan progres kota', async ({
  page,
}) => {
  await applyPreset(page, /^Mulai Okayama/)
  const documentStart = await page.evaluate(() => performance.timeOrigin)
  await page.getByRole('link', { name: 'Kata', exact: true }).click()
  await expect(page).toHaveURL(/\/kata$/)
  expect(await page.evaluate(() => performance.timeOrigin)).toBe(documentStart)

  const bar = page.getByRole('progressbar')
  const mochi = page.getByRole('status').filter({ hasText: 'Mochi' })
  await expect(bar).toHaveAccessibleName(`Okayama: 0 dari ${okayamaWords} kata dikenalkan`)
  await expect(city(page, 'Kobe')).toBeDisabled()
  await expect(mochi).toContainText(`${n5Words} kata sudah kamu kumpulkan.`)
  await level(page, 'N5').click()
  await expect(bar).toHaveAccessibleName(
    `Hiroshima: ${cityWords('hiroshima')} dari ${cityWords('hiroshima')} kata dikenalkan`,
  )
  await city(page, 'Fukuoka').click()
  await expect(bar).toHaveAccessibleName(
    `Fukuoka: ${cityWords('fukuoka')} dari ${cityWords('fukuoka')} kata dikenalkan`,
  )
  await expect(mochi).toContainText(`${n5Words} kata sudah kamu kumpulkan.`)
})

test('Okayama belum tampil di tab Kata sebelum Paw 48 selesai', async ({ page }) => {
  await seedAccount(page, accountState('new'))
  await page.goto('/kata')
  await page.getByRole('button', { name: /^Lihat \d+ Paw berikutnya$/ }).click()
  await expect(city(page, 'Fukuoka')).toHaveCount(0)
  await expect(page.getByRole('progressbar', { name: /^Fukuoka: / })).toBeVisible()
  await expect(level(page, 'N5')).toBeChecked()
  await expect(level(page, 'N4')).toBeDisabled()
  for (const name of ['Hiroshima', 'Okayama', 'Kobe']) await expect(city(page, name)).toHaveCount(0)
})

test('Okayama tampil di tab Kata setelah Paw 48 selesai', async ({ page }) => {
  const state = accountState('new')
  for (let paw = 1; paw <= 48; paw += 1)
    state.progress.lessons[`paw-${String(paw).padStart(2, '0')}:palm`] = evidence
  await seedAccount(page, state)
  await page.goto('/kata')
  await expect(level(page, 'N4')).toBeChecked()
  await expect(city(page, 'Okayama')).toBeChecked()
  await expect(city(page, 'Kobe')).toBeDisabled()
  await expect(city(page, 'Fukuoka')).toHaveCount(0)
  await expect(page.getByText(/Paw 49 · /)).toBeVisible()
  await expect(page.getByText(/Paw 50 · /)).toBeVisible()
  await expect(page.getByText(/Paw 51 · /)).toHaveCount(0)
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
test('tab Kata memilih kota aktif dan membatasi kartu serta progres ke kota pilihan', async ({
  page,
}) => {
  const admin = accountState('new')
  admin.demo.admin = true
  admin.user!.settings.city = 'hiroshima'
  const fukuoka = pawWordSections.filter((section) => section.city === 'fukuoka')
  const hiroshima = pawWordSections.filter((section) => section.city === 'hiroshima')
  const fWords = fukuoka.flatMap((section) => section.words)
  const hWords = hiroshima.flatMap((section) => section.words)
  for (const word of fWords.slice(0, 2)) admin.srs.items[word.id] = known
  admin.srs.items[hWords[0]!.id] = known
  await realProgressView(page)
  await seedAccount(page, admin)
  await page.goto('/kota')
  await expect(page.getByRole('button', { name: /Hiroshima/ }).first()).toBeVisible()
  await page.goto('/kata')
  await expect(level(page, 'N5')).toBeChecked()
  await expect(city(page, 'Hiroshima')).toBeChecked()
  await expect(city(page, 'Okayama')).toHaveCount(0)
  await expect(city(page, 'Kobe')).toHaveCount(0)
  await expect(page.getByText(/^Paw 25 · /)).toBeVisible()
  await expect(page.getByText(/^Paw 1 · /)).toHaveCount(0)
  await expect(page.getByRole('progressbar')).toHaveAccessibleName(
    `Hiroshima: 1 dari ${hWords.length} kata dikenalkan`,
  )
  const progress = page.getByRole('progressbar').locator('..')
  await expect(progress.getByText('Hiroshima', { exact: true })).toBeVisible()
  await expect(page.getByRole('status').filter({ hasText: 'Mochi' })).toContainText(
    '3 kata sudah kamu kumpulkan.',
  )
  await page.getByRole('button', { name: /^Lihat \d+ Paw berikutnya$/ }).click()
  await expect(page.getByText(/^Paw 48 · /)).toBeAttached()
  await expect(page.getByText(/^Paw 1 · /)).toHaveCount(0)

  await city(page, 'Fukuoka').click()
  await expect(page.getByText(/^Paw 1 · /)).toBeVisible()
  await expect(page.getByText(/^Paw 3 · |^Paw 25 · /)).toHaveCount(0)
  await expect(page.getByRole('progressbar')).toHaveAccessibleName(
    `Fukuoka: 2 dari ${fWords.length} kata dikenalkan`,
  )
  await expect(page.getByRole('status').filter({ hasText: 'Mochi' })).toContainText(
    '3 kata sudah kamu kumpulkan.',
  )
  await expect(progress.getByText('Fukuoka', { exact: true })).toBeVisible()
  await expect(progress.getByText('N5', { exact: true })).toBeVisible()
  await level(page, 'N4').click()
  await expect(city(page, 'Okayama')).toBeChecked()
  for (const name of ['Fukuoka', 'Hiroshima']) await expect(city(page, name)).toHaveCount(0)
  // Kobe sudah rilis (6 Desember 2026), jadi tidak lagi berlabel "Segera hadir".
  await expect(city(page, 'Kobe')).toBeEnabled()
  await expect(city(page, 'Kobe')).not.toHaveAccessibleDescription(/Segera hadir/)
  await expect(progress.getByText('Okayama', { exact: true })).toBeVisible()
  await expect(progress.getByText('N4', { exact: true })).toBeVisible()
  await expect(page.getByRole('progressbar')).toHaveAccessibleName(
    `Okayama: 0 dari ${okayamaWords} kata dikenalkan`,
  )
  await expect(page.getByRole('status').filter({ hasText: 'Mochi' })).toContainText(
    '3 kata sudah kamu kumpulkan.',
  )
  await level(page, 'N5').click()
  await expect(city(page, 'Hiroshima')).toBeChecked()
})

test('Hiroshima yang terbuka lewat tes tiket tampil di tab Kata', async ({ page }) => {
  const ticket = accountState('new')
  ticket.progress.units['tiket-hiroshima'] = { status: 'completed' }
  await seedAccount(page, ticket)
  await page.goto('/kata')
  await city(page, 'Hiroshima').click()
  await expect(page.getByText(/^Paw 25 · /)).toBeVisible()
  await expect(city(page, 'Okayama')).toHaveCount(0)
})

test('tab Huruf Kanji: hanya kota terbuka yang bisa dipilih, dengan progres kotanya sendiri', async ({
  page,
}) => {
  await seedAccount(page, accountState('new'))
  await page.goto('/kana')
  await page
    .getByRole('radio', { name: 'Kanji' })
    .or(page.getByRole('tab', { name: 'Kanji' }))
    .first()
    .click()
  await expect(city(page, 'Fukuoka')).toHaveCount(0)
  await expect(page.getByRole('progressbar', { name: 'Fukuoka: 0 / 54 tercap' })).toBeVisible()
  for (const name of ['Hiroshima', 'Okayama']) await expect(city(page, name)).toHaveCount(0)
  await expect(level(page, 'N5')).toBeChecked()
  await expect(level(page, 'N4')).toBeDisabled()
  await expect(city(page, 'Kobe')).toHaveCount(0)
})

test('tab Huruf Kanji: progres N4 Okayama tersedia setelah kotanya terbuka', async ({ page }) => {
  const okayama = accountState('new')
  for (let paw = 1; paw <= 48; paw += 1)
    okayama.progress.lessons[`paw-${String(paw).padStart(2, '0')}:palm`] = evidence
  await seedAccount(page, okayama)
  await page.goto('/kana')
  await page
    .getByRole('radio', { name: 'Kanji' })
    .or(page.getByRole('tab', { name: 'Kanji' }))
    .first()
    .click()
  await expect(city(page, 'Okayama')).toBeChecked()
  await expect(level(page, 'N4')).toBeChecked()
  await expect(page.getByRole('progressbar', { name: 'Okayama: 0 / 96 tercap' })).toBeVisible()
  await expect(
    page.getByRole('progressbar').locator('..').getByText('N4', { exact: true }),
  ).toBeVisible()
})
