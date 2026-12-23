import { expect, test } from './base.ts'
import { HIDDEN_CITIES } from '../../src/domain/city.ts'
import { pawWordSections } from '../../src/domain/pawWords.ts'
import { pawStepId } from '../../src/domain/paw01.ts'
import { pawsOfCity } from '../../src/domain/pawMap.ts'
import { accountState, seedAccount } from './accounts.ts'
import {
  cityLevelProgressOf,
  journeyOf,
  learnedSrsOf,
  learningCounts,
} from '../../src/domain/journey.ts'
import { activeSrs } from '../../src/domain/taught.ts'
import type { Course, Item } from '../../src/domain/content.ts'
import { migrate } from '../../src/services/local/store.ts'
import courseJson from '../../content/stages.json' with { type: 'json' }
import itemsJson from '../../content/items.json' with { type: 'json' }

const course = courseJson as Course
const dictionary = Object.fromEntries((itemsJson as Item[]).map((item) => [item.id, item]))
const completed = {
  sessionsDone: 1,
  completedAt: Date.now(),
  bestAccuracy: 1,
  timesCompleted: 1,
}

for (const width of [360, 375]) {
  for (const lang of ['id', 'en'] as const) {
    test(`Profile long-name greeting leaves header artwork visible: ${width}, ${lang}`, async ({
      page,
    }) => {
      await page.setViewportSize({ width, height: width === 360 ? 640 : 660 })
      await page.emulateMedia({ reducedMotion: 'reduce' })
      await page.clock.install({ time: new Date('2026-11-23T12:00:00') })
      const state = accountState('new')
      const name = 'Muhammad Rizky Pratama Wijaya'
      state.auth = { status: 'linked', provider: 'email' }
      state.user!.displayName = name
      await seedAccount(page, state)
      await page.addInitScript((lang) => localStorage.setItem('atum:lang', lang), lang)
      await page.goto('/profil')
      await page.evaluate(() => document.fonts.ready)
      const text = `${lang === 'id' ? 'Selamat siang' : 'Good afternoon'}, ${name}!`
      const greeting = page.getByText(text, { exact: true })
      // Gelembung bergantian sapaan dan petunjuk elus tiap 5 detik (CYCLE_MS); tunggu sampai satu siklus penuh.
      await expect(greeting).toBeVisible({ timeout: 12_000 })
      const bubble = await greeting.locator('..').boundingBox()
      expect(bubble).not.toBeNull()
      expect(bubble!.y).toBeGreaterThanOrEqual(0)
      await expect(page.getByRole('heading', { name, exact: true })).toBeVisible()
      for (const [label, route] of [
        [lang === 'id' ? 'Pengaturan' : 'Settings', '/pengaturan'],
        [lang === 'id' ? 'Lemari' : 'Wardrobe', '/lemari'],
      ] as const) {
        const button = page.getByLabel(label, { exact: true })
        const artwork = await button.locator('svg').boundingBox()
        expect(artwork).not.toBeNull()
        // Gelembung di tengah atas kucing: boleh sejajar ikon, asal mulai di bawahnya.
        const beside = bubble!.x + bubble!.width <= artwork!.x
        const below = bubble!.y >= artwork!.y + artwork!.height
        expect(beside || below, JSON.stringify({ bubble, artwork })).toBe(true)
        await button.click()
        await expect(page).toHaveURL(route)
        await page.goto('/profil')
      }
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(
        width,
      )
    })
  }
}

