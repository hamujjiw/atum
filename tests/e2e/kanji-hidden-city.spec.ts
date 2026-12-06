import { expect, test, type Page } from './base'
import { applyPreset } from './helpers'

const SHOTS = process.env.KANJI_SHOTS

/**
 * Tandai semua kanji terbuka dari Paw Fukuoka sampai Okayama (1–60) sebagai dipelajari, seperti pengguna yang rajin
 * menghabiskan kanjinya, lalu kembalikan kanji berikutnya.
 */
async function exhaustOpenKanji(page: Page) {
  return page.evaluate(async () => {
    const [contentPath, availabilityPath, sessionPath] = [
      '/src/services/local/contentService.ts',
      '/src/domain/kanjiAvailability.ts',
      '/src/domain/kanjiSession.ts',
    ]
    const content = await import(/* @vite-ignore */ contentPath)
    const availability = await import(/* @vite-ignore */ availabilityPath)
    const session = await import(/* @vite-ignore */ sessionPath)
    const state = JSON.parse(localStorage.getItem('atum:v1')!)
    const ordered = session.kanjiOrder(content.itemsById) as {
      id: string
      jp: string
      paw?: number
    }[]
    const open = availability.availableKanji(ordered, content.course, state.progress, [null])
    for (const item of ordered)
      if (open.has(item.id) && item.paw !== undefined && item.paw <= 60)
        state.srs.items[item.id] = { lvl: 1, due: 1, last: 1, ok: 1, ng: 0 }
    state.user.settings.autoAudio = false
    localStorage.setItem('atum:v1', JSON.stringify(state))
    const next = session.nextKanjiToLearn(content.itemsById, state.srs.items, open) as {
      jp: string
      paw?: number
    }[]
    return next.map((item) => ({ jp: item.jp, paw: item.paw ?? null }))
  })
}

for (const [name, preset] of [
  ['tamat-okayama', /^Tamat Okayama/],
  ['pelajar-aktif', /^Pelajar aktif/],
] as const) {
  test(`kanji Kobe mengikuti aturan Paw biasa sejak Kobe rilis: ${name}`, async ({ page }) => {
    await applyPreset(page, preset)
    const next = await exhaustOpenKanji(page)
    // Kanji terbuka Paw 1–60 sudah habis, jadi kanji berikutnya datang dari Kobe Paw 61 (dulu dikunci untuk admin).
    expect(next.map((item) => item.jp)).toEqual(['住', '家'])
    expect(next.every((item) => item.paw === 61)).toBe(true)
    await page.goto('/kana')
    await page.getByRole('radio', { name: 'Kanji' }).click()
    if (SHOTS) await page.screenshot({ path: `${SHOTS}/${name}-tab.png` })
    await page.getByRole('button', { name: /^Pelajari \d+ kanji/ }).click()
    // Kartu kenalan pertama: kata pembawa 住む (住 berfurigana) dengan artinya.
    await expect(page.locator('[lang="ja"]', { hasText: '住' }).first()).toBeVisible()
    await expect(page.getByText('tinggal', { exact: true })).toBeVisible()
    await expect(page.locator('[lang="ja"]').first()).toBeVisible()
    if (SHOTS) {
      await expect(page.getByRole('button', { name: 'Dengarkan' })).toBeVisible()
      await page.waitForTimeout(400)
      await page.screenshot({ path: `${SHOTS}/${name}-sesi.png` })
    }
  })
}
