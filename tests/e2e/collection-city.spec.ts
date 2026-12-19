import { expect, test } from './base.ts'
import { accountState, seedAccount } from './accounts.ts'
import { expectNoHorizontalScroll, settled } from './helpers.ts'
import {
  defaultCollectionCityForLevel,
  resolveCollectionCity,
  type CollectionCityOption,
} from '../../src/domain/collectionCity.ts'
import { KANA_GROUPS, KANA_STAGE_VERSION } from '../../src/domain/kanaGate.ts'
import {
  fukuokaPaws,
  hiroshimaPaws,
  markPawsCompleted,
  pawItemIds,
} from '../../src/domain/pawMap.ts'
import { paw02 } from '../../src/domain/paw02.ts'
import { fukuokaPawCourse, hiroshimaPawCourse } from '../../src/domain/pawCourse.ts'
import { pawWordCount, pawWordSections } from '../../src/domain/pawWords.ts'

const NOW = 1_765_000_000_000
const known = { lvl: 3, due: NOW + 86_400_000 * 5, ok: 3, ng: 0, last: NOW - 3_600_000 }

const ALL_7_OPTIONS: CollectionCityOption[] = [
  { value: 'fukuoka', level: 'N5', open: true, selectable: true },
  { value: 'hiroshima', level: 'N5', open: true, selectable: true },
  { value: 'okayama', level: 'N4', open: true, selectable: true },
  { value: 'kobe', level: 'N4', open: true, selectable: true },
  { value: 'osaka', level: 'N3', open: true, selectable: true },
  { value: 'kyoto', level: 'N3', open: true, selectable: true },
  { value: 'nagoya', level: 'N3', open: true, selectable: true },
]

function fukuokaDoneAccount() {
  const state = accountState('new')
  const fukIds = fukuokaPaws.map((paw) => paw.id)
  state.user!.settings.city = 'hiroshima'
  state.user!.settings.arrivals = ['fukuoka', 'hiroshima']
  state.progress.kana = {
    version: KANA_STAGE_VERSION,
    passed: Object.fromEntries(KANA_GROUPS.map((group) => [group.id, true as const])),
    marksLesson: true,
    choseStart: true,
  }
  state.progress.lessons = markPawsCompleted({}, fukIds, NOW - 3_600_000)
  for (const id of pawItemIds(fukIds)) {
    state.srs.items[id] = { ...known }
  }
  return state
}

test('domain: pilihan kota bawaan lintas 7 kota N5, N4, dan N3 sesuai materi yang sudah dipelajari', () => {
  // 1. Fukuoka dipelajari, Hiroshima baru terbuka (kosong): bawaan pilih Fukuoka tanpa mengubah level N5.
  expect(
    resolveCollectionCity({
      options: ALL_7_OPTIONS.slice(0, 2),
      currentCity: 'hiroshima',
      learnedCities: new Set(['fukuoka']),
    }),
  ).toBe('fukuoka')

  // 2. Pengguna memilih Hiroshima kosong secara manual: pilihan manual bertahan.
  expect(
    resolveCollectionCity({
      options: ALL_7_OPTIONS.slice(0, 2),
      currentCity: 'hiroshima',
      selectedCity: 'hiroshima',
      learnedCities: new Set(['fukuoka']),
    }),
  ).toBe('hiroshima')

  // 3. Evaluasi terpisah per koleksi: Kata punya Hiroshima (pilih Hiroshima), Pola hanya punya Fukuoka (pilih Fukuoka).
  expect(
    resolveCollectionCity({
      options: ALL_7_OPTIONS.slice(0, 2),
      currentCity: 'hiroshima',
      learnedCities: new Set(['fukuoka', 'hiroshima']),
    }),
  ).toBe('hiroshima')
  expect(
    resolveCollectionCity({
      options: ALL_7_OPTIONS.slice(0, 2),
      currentCity: 'hiroshima',
      learnedCities: new Set(['fukuoka']),
    }),
  ).toBe('fukuoka')

  // 4. Level baru benar-benar kosong (N4 Okayama baru terbuka): tetap di N4 (Okayama), tidak pindah ke N5.
  expect(
    resolveCollectionCity({
      options: ALL_7_OPTIONS.slice(0, 3),
      currentCity: 'okayama',
      learnedCities: new Set(['fukuoka', 'hiroshima']),
    }),
  ).toBe('okayama')

  // Pindah ke level N5 dari N4: pilih kota terakhir di N5 yang punya materi (Hiroshima).
  expect(
    defaultCollectionCityForLevel(
      ALL_7_OPTIONS.slice(0, 3),
      'N5',
      'okayama',
      new Set(['fukuoka', 'hiroshima']),
    ),
  ).toBe('hiroshima')

  // N4 Okayama dipelajari, Kobe baru terbuka (kosong): pilih Okayama.
  expect(
    resolveCollectionCity({
      options: ALL_7_OPTIONS.slice(0, 4),
      currentCity: 'kobe',
      learnedCities: new Set(['fukuoka', 'hiroshima', 'okayama']),
    }),
  ).toBe('okayama')

  // N3 Osaka dipelajari, Kyoto baru terbuka (kosong): pilih Osaka.
  expect(
    resolveCollectionCity({
      options: ALL_7_OPTIONS.slice(0, 6),
      currentCity: 'kyoto',
      learnedCities: new Set(['fukuoka', 'hiroshima', 'okayama', 'kobe', 'osaka']),
    }),
  ).toBe('osaka')

  // N3 Osaka & Kyoto dipelajari, Nagoya baru terbuka (kosong): pilih Kyoto (kota terakhir di N3 yang terisi).
  expect(
    resolveCollectionCity({
      options: ALL_7_OPTIONS,
      currentCity: 'nagoya',
      learnedCities: new Set(['fukuoka', 'hiroshima', 'okayama', 'kobe', 'osaka', 'kyoto']),
    }),
  ).toBe('kyoto')

  // Tanpa learnedCities (mis. pemakai bersama KanjiBoard): tetap mengikuti currentCity seperti aturan lama.
  expect(
    resolveCollectionCity({
      options: ALL_7_OPTIONS.slice(0, 2),
      currentCity: 'hiroshima',
    }),
  ).toBe('hiroshima')
})

