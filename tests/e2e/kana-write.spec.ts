import { expect, test, type Page } from './base.ts'
import { accountState, seedAccount } from './accounts.ts'
import { settled } from './helpers.ts'

test.use({ viewport: { width: 375, height: 660 } })

const LETTERS = ['a', 'i', 'u', 'e', 'o']

async function openKana(page: Page, locale: 'id' | 'en' = 'id') {
  const state = accountState('new')
  for (const key of LETTERS)
    state.srs.items[`kana:hira:${key}`] = { lvl: 2, due: 0, ok: 1, ng: 0, last: 0 }
  await page.addInitScript((value) => localStorage.setItem('atum:lang', value), locale)
  await seedAccount(page, state)
  await page.goto('/kana')
}

async function draw(page: Page, index: number) {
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

for (const locale of ['id', 'en'] as const) {
  test(`kana: urutan goresan dan contoh menulis (${locale})`, async ({ page }, info) => {
    await openKana(page, locale)
    await expect(page.getByRole('button', { name: /^あ/ })).toBeVisible()
    await page.screenshot({ path: info.outputPath('papan.png') })
    // Hadiah dan catatan hari ditulis aplikasi saat dibuka, jadi yang dibandingkan hanya progres belajar.
    const learned = () =>
      page.evaluate(() => {
        const { progress, srs, user } = JSON.parse(localStorage.getItem('atum:v1')!)
        return JSON.stringify([progress, srs, user.stats, user.history])
      })
    const before = await learned()
    await page.getByRole('button', { name: /^あ/ }).click()
    const dialog = page.getByRole('dialog')
    await expect(
      dialog.getByRole('button', { name: locale === 'id' ? 'Coba tulis' : 'Try writing' }),
    ).toBeInViewport()
    await settled(page)
    await page.screenshot({ path: info.outputPath('lembar.png') })
    await dialog
      .getByRole('button', { name: locale === 'id' ? 'Coba tulis' : 'Try writing' })
      .click()
    await expect(dialog.getByRole('listitem')).toHaveCount(3)
    await expect(dialog.locator('[data-demo]')).toHaveCount(1)
    await page.waitForTimeout(1100)
    await page.screenshot({ path: info.outputPath('contoh.png') })
    // Contoh berhenti sendiri, dan bisa diputar lagi lalu dihentikan dengan mulai menulis.
    await expect(dialog.locator('[data-demo]')).toHaveCount(0)
    await dialog
      .getByRole('button', {
        name: locale === 'id' ? 'Lihat cara menulisnya' : 'See how to write it',
      })
      .click()
    await expect(dialog.locator('[data-demo]')).toHaveCount(1)
    for (let index = 0; index < 3; index += 1) await draw(page, index)
    await expect(dialog.locator('[data-demo]')).toHaveCount(0)
    const next = dialog.getByRole('button', {
      name: locale === 'id' ? 'Huruf berikutnya' : 'Next character',
    })
    await expect(next).toBeVisible()
    await settled(page)
    for (const button of await dialog.getByRole('button').all())
      await expect(button).toBeInViewport({ ratio: 1 })
    await page.screenshot({ path: info.outputPath('selesai.png') })
    await next.click()
    await expect(dialog.getByRole('img')).toHaveAccessibleName(/い/)
    expect(await learned()).toBe(before)
  })
}

test('kana: tombol Menulis mulai dari ingatan tanpa contoh', async ({ page }) => {
  await openKana(page)
  await page.getByRole('button', { name: 'Latihan', exact: true }).click()
  await page.getByRole('button', { name: 'Menulis', exact: true }).click()
  const dialog = page.getByRole('dialog')
  await expect(dialog.getByRole('heading', { name: 'Tulis dari ingatan' })).toBeVisible()
  await expect(dialog.locator('[data-demo]')).toHaveCount(0)
  await expect(dialog.getByRole('button', { name: 'Lihat cara menulisnya' })).toHaveCount(0)
})

test('kana: gerak dikurangi tidak memutar contoh', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await openKana(page)
  await page.getByRole('button', { name: /^あ/ }).click()
  const dialog = page.getByRole('dialog')
  await dialog.getByRole('button', { name: 'Coba tulis' }).click()
  await expect(dialog.getByText('Goresan 1 dari 3')).toBeVisible()
  await expect(dialog.locator('[data-demo]')).toHaveCount(0)
})
