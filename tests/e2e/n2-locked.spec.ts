import { expect, test } from './base.ts'
import { accountState, seedAccount } from './accounts.ts'
import { expectNoHorizontalScroll } from './helpers.ts'
import { isUpcomingLevel, N2_RELEASED, UPCOMING_LEVELS } from '../../src/domain/city.ts'
import { resolveCollectionCity } from '../../src/domain/collectionCity.ts'

test.skip(N2_RELEASED, 'N2 sudah dirilis; lihat n2-release.spec.ts')

// N2 disembunyikan sementara (menuju ekspansi 4 kota / 96 Paw), sehingga kembali menjadi slot terkunci
// "Segera hadir" berisi ajakan Feed Atum (komponen FeedSoon) di Pilih Kota, JLPT, Latsol, dan koleksi.
const COPY = {
  id: {
    soon: 'Segera hadir',
    invite: 'Mau ini cepat hadir? Yuk, bantu atum.',
    simulation: 'Simulasi N2 segera hadir.',
    latsol: 'Latihan soal N2 segera hadir.',
    collection: 'Materi N2 segera hadir.',
    examTab: 'Ujian',
    patternsTab: 'Pola',
    back: 'Kembali',
  },
  en: {
    soon: 'Coming soon',
    invite: 'Want this sooner? Help atum out.',
    simulation: 'N2 simulation is coming soon.',
    latsol: 'N2 practice sets are coming soon.',
    collection: 'N2 content is coming soon.',
    examTab: 'Exam',
    patternsTab: 'Patterns',
    back: 'Back',
  },
} as const

test('domain: N2 sementara masuk UPCOMING_LEVELS selama ekspansi 4 kota', () => {
  expect([...UPCOMING_LEVELS]).toEqual(['N2'])
  expect(isUpcomingLevel('N2')).toBe(true)
  for (const level of ['N5', 'N4', 'N3']) expect(isUpcomingLevel(level)).toBe(false)
  expect(
    resolveCollectionCity({
      options: [
        { value: 'fukuoka', level: 'N5', open: true, selectable: true },
        { value: 'nagoya', level: 'N3', open: true, selectable: true },
      ],
      currentCity: 'yokohama',
    }),
  ).toBe('nagoya')
})

