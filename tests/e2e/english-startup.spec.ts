import { expect, test } from './base.ts'
import { accountState } from './accounts.ts'

test.use({ defaultLang: null, viewport: { width: 375, height: 660 } })

test('English startup: a new visitor sees the welcome screen', async ({ page }) => {
  await page.goto('/')
  await expect(page.getByRole('button', { name: 'Start learning', exact: true })).toBeVisible()
  await expect(page).toHaveURL(/\/mulai$/)
  await expect(page.locator('html')).toHaveAttribute('lang', 'en')
})

test('English startup: a migrated account sees the signed-in home', async ({ page }) => {
  const state = accountState('migrated')
  state.auth = { status: 'linked', provider: 'email' }
  await page.addInitScript((state) => {
    localStorage.setItem('atum:v1', JSON.stringify(state))
    localStorage.setItem('atum:lang', 'en')
  }, state)
  await page.goto('/')
  await expect(page.getByRole('link', { name: 'Learn', exact: true })).toBeVisible()
  await expect(page.getByRole('button', { name: /Lesson \d+,/ }).first()).toBeVisible()
  await expect(page).toHaveURL(/\/belajar$/)
  await expect(page.locator('html')).toHaveAttribute('lang', 'en')
})
