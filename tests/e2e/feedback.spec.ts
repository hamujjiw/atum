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

// Sejak 2 Desember 2026 (keputusan pemilik) saran terkirim langsung dari aplikasi; email hanya cadangan saat gagal.
test('form saran & kritik ada paling bawah di Pengaturan dan terkirim dari aplikasi', async ({
  page,
}) => {
  await seedAccount(page, accountState('new'))
  await page.goto('/pengaturan')
  const headings = page.locator('main h2')
  // Sejak 3 Desember 2026 kartu Bantuan (halo@atum.pet) berada tepat di bawah Saran & kritik.
  await expect(headings.last()).toHaveText('Bantuan')
  await expect(headings.nth(-2)).toHaveText('Saran & kritik')
  await expect(page.getByRole('link', { name: /halo@atum\.pet/ })).toBeVisible()

  const note = page.getByRole('textbox', { name: 'Saran & kritik' })
  const send = page.getByRole('button', { name: 'Kirim' })
  await expect(send).toBeDisabled()
  await note.fill('   ')
  await expect(send).toBeDisabled()

  await note.fill('Tambah latihan menulis kanji')
  await expect(send).toBeEnabled()
  let mailto = false
  page.on('request', (request) => {
    if (request.url().startsWith('mailto:')) mailto = true
  })
  await send.click()
  await expect(page.getByRole('status')).toHaveText('Makasih, saranmu sudah sampai.')
  await expect(note).toHaveValue('')
  expect(mailto).toBe(false)
})
