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
    const buy = page.getByRole('button', { name: 'Beli Kerja Mungil, 150 koban', exact: true })
    await expect(buy).toBeAttached()
    const tray = page.locator('footer')
    await expect(tray).toBeVisible()
    await tray.evaluate((node) => Promise.all(node.getAnimations().map((a) => a.finished)))
    const surface = await tray.evaluate((node) => {
      const color = getComputedStyle(node).backgroundColor
      const rect = node.getBoundingClientRect()
      const column = node.parentElement!.getBoundingClientRect()
      return { color, width: rect.width, x: rect.x, columnWidth: column.width, columnX: column.x }
    })
    expect.soft(surface.color, 'tray background is opaque').toMatch(/^rgb\([^/]*\)$/)
    expect(surface.width).toBeCloseTo(surface.columnWidth, 0)
    expect(surface.x).toBeCloseTo(surface.columnX, 0)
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
      const coverage = await tray.evaluate((tray) => {
        const box = tray.getBoundingClientRect()
        const opaque = /^rgb\([^/]*\)$/.test(getComputedStyle(tray).backgroundColor)
        const tiles = [...document.querySelectorAll('button[aria-pressed][aria-label]')].filter(
          (tile) => tile.getAttribute('aria-label')?.match(/^Coba |sedang dicoba$/),
        )
        const intersection = (rect: DOMRect) => {
          const left = Math.max(box.left, rect.left)
          const right = Math.min(box.right, rect.right)
          const top = Math.max(box.top, rect.top)
          const bottom = Math.min(box.bottom, rect.bottom)
          return left < right && top < bottom
            ? { x: (left + right) / 2, y: (top + bottom) / 2 }
            : null
        }
        return {
          tileOverlaps: tiles.filter((tile) => intersection(tile.getBoundingClientRect())).length,
          text: tiles
            .flatMap((tile) => [...tile.querySelectorAll(':scope > span')])
            .filter((node) => !node.hasAttribute('aria-hidden'))
            .flatMap((node) => {
              const point = intersection(node.getBoundingClientRect())
              if (!point) return []
              const hit = document.elementFromPoint(point.x, point.y)
              return [{ name: node.textContent, covered: opaque && !!hit && tray.contains(hit) }]
            }),
        }
      })
      for (const text of coverage.text) {
        expect.soft(text.covered, `${position}: tray must occlude ${text.name}`).toBe(true)
      }
      if (position === 'bottom') expect(coverage.tileOverlaps).toBe(0)
      const nav = await page.getByRole('navigation').last().boundingBox()
      const trayBox = await tray.boundingBox()
      expect(trayBox!.y + trayBox!.height, 'tray flush with tab bar').toBeCloseTo(nav!.y, 0)
    }
    await page.getByRole('button', { name: 'Coba Peri', exact: true }).click()
    await expect(
      page.getByRole('button', { name: 'Beli Peri, 600 koban', exact: true }),
    ).toBeDisabled()
    await expect(tray.getByText('Kurang 300 koban', { exact: true })).toBeVisible()
    await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight))
    if (process.env.LAYOUT_SHOTS)
      await page.screenshot({
        path: `/home/ubuntu/shots/${process.env.LAYOUT_SHOTS}-${testInfo.project.name}-${account}-short.png`,
      })
    await page.getByRole('radio', { name: 'Punyaku', exact: true }).click()
    await expect(page.locator('footer')).toHaveCount(0)
  })
}
