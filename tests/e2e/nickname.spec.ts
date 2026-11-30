import { expect, test } from './base.ts'
import { accountState, seedAccount } from './accounts.ts'

test.use({ defaultLang: 'id' })

async function seedLinked(page: Parameters<typeof seedAccount>[0]) {
  const state = accountState('new')
  state.auth = { status: 'linked', provider: 'google' }
  state.user!.provider = 'google'
  state.user!.email = 'rina.putri@gmail.com'
  state.user!.displayName = 'Rina Putri Ayuningtyas'
  await seedAccount(page, state)
}

test('nama panggilan bisa diganti di Pengaturan dan tampil di Profil', async ({ page }) => {
  await seedLinked(page)
  await page.goto('/pengaturan')
  const nickname = page.getByRole('textbox', { name: 'Nama panggilan' })
  await expect(nickname).toHaveValue('Rina Putri Ayuningtyas')

  await nickname.fill('  Rin   rin  ')
  await nickname.press('Enter')
  await expect(nickname).toHaveValue('Rin rin')

  await page.getByRole('button', { name: 'Kembali ke profil' }).click()
  await expect(page.getByRole('heading', { level: 1, name: 'Rin rin' })).toBeVisible()
  await expect(page.getByText('Rin rin!')).toBeVisible()

  await page.reload()
  await expect(page.getByRole('heading', { level: 1, name: 'Rin rin' })).toBeVisible()
})

test('nama panggilan kosong tidak menghapus nama lama', async ({ page }) => {
  await seedLinked(page)
  await page.goto('/pengaturan')
  const nickname = page.getByRole('textbox', { name: 'Nama panggilan' })
  await nickname.fill('   ')
  await nickname.blur()
  await expect(nickname).toHaveValue('Rina Putri Ayuningtyas')

  await nickname.fill('Nama yang panjang sekali lebih dari dua puluh')
  await expect(nickname).toHaveValue('Nama yang panjang se')
})

test('tamu tidak melihat isian nama panggilan', async ({ page }) => {
  await seedAccount(page, accountState('new'))
  await page.goto('/pengaturan')
  await expect(page.getByRole('heading', { name: 'Akun' })).toBeVisible()
  await expect(page.getByRole('textbox', { name: 'Nama panggilan' })).toHaveCount(0)
})

test('nama panggilan tetap tersimpan saat langsung kembali tanpa Enter', async ({ page }) => {
  await seedLinked(page)
  await page.goto('/pengaturan')
  await page.getByRole('textbox', { name: 'Nama panggilan' }).fill('Rinrin')
  // Klik lewat DOM tidak memindahkan fokus, sama seperti tombol di Safari.
  await page
    .getByRole('button', { name: 'Kembali ke profil' })
    .evaluate((button: HTMLButtonElement) => button.click())
  await expect(page.getByRole('heading', { level: 1, name: 'Rinrin' })).toBeVisible()
})
