import { expect, test } from './base.ts'
import { accountState, seedAccount } from './accounts.ts'
import { FEEDBACK_EMAIL, FEEDBACK_MAX, feedbackMailto } from '../../src/domain/feedback.ts'

test.use({ defaultLang: 'id' })

test('tautan saran ke email atum memuat subjek, isi, dan versi', () => {
  const url = new URL(feedbackMailto('  Suaranya kecil & pelan  ', 'Saran & kritik', '1.2.0'))
  expect(url.protocol).toBe('mailto:')
  expect(url.pathname).toBe(FEEDBACK_EMAIL)
  expect(url.searchParams.get('subject')).toBe('Saran & kritik')
  expect(url.searchParams.get('body')).toBe('Suaranya kecil & pelan\r\n\r\natum 1.2.0')
  const long = new URL(feedbackMailto('a'.repeat(FEEDBACK_MAX + 50), 's', '1'))
  expect(long.searchParams.get('body')).toBe(`${'a'.repeat(FEEDBACK_MAX)}\r\n\r\natum 1`)
})

test('form saran & kritik ada paling bawah di Pengaturan dan membuka email', async ({ page }) => {
  await seedAccount(page, accountState('new'))
  await page.goto('/pengaturan')
  const headings = page.locator('main h2')
  await expect(headings.last()).toHaveText('Saran & kritik')

  const note = page.getByRole('textbox', { name: 'Saran & kritik' })
  const send = page.getByRole('button', { name: 'Kirim' })
  await expect(send).toBeDisabled()
  await note.fill('   ')
  await expect(send).toBeDisabled()

  await note.fill('Tambah latihan menulis kanji')
  await expect(send).toBeEnabled()
  const opened = page.waitForRequest((request) => request.url().startsWith('mailto:'))
  await send.click()
  const url = new URL((await opened).url())
  expect(url.pathname).toBe(FEEDBACK_EMAIL)
  expect(url.searchParams.get('subject')).toBe('Saran & kritik untuk atum')
  expect(url.searchParams.get('body')).toMatch(/^Tambah latihan menulis kanji\r\n\r\natum \S+$/)
  await expect(note).toHaveValue('Tambah latihan menulis kanji')
})
