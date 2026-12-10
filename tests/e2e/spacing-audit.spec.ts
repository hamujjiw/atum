import { accountState, seedAccount } from './accounts.ts'
import { expect, test } from './base.ts'

for (const viewport of [
  { name: 'mobile', width: 375, height: 660 },
  { name: 'desktop', width: 1280, height: 800 },
] as const) {
  test(`spacing stays clear without overlap on ${viewport.name}`, async ({ page }) => {
    await page.setViewportSize({ width: viewport.width, height: viewport.height })
    await seedAccount(page, accountState('migrated'))

    // 1. Profile: stacked cat action rows must not overlap
    await page.goto('/profil')
    await page.evaluate(() => document.fonts.ready)
    const editLook = page.getByRole('button', { name: /Ubah penampilan|Change look/i })
    const wardrobe = page.getByRole('button', { name: /Lemari kostum|Costume wardrobe/i })
    await expect(editLook).toBeVisible()
    await expect(wardrobe).toBeVisible()
    const [lookBox, wardBox] = await Promise.all([editLook.boundingBox(), wardrobe.boundingBox()])
    expect(lookBox).not.toBeNull()
    expect(wardBox).not.toBeNull()
    expect(wardBox!.y - (lookBox!.y + lookBox!.height)).toBeGreaterThanOrEqual(-0.5)

    // 2. Paw map lesson popover: label and heading must not collide
    await page.goto('/belajar')
    await page.keyboard.press('Escape')
    await expect(page.locator('dialog[open]')).toHaveCount(0)
    const currentNode = page.locator('button[data-toe][data-current]').first()
    await expect(currentNode).toBeVisible()
    await currentNode.click()
    const popHeading = page.locator('[class*="popTitle"]').first()
    const popMicro = page.locator('[class*="popMicro"]').first()
    await expect(popHeading).toBeVisible()
    await expect(popMicro).toBeVisible()
    const [microBox, titleBox] = await Promise.all([
      popMicro.boundingBox(),
      popHeading.boundingBox(),
    ])
    expect(microBox).not.toBeNull()
    expect(titleBox).not.toBeNull()
    expect(titleBox!.y - (microBox!.y + microBox!.height)).toBeGreaterThanOrEqual(4)

    // 3. Exercise heading and prompt/bubble must keep clear vertical separation
    await page.goto('/_soal?jenis=L09')
    await page.evaluate(() => document.fonts.ready)
    const exTitle = page.locator('h1').first()
    const promptEl = page.locator('[class*="bubble"], [class*="line"]').first()
    await expect(exTitle).toBeVisible()
    await expect(promptEl).toBeVisible()
    const [exBox, promptBox] = await Promise.all([exTitle.boundingBox(), promptEl.boundingBox()])
    expect(exBox).not.toBeNull()
    expect(promptBox).not.toBeNull()
    expect(promptBox!.y - (exBox!.y + exBox!.height)).toBeGreaterThanOrEqual(8)

    // 4. Desktop right rail goal card title/subtitle must keep at least 4px gap
    if (viewport.width >= 1024) {
      await page.goto('/belajar')
      const cardText = page.locator('[class*="cardText"]').first()
      await expect(cardText).toBeVisible()
      const gap = await cardText.evaluate((el) => parseFloat(getComputedStyle(el).rowGap || '0'))
      expect(gap).toBeGreaterThanOrEqual(4)
    }

    // 5. Login form heading & subtitle must keep at least 4px gap
    await page.goto('/masuk')
    await page.evaluate(() => document.fonts.ready)
    const loginTitle = page.locator('h1').first()
    await expect(loginTitle).toBeVisible()
    const headGap = await loginTitle.evaluate((el) =>
      parseFloat(getComputedStyle(el.parentElement!).rowGap || '0'),
    )
    expect(headGap).toBeGreaterThanOrEqual(4)

    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(
      viewport.width,
    )
  })
}
