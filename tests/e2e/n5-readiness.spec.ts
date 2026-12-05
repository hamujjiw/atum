import { expect, test } from './base.ts'
import { accountState, seedAccount } from './accounts.ts'
import { expectNoHorizontalScroll } from './helpers.ts'
import { HIDDEN_CITIES } from '../../src/domain/city.ts'
import { levelReadinessOf, n5ReadinessOf, N5_MEMORY_MIN_LEVEL } from '../../src/domain/journey.ts'
import { pawStepId } from '../../src/domain/paw01.ts'
import { pawsOfCity } from '../../src/domain/pawMap.ts'
import { pawWordSections } from '../../src/domain/pawWords.ts'
import { emptyProgress } from '../../src/domain/progressModel.ts'
import type { Item } from '../../src/domain/content.ts'
import type { SrsItem } from '../../src/domain/srs.ts'
import itemsJson from '../../content/items.json' with { type: 'json' }

const dictionary: Record<string, Item> = Object.fromEntries(
  (itemsJson as unknown as Item[]).map((item) => [item.id, item]),
)

test('n5ReadinessOf: akun baru mulai dari 0% tanpa simulasi', () => {
  const result = n5ReadinessOf(emptyProgress(), {}, dictionary)
  expect(result.percent).toBe(0)
  expect(result.pawsDone).toBe(0)
  expect(result.pawsTotal).toBe(36)
  expect(result.memoryDone).toBe(0)
  expect(result.memoryTotal).toBeGreaterThan(0)
  expect(result.bestSimPercent).toBeNull()
})

test('n5ReadinessOf: menggabungkan Paw N5, hafalan SRS level >= 2, dan simulasi terbaik', () => {
  const progress = emptyProgress()
  const n5Paws = [...pawsOfCity('fukuoka'), ...pawsOfCity('hiroshima')]
  for (const paw of n5Paws) {
    progress.lessons[pawStepId('palm', paw.id)] = {
      completedAt: 1,
      bestAccuracy: 1,
      timesCompleted: 1,
      sessionsDone: 1,
    }
  }
  progress.units['jlpt-n5'] = {
    status: 'completed',
    testScore: 0.72,
    attempts: [
      { at: 1, set: 'a', official: true, ratio: 0.65, passed: false, sections: {} },
      { at: 2, set: 'b', official: true, ratio: 0.85, passed: true, sections: {} },
    ],
  }

  const srs: Record<string, SrsItem> = {}
  const n5Words = pawWordSections
    .filter((section) => section.city === 'fukuoka' || section.city === 'hiroshima')
    .flatMap((section) => section.words)
  const n5Kanji = Object.values(dictionary).filter(
    (item) => item.type === 'kanji' && (item.jlpt === 'N5' || (item.paw ?? 999) <= 36),
  )
  for (const word of n5Words) {
    srs[word.id] = { lvl: N5_MEMORY_MIN_LEVEL, due: 0, ok: 2, ng: 0, last: 1 }
  }
  for (const kanji of n5Kanji) {
    srs[kanji.id] = { lvl: N5_MEMORY_MIN_LEVEL, due: 0, ok: 2, ng: 0, last: 1 }
  }

  const result = n5ReadinessOf(progress, srs, dictionary)
  expect(result.pawsDone).toBe(36)
  expect(result.memoryDone).toBe(result.memoryTotal)
  expect(result.bestSimPercent).toBe(85)
  // 45% + 35% + 20% * 0.85 = 97%
  expect(result.percent).toBe(97)
})

test('n5ReadinessOf: cakupan materi dari unit lama ikut dihitung, bukan 0%', () => {
  const result = n5ReadinessOf(emptyProgress(), {}, dictionary, 0.5)
  expect(result.pawsDone).toBe(0)
  // 45% x 50% = 22,5%, dibulatkan 23%
  expect(result.percent).toBe(23)
})

