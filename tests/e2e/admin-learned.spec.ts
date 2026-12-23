import { expect, test, type Page } from './base.ts'
import { accountState, seedAccount } from './accounts.ts'
import items from '../../content/items.json' with { type: 'json' }
import { buildFlashDeck } from '../../src/domain/flash.ts'
import type { Item } from '../../src/domain/content.ts'

test.use({ viewport: { width: 375, height: 660 } })

const saved = (page: Page) =>
  page.evaluate(() => {
    const state = JSON.parse(localStorage.getItem('atum:v1')!)
    return { srs: state.srs, kana: state.progress.kana }
  })

test('admin: semua huruf, kanji, dan kata tampil dipelajari tanpa mengubah progres', async ({
  page,
}) => {
  const state = accountState('new')
  state.auth = { ...state.auth, admin: true }
  state.progress.kana = undefined
  await seedAccount(page, state)
  await page.goto('/kana')
  const before = await saved(page)
  await expect(
    page.getByRole('progressbar', { name: /: (\d+) dari \1 huruf dipelajari$/ }),
  ).toBeVisible()
  await page.getByRole('radio', { name: 'Kanji', exact: true }).click()
  await expect(page.getByRole('progressbar', { name: /: (\d+) \/ \1 tercap$/ })).toBeVisible()

  await page.goto('/kata')
  await expect(page.getByRole('button', { name: /Belum dikenalkan/ })).toHaveCount(0)
  await expect(page.getByRole('button', { name: /Dikuasai/ }).first()).toBeVisible()
  await page.getByRole('button', { name: /^(Lainnya|Latihan)$/ }).click()
  await expect(page.getByRole('button', { name: /^Kilat 1 menit/ })).not.toContainText('Pelajari')

  expect(await saved(page)).toEqual(before)

  // Dimatikan di Pengaturan: kembali ke progres asli akun.
  await page.goto('/pengaturan')
  const toggle = page.getByRole('switch', { name: 'Semua huruf & kata dipelajari' })
  await expect(toggle).toHaveAttribute('aria-checked', 'true')
  const learn = page.locator('nav [data-tab="learn"]').first()
  await expect(learn).not.toHaveAttribute('aria-disabled', 'true')
  await toggle.click()
  // Bar tab yang tetap terpasang ikut berubah tanpa muat ulang.
  await expect(learn).toHaveAttribute('aria-disabled', 'true')
  await page.goto('/kata')
  await expect(page.getByRole('button', { name: /Dikuasai/ })).toHaveCount(0)
  expect(await saved(page)).toEqual(before)
})

test('bukan admin: progres tampil apa adanya', async ({ page }) => {
  const state = accountState('new')
  await seedAccount(page, state)
  await page.goto('/kata')
  await expect(page.getByRole('button', { name: /Dikuasai/ })).toHaveCount(0)
})

test('domain: deck Kilat tetap terbatas walau semua kata dianggap dipelajari', () => {
  const dictionary = Object.fromEntries((items as Item[]).map((item) => [item.id, item]))
  const srs = Object.fromEntries(
    (items as Item[])
      .filter((item) => item.type === 'vocab')
      .map((item) => [item.id, { lvl: 6, due: 0, ok: 1, ng: 0, last: 0 }]),
  )
  const started = Date.now()
  const deck = buildFlashDeck(srs, dictionary, 'all')
  expect(deck.length).toBeGreaterThanOrEqual(40)
  expect(deck.length).toBeLessThanOrEqual(80)
  expect(Date.now() - started).toBeLessThan(2000)
})
