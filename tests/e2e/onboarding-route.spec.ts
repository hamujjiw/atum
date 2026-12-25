import { accountState, seedAccount } from './accounts.ts'
import { expect, test, type Page } from './base.ts'
import { expectNoHorizontalScroll } from './helpers.ts'
import { N2_RELEASED } from '../../src/domain/city.ts'

const next = (page: Page) => page.getByRole('button', { name: 'Lanjut', exact: true })
const route = (page: Page) => page.getByRole('list', { name: 'Rute belajarmu' })

/** Menyalakan saklar rilis N2 hanya di halaman tes ini, supaya jalurnya teruji sebelum tanggal rilis. */
async function releaseN2(page: Page) {
  await page.route('**/src/domain/city.ts*', async (request) => {
    const response = await request.fetch()
    const body = (await response.text()).replace('N2_RELEASED = false', 'N2_RELEASED = true')
    expect(body).toContain('N2_RELEASED = true')
    await request.fulfill({ response, body })
  })
}

async function openRoute(page: Page) {
  const state = accountState('new')
  state.user!.onboarding = null
  state.user!.mascot = 'atum'
  await seedAccount(page, state)
  await page.goto('/onboarding')
  await page.getByRole('radio', { name: /Budaya/ }).click()
  await next(page).click()
  await next(page).click()
  await page.getByRole('radio', { name: /Belum sama sekali/ }).click()
  await next(page).click()
  await expect(route(page)).toBeAttached()
}

const fits = (page: Page) =>
  page.evaluate(() => document.documentElement.scrollHeight <= window.innerHeight)

// Permintaan pemilik 25 Desember 2026: kucingnya tidak boleh pernah tampak macet saat petanya berjalan.
test('rute: kucing terus bergerak selama peta berjalan, dan petanya sampai akhir', async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' })
  await openRoute(page)
  const longest = await page.evaluate(
    () =>
      new Promise<number>((resolve) => {
        const cat = document.querySelector('[data-cat]')!
        const start = performance.now()
        let [last, longest] = [start, 0]
        const observer = new MutationObserver(() => {
          const now = performance.now()
          longest = Math.max(longest, now - last)
          last = now
        })
        observer.observe(cat, { subtree: true, childList: true, attributes: true })
        setTimeout(() => {
          observer.disconnect()
          resolve(Math.max(longest, performance.now() - last))
        }, 7000)
      }),
  )
  expect(longest).toBeLessThan(700)
  const levels = N2_RELEASED ? ['N5', 'N4', 'N3', 'N2'] : ['N5', 'N4', 'N3']
  for (const level of levels)
    await expect(route(page).getByText(level, { exact: true })).toBeVisible()
  await expect(route(page).locator('[data-part="level"][data-on="true"]')).toHaveCount(
    levels.length,
  )
})

test('rute: tanpa gerak langsung menampilkan peta akhir', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await openRoute(page)
  await expect(route(page).locator('[data-on="false"]')).toHaveCount(0)
})

test('rute siap untuk N2 begitu saklarnya menyala', async ({ page }) => {
  await releaseN2(page)
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.setViewportSize({ width: 360, height: 640 })
  await openRoute(page)
  await expect(page.getByText('Ikut JLPT N5 sampai N2', { exact: true })).toBeVisible()
  await expect(route(page).getByRole('listitem')).toHaveCount(5)
  await expect(route(page).getByRole('listitem').last()).toHaveText(
    /N2.*Shizuoka, Yokohama, Tokyo, Sendai/,
  )
  await expect(page.getByText(/segera hadir/i)).toHaveCount(0)
  expect(await fits(page)).toBe(true)
})

test('pilihan level dan tes penempatan siap untuk N2 begitu saklarnya menyala', async ({
  page,
}) => {
  await releaseN2(page)
  await page.setViewportSize({ width: 360, height: 640 })
  await seedAccount(page, accountState('new'))
  await page.goto('/pengaturan')
  await page.getByRole('button', { name: /Cari levelmu/ }).click()
  const n2 = page.getByRole('button', { name: 'N2: Shizuoka, Yokohama, Tokyo, Sendai' })
  await expect(n2).toBeInViewport({ ratio: 1 })
  expect(await fits(page)).toBe(true)
  await expectNoHorizontalScroll(page)
  // Nama keempat kota tetap satu baris di HP terkecil.
  const n5 = page.getByRole('button', { name: 'N5: Fukuoka, Hiroshima' })
  expect((await n2.boundingBox())!.height).toBe((await n5.boundingBox())!.height)
  await page.setViewportSize({ width: 1024, height: 768 })
  await expect.poll(() => fits(page)).toBe(true)
  await n2.click()
  await next(page).click()
  await expect(page.getByRole('heading', { name: 'Tes Shizuoka' })).toBeVisible()
})
