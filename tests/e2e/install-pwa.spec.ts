import { expect, test } from './base.ts'
import { accountState, seedAccount } from './accounts.ts'
import { expectNoHorizontalScroll } from './helpers.ts'

test('tombol Pasang atum tersembunyi bila tidak ada event pasang dan bukan Safari iOS', async ({
  page,
}) => {
  await seedAccount(page, accountState('new'))
  await page.goto('/pengaturan')
  await expect(page.getByRole('button', { name: /Pasang atum/ })).toHaveCount(0)
  await page.goto('/profil')
  await expect(page.getByRole('button', { name: /Pasang atum/ })).toHaveCount(0)
})

test('tombol Pasang atum muncul saat beforeinstallprompt lalu hilang sesudah dipasang', async ({
  page,
}) => {
  await seedAccount(page, accountState('new'))
  await page.goto('/pengaturan')
  await expect(page.getByRole('heading', { level: 1, name: 'Pengaturan' })).toBeVisible()

  await page.evaluate(() => {
    const win = window as Window & { __installPrompts?: number }
    win.__installPrompts = 0
    const event = new Event('beforeinstallprompt', { cancelable: true }) as Event & {
      prompt: () => Promise<void>
      userChoice: Promise<{ outcome: 'accepted'; platform: string }>
    }
    event.prompt = async () => {
      win.__installPrompts = (win.__installPrompts ?? 0) + 1
    }
    event.userChoice = Promise.resolve({ outcome: 'accepted', platform: 'web' })
    window.dispatchEvent(event)
  })

  const installButton = page.getByRole('button', { name: /Pasang atum/ })
  await expect(installButton).toBeVisible()
  await expectNoHorizontalScroll(page)

  await installButton.click()
  expect(
    await page.evaluate(() => (window as Window & { __installPrompts?: number }).__installPrompts),
  ).toBe(1)
  await expect(installButton).toHaveCount(0)
})

test('Safari iPhone menampilkan tombol Pasang atum yang membuka petunjuk di BottomSheet', async ({
  browser,
}) => {
  const context = await browser.newContext({
    viewport: { width: 375, height: 660 },
    userAgent:
      'Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Mobile/15E148 Safari/604.1',
  })
  const page = await context.newPage()
  await page.addInitScript(() => localStorage.setItem('atum:locale', 'id'))
  await seedAccount(page, accountState('new'))

  await page.goto('/pengaturan')
  const installButton = page.getByRole('button', { name: /Pasang atum/ })
  await expect(installButton).toBeVisible()
  await expectNoHorizontalScroll(page)

  await installButton.click()
  const dialog = page.getByRole('dialog')
  await expect(dialog).toBeVisible()
  await expect(dialog).toContainText('Bagikan')
  await expect(dialog).toContainText('Tambah ke Layar Utama')

  await dialog.getByRole('button', { name: 'Mengerti', exact: true }).click()
  await expect(dialog).toBeHidden()
  await context.close()
})
