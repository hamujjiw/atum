import { expect, test } from './base.ts'

/**
 * Layar soal di desktop: bilah kemajuan, judul, isi, dan tombol utama satu blok yang dipusatkan di layar
 * (Pedoman tata letak soal bagian 11): jarak atas blok dan jarak bawah blok ke tepi layar selisih ≤ 8 px,
 * dan jarak bilah ke judul 24 px.
 */
const SIZES = [
  { width: 1280, height: 800 },
  { width: 1440, height: 900 },
]
const SAMPLES = [
  { type: 'L03', state: 'idle' },
  { type: 'L04', state: 'right' },
  { type: 'L04', state: 'wrong' },
  { type: 'L05', state: 'idle' },
  { type: 'L06', state: 'idle' },
  { type: 'L09', state: 'picked' },
]

for (const size of SIZES)
  for (const sample of SAMPLES)
    test(`blok soal di tengah layar ${size.width}x${size.height}, ${sample.type} ${sample.state}`, async ({
      page,
    }) => {
      await page.setViewportSize(size)
      await page.emulateMedia({ reducedMotion: 'reduce' })
      await page.goto(`/_soal?type=${sample.type}&state=${sample.state}`)
      await page.locator('[data-shot]').waitFor()
      await page.evaluate(() => document.fonts.ready)
      await page.evaluate(() =>
        Promise.all(document.getAnimations().map((animation) => animation.finished)),
      )
      const m = await page.evaluate(() => {
        const screen = document.querySelector<HTMLElement>('[data-shot]')!
        const top = screen.querySelector<HTMLElement>('[class*="top"]')!.getBoundingClientRect()
        const body = screen.querySelector<HTMLElement>('[class*="body"]')!
        const title = body.firstElementChild!.getBoundingClientRect()
        const buttons = [...screen.querySelectorAll<HTMLElement>('button')].filter(
          (b) => b.textContent?.trim() === 'Periksa' || b.textContent?.trim() === 'Lanjut',
        )
        // Soal pasangkan tidak punya tombol: tepi bawah blok adalah tepi bawah isinya.
        const bottom = buttons.length
          ? Math.max(...buttons.map((b) => b.getBoundingClientRect().bottom))
          : body.getBoundingClientRect().bottom
        return {
          above: top.top,
          below: window.innerHeight - bottom,
          gap: title.top - top.bottom,
        }
      })
      expect(Math.abs(m.above - m.below), JSON.stringify(m)).toBeLessThanOrEqual(8)
      expect(m.gap).toBeGreaterThanOrEqual(23)
      expect(m.gap).toBeLessThanOrEqual(25)
    })