const fukuokaPatternTotal =
  2 +
  paw02.steps.flatMap((step) => step.cards.filter((card) => 'pattern' in card)).length +
  fukuokaPawCourse.reduce((sum, paw) => sum + Object.keys(paw.patterns ?? {}).length, 0)
const hiroshimaPatternTotal = hiroshimaPawCourse.reduce(
  (sum, paw) => sum + Object.keys(paw.patterns ?? {}).length,
  0,
)

test('domain: pawItemIds dan markPawsCompleted mencakup seluruh kata Paw Fukuoka & Hiroshima', () => {
  const fukIds = fukuokaPaws.map((paw) => paw.id)
  const items = Object.fromEntries(pawItemIds(fukIds).map((id) => [id, known]))
  const lessons = markPawsCompleted({}, fukIds, NOW)
  const wordStats = pawWordCount(new Set(['fukuoka']), items)
  expect(wordStats.introduced).toBe(wordStats.total)
  expect(fukIds.every((id) => lessons[`${id}:palm`]?.completedAt === NOW)).toBe(true)
  expect(fukuokaPatternTotal).toBeGreaterThan(40)
  expect(hiroshimaPatternTotal).toBeGreaterThan(40)
  expect(pawWordCount(new Set(['hiroshima']), items).introduced).toBe(0)
  expect(hiroshimaPaws.length).toBe(24)
})

