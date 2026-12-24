import { expect, test, type Page } from './base.ts'
import { FAKE_GOOGLE_CLIENT, fakeSupabase } from './fakeSupabase.ts'
import { expectNoHorizontalScroll } from './helpers.ts'

test.use({ baseURL: 'http://localhost:5198', viewport: { width: 375, height: 660 } })

const RINA = {
  id: '11111111-1111-4111-8111-111111111111',
  email: 'rina@contoh.id',
  password: 'rahasia123',
  provider: 'email' as const,
  name: 'Rina',
}
const TONO = {
  id: '22222222-2222-4222-8222-222222222222',
  email: 'tono@contoh.id',
  provider: 'google' as const,
  name: 'Tono',
}

async function fillSignIn(page: Page, password: string) {
  await page.getByLabel('Email').fill(RINA.email)
  await page.getByLabel('Kata sandi', { exact: true }).fill(password)
}
const submit = (page: Page) =>
  page.locator('form').getByRole('button', { name: 'Masuk', exact: true })

test('pengecekan bot: masuk mengirim token, dan percobaan kedua memakai token baru', async ({
  page,
}) => {
  const server = await fakeSupabase(page, [RINA])
  server.requireCaptcha()
  await page.goto('/masuk?mode=masuk')
  await fillSignIn(page, 'salahsekali')
  await submit(page).click()
  await expect(page.getByRole('alert')).toHaveText(/Email atau kata sandinya salah/)
  await fillSignIn(page, RINA.password)
  await submit(page).click()
  await expect(page).not.toHaveURL(/\/masuk/)
  expect(server.captchas).toEqual(['token-1', 'token-2'])
})

test('pengecekan bot: daftar dan lupa sandi ikut mengirim token', async ({ page }) => {
  const server = await fakeSupabase(page, [RINA])
  await page.route('**/rest/v1/rpc/email_signup_open**', (route) =>
    route.fulfill({ status: 200, contentType: 'application/json', body: 'true' }),
  )
  await page.goto('/masuk?mode=daftar')
  await page.getByRole('button', { name: /email/i }).first().click()
  await page.getByLabel('Nama').fill('Nadia')
  await page.getByLabel('Email').fill('nadia@contoh.id')
  await page.getByLabel('Kata sandi', { exact: true }).fill('sandikuat123')
  await page.getByRole('button', { name: 'Buat akun' }).click()
  await expect.poll(() => server.captchas.length).toBe(1)
  expect(server.captchas[0]).toMatch(/^token-/)

  await page.goto('/masuk?mode=lupa')
  await page.getByLabel('Email').fill(RINA.email)
  await page.getByRole('button', { name: 'Kirim tautan' }).click()
  await expect(page.getByText('Cek emailmu')).toBeVisible()
  expect(server.captchas[1]).toMatch(/^token-/)
})

test('pengecekan bot: kotak centang muncul saat diminta dan form menunggu sampai dicentang', async ({
  page,
}) => {
  const server = await fakeSupabase(page, [RINA])
  await page.addInitScript(() => {
    ;(window as unknown as { __centang: boolean }).__centang = true
  })
  await page.goto('/masuk?mode=masuk')
  const box = page.getByRole('button', { name: 'Centang uji' })
  await expect(box).toBeVisible()
  await expectNoHorizontalScroll(page)
  await fillSignIn(page, RINA.password)
  await submit(page).click()
  await page.waitForTimeout(500)
  expect(server.captchas).toEqual([])
  await box.click()
  await expect(page).not.toHaveURL(/\/masuk/)
  expect(server.captchas).toEqual(['token-1'])
})

test('pengecekan bot: skrip diblokir tidak menahan form selama server belum mewajibkannya', async ({
  page,
}) => {
  const server = await fakeSupabase(page, [RINA])
  await page.route('https://challenges.cloudflare.com/**', (route) => route.abort())
  await page.goto('/masuk?mode=masuk')
  await fillSignIn(page, RINA.password)
  await submit(page).click()
  await expect(page).not.toHaveURL(/\/masuk/)
  expect(server.captchas).toEqual([null])
})

test('pengecekan bot: server menolak tanpa token memberi pesan yang jelas, juga di lupa sandi', async ({
  page,
}) => {
  const server = await fakeSupabase(page, [RINA])
  server.requireCaptcha()
  await page.route('https://challenges.cloudflare.com/**', (route) => route.abort())
  await page.goto('/masuk?mode=masuk')
  await fillSignIn(page, RINA.password)
  await submit(page).click()
  await expect(page.getByRole('alert')).toHaveText(/Pengecekan keamanannya belum lolos/)
  await page.getByRole('button', { name: 'Lupa kata sandi?' }).click()
  await page.getByLabel('Email').fill(RINA.email)
  await page.getByRole('button', { name: 'Kirim tautan' }).click()
  await expect(page.getByRole('alert')).toHaveText(/Pengecekan keamanannya belum lolos/)
  expect(server.recoveries).toEqual([])
})

test('pengecekan bot: masuk pakai Google tidak butuh token', async ({ page }) => {
  const server = await fakeSupabase(page, [TONO])
  server.requireCaptcha()
  await page.route('https://challenges.cloudflare.com/**', (route) => route.abort())
  await page.goto('/masuk?mode=masuk')
  await page.getByRole('button', { name: /Google/ }).click()
  await expect(page).not.toHaveURL(/\/masuk|accounts\.google/)
  expect(server.google.at(-1)?.searchParams.get('client_id')).toBe(FAKE_GOOGLE_CLIENT)
  expect(server.captchas).toEqual([])
})

test('pengecekan bot: dashboard admin mengirim token', async ({ page }) => {
  const server = await fakeSupabase(page, [RINA])
  server.requireCaptcha()
  await page.goto('/admin/dashboard')
  await fillSignIn(page, RINA.password)
  await submit(page).click()
  await expect.poll(() => server.captchas).toEqual(['token-1'])
  await expect(page.getByRole('alert')).toHaveCount(0)
})
