import { test } from './base'
import { applyPreset } from './helpers'

const OUT = '/tmp/claude-0/-home-user-atum/8b70d580-8547-5e3d-8672-4a1d8a11b949/scratchpad/bukti'

test('bocor kanji Kobe: pelajar aktif yang sudah menghabiskan kanji terbuka', async ({ page }) => {
  await applyPreset(page, /^Pelajar aktif/)
  const report = await page.evaluate(async () => {
    const content = await import(/* @vite-ignore */ '/src/services/local/contentService.ts')
    const avail = await import(/* @vite-ignore */ '/src/domain/kanjiAvailability.ts')
    const session = await import(/* @vite-ignore */ '/src/domain/kanjiSession.ts')
    const state = JSON.parse(localStorage.getItem('atum:v1')!)
    const ordered = session.kanjiOrder(content.itemsById) as { id: string; jp: string; paw?: number; jlpt?: string }[]
    const available = avail.availableKanji(ordered, content.course, state.progress, [null])
    // Semua kanji terbuka selain Kobe dianggap sudah dipelajari.
    for (const item of ordered)
      if (available.has(item.id) && item.paw !== undefined && item.paw < 61)
        state.srs.items[item.id] = { lvl: 1, due: 1, last: 1, ok: 1, ng: 0 }
    state.user.settings.autoAudio = false
    localStorage.setItem('atum:v1', JSON.stringify(state))
    const next = session.nextKanjiToLearn(content.itemsById, state.srs.items, available)
    return {
      learned: Object.keys(state.srs.items).filter((id) => id.startsWith('kanji:')).length,
      next: next.map((i: { jp: string; paw?: number; jlpt?: string }) => `${i.jp}(${i.jlpt},paw ${i.paw ?? '-'})`),
      city: state.progress.currentCity ?? null,
    }
  })
  console.log(JSON.stringify(report))
  await page.goto('/kana')
  await page.getByRole('radio', { name: 'Kanji' }).click()
  await page.screenshot({ path: `${OUT}/aktif-n5-tab.png` })
  await page.getByRole('button', { name: /^Pelajari \d+ kanji/ }).click()
  await page.waitForTimeout(800)
  await page.screenshot({ path: `${OUT}/aktif-n5-sesi.png` })
})
