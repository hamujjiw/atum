import { expect, test } from './base.ts'
import { applyPreset } from './helpers.ts'
// Langkah belajar Paw memakai Coba lagi di tempat; Lewati dulu harus selalu bisa melanjutkan (soalnya diulang belakangan).
for (const [w, h] of [
  [375, 660],
  [1440, 900],
]) {
  test(`salah di langkah belajar Paw: Lewati dulu melanjutkan soal (${w} x ${h})`, async ({
    page,
  }) => {
    await page.setViewportSize({ width: w, height: h })
    await applyPreset(page, /^Tamat Okayama/)
    await page.goto('/pelajaran/paw-61?langkah=one&sesi=1')
    // lewati kartu sampai ada pilihan jawaban
    for (let i = 0; i < 15; i++) {
      if (await page.getByRole('button', { name: 'Periksa', exact: true }).count()) break
      await page
        .getByRole('button', { name: /^(Lanjut|Mulai|Oke)/ })
        .first()
        .click({ timeout: 3000 })
        .catch(() => {})
      await page.waitForTimeout(400)
    }
    const opts = page.locator('[role=group][aria-label=Jawabanmu] button')
    const n = await opts.count()
    let wrong = false
    for (let k = 0, tries = 0; k < n && !wrong && tries++ < 8; k++) {
      await opts.nth(k).click()
      await page.getByRole('button', { name: 'Periksa', exact: true }).click()
      await page.waitForTimeout(500)
      if (await page.getByRole('button', { name: 'Lewati dulu' }).count()) {
        wrong = true
        break
      }
      await page.reload()
      await page.waitForTimeout(800)
      for (let i = 0; i < 15; i++) {
        if (await page.getByRole('button', { name: 'Periksa', exact: true }).count()) break
        await page
          .getByRole('button', { name: /^(Lanjut|Mulai|Oke)/ })
          .first()
          .click({ timeout: 3000 })
          .catch(() => {})
        await page.waitForTimeout(400)
      }
      k = -1
    }
    expect(wrong).toBe(true)
    const before = await page.locator('body').innerText()
    await page.getByRole('button', { name: 'Lewati dulu' }).click()
    await page.waitForTimeout(900)
    expect(await page.getByRole('button', { name: 'Lewati dulu' }).count()).toBe(0)
    expect(await page.locator('body').innerText()).not.toBe(before)
  })
}
