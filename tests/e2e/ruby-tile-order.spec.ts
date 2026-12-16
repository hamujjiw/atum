import { expect, test } from './base.ts'

/**
 * Ubin L06 "温かい" (bacaan あたた lebih lebar dari kanjinya): di urutan ubin mana pun bacaan tetap di dalam ubin dan
 * kanjinya tidak melebar ke kanan, jadi tidak ada celah sebelum かい. Urutan ubin diacak; acakan dibuat tetap supaya
 * urutan yang dulu gagal (6, 7, 33, 40) selalu ikut diperiksa.
 */
const SEEDS = [1, 2, 3, 6, 7, 12, 20, 33, 38, 40]
const QUESTION_KEY = 'units/k4-u5.json.lessons/0.sessions/0.questions/4 q5'
const QUESTION = `[data-q="${QUESTION_KEY}"]`
const PARTS = 40

test('ubin berbacaan lebar tetap rapi di semua urutan acak', async ({ page }) => {
  test.setTimeout(600_000)
  await page.setViewportSize({ width: 375, height: 660 })
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto('/_bacaan?q=__none__&romaji=0')
  const part = await page.evaluate(
    async ([key, parts]) => {
      const path = '/src/screens/dev/sweepData.ts'
      const { collect } = (await import(/* @vite-ignore */ path)) as {
        collect: () => { key: string }[]
      }
      const all = collect()
      const index = all.findIndex((entry) => entry.key === key)
      return index < 0 ? -1 : Math.floor(index / Math.ceil(all.length / parts))
    },
    [QUESTION_KEY, PARTS] as const,
  )
  expect(part, `soal ${QUESTION_KEY} tidak ditemukan di _bacaan`).toBeGreaterThanOrEqual(0)
  const bad: string[] = []
  for (const seed of SEEDS) {
    await page.addInitScript((value) => {
      let state = value >>> 0
      Math.random = () => {
        state = (state * 1664525 + 1013904223) >>> 0
        return state / 4294967296
      }
    }, seed)
    await page.goto(`/_bacaan?part=${part}&of=${PARTS}&romaji=0`)
    await page.locator(QUESTION).waitFor()
    await page.evaluate(() => document.fonts.ready)
    const result = await page.locator(QUESTION).evaluate((node) => {
      const ruby = [...node.querySelectorAll<HTMLElement>('ruby')].find((r) =>
        r.textContent?.startsWith('温'),
      )
      if (!ruby) return 'tidak ketemu'
      const tile = ruby.closest('button')!.getBoundingClientRect()
      const track = ruby.querySelector('[data-ruby-track]')!.getBoundingClientRect()
      const padRight = ruby.style.getPropertyValue('--ruby-pad-r')
      if (track.left < tile.left || track.right > tile.right) return 'bacaan keluar ubin'
      if (padRight && padRight !== '0.00px') return `kanji melebar ke kanan ${padRight}`
      return ''
    })
    if (result) bad.push(`acakan ${seed}: ${result}`)
  }
  expect(bad).toEqual([])
})
