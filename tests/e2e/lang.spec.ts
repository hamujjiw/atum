import { expect, test, type Page } from './base.ts'
import { accountState, seedAccount } from './accounts.ts'
import { initialState } from '../../src/services/local/store.ts'

// Tes bahasa bawaan: tanpa pemasangan atum:lang otomatis.
test.use({ defaultLang: null })

const button = (page: Page, name: string) => page.getByRole('button', { name, exact: true })

test('pengunjung baru tanpa simpanan melihat bahasa Inggris', async ({ page }) => {
  await page.goto('/')
  await expect(page.locator('html')).toHaveAttribute('lang', 'en')
  await expect(button(page, 'Start learning')).toBeVisible()
  expect(await page.evaluate(() => localStorage.getItem('atum:lang'))).toBe('en')
  // Progres yang tercatat sesudahnya tidak mengubah pengunjung baru jadi pengguna lama.
  await page.reload()
  await expect(page.locator('html')).toHaveAttribute('lang', 'en')
})

test('pengguna lama dengan progres tanpa atum:lang tetap Indonesia', async ({ page }) => {
  const saved = JSON.stringify(initialState())
  await page.addInitScript((value) => {
    if (localStorage.getItem('atum:v1') === null) localStorage.setItem('atum:v1', value)
  }, saved)
  await page.goto('/')
  await expect(page.locator('html')).toHaveAttribute('lang', 'id')
  expect(await page.evaluate(() => localStorage.getItem('atum:lang'))).toBe('id')
})

test('memilih Indonesia di /kenalan mengganti bahasa', async ({ page }) => {
  await page.goto('/')
  await button(page, 'Start learning').click()
  await button(page, 'Next').click()
  const english = page.getByRole('radio', { name: /English/ })
  const indonesian = page.getByRole('radio', { name: /Bahasa Indonesia/ })
  await expect(english).toBeChecked()
  await expect(page.getByRole('radio').first()).toHaveAccessibleName(/English/)
  await indonesian.click()
  await button(page, 'Next').click()
  await expect(page.locator('html')).toHaveAttribute('lang', 'id')
  expect(await page.evaluate(() => localStorage.getItem('atum:lang'))).toBe('id')
  await expect(page.getByText('みず', { exact: true })).toBeVisible()
  await expect(page.getByText('air', { exact: true })).toBeVisible()
  await expect(page.getByText(/mizu/i)).toHaveCount(0)
})

test('slide 2 /kenalan mode Inggris menampilkan みず dan water tanpa romaji', async ({ page }) => {
  await page.goto('/')
  await button(page, 'Start learning').click()
  await button(page, 'Next').click()
  await button(page, 'Next').click()
  await expect(page.locator('html')).toHaveAttribute('lang', 'en')
  await expect(page.getByText('みず', { exact: true })).toBeVisible()
  await expect(page.getByText('water', { exact: true })).toBeVisible()
  await expect(page.getByText(/mizu/i)).toHaveCount(0)
})

test('halaman dan papan kana menonaktifkan terjemahan otomatis browser', async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem('atum:lang', 'id'))
  await seedAccount(page, accountState('new'))
  await page.goto('/kana')

  await expect(page.locator('html')).toHaveAttribute('translate', 'no')
  await expect(page.locator('html')).toHaveClass(/\bnotranslate\b/)
  await expect(page.locator('meta[name="google"]')).toHaveAttribute('content', 'notranslate')

  const kana = page.locator('button span[lang="ja"]', { hasText: 'そ' }).first()
  await expect(kana).toHaveAttribute('translate', 'no')
  await expect(kana).toHaveClass(/\bnotranslate\b/)

  for (const romaji of ['so', 'to', 'no']) {
    const label = page.locator('button span[lang="ja-Latn"]', { hasText: romaji }).first()
    await expect(label).toHaveAttribute('translate', 'no')
    await expect(label).toHaveClass(/\bnotranslate\b/)
  }
})
