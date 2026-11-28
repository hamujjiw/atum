import { expect, test } from './base.ts'

/**
 * Soal susun kata dari seluruh konten, dirender di bingkai layar belajar (`/_soal`): bank kata tidak boleh
 * menumpuk tombol Periksa dan layar tidak bergulir (Pedoman tata letak soal, bagian 8). Bank paling panjang
 * (11 sampai 12 ubin) jadi ukuran terburuk. Jarak dihitung dari dasar bayangan ubin terbawah ke atas tombol.
 */
// BANK_FROM dan BANK_TO membatasi rentang soal supaya sapuan bisa dipecah (bawaan: semua).
const FROM = Number(process.env.BANK_FROM ?? 0)
const TO = Number(process.env.BANK_TO ?? 5000)
for (const size of [
  { width: 360, height: 640 },
  { width: 375, height: 660 },
]) {
  test(`bank kata tidak menumpuk tombol Periksa, ${size.width}x${size.height}`, async ({
    page,
  }) => {
    test.setTimeout(1_200_000)
    await page.setViewportSize(size)
    await page.emulateMedia({ reducedMotion: 'reduce' })
    // Romaji tidak lagi tampil di soal susun kalimat (Batas romaji, Keputusan bagian 1, cb63b59).
    await page.goto('/_soal?type=L06&n=0&state=idle&romaji=0')
    await page.waitForSelector('[data-shot]', { timeout: 120_000 })
    const result = await page.evaluate(
      async ({ from, to }) => {
        const rows: { key: string; gap: number; scroll: number }[] = []
        for (let n = from; n < to; n += 1) {
          history.pushState({}, '', `/_soal?type=L06&n=${n}&state=idle&romaji=0`)
          dispatchEvent(new PopStateEvent('popstate'))
          await new Promise((resolve) => setTimeout(resolve, 200))
          if (document.querySelector('[data-missing]')) break
          const bank = document.querySelector<HTMLElement>('[class*="bank"]')
          const button = [...document.querySelectorAll('button')].find((el) =>
            /^(Periksa|Check)$/.test((el.textContent ?? '').trim()),
          )
          if (!bank || !button) continue
          const low = Math.max(...[...bank.children].map((el) => el.getBoundingClientRect().bottom))
          rows.push({
            key: document.querySelector<HTMLElement>('[data-shot]')?.dataset.shot ?? String(n),
            gap: Math.round(button.getBoundingClientRect().top - low - 4),
            scroll: document.documentElement.scrollHeight - innerHeight,
          })
        }
        return rows
      },
      { from: FROM, to: TO },
    )
    console.log(
      `${size.width}x${size.height}: ${result.length} soal susun, jarak terkecil ${Math.min(...result.map((row) => row.gap))} px`,
    )
    if (FROM === 0 && TO === 5000) expect(result.length).toBeGreaterThan(1000)
    expect(result.filter((row) => row.gap < 0 || row.scroll > 0).slice(0, 20)).toEqual([])
  })
}
