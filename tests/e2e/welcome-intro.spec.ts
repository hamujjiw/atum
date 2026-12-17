import { expect, test, type Locator, type Page } from './base.ts'

async function openWelcomeWithIntro(page: Page) {
  await page.addInitScript(() =>
    Object.defineProperty(navigator, 'webdriver', { get: () => false }),
  )
  await page.emulateMedia({ reducedMotion: 'no-preference' })
  await page.goto('/mulai')
  const screen = page.locator('main[data-intro="true"]')
  await expect(screen).toBeVisible()
  return screen
}

async function waitForOpacity(locator: Locator, minOpacity: number) {
  const handle = await locator.elementHandle()
  if (!handle) throw new Error('Elemen tombol sambutan tidak ditemukan.')
  try {
    await locator
      .page()
      .waitForFunction(
        ([element, min]) =>
          Number.parseFloat(getComputedStyle(element as Element).opacity) >= (min as number),
        [handle, minOpacity] as const,
        { polling: 'raf', timeout: 5000 },
      )
  } finally {
    await handle.dispose()
  }
}

test('ketukan awal saat tombol masih tak tampak hanya melewati pembuka', async ({ page }) => {
  const screen = await openWelcomeWithIntro(page)
  const account = page.getByRole('button', { name: 'Aku sudah punya akun', exact: true })
  const opacity = await account.evaluate((el) => Number.parseFloat(getComputedStyle(el).opacity))
  expect(opacity).toBeLessThan(0.05)

  // force: true sengaja dipakai agar klik dikirim selagi opacity masih 0 tanpa menunggu animasi rise.
  await account.click({ force: true })
  await expect(screen).toHaveCount(0)
  await expect(page).toHaveURL(/\/mulai$/)
})

test('Aku sudah punya akun langsung masuk pada klik pertama begitu tampak saat pembuka', async ({
  page,
}) => {
  const screen = await openWelcomeWithIntro(page)
  const account = page.getByRole('button', { name: 'Aku sudah punya akun', exact: true })
  await waitForOpacity(account, 0.2)
  await expect(screen).toBeVisible()

  // force: true melewati tunggu-diam Playwright agar klik jatuh sebelum timer INTRO_MS (2400 ms) habis.
  await account.click({ force: true })
  await expect(page).toHaveURL(/\/masuk\?mode=masuk$/)
})

test('Mulai belajar langsung lanjut pada klik pertama begitu tampak saat pembuka', async ({
  page,
}) => {
  const screen = await openWelcomeWithIntro(page)
  const start = page.getByRole('button', { name: 'Mulai belajar', exact: true })
  await waitForOpacity(start, 0.2)
  await expect(screen).toBeVisible()

  await start.click({ force: true })
  await expect(page.locator('main[data-leaving="true"]')).toBeVisible()
  await expect(page).toHaveURL(/\/kenalan$/)
})
