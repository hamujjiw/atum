import { expect, test } from './base.ts'
import { applyPreset } from './helpers.ts'

for (const account of ['new', 'migrated'] as const) {
  test(`Toko: Beli tidak menutupi isi kartu (${account})`, async ({ page }, testInfo) => {
    await applyPreset(page, /^Pelajar aktif/)
    await page.addInitScript((account) => {
      const state = JSON.parse(localStorage.getItem('atum:v1') ?? '{}')
      if (!state.user) return
      if (account === 'new') {
        state.progress.lessons = {}
        state.progress.units = {}
      }
      state.user.closet.legacy = 300
      state.user.closet.owned = {}
      localStorage.setItem('atum:v1', JSON.stringify(state))
    }, account)
    await page.goto('/lemari?tab=toko')
    await expect(page.getByRole('radio', { name: 'Toko', exact: true })).toBeChecked()
    const legacy = await page.evaluate(() => {
      const state = JSON.parse(localStorage.getItem('atum:v1') ?? '{}')
      return Object.values(state.progress.lessons).some(
        (lesson) => (lesson as { fromLegacy?: boolean }).fromLegacy,
      )
    })
    expect(legacy).toBe(account === 'migrated')
    await page.getByRole('button', { name: 'Coba Kerja Mungil', exact: true }).click()
    const buy = page.getByRole('button', { name: 'Beli · 150', exact: true })
    await expect(buy).toBeAttached()
    const cards = page.locator('button[aria-label^="Coba "], button[aria-label$="sedang dicoba"]')
    expect(await cards.count()).toBeGreaterThan(0)
    for (const position of ['top', 'middle', 'bottom'] as const) {
      await page.evaluate((position) => {
        const max = document.documentElement.scrollHeight - innerHeight
        window.scrollTo(0, position === 'top' ? 0 : position === 'middle' ? max / 2 : max)
      }, position)
      await page.evaluate(() => new Promise(requestAnimationFrame))
      if (position !== 'top' && process.env.LAYOUT_SHOTS) {
        await page.screenshot({
          path: `/home/ubuntu/shots/${process.env.LAYOUT_SHOTS}-${testInfo.project.name}-${account}-${position}.png`,
        })
      }
      const box = await buy.boundingBox()
      expect(box).not.toBeNull()
      const contents = await cards.locator(':scope > span').evaluateAll((nodes) =>
        nodes
          .filter((node) => !node.hasAttribute('aria-hidden'))
          .map((node) => {
            const { x, y, width, height } = node.getBoundingClientRect()
            return { text: node.textContent, x, y, width, height }
          }),
      )
      for (const content of contents) {
        const intersects =
          box!.x < content.x + content.width &&
          box!.x + box!.width > content.x &&
          box!.y < content.y + content.height &&
          box!.y + box!.height > content.y
        expect.soft(intersects, `${position}: ${content.text}`).toBe(false)
      }
    }
  })
}
