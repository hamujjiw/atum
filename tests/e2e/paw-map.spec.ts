import { expect, test, type Page } from './base.ts'
import { accountState, seedAccount, type Account } from './accounts.ts'
import { buildPawMap } from '../../src/domain/pawMap.ts'
import { initialState } from '../../src/services/local/store.ts'

const labels = { paw: () => '', step: () => '', stage: Array.from({ length: 9 }, () => '') }
const toes = (page: Page) => page.locator('button[data-toe]')

async function openMap(page: Page, account: Account, lessons = {}) {
  const state = accountState(account)
  Object.assign(state.progress.lessons, lessons)
  await seedAccount(page, state)
  await page.goto('/belajar')
  await page.keyboard.press('Escape')
  await expect(page.locator('dialog[open]')).toHaveCount(0)
}

async function start(page: Page, title: string) {
  await toes(page).and(page.locator('[data-current]')).click()
  await expect(page.locator('#judul-pelajaran')).toHaveText(title)
  await page.getByRole('button', { name: /Mulai|Ulangi/ }).click()
  await expect(page).toHaveURL(/\/pelajaran\/paw-01$/)
}

test('peta Fukuoka: tiap unit adalah Paw kurikulum baru, terbuka berurutan', () => {
  const units = buildPawMap(initialState().progress, labels).flatMap((stage) => stage.units)
  expect(units.map((unit) => unit.meta.id)).toEqual(
    Array.from({ length: 18 }, (_, i) => `paw-${String(i + 1).padStart(2, '0')}`),
  )
  expect(units[0]!.lessons.map((lesson) => lesson.meta.id)).toEqual([
    'paw-01:one',
    'paw-01:two',
    'paw-01:three',
    'paw-01:four',
  ])
  expect(units.map((unit) => unit.status)).toEqual(['current', ...Array(17).fill('locked')])
})

test('akun baru: Paw 1 di peta membuka Kenalkan diri', async ({ page }) => {
  await openMap(page, 'new')
  await expect(page.locator('[data-unit="paw-01"]')).toContainText('Kenalkan diri')
  await start(page, 'Sebutkan peranmu')
  await expect(page.getByRole('heading', { name: 'Kata baru', exact: true })).toBeVisible()
})

test('akun migrasi: progres lama tetap, Paw 1 lanjut dari langkah berikutnya', async ({ page }) => {
  const evidence = { completedAt: Date.now(), bestAccuracy: 1, timesCompleted: 1, sessionsDone: 1 }
  await openMap(page, 'migrated', { 'paw-01:one': evidence })
  await expect(toes(page).first()).toHaveAccessibleName(/Sebutkan peranmu.*selesai/i)
  await expect(page.locator('[data-toe-index="1"]')).toHaveText('Paw 1 · Sangkal sebuah peran')
  await start(page, 'Sangkal sebuah peran')
  await expect(page.getByRole('heading', { name: '〜じゃないです', exact: true })).toBeVisible()
  const saved = await page.evaluate(() => JSON.parse(localStorage.getItem('atum:v1')!))
  expect(saved.progress.lessons['k1-u1-l1']).toMatchObject({ sessionsDone: 3 })
  expect(saved.progress.units['k1-u1']).toEqual({ status: 'completed' })
  expect(saved.progress.lessons['paw-01:one']).toMatchObject({ sessionsDone: 1 })
})
