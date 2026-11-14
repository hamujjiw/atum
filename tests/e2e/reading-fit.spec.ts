import { expect, test } from './base.ts'

/**
 * Semua teks pilihan, ubin, pasangan, bank kata, jawaban umpan balik, dan pilihan obrolan dari seluruh konten
 * dirender di komponen aslinya (halaman `/_bacaan`), lalu setiap kata dan setiap romaji atau furigana harus
 * berada di dalam kartunya dan di dalam kolom soal. Keputusan bagian 6, "Ukuran teks di kartu".
 */
const PARTS = 40
const SIZES = [
  { width: 360, height: 640 },
  { width: 375, height: 660 },
]

interface Report {
  texts: number
  failures: string[]
}

test.describe.configure({ mode: 'parallel' })

for (const size of SIZES)
  for (const romaji of [true, false])
    test(`teks Jepang tidak keluar dari kartu, ${size.width}x${size.height}, romaji ${romaji ? 'nyala' : 'mati'}`, async ({
      page,
    }) => {
      test.setTimeout(900_000)
      await page.setViewportSize(size)
      await page.emulateMedia({ reducedMotion: 'reduce' })
      let texts = 0
      const failures: string[] = []
      for (let part = 0; part < PARTS; part += 1) {
        await page.goto(`/_bacaan?part=${part}&of=${PARTS}&romaji=${romaji ? 1 : 0}`)
        await page.locator('[data-q]').first().waitFor()
        await page.evaluate(() => document.fonts.ready)
        const report: Report = await page.evaluate(() => {
          const out: Report = { texts: 0, failures: [] }
          const slack = 1
          const outside = (inner: DOMRect, outer: DOMRect) =>
            inner.left < outer.left - slack || inner.right > outer.right + slack
          for (const section of document.querySelectorAll<HTMLElement>('[data-q]')) {
            const style = getComputedStyle(section)
            const column = section.getBoundingClientRect()
            const content = new DOMRect(
              column.left + parseFloat(style.paddingLeft),
              column.top,
              column.width - parseFloat(style.paddingLeft) - parseFloat(style.paddingRight),
              column.height,
            )
            const key = section.dataset.q ?? ''
            const cards = [
              ...section.querySelectorAll<HTMLElement>('button, [data-feedback] > div'),
            ].filter((card) => /[぀-ヿ一-龯]/.test(card.textContent ?? ''))
            for (const card of cards) {
              out.texts += 1
              const label = (card.textContent ?? '').slice(0, 40)
              if (card.scrollWidth > card.clientWidth + slack)
                out.failures.push(
                  `${key}: 「${label}」 isi ${card.scrollWidth} > kotak ${card.clientWidth}`,
                )
              const box = card.getBoundingClientRect()
              if (outside(box, content))
                out.failures.push(`${key}: kartu 「${label}」 keluar dari kolom`)
              for (const part of card.querySelectorAll<HTMLElement>('[data-word], rt')) {
                if (outside(part.getBoundingClientRect(), box)) {
                  out.failures.push(
                    `${key}: 「${part.textContent}」 di 「${label}」 keluar dari kartu`,
                  )
                  break
                }
              }
            }
            // Kalimat soal di gelembung dan kalimat isian juga tidak boleh keluar dari kolom.
            for (const part of section.querySelectorAll<HTMLElement>('[data-word], rt')) {
              if (outside(part.getBoundingClientRect(), content)) {
                out.failures.push(`${key}: 「${part.textContent}」 keluar dari kolom soal`)
                break
              }
            }
          }
          return out
        })
        texts += report.texts
        failures.push(...report.failures)
      }
      console.log(
        `${size.width}x${size.height} romaji ${romaji ? 'nyala' : 'mati'}: ${texts} teks diperiksa, ${failures.length} keluar kotak`,
      )
      expect(texts).toBeGreaterThan(10_000)
      expect(failures.slice(0, 30)).toEqual([])
    })
