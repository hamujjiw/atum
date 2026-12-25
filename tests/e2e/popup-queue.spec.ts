import { expect, test } from './base.ts'
import { accountState, seedAccount } from './accounts.ts'

test('surat dan ajakan pasang muncul bergantian, tidak pernah bertumpuk', async ({ page }) => {
  const state = accountState('new')
  state.user!.stats.lessonsCompleted = 5
  state.user!.stats.xpTotal = 250
  state.progress.units['tahap-4-ujian'] = { status: 'completed' }
  await page.addInitScript(() => {
    localStorage.setItem('atum:prefs', JSON.stringify({ toursSeen: 'home' }))
    let most = 0
    setInterval(() => {
      most = Math.max(most, document.querySelectorAll('dialog[open]').length)
      ;(window as unknown as { __most: number }).__most = most
    }, 20)
    // Semua jeda pendek jatuh di saat yang sama, seperti HP yang sedang sibuk.
    const original = window.setTimeout
    window.setTimeout = ((run: TimerHandler, ms = 0, ...rest: unknown[]) =>
      original(
        run,
        ms >= 500 && ms <= 1000
          ? Math.ceil((performance.now() + ms) / 1500) * 1500 - performance.now()
          : ms,
        ...rest,
      )) as typeof window.setTimeout
  })
  await seedAccount(page, state)
  await page.goto('/belajar')
  const letter = page.getByRole('button', { name: 'Buka surat', exact: true })
  const install = page.getByRole('dialog', { name: 'Pasang di layar utama' })
  await expect(letter.or(install).first()).toBeVisible({ timeout: 20_000 })
  await page.waitForTimeout(2500)
  await expect(page.locator('dialog[open]')).toHaveCount(1)
  const first = (await install.isVisible()) ? install : letter
  await page.getByRole('button', { name: 'Nanti saja', exact: true }).click()
  await expect(first === install ? letter : install).toBeVisible({ timeout: 10_000 })
  await expect(page.locator('dialog[open]')).toHaveCount(1)
  expect(await page.evaluate(() => (window as unknown as { __most: number }).__most)).toBe(1)
})