for (const viewport of [
  { width: 375, height: 660 },
  { width: 1280, height: 800 },
]) {
  test(`Fukuoka selesai & Hiroshima baru terbuka (${viewport.width}x${viewport.height}): Kata & Pola langsung tampilkan Fukuoka, peta tetap Hiroshima`, async ({
    page,
  }) => {
    await page.setViewportSize(viewport)
    const state = fukuokaDoneAccount()
    await seedAccount(page, state)

    const fukWords = pawWordCount(new Set(['fukuoka']), state.srs.items).introduced
    const fukPats = fukuokaPatternTotal

    // 1. Peta Belajar tetap di Hiroshima.
    await page.goto('/belajar')
    await settled(page)
    await expect(page.getByRole('img', { name: /Papan stasiun Hiroshima/ })).toBeVisible()

    // 2. Tab Kata -> langsung tampil Fukuoka dengan materi nyata, tetap bisa pilih Hiroshima manual.
    await page.goto('/kata')
    await settled(page)
    await expectNoHorizontalScroll(page)
    await expect(page.getByRole('radio', { name: 'N5', exact: true })).toBeChecked()
    await expect(page.getByRole('radio', { name: /Fukuoka/i })).toBeChecked()
    await expect(page.getByRole('progressbar')).toHaveAccessibleName(
      `Fukuoka: ${fukWords} dari ${fukWords} kata dikenalkan`,
    )
    await expect(page.getByText('わたし').first()).toBeVisible()

    // Pilih Hiroshima kosong secara manual -> bertahan, lalu kembali ke Fukuoka tanpa kehilangan progres.
    await page.getByRole('radio', { name: /Hiroshima/i }).click()
    await expect(page.getByRole('radio', { name: /Hiroshima/i })).toBeChecked()
    await expect(page.getByRole('progressbar')).toHaveAccessibleName(/Hiroshima: 0 dari \d+ kata/)
    await page.getByRole('radio', { name: /Fukuoka/i }).click()
    await expect(page.getByRole('radio', { name: /Fukuoka/i })).toBeChecked()
    await expect(page.getByRole('progressbar')).toHaveAccessibleName(
      `Fukuoka: ${fukWords} dari ${fukWords} kata dikenalkan`,
    )

    // 3. Ulangan -> Ringkasan Pola: langsung tampil Fukuoka dengan pola nyata.
    await page.goto('/ulangan')
    await settled(page)
    await page
      .getByRole('radiogroup', { name: 'Ulangan atau ujian' })
      .getByRole('radio', { name: 'Pola', exact: true })
      .click()
    await settled(page)
    await expectNoHorizontalScroll(page)
    await expect(page.getByRole('radio', { name: 'N5', exact: true })).toBeChecked()
    await expect(page.getByRole('radio', { name: /Fukuoka/i })).toBeChecked()
    await expect(page.getByRole('progressbar')).toHaveAccessibleName(
      `Fukuoka: ${fukPats} dari ${fukPats} pola dipelajari`,
    )
    await expect(page.getByText('N1 は N2 です')).toBeVisible()

    // Pilih Hiroshima manual di Pola -> tetap Hiroshima (0 pola), lalu kembali ke Fukuoka.
    await page.getByRole('radio', { name: /Hiroshima/i }).click()
    await expect(page.getByRole('radio', { name: /Hiroshima/i })).toBeChecked()
    await expect(page.getByRole('progressbar')).toHaveAccessibleName(/Hiroshima: 0 dari \d+ pola/)
    await page.getByRole('radio', { name: /Fukuoka/i }).click()
    await expect(page.getByText('N1 は N2 です')).toBeVisible()

    // 4. Kembali ke Peta Belajar: posisi belajar tetap Hiroshima, tidak berubah karena membuka koleksi.
    await page.goto('/belajar')
    await settled(page)
    await expect(page.getByRole('img', { name: /Papan stasiun Hiroshima/ })).toBeVisible()
  })
}

test('koleksi independen: Hiroshima punya kata tetapi belum punya pola -> Kata pilih Hiroshima, Pola tetap Fukuoka', async ({
  page,
}) => {
  await page.setViewportSize({ width: 375, height: 660 })
  const state = fukuokaDoneAccount()
  const firstHiroshimaWord = pawWordSections.find((section) => section.city === 'hiroshima')!
    .words[0]!
  state.srs.items[firstHiroshimaWord.id] = { ...known }
  await seedAccount(page, state)

  await page.goto('/kata')
  await settled(page)
  await expect(page.getByRole('radio', { name: /Hiroshima/i })).toBeChecked()
  await expect(page.getByRole('progressbar')).toHaveAccessibleName(/Hiroshima: 1 dari \d+ kata/)

  await page.goto('/ulangan')
  await settled(page)
  await page
    .getByRole('radiogroup', { name: 'Ulangan atau ujian' })
    .getByRole('radio', { name: 'Pola', exact: true })
    .click()
  await settled(page)
  await expect(page.getByRole('radio', { name: /Fukuoka/i })).toBeChecked()
  await expect(page.getByText('N1 は N2 です')).toBeVisible()
})