for (const viewport of [
  { width: 360, height: 640 },
  { width: 375, height: 660 },
  { width: 1280, height: 800 },
]) {
  for (const lang of ['id', 'en'] as const) {
    for (const admin of [false, true]) {
      // Admin sama dengan pengguna biasa di N2 saat terkunci sebagai UPCOMING_LEVELS, jadi cukup satu ukuran.
      if (admin && viewport.width !== 375) continue
      test(`N2 terkunci berisi Feed Atum di Pilih Kota dan JLPT: ${admin ? 'admin' : 'pengguna biasa'}, ${viewport.width}, ${lang}`, async ({
        page,
      }) => {
        const copy = COPY[lang]
        await page.setViewportSize(viewport)
        await page.addInitScript((value) => localStorage.setItem('atum:lang', value), lang)
        const state = accountState('new')
        if (admin) state.auth = { status: 'linked', provider: 'email', admin: true }
        await seedAccount(page, state)

        // Pilih Kota: tab N2 terkunci, isinya kartu Segera hadir tunggal dan ajakan Feed Atum, tanpa tombol masuk kota.
        await page.goto('/kota')
        const cityTab = page.getByRole('radio', { name: 'N2', exact: true })
        await expect(cityTab).toHaveAccessibleDescription(copy.soon)
        await expect(
          page.getByRole('radio', { name: 'N3', exact: true }),
        ).not.toHaveAccessibleDescription(copy.soon)
        await cityTab.click()
        await expect(cityTab).toHaveAttribute('aria-checked', 'true')
        await expect(page.getByText(copy.soon, { exact: true })).toBeVisible()
        await expect(page.getByText('JLPT N2', { exact: true })).toBeVisible()
        await expect(page.getByText(copy.invite, { exact: true })).toBeVisible()
        await expect(page.getByRole('main').getByRole('button')).toHaveCount(1)
        await expectNoHorizontalScroll(page)
        if (viewport.width < 1024) {
          expect(
            await page.evaluate(() => document.documentElement.scrollHeight),
          ).toBeLessThanOrEqual(viewport.height)
        }
        await page.getByRole('button', { name: 'Feed Atum', exact: true }).click()
        await expect(page).toHaveURL('/feed-atum')
        await page.getByRole('button', { name: copy.back, exact: true }).click()
        await expect(page).toHaveURL('/kota')

        // JLPT: N2 menampilkan atum tidur, keterangan segera hadir, dan ajakan Feed Atum, tanpa simulasi atau latihan.
        await page.goto('/ujian/jlpt')
        await expect(
          page.getByRole('radio', { name: 'N2', exact: true }),
        ).toHaveAccessibleDescription(copy.soon)
        await page.getByRole('radio', { name: 'N2', exact: true }).click()
        await expect(page.getByText(copy.simulation, { exact: true })).toBeVisible()
        await expect(page.getByText(copy.invite, { exact: true })).toBeVisible()
        await expect(page.getByRole('main').getByRole('button')).toHaveCount(1)
        await expect(page.getByRole('main').getByRole('heading', { level: 2 })).toHaveCount(0)
        await expectNoHorizontalScroll(page)
        if (viewport.width < 1024) {
          expect(
            await page.evaluate(() => document.documentElement.scrollHeight),
          ).toBeLessThanOrEqual(viewport.height)
        }
        await page.getByRole('button', { name: 'Feed Atum', exact: true }).click()
        await expect(page).toHaveURL('/feed-atum')
        await page.getByRole('button', { name: copy.back, exact: true }).click()
        await expect(page).toHaveURL('/ujian/jlpt')

        // N3 tetap terbuka: tidak berisi keterangan segera hadir.
        await page.goto('/ujian/jlpt')
        await page.getByRole('radio', { name: 'N3', exact: true }).click()
        await expect(page.getByText(copy.invite, { exact: true })).toHaveCount(0)
        await expect(
          page.getByRole('main').getByRole('heading', { level: 2 }).first(),
        ).toBeVisible()

        // Latihan soal JLPT di tab Ulangan -> Ujian: N2 menampilkan Feed Atum.
        await page.goto('/ulangan')
        await page.getByRole('radio', { name: copy.examTab, exact: true }).click()
        const hubN2 = page.getByRole('radio', { name: 'N2', exact: true })
        await expect(hubN2).toHaveAccessibleDescription(copy.soon)
        await hubN2.click()
        await expect(page.getByText(copy.latsol, { exact: true })).toBeVisible()
        await expect(page.getByText(copy.invite, { exact: true })).toBeVisible()
        await expectNoHorizontalScroll(page)
        await page.getByRole('button', { name: 'Feed Atum', exact: true }).click()
        await expect(page).toHaveURL('/feed-atum')
        await page.getByRole('button', { name: copy.back, exact: true }).click()
        await expect(page).toHaveURL('/ulangan')

        // Tab Kata, Kanji, dan Pola: N2 menampilkan Feed Atum melalui CollectionPicker.
        await page.goto('/kata')
        const wordN2 = page.getByRole('radio', { name: 'N2', exact: true })
        await expect(wordN2).toHaveAccessibleDescription(copy.soon)
        await wordN2.click()
        await expect(page.getByText(copy.collection, { exact: true })).toBeVisible()
        await expect(page.getByText(copy.invite, { exact: true })).toBeVisible()
        await expectNoHorizontalScroll(page)
        await page.getByRole('button', { name: 'Feed Atum', exact: true }).click()
        await expect(page).toHaveURL('/feed-atum')
        await page.getByRole('button', { name: copy.back, exact: true }).click()
        await expect(page).toHaveURL('/kata')

        await page.goto('/kana')
        await page.getByRole('radio', { name: 'Kanji', exact: true }).click()
        const kanjiN2 = page.getByRole('radio', { name: 'N2', exact: true })
        await expect(kanjiN2).toHaveAccessibleDescription(copy.soon)
        await kanjiN2.click()
        await expect(page.getByText(copy.collection, { exact: true })).toBeVisible()
        await expect(page.getByText(copy.invite, { exact: true })).toBeVisible()
        await expectNoHorizontalScroll(page)

        await page.goto('/ulangan')
        await page.getByRole('radio', { name: copy.patternsTab, exact: true }).click()
        const patternN2 = page.getByRole('radio', { name: 'N2', exact: true })
        await expect(patternN2).toHaveAccessibleDescription(copy.soon)
        await patternN2.click()
        await expect(page.getByText(copy.collection, { exact: true })).toBeVisible()
        await expect(page.getByText(copy.invite, { exact: true })).toBeVisible()
        await expectNoHorizontalScroll(page)
      })
    }
  }
}

