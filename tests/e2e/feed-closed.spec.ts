import { expect, test } from './base.ts'
import { accountState, seedAccount } from './accounts.ts'
import { settled } from './helpers.ts'

test('Feed Atum ditutup: tidak ada ajakan di layar mana pun dan tautan lamanya pulang ke awal', async ({
  page,
}) => {
  await page.setViewportSize({ width: 375, height: 660 })
  await seedAccount(page, accountState('new'))
  for (const route of ['/profil', '/pengaturan', '/tentang', '/buku-paw', '/kota', '/ulangan']) {
    await page.goto(route)
    await settled(page)
    await expect(page).toHaveURL(route)
    await expect(page.getByRole('main').first()).toHaveText(/.{40}/s)
    expect(await page.locator('body').innerText(), route).not.toMatch(
      /feed atum|saweria|bantu atum/i,
    )
  }
  await page.goto('/feed-atum')
  await expect(page).not.toHaveURL('/feed-atum')
  await expect(page.getByRole('navigation').first()).toBeVisible()
})