test('level baru kosong (N4 Okayama baru terbuka): Kata & Pola tetap di N4 dan tidak pindah ke N5', async ({
  page,
}) => {
  await page.setViewportSize({ width: 375, height: 660 })
  const state = fukuokaDoneAccount()
  const hirIds = hiroshimaPaws.map((paw) => paw.id)
  state.user!.settings.city = 'okayama'
  state.user!.settings.arrivals = ['fukuoka', 'hiroshima', 'okayama']
  state.progress.lessons = markPawsCompleted(state.progress.lessons, hirIds, NOW - 1_800_000)
  for (const id of pawItemIds(hirIds)) {
    state.srs.items[id] = { ...known }
  }
  await seedAccount(page, state)

  await page.goto('/kata')
  await settled(page)
  await expect(page.getByRole('radio', { name: 'N4', exact: true })).toBeChecked()
  await expect(page.getByRole('radio', { name: /Okayama/i })).toBeChecked()
  await expect(page.getByRole('progressbar')).toHaveAccessibleName(/Okayama: 0 dari \d+ kata/)
  // Pindah manual ke N5 memilih kota terakhir yang punya materi di N5 (Hiroshima).
  await page.getByRole('radio', { name: 'N5', exact: true }).click()
  await expect(page.getByRole('radio', { name: /Hiroshima/i })).toBeChecked()

  await page.goto('/ulangan')
  await settled(page)
  await page
    .getByRole('radiogroup', { name: 'Ulangan atau ujian' })
    .getByRole('radio', { name: 'Pola', exact: true })
    .click()
  await settled(page)
  await expect(page.getByRole('radio', { name: 'N4', exact: true })).toBeChecked()
  await expect(page.getByRole('radio', { name: /Okayama/i })).toBeChecked()
  await expect(page.getByRole('progressbar')).toHaveAccessibleName(/Okayama: 0 dari \d+ pola/)
})

test('tiket Hiroshima tanpa menyelesaikan Fukuoka: tidak memalsukan progres Fukuoka sebelum maupun sesudah muat ulang', async ({
  page,
}) => {
  await page.setViewportSize({ width: 375, height: 660 })
  const state = accountState('new')
  state.user!.settings.city = 'hiroshima'
  state.user!.settings.arrivals = ['fukuoka', 'hiroshima']
  state.progress.units['tiket-hiroshima'] = { status: 'completed', testScore: 1 }
  await seedAccount(page, state)

  await page.goto('/kata')
  await settled(page)
  await expect(page.getByRole('radio', { name: 'N5', exact: true })).toBeChecked()
  await expect(page.getByRole('radio', { name: /Hiroshima/i })).toBeChecked()
  await expect(page.getByRole('progressbar')).toHaveAccessibleName(/Hiroshima: 0 dari \d+ kata/)
  await page.getByRole('radio', { name: /Fukuoka/i }).click()
  await expect(page.getByRole('progressbar')).toHaveAccessibleName(/Fukuoka: 0 dari \d+ kata/)

  await page.reload()
  await settled(page)
  await expect(page.getByRole('radio', { name: /Hiroshima/i })).toBeChecked()
  await expect(page.getByRole('progressbar')).toHaveAccessibleName(/Hiroshima: 0 dari \d+ kata/)
})

test('pergantian akun & hak akses: pilihan manual akun A tidak terbawa ke akun baru', async ({
  page,
}) => {
  await page.setViewportSize({ width: 375, height: 660 })
  const state = fukuokaDoneAccount()
  await seedAccount(page, state)
  await page.goto('/kata')
  await settled(page)
  await expect(page.getByRole('radio', { name: /Fukuoka/i })).toBeChecked()
  await page.getByRole('radio', { name: /Hiroshima/i }).click()
  await expect(page.getByRole('radio', { name: /Hiroshima/i })).toBeChecked()

  // Ganti ke akun baru: hapus status seed sesi dan ganti isi localStorage agar simulasi akun berbeda.
  const fresh = accountState('new', NOW + 10_000)
  await page.evaluate((next) => {
    localStorage.setItem('atum:v1', JSON.stringify(next))
  }, fresh)
  await page.reload()
  await settled(page)
  await expect(page.getByRole('radiogroup', { name: 'Kota', exact: true })).toHaveCount(0)
  await expect(page.getByRole('radio', { name: /Fukuoka/i })).toHaveCount(0)
  await expect(page.getByRole('radio', { name: /Hiroshima/i })).toHaveCount(0)
  await expect(page.getByRole('progressbar')).toHaveAccessibleName(/Fukuoka: 0 dari \d+ kata/)
})
