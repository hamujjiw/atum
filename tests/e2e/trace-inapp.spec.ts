import { withoutJumps } from '../../src/domain/strokeJump.ts'
import { accountState, seedAccount } from './accounts.ts'
import { expect, test, type Page } from './base.ts'

// Laporan pemilik 26 Desember 2026: di browser bawaan Snapchat (iPhone) letak sentuh melompat ke atas saat bilahnya
// menciut, jadi goresan yang benar selalu disalahkan.
test.use({ hasTouch: true, viewport: { width: 375, height: 660 } })

const canvas = (page: Page) => page.locator('svg[aria-label^="Area menulis"]')

async function openTrace(page: Page) {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  const state = accountState('new')
  state.progress.kana = { version: 1, passed: {} }
  await seedAccount(page, state)
  await page.goto('/pelajari-kana/hira')
  await page.getByRole('button', { name: 'Oke, sudah kenal' }).click()
  await page.getByRole('button', { name: 'Lanjut', exact: true }).click()
  await expect(page.getByText('Goresan 1 dari 3')).toBeVisible()
}

/** Goresan pertama dengan sentuhan; `jump` menggeser semua titik sesudah titik ke-`from`, dalam piksel layar. */
async function touchStroke(page: Page, jump: number, from = 5) {
  const points = await canvas(page).evaluate((element) => {
    const svg = element as SVGSVGElement
    const path = svg.querySelectorAll('path')[1]!
    const matrix = svg.getScreenCTM()!
    return Array.from({ length: 16 }, (_, i) => {
      const point = path.getPointAtLength((path.getTotalLength() * i) / 15)
      const screen = new DOMPoint(point.x, point.y).matrixTransform(matrix)
      return { x: screen.x, y: screen.y }
    })
  })
  const cdp = await page.context().newCDPSession(page)
  const start = Date.now() / 1000
  for (const [i, point] of points.entries())
    await cdp.send('Input.dispatchTouchEvent', {
      type: i ? 'touchMove' : 'touchStart',
      timestamp: start + i * 0.016,
      touchPoints: [{ x: point.x, y: point.y + (i >= from ? jump : 0) }],
    })
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] })
}

test('goresan tetap diterima walau letak sentuh melompat', async ({ page }) => {
  await openTrace(page)
  await touchStroke(page, -110)
  await expect(page.getByText('Goresan 2 dari 3')).toBeVisible()
})

test('goresan sentuh biasa diterima dan coretan salah tetap ditolak', async ({ page }) => {
  await openTrace(page)
  await touchStroke(page, 70, 0)
  await expect(canvas(page).locator('[class*="traceFailed"]')).toBeVisible()
  await expect(page.getByText('Goresan 1 dari 3')).toBeVisible()
  await touchStroke(page, 0)
  await expect(page.getByText('Goresan 2 dari 3')).toBeVisible()
})

test('area menulis menolak gerak bawaan aplikasi pembuka', async ({ page }) => {
  await openTrace(page)
  const taken = await canvas(page).evaluate((svg) =>
    ['touchstart', 'touchmove'].map((type) =>
      svg.dispatchEvent(new Event(type, { bubbles: true, cancelable: true })),
    ),
  )
  expect(taken).toEqual([false, false])
})

test('hanya lompatan mendadak yang diluruskan', () => {
  const at = (x: number, y: number, time: number) => ({ x, y, time })
  const steady = [at(30, 32, 0), at(36, 32, 16), at(42, 32, 32), at(48, 31, 48)]
  const jumped = steady.map((point, i) => (i < 2 ? point : { ...point, y: point.y - 44 }))
  expect(withoutJumps(steady)).toEqual(steady.map(({ x, y }) => ({ x, y })))
  for (const [i, point] of withoutJumps(jumped).entries())
    expect(Math.abs(point.y - steady[i]!.y)).toBeLessThan(2)
  // Goresan turun yang cepat tidak ikut diluruskan.
  const quick = [at(50, 10, 0), at(50, 30, 16), at(50, 58, 32), at(50, 90, 48)]
  expect(withoutJumps(quick)).toEqual(quick.map(({ x, y }) => ({ x, y })))
})