test('Profile N5 includes Paw-only progress across Fukuoka and Hiroshima', async ({ page }) => {
  const state = accountState('new')
  for (const id of ['paw-01', 'paw-02', 'paw-03']) {
    state.progress.lessons[`${id}:palm`] = completed
  }
  await seedAccount(page, state)
  await page.goto('/profil')
  const bar = page.getByRole('progressbar', { name: 'N5: 6%' })
  await expect(bar).toHaveAttribute('aria-valuenow', '6')
  await expect(bar).toHaveAttribute(
    'aria-valuetext',
    // Hiroshima juga kota peta Paw (N5 = 48 Paw, Keputusan bagian 2).
    'Fukuoka: 3 dari 24 Paw selesai; Hiroshima: 0 dari 24 Paw selesai',
  )
  state.user!.settings.city = 'hiroshima'
  state.progress.units['tiket-hiroshima'] = { status: 'completed' }
  const units = course.stages
    .filter((stage) => stage.city === 'hiroshima')
    .flatMap((stage) => stage.units)
  for (const unit of units.slice(0, 4)) state.progress.units[unit.id] = { status: 'completed' }
  await page.evaluate((state) => localStorage.setItem('atum:v1', JSON.stringify(state)), state)
  await page.reload()
  await expect(page.getByRole('progressbar', { name: 'N5: 17%' })).toHaveAttribute(
    'aria-valuetext',
    'Fukuoka: 3 dari 24 Paw selesai; Hiroshima: 4 dari 18 unit selesai',
  )
})

test('Profile retains the best city coverage, never adds overlapping Paw and legacy paths', () => {
  const state = accountState('new')
  const fukuoka = course.stages
    .filter((stage) => stage.city === 'fukuoka')
    .flatMap((stage) => stage.units)
  const hiroshima = course.stages
    .filter((stage) => stage.city === 'hiroshima')
    .flatMap((stage) => stage.units)
  for (const unit of fukuoka.slice(0, 8)) state.progress.units[unit.id] = { status: 'completed' }
  const before = cityLevelProgressOf(course, state.progress, 'fukuoka')!
  expect(before.percent).toBe(25)
  for (let id = 1; id <= 3; id++) {
    state.progress.lessons[`paw-${String(id).padStart(2, '0')}:palm`] = completed
  }
  expect(cityLevelProgressOf(course, state.progress, 'fukuoka')).toEqual(before)
  for (let id = 4; id <= 24; id++) {
    state.progress.lessons[`paw-${String(id).padStart(2, '0')}:palm`] = completed
  }
  const after = cityLevelProgressOf(course, state.progress, 'hiroshima')!
  expect(after.percent).toBe(50)
  expect(after.cities[0]).toMatchObject({ kind: 'paws', done: 24, total: 24 })
  for (const unit of hiroshima) state.progress.units[unit.id] = { status: 'completed' }
  expect(cityLevelProgressOf(course, state.progress, 'hiroshima')!.percent).toBe(100)
  // Kota tersembunyi (HIDDEN_CITIES) tidak punya kemajuan tingkat.
  if (HIDDEN_CITIES.includes('okayama'))
    expect(cityLevelProgressOf(course, state.progress, 'okayama')).toBeNull()
  else expect(cityLevelProgressOf(course, state.progress, 'okayama')!.percent).toBe(0)
})

test('Profile ignores partial, invalid, retired Paw proofs and preserves fully completed legacy cities', () => {
  const state = accountState('new')
  state.progress.lessons['paw-01:words'] = completed
  // Langkah Paw selesai = completedAt terisi sesudah sesi terakhirnya (6cc31d1); sesi tanpa completedAt belum.
  state.progress.lessons['paw-02:palm'] = { ...completed, completedAt: null }
  state.progress.lessons['paw-999:palm'] = completed
  expect(cityLevelProgressOf(course, state.progress, 'fukuoka')!.percent).toBe(0)
  for (const stage of course.stages.filter((stage) => stage.level === 'N5')) {
    for (const unit of stage.units) state.progress.units[unit.id] = { status: 'completed' }
  }
  expect(cityLevelProgressOf(course, state.progress, 'fukuoka')!.percent).toBe(100)
})

