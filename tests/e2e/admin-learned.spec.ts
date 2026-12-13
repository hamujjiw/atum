import { expect, test, type Page } from './base.ts'
import { accountState, seedAccount } from './accounts.ts'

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
    page.getByRole('progressbar', { name: /^(\d+) dari \1 huruf dipelajari$/ }),
  ).toBeVisible()
  await page.getByRole('radio', { name: 'Kanji', exact: true }).click()
  await expect(page.getByRole('progressbar', { name: /: (\d+) \/ \1 tercap$/ })).toBeVisible()

  await page.goto('/kata')
  await expect(page.getByRole('button', { name: /Belum dikenalkan/ })).toHaveCount(0)
  await expect(page.getByRole('button', { name: /Dikuasai/ }).first()).toBeVisible()
  await expect(page.getByRole('button', { name: /^Kilat 1 menit/ })).not.toContainText('Pelajari')

  expect(await saved(page)).toEqual(before)

  // Dimatikan di Pengaturan: kembali ke progres asli akun.
  await page.goto('/pengaturan')
  const toggle = page.getByRole('switch', { name: 'Semua huruf & kata dipelajari' })
  await expect(toggle).toHaveAttribute('aria-checked', 'true')
  await toggle.click()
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
