import { expect, test, type Page } from './base.ts'
import { accountState, seedAccount } from './accounts.ts'

const BATCH = '**/costumes25d/batch-*'

async function openProfile(page: Page, wear: string | null) {
  const state = accountState('new')
  state.user!.closet = {
    ...state.user!.closet!,
    owned: wear ? { [wear]: { at: 1 } } : {},
    ...(wear ? { wear: wear as 'awan' } : {}),
  }
  await seedAccount(page, state)
  await page.goto('/profil')
}

const cat = (page: Page) => page.locator('[class*=petCat] [data-engine="2d"]')

/** Bagian yang berisi gambar. */
const filled = (page: Page) =>
  cat(page).evaluate((root) =>
    [...root.querySelectorAll('g[data-s]')]
      .filter((el) => el.childElementCount > 0)
      .map((el) => el.getAttribute('data-s')),
  )

test('kostum yang belum termuat tampil sebagai kucing polos yang utuh, lalu berkostum', async ({
  page,
}) => {
  let blocked = true
  await page.route(BATCH, (route) => (blocked ? route.abort() : route.fallback()))
  await openProfile(page, 'awan')
  await expect(cat(page)).toBeVisible({ timeout: 30_000 })
  await expect(cat(page)).not.toHaveAttribute('data-costume')
  await expect
    .poll(() => filled(page))
    .toEqual(expect.arrayContaining(['ol-ears-slot', 'layer-back-tail', 'ol-arm-near-slot']))
  blocked = false
  await expect(cat(page)).toHaveAttribute('data-costume', 'awan', { timeout: 15_000 })
  await expect.poll(() => filled(page)).toEqual(expect.arrayContaining(['new-head-front']))
})

test('setiap bagian kucing yang berisi gambar dipaksa dilukis ulang', async ({ page }) => {
  await openProfile(page, 'awan')
  await expect(cat(page)).toHaveAttribute('data-costume', 'awan', { timeout: 30_000 })
  const untouched = await cat(page).evaluate((root) =>
    [...root.querySelectorAll('g[data-s]')]
      .filter((el) => el.childElementCount > 0 && !el.querySelector('[data-s]'))
      .filter((el) => !el.getAttribute('transform'))
      .map((el) => el.getAttribute('data-s')),
  )
  expect(untouched).toEqual([])
})

for (const reduced of [false, true]) {
  test(`kucing diisi ulang saat aplikasi dibuka lagi${reduced ? ' dengan gerak dikurangi' : ''}`, async ({
    page,
  }) => {
    if (reduced) await page.emulateMedia({ reducedMotion: 'reduce' })
    await openProfile(page, 'awan')
    await expect(cat(page)).toHaveAttribute('data-costume', 'awan', { timeout: 30_000 })
    await page.waitForTimeout(500)
    await cat(page).evaluate((root) => {
      root.querySelector('[data-s="new-head-front"]')!.innerHTML = ''
      root.querySelector('[data-s="new-body"]')!.innerHTML = ''
      window.dispatchEvent(new PageTransitionEvent('pageshow', { persisted: true }))
    })
    await expect
      .poll(() => filled(page))
      .toEqual(expect.arrayContaining(['new-head-front', 'new-body']))
  })
}