for (const account of ['new', 'migrated'] as const) {
  test(`Profile counts completed Paws, not partial steps or retired IDs: ${account}`, async ({
    page,
  }) => {
    await page.setViewportSize({ width: 375, height: 660 })
    const state = accountState(account)
    state.progress.lessons['paw-01:palm'] = completed
    state.progress.lessons['paw-02:palm'] = completed
    state.progress.lessons['paw-03:words'] = completed
    state.progress.lessons['paw-999:palm'] = completed
    await seedAccount(page, state)
    await page.goto('/profil')
    const learned = page.locator('dl', { hasText: 'Paw selesai' })
    await expect(
      learned
        .locator('div')
        .filter({ has: page.getByText('Paw selesai', { exact: true }) })
        .locator('dd'),
    ).toHaveText('2')
    await expect(learned.getByText('Kata', { exact: true })).toBeInViewport()
    await expect(learned.getByText('Kanji', { exact: true })).toBeInViewport()
    const journey = page.getByRole('region', { name: 'Perjalanan belajar' })
    await expect(journey.getByRole('progressbar', { name: /^N5:/ })).toBeInViewport()
    await expect(journey.getByRole('progressbar')).toHaveCount(1)
    await expect(journey.getByRole('progressbar', { name: /^N4:/ })).toHaveCount(0)
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(375)
    await page.getByRole('button', { name: 'Pengaturan', exact: true }).first().click()
    await expect(page).toHaveURL(/\/pengaturan$/)
    await page.goto('/profil')
    await page.getByRole('button', { name: 'Lemari', exact: true }).first().click()
    await expect(page).toHaveURL(/\/lemari$/)
  })
}

test('Profile counts learned words and kanji accurately for new, v11, migrated, and placement accounts', () => {
  const now = 1_800_000_000_000
  const item = { lvl: 2, due: now - 1, ok: 3, ng: 1, last: now - 86_400_000 }

  // 1. Akun baru: 0 kata, 0 kanji.
  const fresh = accountState('new', now)
  expect(learningCounts(fresh.srs.items, dictionary, fresh.srs.words)).toEqual({
    words: 0,
    kana: 0,
    kanji: 0,
    accuracy: null,
  })

  // 2. Akun aktif v11: gabungan srs.items dan srs.words terhitung tanpa ganda, dan statistik ok/ng terakumulasi.
  const active = accountState('new', now)
  active.progress.lessons['f-u1-l1'] = { ...completed, sessionsDone: 2, xpEarned: 20 }
  active.srs.items = {
    'vocab:ohayou': item,
    'vocab:konnichiwa': { lvl: 3, due: now + 1000, ok: 4, ng: 0, last: now - 1000 },
    'pattern:wa-desu': item,
    'kanji:人': item,
    'kana:hira:a': item,
  }
  active.srs.words = {
    'vocab:konnichiwa': { lvl: 1, due: now - 100, ok: 1, ng: 1, last: now },
    'vocab:mizu': item,
  }
  const merged = learnedSrsOf(active.srs.items, active.srs.words)
  expect(merged['vocab:konnichiwa']).toMatchObject({
    lvl: 3,
    due: now - 100,
    ok: 5,
    ng: 1,
    last: now,
  })
  expect(learningCounts(active.srs.items, dictionary, active.srs.words)).toMatchObject({
    words: 3,
    kana: 1,
    kanji: 1,
  })
  // 5. Akun dengan Paw selesai: kata paw-01 di srs.items terhitung walau tidak di items.json statis.
  const pawOnly = accountState('new', now)
  pawOnly.progress.lessons['paw-01:one'] = completed
  pawOnly.progress.lessons['paw-01:palm'] = completed
  const migratedPaw = migrate(pawOnly, now)
  expect(
    learningCounts(migratedPaw.srs.items, dictionary, migratedPaw.srs.words).words,
  ).toBeGreaterThan(0)

  // 3. Akun lama hasil migrasi (fromLegacy: true): kata lama & butir kurikulum pensiun tetap dihitung di Profil,
  //    sedangkan antrean ulangan activeSrs tetap menyaringnya agar tidak membanjiri ulangan.
  const migrated = migrate(accountState('migrated', now), now)
  migrated.srs.items['vocab:dokomo'] = item // kata Hiroshima lama yang sudah pensiun dari items.json
  migrated.srs.items['kanji:京'] = item // kanji Hiroshima lama yang sudah pensiun dari items.json
  migrated.srs.words = { 'vocab:mizu': item, 'vocab:ocha': item }
  const expectedVocab = new Set(
    [...Object.keys(migrated.srs.items), ...Object.keys(migrated.srs.words)].filter((id) =>
      id.startsWith('vocab:'),
    ),
  ).size
  expect(expectedVocab).toBeGreaterThan(100)
  const migratedCounts = learningCounts(migrated.srs.items, dictionary, migrated.srs.words)
  expect(migratedCounts.words).toBe(expectedVocab)
  expect(migratedCounts.kanji).toBe(1)
  // activeSrs tetap aman: hanya memuat kata tab Kata & kanji, bukan seluruh kata legacy dari pelajaran fromLegacy.
  const queue = activeSrs(course, migrated.progress, migrated.srs.items, migrated.srs.words)
  expect(Object.keys(queue).sort()).toEqual(['kanji:京', 'vocab:mizu', 'vocab:ocha'])

  // 4. Akun dengan tes penempatan / lompat tahap (skipped units without fromLegacy).
  const placed = accountState('new', now)
  const skipped = course.stages[0]!.units.slice(0, 2)
  for (const unit of skipped) {
    placed.progress.units[unit.id] = { status: 'completed' }
    for (const id of unit.items) placed.srs.items[id] = item
  }
  const placedVocab = new Set(
    skipped.flatMap((unit) => unit.items).filter((id) => id.startsWith('vocab:')),
  ).size
  expect(learningCounts(placed.srs.items, dictionary, placed.srs.words).words).toBe(placedVocab)
  expect(Object.keys(activeSrs(course, placed.progress, placed.srs.items))).toHaveLength(
    Object.keys(placed.srs.items).length,
  )
})

