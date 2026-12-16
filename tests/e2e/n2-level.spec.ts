import { expect, test } from './base.ts'
import { accountState, seedAccount } from './accounts.ts'
import { expectNoHorizontalScroll } from './helpers.ts'
import { HIDDEN_CITIES } from '../../src/domain/city.ts'
import type { Item } from '../../src/domain/content.ts'
import {
  SIMULATIONS,
  simulationPawProgress,
  simulationReleased,
} from '../../src/domain/examMode.ts'
import { levelReadinessOf, N5_MEMORY_MIN_LEVEL } from '../../src/domain/journey.ts'
import { pawStepId } from '../../src/domain/paw01.ts'
import { pawsOfCity } from '../../src/domain/pawMap.ts'
import { pawWordSections } from '../../src/domain/pawWords.ts'
import { emptyProgress } from '../../src/domain/progressModel.ts'
import type { SrsItem } from '../../src/domain/srs.ts'
import itemsJson from '../../content/items.json' with { type: 'json' }

const dictionary: Record<string, Item> = Object.fromEntries(
  (itemsJson as unknown as Item[]).map((item) => [item.id, item]),
)

test('domain: Simulasi N2 dan kesiapan N2 memakai 48 Paw (Yokohama & Tokyo) dan terbuka penuh', () => {
  expect(HIDDEN_CITIES).toEqual([])
  expect(SIMULATIONS.N2).toEqual({
    first: 169,
    last: 216,
    unit: 'jlpt-n2',
    badge: 'lulus-simulasi-n2',
    path: 'simulasi-n2',
  })
  expect(simulationReleased('N2')).toBe(true)

  const progress = emptyProgress()
  const pawProg = simulationPawProgress(progress, 'N2')
  expect(pawProg).toEqual({ done: 0, total: 48, released: true, unlocked: false })

  const n2Paws = [...pawsOfCity('yokohama'), ...pawsOfCity('tokyo')]
  expect(n2Paws).toHaveLength(48)
  for (const paw of n2Paws) {
    progress.lessons[pawStepId('palm', paw.id)] = {
      completedAt: 1,
      bestAccuracy: 1,
      timesCompleted: 1,
      sessionsDone: 1,
    }
  }
  progress.units['jlpt-n2'] = {
    status: 'completed',
    testScore: 0.8,
    attempts: [{ at: 1, set: 'a', official: true, ratio: 0.8, passed: true, sections: {} }],
  }
  const srs: Record<string, SrsItem> = {}
  const n2Sections = pawWordSections.filter((section) =>
    ['yokohama', 'tokyo'].includes(section.city),
  )
  const n2PawNumbers = new Set(n2Sections.map((section) => section.number))
  for (const word of n2Sections.flatMap((section) => section.words)) {
    srs[word.id] = { lvl: N5_MEMORY_MIN_LEVEL, due: 0, ok: 2, ng: 0, last: 1 }
  }
  let n2KanjiCount = 0
  for (const item of Object.values(dictionary)) {
    if (item.type === 'kanji' && item.paw !== undefined && n2PawNumbers.has(item.paw)) {
      srs[item.id] = { lvl: N5_MEMORY_MIN_LEVEL, due: 0, ok: 2, ng: 0, last: 1 }
      n2KanjiCount += 1
    }
  }
  expect(n2KanjiCount).toBe(240)

  const full = levelReadinessOf('N2', progress, srs, dictionary)
  expect(full.pawsDone).toBe(48)
  expect(full.pawsTotal).toBe(48)
  expect(full.memoryDone).toBe(full.memoryTotal)
  expect(full.memoryTotal).toBeGreaterThan(240)
  expect(full.bestSimPercent).toBe(80)
  expect(full.percent).toBe(96)
})

test('pengguna biasa melihat Yokohama, Tokyo, Simulasi N2, contoh soal N2, dan Latsol N2', async ({
  page,
}) => {
  await page.setViewportSize({ width: 375, height: 660 })
  await seedAccount(page, accountState('new'))

  // 1. Pilih Kota: tab N2 menampilkan papan stasiun Yokohama & Tokyo.
  await page.goto('/kota')
  await page.getByRole('radio', { name: 'N2', exact: true }).click()
  await expect(page.getByRole('button', { name: /Papan stasiun Yokohama/ })).toBeVisible()
  await expect(page.getByRole('button', { name: /Papan stasiun Tokyo/ })).toBeVisible()
  await expectNoHorizontalScroll(page)

  // 2. JLPT -> N2: Simulasi N2 (0 / 48) dan Contoh soal N2 dapat dibuka.
  await page.goto('/ujian/jlpt')
  await page.getByRole('radio', { name: 'N2', exact: true }).click()
  await expect(page.getByRole('heading', { name: 'Simulasi N2' })).toBeVisible()
  await expect(page.getByText('Selesaikan Paw N2 dulu · 0 / 48')).toBeVisible()
  await expectNoHorizontalScroll(page)
  await page.getByRole('button', { name: 'Coba contoh soal', exact: true }).click()
  await expect(page).toHaveURL(/\/ujian\/contoh-n2$/)
  await expectNoHorizontalScroll(page)

  // 3. Ulangan -> Ujian -> Latihan soal JLPT N2: keempat jenis soal terbuka.
  await page.goto('/ulangan')
  await page.getByRole('radio', { name: 'Ujian', exact: true }).click()
  await page.getByRole('radio', { name: 'N2', exact: true }).click()
  await expect(page.getByRole('button', { name: 'Kosakata', exact: true })).toBeVisible()
  await expect(page.getByRole('button', { name: 'Tata bahasa', exact: true })).toBeVisible()
  await expect(page.getByRole('button', { name: 'Membaca', exact: true })).toBeVisible()
  await expect(page.getByRole('button', { name: 'Mendengar', exact: true })).toBeVisible()
  await expectNoHorizontalScroll(page)
})

test('admin dapat membuka pelajaran Yokohama (Paw 169), Tokyo (Paw 216), serta tiket Yokohama & Tokyo', async ({
  page,
}) => {
  await page.setViewportSize({ width: 375, height: 660 })
  const state = accountState('new')
  state.auth = { status: 'linked', provider: 'email', admin: true }
  state.demo.admin = true
  state.user!.settings.city = 'yokohama'
  state.user!.settings.arrivals = ['fukuoka', 'yokohama', 'tokyo']
  await seedAccount(page, state)

  await page.goto('/pelajaran/paw-169?langkah=one')
  await expect(page.getByRole('button', { name: 'Keluar dari pelajaran' })).toBeVisible()
  await expectNoHorizontalScroll(page)

  await page.goto('/pelajaran/paw-216?langkah=one')
  await expect(page.getByRole('button', { name: 'Keluar dari pelajaran' })).toBeVisible()
  await expectNoHorizontalScroll(page)

  await page.goto('/tiket/yokohama')
  await expect(page.getByText('Tes tiket ke Yokohama', { exact: true })).toBeVisible()
  await expectNoHorizontalScroll(page)

  await page.goto('/tiket/tokyo')
  await expect(page.getByText('Tes tiket ke Tokyo', { exact: true })).toBeVisible()
  await expectNoHorizontalScroll(page)
})
