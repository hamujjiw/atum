import { expect, test } from './base.ts'
import { accountState, seedAccount } from './accounts.ts'

// Aturan clean look (Keputusan bagian 6): tanpa teks bertumpuk, label tombol paling banyak dua baris,
// gelembung kucing tetap kecil, dan tanpa gulir ke samping, di bahasa Indonesia maupun Inggris.
const SCREENS: [string, string?][] = [
  ['/'],
  ['/ulangan'],
  ['/kana'],
  ['/kana', 'Kanji'],
  ['/kata'],
  ['/profil'],
  ['/pengaturan'],
  ['/lemari'],
  ['/ujian/jlpt'],
  ['/buku-paw'],
  // Layar pelajaran lewat galeri soal dan ringkasan (komponen yang sama dengan sesi sungguhan).
  ...['L02', 'L03', 'L04', 'L05', 'L06', 'L09'].map((type): [string] => [
    `/_soal?type=${type}&romaji=0`,
  ]),
  ['/_soal?type=L03&state=wrong&romaji=0'],
  ['/_ringkasan?mode=paw'],
]

for (const lang of ['id', 'en'])
  test(`clean look: tombol, gelembung, dan lebar layar (${lang})`, async ({ page }) => {
    test.setTimeout(180_000)
    await page.setViewportSize({ width: 360, height: 640 })
    await page.addInitScript((value) => localStorage.setItem('atum:lang', value), lang)
    const state = accountState('new')
    for (const char of ['今', '何', '時'])
      state.srs.items[`kanji:${char}`] = { lvl: 2, due: 0, ok: 1, ng: 0, last: 0 }
    await seedAccount(page, state)
    for (const [url, radio] of SCREENS) {
      await page.goto(url)
      await page.locator('main, [role="dialog"], h1').first().waitFor()
      if (radio) await page.getByRole('radio', { name: radio, exact: true }).click()
      await page.waitForTimeout(500)
      const report = await page.evaluate(() => {
        const lines = (element: Element) => {
          const range = document.createRange()
          range.selectNodeContents(element)
          const tops = new Set<number>()
          for (const rect of range.getClientRects())
            if (rect.width > 1 && rect.height > 1) tops.add(Math.round(rect.top / 4))
          return tops.size
        }
        const visible = (element: Element) => {
          const rect = element.getBoundingClientRect()
          return (
            rect.width > 0 && rect.height > 0 && getComputedStyle(element).visibility !== 'hidden'
          )
        }
        // Alat demo dan admin hanya untuk tim, tidak ikut aturan tampilan pengguna.
        const crowded = [...document.querySelectorAll('main button, main a[role="button"]')]
          .filter((button) => visible(button) && !button.closest('[data-dev-tools]'))
          .flatMap((button) =>
            [...button.querySelectorAll(':scope > span, :scope > span > span')]
              .filter(
                (part) =>
                  !part.querySelector('span') && (part.textContent ?? '').trim() && lines(part) > 2,
              )
              .map(() => (button.textContent ?? '').trim()),
          )
        const bubbles = [...document.querySelectorAll('[data-host-bubble]')]
          .filter(visible)
          .map((bubble) => Math.round(bubble.getBoundingClientRect().width))
        return {
          crowded,
          bubbles,
          overflow: document.documentElement.scrollWidth - document.documentElement.clientWidth,
        }
      })
      expect(report.crowded, `${url} ${radio ?? ''}: label tombol lebih dari dua baris`).toEqual([])
      for (const width of report.bubbles)
        expect(width, `${url}: gelembung kucing terlalu lebar`).toBeLessThanOrEqual(240)
      expect(report.overflow, `${url}: gulir ke samping`).toBeLessThanOrEqual(0)
    }
  })