// Angka Kata di Profil sama dengan tab Kata: kata Paw yang sudah dikenalkan di peta (pilot, 28 November 2026),
// bukan lagi gabungan kata kurikulum lama dan srs.words.
for (const account of ['new', 'migrated'] as const)
  test(`Profile word count equals the Kata tab: ${account}`, async ({ page }) => {
    const now = Date.now()
    const state = accountState(account, now)
    state.srs.items['vocab:dokomo'] = { lvl: 2, due: now - 1, ok: 3, ng: 0, last: now - 86_400_000 }
    state.srs.words = { 'vocab:mizu': { lvl: 2, due: now - 1, ok: 3, ng: 0, last: now } }
    for (const word of pawWordSections[0]!.words.slice(0, 5))
      state.srs.items[word.id] = { lvl: 1, due: now + 1e9, ok: 1, ng: 0, last: now }
    await seedAccount(page, state)
    await page.goto('/profil')
    const learned = page.locator('dl', { hasText: 'Paw selesai' })
    const shown = learned
      .locator('div')
      .filter({ has: page.getByText('Kata', { exact: true }) })
      .locator('dd')
    await expect(shown).toHaveText(/^\d+$/)
    const expected = Number(await shown.innerText())
    expect(expected).toBeGreaterThanOrEqual(5)
    await page.goto('/kata')
    await expect(
      page.getByRole('progressbar', { name: new RegExp(`^Fukuoka: ${expected} dari \\d+ kata`) }),
    ).toBeVisible()
  })

for (const city of ['hiroshima', 'okayama'].filter((id) => !HIDDEN_CITIES.includes(id))) {
  test(`Profile follows the active city level after direct entry: ${city}`, async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 660 })
    const state = accountState('new')
    state.user!.settings.city = city
    state.progress.units[`tiket-${city}`] = { status: 'completed' }
    const level = city === 'hiroshima' ? 'N5' : 'N4'
    // N4 dibobot Okayama dan Kobe sejak Kobe rilis: 4 dari 16 unit Okayama menjadi 13%, bukan 25%.
    const percent = level === 'N5' ? 11 : 13
    const units = course.stages
      .filter((stage) => stage.city === city)
      .flatMap((stage) => stage.units)
    for (const unit of units.slice(0, 4)) state.progress.units[unit.id] = { status: 'completed' }
    await seedAccount(page, state)
    await page.goto('/profil')
    const journey = page.getByRole('region', { name: 'Perjalanan belajar' })
    await expect(journey.getByRole('progressbar')).toHaveCount(1)
    await expect(
      journey.getByRole('progressbar', {
        name: `${level}: ${percent}%`,
      }),
    ).toHaveAttribute('aria-valuenow', String(percent))
    await expect(journey.getByRole('progressbar')).toHaveAttribute(
      'aria-valuetext',
      new RegExp(`${city === 'hiroshima' ? 'Hiroshima' : 'Okayama'}: 4 dari`),
    )
    await expect(journey.getByRole('heading', { name: level, exact: true })).toBeVisible()
    const saved = await page.evaluate(() => JSON.parse(localStorage.getItem('atum:v1')!))
    expect(saved.progress.units['f-u1']).toBeUndefined()
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(375)
  })
}

