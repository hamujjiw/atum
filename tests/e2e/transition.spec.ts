import { expect, test, type Page } from './base.ts'
import { applyPreset } from './helpers.ts'

test.use({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true })

/** Merekam tiap bingkai: opasitas dan kotak anak-anak badan soal, lalu layout-shift. */
async function startRecording(page: Page) {
  await page.evaluate(() => {
    const w = window as unknown as { __frames: number[][][]; __shift: number }
    w.__frames = []
    w.__shift = 0
    new PerformanceObserver((list) => {
      for (const entry of list.getEntries() as unknown as {
        value: number
        hadRecentInput: boolean
      }[])
        if (!entry.hadRecentInput) w.__shift += entry.value
    }).observe({ type: 'layout-shift', buffered: true })
    const t0 = performance.now()
    const tick = () => {
      const body = document.querySelector('[class*="_body_"]')
      w.__frames.push(
        body
          ? [...body.children].map((child) => {
              const rect = child.getBoundingClientRect()
              return [rect.top, rect.height, +getComputedStyle(child).opacity, rect.left]
            })
          : [],
      )
      if (performance.now() - t0 < 1200) requestAnimationFrame(tick)
    }
    requestAnimationFrame(tick)
  })
}

test('pindah soal: tanpa layout shift, tanpa loncatan tata letak, dan soal lama memudar sampai habis', async ({
  page,
}) => {
  await applyPreset(page, /^Mulai Tahap 3/)
  await page.goto('/pelajaran/u5-l1')
  const answers = page.locator('[role="group"][aria-label="Jawabanmu"] button')
  const next = page.getByRole('button', { name: 'Lanjut', exact: true })
  let checked = 0
  for (let step = 0; step < 80 && checked < 3; step += 1) {
    if (await answers.count()) {
      await page.waitForTimeout(900) // soal selesai masuk
      await answers.first().click()
      await page.getByRole('button', { name: 'Periksa', exact: true }).click()
      await expect(next.last()).toBeVisible()
      await page.waitForTimeout(700) // lembar umpan balik selesai naik
      await startRecording(page)
      await next.last().click()
      await page.waitForTimeout(1300)
      const { frames, shift } = await page.evaluate(() => {
        const w = window as unknown as { __frames: number[][][]; __shift: number }
        return { frames: w.__frames, shift: w.__shift }
      })
      expect(shift).toBe(0)
      for (let i = 1; i < frames.length; i += 1) {
        const [before, after] = [frames[i - 1], frames[i]]
        for (let k = 0; k < Math.min(before.length, after.length); k += 1) {
          // Tidak ada yang lenyap mendadak: soal lama hanya boleh hilang lewat pudarnya sendiri.
          expect(
            before[k][2] - after[k][2],
            `bingkai ${i}, bagian ${k} lenyap mendadak`,
          ).toBeLessThan(0.2)
        }
        if (before.length === after.length && before.every((kid) => kid[2] > 0.05)) {
          // Isi yang sedang terlihat tidak boleh berubah tinggi atau pindah.
          before.forEach((kid, k) => {
            expect(
              Math.abs(kid[0] - after[k][0]),
              `bingkai ${i}, bagian ${k} bergeser`,
            ).toBeLessThanOrEqual(1)
            expect(
              Math.abs(kid[1] - after[k][1]),
              `bingkai ${i}, bagian ${k} berubah tinggi`,
            ).toBeLessThanOrEqual(1)
          })
        }
        if (before.length !== after.length)
          expect(
            Math.min(...before.map((kid) => kid[2]), 0),
            `bingkai ${i}: badan soal berganti saat terlihat`,
          ).toBeLessThan(0.05)
      }
      checked += 1
      continue
    }
    const skip = page.getByRole('button', { name: /^(Oke, sudah kenal|Siap!|Lanjut)$/ }).first()
    if (await skip.isVisible()) await skip.click()
    else await page.waitForTimeout(150)
  }
  expect(checked).toBe(3)
})
