import { expect, test } from './base.ts'
import { checkRuby } from './rubyCheck'

/**
 * Seluruh soal, pilihan, ubin, pasangan, bank kata, jawaban umpan balik, dan pilihan obrolan dari semua konten
 * (halaman `/_bacaan`, komponen aslinya): furigana atau romaji tepat di tengah atas hurufnya, tidak menumpuk, dan
 * tidak terpotong. Potongan dipilih lewat P0 dan P1 (dari 40).
 */
const PARTS = 40
const CONFIGS = [
  { w: 360, h: 640, dark: true, romaji: false },
  { w: 375, h: 660, dark: false, romaji: false },
  { w: 375, h: 660, dark: false, romaji: true },
  { w: 1280, h: 800, dark: false, romaji: false },
  { w: 1280, h: 800, dark: true, romaji: true },
]

// Sejak G45 kalimat Paw berfurigana, jadi satu konfigurasi dibagi beberapa tes supaya tiap tes tetap di bawah batas
// waktu. Semua bagian tetap diperiksa.
const CHUNKS = 4
const FIRST = Number(process.env.P0 ?? 0)
const LAST = Number(process.env.P1 ?? PARTS)

for (const c of CONFIGS)
  for (let chunk = 0; chunk < CHUNKS; chunk += 1)
    test(`furigana semua konten, ${c.w}x${c.h} ${c.dark ? 'gelap' : 'terang'} ${c.romaji ? 'romaji' : 'furigana'}, bagian ${chunk + 1}/${CHUNKS}`, async ({
      page,
    }) => {
      test.setTimeout(580_000)
      const size = Math.ceil(PARTS / CHUNKS)
      const from = Math.max(FIRST, chunk * size)
      const to = Math.min(LAST, (chunk + 1) * size)
      test.skip(from >= to, 'bagian di luar P0/P1')
      await page.setViewportSize({ width: c.w, height: c.h })
      await page.emulateMedia({ reducedMotion: 'reduce', colorScheme: c.dark ? 'dark' : 'light' })
      let rubies = 0
      const failures: string[] = []
      for (let part = from; part < to; part += 1) {
        await page.goto(`/_bacaan?part=${part}&of=${PARTS}&romaji=${c.romaji ? 1 : 0}`)
        await page.locator('[data-q]').first().waitFor()
        await page.evaluate(() => document.fonts.ready)
        await page.evaluate(() =>
          Promise.all(document.getAnimations().map((animation) => animation.finished)),
        )
        // Satu bagian bisa sangat panjang: periksa per soal supaya laporan menyebut soalnya.
        const keys = await page.locator('[data-q]').evaluateAll((nodes) =>
          nodes.map((node, index) => {
            node.setAttribute('data-n', String(index))
            return (node as HTMLElement).dataset.q ?? ''
          }),
        )
        for (let index = 0; index < keys.length; index += 1) {
          const report = await checkRuby(page, `[data-n="${index}"]`)
          rubies += report.rubies
          for (const failure of report.failures) failures.push(`${keys[index]}: ${failure}`)
        }
      }
      console.log(`sapuan ${c.w}x${c.h}: ${rubies} bacaan, ${failures.length} pelanggaran`)
      if (failures.length) console.log(failures.slice(0, 12).join('\n'))
      expect(failures).toEqual([])
    })
