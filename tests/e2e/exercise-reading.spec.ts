import { expect, test } from './base'
import { applyPreset } from './helpers'

test('lesson vocabulary takes precedence over menu signs', async ({ page }) => {
  await applyPreset(page, /^Pelajar aktif/)
  const glossary = await page.evaluate(async () => {
    const path = '/src/services/local/contentService.ts'
    const { displayGlossary } = await import(/* @vite-ignore */ path)
    return displayGlossary.get('中')
  })
  expect(glossary).toMatchObject({ id: 'vocab:naka', kana: 'なか', meaning: 'dalam' })
})

for (const romaji of ['always', 'never'] as const) {
  test(`shared lesson and Review exercises have no auxiliary romaji (${romaji})`, async ({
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
    await expect(page.locator('[lang="ja-Latn"]')).toHaveCount(0)
    await expect(page.locator('ruby rt').filter({ hasText: /^ひろしま$/ })).toBeVisible()
    if (shots) await page.screenshot({ path: `${process.env.ATUM_SHOTS}/noromaji-lesson.png` })

    await page.goto('/pengaturan')
    const setting = page.getByRole('switch', { name: 'Romaji di materi belajar' })
    await expect(setting).toHaveAttribute('aria-checked', String(romaji === 'always'))
    await expect(page.getByRole('switch', { name: 'Furigana' })).toHaveCount(0)
    if (shots) {
      await setting.scrollIntoViewIfNeeded()
      await page.screenshot({ path: `${process.env.ATUM_SHOTS}/noromaji-settings.png` })
    }
  })
}

test('learned kanji have no ruby in Review and only untaught Kanji tiles have ruby', async ({
  page,
}, info) => {
  await applyPreset(page, /^Pelajar aktif/)
  await page.evaluate(() => {
    const key = 'atum:v1'
    const state = JSON.parse(localStorage.getItem(key)!)
    Object.assign(state.user.settings, { autoAudio: false, romaji: 'never', furigana: 'never' })
    state.srs.items = Object.fromEntries(
      ['一', '二', '三', '四'].map((char) => [
        `kanji:${char}`,
        { lvl: 1, due: char === '一' ? 1 : Date.now() + 604800000, last: 1, ok: 1, ng: 0 },
      ]),
    )
    state.srs.words = {}
    localStorage.setItem(key, JSON.stringify(state))
  })
  await page.goto('/ulangan/sesi')
  await expect(page.getByRole('heading', { name: 'Apa arti kanji ini?' })).toBeVisible()
  await expect(page.locator('ruby rt')).toHaveCount(0)
  await expect(page.locator('[lang="ja-Latn"]')).toHaveCount(0)
  if (process.env.ATUM_SHOTS && info.project.name === 'webkit')
    await page.screenshot({ path: `${process.env.ATUM_SHOTS}/noromaji-kanji-review.png` })
  await page.goto('/kana')
  await page.getByRole('radio', { name: 'Kanji' }).click()
  await expect(page.getByRole('button', { name: /^一[,、]/ }).locator('rt')).toHaveCount(0)
  await expect(page.getByRole('button', { name: /^五[,、]/ }).locator('rt')).toBeVisible()
})
