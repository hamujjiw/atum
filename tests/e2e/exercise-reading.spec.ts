import { expect, test } from './base'
import { applyPreset } from './helpers'

for (const romaji of ['always', 'never'] as const) {
  test(`shared lesson and Review exercises have no reading aids (${romaji})`, async ({
    page,
  }, info) => {
    await page.setViewportSize({ width: 375, height: 660 })
    await page.emulateMedia({ reducedMotion: 'reduce' })
    await applyPreset(page, /^Pelajar aktif/)
    await page.evaluate((romaji) => {
      const state = JSON.parse(localStorage.getItem('atum:v1')!)
      Object.assign(state.user.settings, {
        autoAudio: false,
        romaji,
        romajiNotice: true,
        furigana: 'always',
      })
      state.srs.items = {}
      state.srs.words = { 'vocab:ohayou': { lvl: 4, due: 1, last: 1, ok: 8, ng: 0 } }
      localStorage.setItem('atum:v1', JSON.stringify(state))
    }, romaji)
    await page.addInitScript(() => {
      Math.random = () => 0.999
    })
    const shots = process.env.ATUM_SHOTS && info.project.name === 'webkit' && romaji === 'always'
    const reading = page.locator('ruby, rt, [lang="ja-Latn"]')
    await page.goto('/ulangan/sesi')
    const answer = page.getByRole('textbox', { name: 'Jawabanmu' })
    await expect(answer).toBeVisible()
    await expect(reading).toHaveCount(0)
    await answer.fill('ちがう')
    await page.getByRole('button', { name: 'Periksa', exact: true }).click()
    await expect(page.getByText('おはようございます', { exact: true })).toBeVisible()
    await expect(reading).toHaveCount(0)
    if (shots) await page.screenshot({ path: `${process.env.ATUM_SHOTS}/noromaji-review.png` })

    await page.goto('/pelajaran/k2-u1-l2')
    await expect(page.getByRole('button', { name: 'Lanjut', exact: true })).toBeVisible()
    while (await page.getByRole('button', { name: 'Lanjut', exact: true }).isVisible())
      await page.getByRole('button', { name: 'Lanjut', exact: true }).click()
    await expect(page.getByRole('button', { name: 'Periksa', exact: true })).toBeVisible()
    await expect(reading).toHaveCount(0)
    if (shots) await page.screenshot({ path: `${process.env.ATUM_SHOTS}/noromaji-lesson.png` })

    await page.goto('/pengaturan')
    const setting = page.getByRole('switch', { name: 'Romaji di materi belajar' })
    await expect(setting).toHaveAttribute('aria-checked', String(romaji === 'always'))
    if (shots) {
      await setting.scrollIntoViewIfNeeded()
      await page.screenshot({ path: `${process.env.ATUM_SHOTS}/noromaji-settings.png` })
    }
  })
}
