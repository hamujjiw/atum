import { expect, test } from './base.ts'
import { accountState, seedAccount } from './accounts.ts'
import { expectNoHorizontalScroll } from './helpers.ts'
import { HIDDEN_CITIES, N2_RELEASED } from '../../src/domain/city.ts'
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

test('domain: N2 tersembunyi sementara selama ekspansi 4 kota namun materi & kesiapan internal tetap utuh', () => {
  expect(HIDDEN_CITIES).toEqual(N2_RELEASED ? [] : ['shizuoka', 'yokohama', 'tokyo', 'sendai'])
  expect(SIMULATIONS.N2).toEqual({
    first: 169,
    last: 264,
    unit: 'jlpt-n2',
    badge: 'lulus-simulasi-n2',
    path: 'simulasi-n2',
  })
  expect(simulationReleased('N2')).toBe(N2_RELEASED)

  const progress = emptyProgress()
  const pawProg = simulationPawProgress(progress, 'N2')
  expect(pawProg).toEqual({ done: 0, total: 96, released: N2_RELEASED, unlocked: false })

  const n2Paws = [
    ...pawsOfCity('shizuoka'),
    ...pawsOfCity('yokohama'),
    ...pawsOfCity('tokyo'),
    ...pawsOfCity('sendai'),
  ]
  expect(n2Paws).toHaveLength(96)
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
    ['shizuoka', 'yokohama', 'tokyo', 'sendai'].includes(section.city),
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
  expect(n2KanjiCount).toBe(480)

  // Pengguna biasa tidak menghitung kota tersembunyi; mode admin (`includeHidden = true`) memverifikasi data N2 utuh.
  const hidden = levelReadinessOf('N2', progress, srs, dictionary, undefined, false)
  expect(hidden.pawsTotal).toBe(N2_RELEASED ? 96 : 0)
  const full = levelReadinessOf('N2', progress, srs, dictionary, undefined, true)
  expect(full.pawsDone).toBe(96)
  expect(full.pawsTotal).toBe(96)
  expect(full.memoryDone).toBe(full.memoryTotal)
  expect(full.memoryTotal).toBeGreaterThan(480)
  expect(full.bestSimPercent).toBe(80)
  expect(full.percent).toBe(96)
})

test('pengguna biasa tidak dapat mengakses rute langsung Simulasi N2, Latsol N2, tiket, atau Paw N2', async ({
  page,
}) => {
  test.skip(N2_RELEASED, 'N2 sudah dirilis')
  await page.setViewportSize({ width: 375, height: 660 })
  await seedAccount(page, accountState('new'))

  await page.goto('/ujian/simulasi-n2')
  await expect(page).toHaveURL(/\/ujian\/jlpt$/)

  await page.goto('/ujian/contoh-n2')
  await expect(page).toHaveURL(/\/ujian\/jlpt$/)

  await page.goto('/ujian/latsol/n2/kosakata')
  await expect(page).toHaveURL(/\/ulangan\?bagian=ujian$/)

  await page.goto('/tiket/shizuoka')
  await expect(page.getByText('Tes tiket ke Shizuoka', { exact: true })).toHaveCount(0)

  await page.goto('/tiket/yokohama')
  await expect(page.getByText('Tes tiket ke Yokohama', { exact: true })).toHaveCount(0)

  await page.goto('/tiket/sendai')
  await expect(page.getByText('Tes tiket ke Sendai', { exact: true })).toHaveCount(0)

  await page.goto('/pelajaran/paw-169?langkah=one')
  await expect(page.getByRole('button', { name: 'Keluar dari pelajaran' })).toHaveCount(0)

  await page.goto('/pelajaran/paw-241?langkah=one')
  await expect(page.getByRole('button', { name: 'Keluar dari pelajaran' })).toHaveCount(0)
})

test('admin dapat membuka pelajaran Shizuoka (Paw 169), Yokohama (Paw 193), Tokyo (Paw 240), Sendai (Paw 241 & 264), serta tiket keempat kota N2', async ({
  page,
}) => {
  await page.setViewportSize({ width: 375, height: 660 })
  const state = accountState('new')
  state.auth = { status: 'linked', provider: 'email', admin: true }
  state.demo.admin = true
  state.user!.settings.city = 'yokohama'
  state.user!.settings.arrivals = ['fukuoka', 'shizuoka', 'yokohama', 'tokyo', 'sendai']
  await seedAccount(page, state)

  await page.goto('/pelajaran/paw-169?langkah=one')
  await expect(page.getByRole('button', { name: 'Keluar dari pelajaran' })).toBeVisible()
  await expectNoHorizontalScroll(page)

  await page.goto('/pelajaran/paw-193?langkah=one')
  await expect(page.getByRole('button', { name: 'Keluar dari pelajaran' })).toBeVisible()
  await expectNoHorizontalScroll(page)

  await page.goto('/pelajaran/paw-240?langkah=one')
  await expect(page.getByRole('button', { name: 'Keluar dari pelajaran' })).toBeVisible()
  await expectNoHorizontalScroll(page)

  await page.goto('/pelajaran/paw-241?langkah=one')
  await expect(page.getByRole('button', { name: 'Keluar dari pelajaran' })).toBeVisible()
  await expectNoHorizontalScroll(page)

  await page.goto('/pelajaran/paw-264?langkah=one')
  await expect(page.getByRole('button', { name: 'Keluar dari pelajaran' })).toBeVisible()
  await expectNoHorizontalScroll(page)

  await page.goto('/tiket/shizuoka')
  await expect(page.getByText('Tes tiket ke Shizuoka', { exact: true })).toBeVisible()
  await expectNoHorizontalScroll(page)

  await page.goto('/tiket/yokohama')
  await expect(page.getByText('Tes tiket ke Yokohama', { exact: true })).toBeVisible()
  await expectNoHorizontalScroll(page)

  await page.goto('/tiket/tokyo')
  await expect(page.getByText('Tes tiket ke Tokyo', { exact: true })).toBeVisible()
  await expectNoHorizontalScroll(page)

  await page.goto('/tiket/sendai')
  await expect(page.getByText('Tes tiket ke Sendai', { exact: true })).toBeVisible()
  await expectNoHorizontalScroll(page)
})