test('admin dengan kota tersimpan yokohama tidak membocorkan N2 di Pola, Kanji, Kata, Belajar, atau Profil', async ({
  page,
}) => {
  await page.setViewportSize({ width: 375, height: 660 })
  await page.addInitScript(() => {
    localStorage.setItem('atum:lang', 'id')
    localStorage.setItem('atum:pref:adminAllLearned', 'true')
  })
  const state = accountState('new')
  state.auth = { status: 'linked', provider: 'email', uid: 'admin-n2-guard', admin: true }
  if (!state.user) throw new Error('Akun uji belum ada')
  state.user.settings.city = 'yokohama'
  state.user.settings.arrivals = [
    'fukuoka',
    'hiroshima',
    'okayama',
    'kobe',
    'osaka',
    'kyoto',
    'nagoya',
    'shizuoka',
    'yokohama',
    'tokyo',
    'sendai',
  ]
  for (let paw = 1; paw <= 264; paw += 1) {
    const id = `paw-${String(paw).padStart(2, '0')}`
    for (const step of ['one', 'two', 'three', 'four', 'palm']) {
      state.progress.lessons[`${id}:${step}`] = {
        completedAt: 1,
        bestAccuracy: 1,
        timesCompleted: 1,
        sessionsDone: 1,
      }
    }
  }
  await seedAccount(page, state)

  const assertClean = async () => {
    const body = await page.locator('body').innerText()
    expect(body).not.toMatch(
      /\bshizuoka\b|\byokohama\b|\btokyo\b|\bsendai\b|paw\s*169|paw\s*193|paw\s*216|paw\s*240|paw\s*241|paw\s*264/i,
    )
    await expectNoHorizontalScroll(page)
  }

  // Tab Kata, Kanji, dan Pola: jatuh kembali ke N3, bukan Yokohama, dan N2 menampilkan Segera hadir + Feed Atum.
  await page.goto('/kata')
  await expect(page.getByRole('radio', { name: 'N3', exact: true })).toHaveAttribute(
    'aria-checked',
    'true',
  )
  await expect(page.getByRole('radio', { name: 'N2', exact: true })).toHaveAttribute(
    'aria-checked',
    'false',
  )
  await assertClean()
  await page.getByRole('radio', { name: 'N2', exact: true }).click()
  await expect(page.getByText(COPY.id.collection, { exact: true })).toBeVisible()
  await expect(page.getByRole('button', { name: 'Feed Atum', exact: true })).toBeVisible()
  await assertClean()

  await page.goto('/kana')
  await page.getByRole('radio', { name: 'Kanji', exact: true }).click()
  await expect(page.getByRole('radio', { name: 'N3', exact: true })).toHaveAttribute(
    'aria-checked',
    'true',
  )
  await expect(page.getByRole('radio', { name: 'N2', exact: true })).toHaveAttribute(
    'aria-checked',
    'false',
  )
  await assertClean()
  await page.getByRole('radio', { name: 'N2', exact: true }).click()
  await expect(page.getByText(COPY.id.collection, { exact: true })).toBeVisible()
  await expect(page.getByRole('button', { name: 'Feed Atum', exact: true })).toBeVisible()
  await assertClean()

  await page.goto('/ulangan')
  await page.getByRole('radio', { name: COPY.id.patternsTab, exact: true }).first().click()
  await expect(page.getByRole('radio', { name: 'N3', exact: true })).toHaveAttribute(
    'aria-checked',
    'true',
  )
  await expect(page.getByRole('radio', { name: 'N2', exact: true })).toHaveAttribute(
    'aria-checked',
    'false',
  )
  await assertClean()
  await page.getByRole('radio', { name: 'N2', exact: true }).click()
  await expect(page.getByText(COPY.id.collection, { exact: true })).toBeVisible()
  await expect(page.getByRole('button', { name: 'Feed Atum', exact: true })).toBeVisible()
  await assertClean()

  for (const route of ['/belajar', '/profil', '/kota', '/buku-paw']) {
    await page.goto(route)
    await expect(page.getByRole('main')).toBeVisible()
    await assertClean()
  }
})