test('Profile ignores a locked city selection rather than showing a future level', async ({
  page,
}) => {
  const state = accountState('new')
  state.user!.settings.city = 'okayama'
  await seedAccount(page, state)
  await page.goto('/profil')
  const journey = page.getByRole('region', { name: 'Perjalanan belajar' })
  await expect(journey.getByRole('progressbar')).toHaveAttribute('aria-valuetext', /Fukuoka/)
  await expect(journey.getByRole('heading', { name: 'N5', exact: true })).toBeVisible()
  await expect(journey.getByRole('progressbar')).toHaveCount(1)
})

for (const level of ['N1']) {
  test(`Profile level selection supports future direct ${level} entry without lower-level completion`, () => {
    const state = accountState('new')
    const stage = course.stages[0]!
    const unit = stage.units[0]!
    const future = {
      ...course,
      cities: [
        ...course.cities!,
        {
          ...course.cities![0]!,
          id: 'sapporo',
          name: 'Sapporo',
          jlptLevel: level,
          stages: [900],
        },
        {
          ...course.cities![0]!,
          id: 'kanazawa',
          name: 'Kanazawa',
          jlptLevel: level,
          stages: [901],
        },
      ],
      stages: [
        ...course.stages,
        { ...stage, id: 900, city: 'sapporo', level, units: [{ ...unit, id: 'sapporo-1' }] },
        { ...stage, id: 901, city: 'kanazawa', level, units: [{ ...unit, id: 'kanazawa-1' }] },
      ],
    }
    state.progress.units['sapporo-1'] = { status: 'completed' }
    expect(cityLevelProgressOf(future, state.progress, 'sapporo')).toMatchObject({
      level,
      percent: 50,
    })
    expect(journeyOf(future, state.progress, 2, '2026-11-23', 'sapporo').city).toBe('Sapporo')
    expect(cityLevelProgressOf(future, state.progress, 'missing')).toBeNull()
    expect(state.progress.units['f-u1']).toBeUndefined()
  })
}

test('journeyOf: kota peta Paw menghitung tahap dari Paw, dua Paw per tahap', () => {
  const state = accountState('new')
  const paws = pawsOfCity('fukuoka')
  for (const paw of paws.slice(0, 3))
    state.progress.lessons[pawStepId('palm', paw.id)] = {
      completedAt: 1,
      bestAccuracy: 1,
      timesCompleted: 1,
      sessionsDone: 1,
    }
  const journey = journeyOf(course, state.progress, 2, '2026-12-05', 'fukuoka')
  expect(journey.stageCount).toBe(Math.ceil(paws.length / 2))
  expect(journey.stageNumber).toBe(2)
})

test('journeyOf: Paw lolos tidak berurutan tetap memakai tahap peta Paw', () => {
  const state = accountState('new')
  const fukuoka = course.stages.filter((stage) => stage.city === 'fukuoka')
  for (const unit of fukuoka.flatMap((stage) => stage.units).slice(0, 8))
    state.progress.units[unit.id] = { status: 'completed' }
  const paws = pawsOfCity('fukuoka')
  state.progress.lessons[pawStepId('palm', paws[2]!.id)] = {
    completedAt: 1,
    bestAccuracy: 1,
    timesCompleted: 1,
    sessionsDone: 1,
  }
  const journey = journeyOf(course, state.progress, 2, '2026-12-05', 'fukuoka')
  expect(journey.stageCount).toBe(Math.ceil(paws.length / 2))
  expect(journey.stageNumber).toBe(1)
})
