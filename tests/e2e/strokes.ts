import type { Page } from './base.ts'

/** Menulis satu goresan di lembar menulis yang sedang terbuka. */
export async function draw(page: Page, index: number) {
  const points = await page.evaluate((strokeIndex) => {
    const svg = document.querySelector<SVGSVGElement>('dialog[open] svg[aria-label]')
    const path = svg?.querySelectorAll<SVGPathElement>('path')[strokeIndex + 1]
    const matrix = svg?.getScreenCTM()
    if (!path || !matrix) return []
    const total = path.getTotalLength()
    return Array.from({ length: 20 }, (_, i) => {
      const point = path.getPointAtLength((total * i) / 19)
      const screen = new DOMPoint(point.x, point.y).matrixTransform(matrix)
      return { x: screen.x, y: screen.y }
    })
  }, index)
  const [first, ...rest] = points
  if (!first) throw new Error('Area menulis tidak ada')
  await page.mouse.move(first.x, first.y)
  await page.mouse.down()
  for (const point of rest) await page.mouse.move(point.x, point.y)
  await page.mouse.up()
}