test('Profil menampilkan perkiraan kesiapan materi N5 tanpa menjanjikan lulus ujian resmi', async ({
  page,
}) => {
  const state = accountState('new')
  state.progress.units['jlpt-n5'] = {
    status: 'inProgress',
    attempts: [{ at: 1, set: 'a', official: true, ratio: 0.75, passed: true, sections: {} }],
  }
  await seedAccount(page, state)
  await page.setViewportSize({ width: 375, height: 660 })
  await page.goto('/profil')

  const readiness = page.getByRole('button', { name: /Perkiraan kesiapan materi N5 \d+%/ })
  await expect(readiness).toContainText('Simulasi N5 terbaik 75%')
  await expect(readiness).toContainText('75%')
  // Catatan "bukan jaminan lulus" tidak tampil di kartu, hanya di lembar penjelasan.
  await expect(page.getByText(/bukan jaminan lulus/)).toBeHidden()
  await readiness.click()
  const sheet = page.getByRole('dialog', { name: 'Kesiapan N5' })
  await expect(sheet.getByText(/bukan jaminan lulus ujian resmi/)).toBeVisible()
  await page.keyboard.press('Escape')
  await expectNoHorizontalScroll(page)
})

test('levelReadinessOf N4: Paw dan kata hanya dari kota N4 yang terbuka, simulasi dari jlpt-n4', () => {
  const cities = ['okayama', 'kobe'].filter((city) => !HIDDEN_CITIES.includes(city))
  const paws = cities.flatMap((city) => pawsOfCity(city))
  const empty = levelReadinessOf('N4', emptyProgress(), {}, dictionary)
  expect(empty.percent).toBe(0)
  expect(empty.pawsTotal).toBe(paws.length)
  expect(empty.memoryTotal).toBeGreaterThan(0)
  expect(empty.bestSimPercent).toBeNull()

  const progress = emptyProgress()
  for (const paw of paws)
    progress.lessons[pawStepId('palm', paw.id)] = {
      completedAt: 1,
      bestAccuracy: 1,
      timesCompleted: 1,
      sessionsDone: 1,
    }
  // Simulasi N5 tidak ikut dihitung di kesiapan N4.
  progress.units['jlpt-n5'] = { status: 'completed', testScore: 1 }
  progress.units['jlpt-n4'] = {
    status: 'inProgress',
    attempts: [{ at: 1, set: 'a', official: true, ratio: 0.5, passed: false, sections: {} }],
  }
  const result = levelReadinessOf('N4', progress, {}, dictionary)
  expect(result.pawsDone).toBe(paws.length)
  expect(result.bestSimPercent).toBe(50)
  // 45% + 0% hafalan + 20% x 50% = 55%
  expect(result.percent).toBe(55)
})

test('Profil di kota N4 menampilkan kesiapan N4', async ({ page }) => {
  test.skip(HIDDEN_CITIES.includes('okayama'), 'Okayama tersembunyi')
  const state = accountState('new')
  state.user!.settings.city = 'okayama'
  state.progress.units['tiket-okayama'] = { status: 'completed' }
  state.progress.units['jlpt-n4'] = {
    status: 'inProgress',
    attempts: [{ at: 1, set: 'a', official: true, ratio: 0.6, passed: false, sections: {} }],
  }
  await seedAccount(page, state)
  await page.setViewportSize({ width: 375, height: 660 })
  await page.goto('/profil')
  // Tahap mengikuti peta Paw kota itu (dua Paw per tahap), bukan tahap kurikulum lama.
  await expect(page.getByRole('region', { name: 'Perjalanan belajar' })).toContainText(
    `Okayama · Tahap 1 dari ${Math.ceil(pawsOfCity('okayama').length / 2)}`,
  )

  const readiness = page.getByRole('button', { name: /Perkiraan kesiapan materi N4 \d+%/ })
  await expect(readiness).toContainText('Simulasi N4 terbaik 60%')
  await readiness.click()
  const sheet = page.getByRole('dialog', { name: 'Kesiapan N4' })
  await expect(sheet.getByText('Simulasi: nilai terbaik Simulasi N4.')).toBeVisible()
  await expect(sheet.getByText(/bukan jaminan lulus ujian resmi/)).toBeVisible()
  await page.keyboard.press('Escape')
  await expectNoHorizontalScroll(page)
  await page.screenshot({ path: test.info().outputPath('profil-n4.png') })
})
