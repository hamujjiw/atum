import { readFileSync } from 'node:fs'
import type { KanjiHint } from '../../src/domain/content'
import { pawCourseFull } from '../../src/domain/pawCourseFull'
import { accountState, seedAccount } from './accounts'
import { expect, test } from './base'
import { settled } from './helpers'

const read = <T>(file: string) =>
  JSON.parse(readFileSync(new URL(`../../content/${file}`, import.meta.url), 'utf8')) as T
const hints = read<Record<string, KanjiHint>>('kanji-hints.json')
const { strokes } = read<{ strokes: Record<string, string[]> }>('strokes-kanji.json')

test('cara ingat kanji lengkap, singkat, dan tiap goresan punya bagian', () => {
  for (const [kanji, hint] of Object.entries(hints)) {
    if (hint.map) expect(hint.map, kanji).toHaveLength(strokes[kanji]!.length)
    for (const locale of ['id', 'en'] as const) {
      const note = 'parts' in hint ? hint[locale] : hint[locale][1]
      expect(note.length, `${kanji} ${locale}`).toBeLessThanOrEqual(64)
      expect(note, `${kanji} ${locale}`).toMatch(/\*[^*]+\*/)
    }
  }
})

/** Paw yang langkah ketiganya dibuka dengan kartu kanji. */
const PAWS = ['paw-38', 'paw-20']

const width = (hint: KanjiHint, locale: 'id' | 'en') =>
  'parts' in hint
    ? hint.parts.reduce((sum, part) => sum + part[locale === 'id' ? 1 : 2].length + 5, 0) * 2 +
      hint[locale].length
    : hint[locale].join('').length

for (const locale of ['id', 'en'] as const)
  test(`kartu kanji di Paw dilanjutkan halaman cara ingat tanpa gulir (${locale})`, async ({
    page,
  }, info) => {
    await page.addInitScript((lang) => localStorage.setItem('atum:lang', lang), locale)
    const state = accountState('new', Date.now())
    state.auth = { status: 'linked', provider: 'email' }
    const done = { completedAt: Date.now(), sessionsDone: 1, timesCompleted: 1, bestAccuracy: 1 }
    for (const id of PAWS) {
      const { prev } = pawCourseFull.find((paw) => paw.id === id)!
      for (const key of ['one', 'two', 'three', 'four', 'palm'])
        state.progress.lessons[`${prev}:${key}`] = done
      for (const key of ['one', 'two']) state.progress.lessons[`${id}:${key}`] = done
    }
    await seedAccount(page, state)
    const next = page.getByRole('button', { name: locale === 'id' ? 'Lanjut' : 'Continue' })
    const fits = () =>
      page.evaluate(() => [
        document.documentElement.scrollWidth - window.innerWidth,
        document.documentElement.scrollHeight - window.innerHeight,
      ])
    // Putaran kedua memakai petunjuk terpanjang untuk semua kanji.
    const longest = Object.values(hints).sort((a, b) => width(b, locale) - width(a, locale))[0]!
    for (const forced of [false, true]) {
      if (forced)
        await page.route('**/kanji-hints.json*', (route) =>
          route.fulfill({
            contentType: 'text/javascript',
            body: `export default ${JSON.stringify(
              Object.fromEntries(
                Object.keys(hints).map((kanji) => [kanji, { ...longest, map: undefined }]),
              ),
            )}`,
          }),
        )
      for (const id of PAWS) {
        await page.setViewportSize({ width: 375, height: 660 })
        // Yang ditekan sebelum petunjuk dan goresannya selesai dimuat langsung lanjut ke soal.
        const loaded = ['kanji-hints', 'strokes-kanji'].map((file) =>
          page
            .waitForResponse((response) => response.url().includes(`${file}.json`))
            .then((response) => response.finished()),
        )
        await page.goto(`/pelajaran/${id}`)
        await expect(page.getByText(locale === 'id' ? 'Kanji baru' : 'New kanji')).toBeVisible()
        await Promise.all(loaded)
        await settled(page)
        if (!forced)
          await page.screenshot({ animations: 'disabled', path: info.outputPath(`${id}-1.png`) })
        await next.click()
        await expect(
          page.getByRole('heading', { name: locale === 'id' ? 'Cara ingat' : 'How to remember' }),
        ).toBeVisible()
        await settled(page)
        if (!forced)
          await page.screenshot({ animations: 'disabled', path: info.outputPath(`${id}-2.png`) })
        expect(await fits(), id).toEqual([0, 0])
        await page.setViewportSize({ width: 360, height: 640 })
        expect(await fits(), `${id} 360`).toEqual([0, 0])
      }
    }
  })

test('cara ingat kanji sudah dimuat sejak langkah sebelum kartu kanji', async ({ page }) => {
  const id = PAWS[1]!
  const state = accountState('new', Date.now())
  state.auth = { status: 'linked', provider: 'email' }
  const { prev } = pawCourseFull.find((paw) => paw.id === id)!
  for (const key of ['one', 'two', 'three', 'four', 'palm'])
    state.progress.lessons[`${prev}:${key}`] = {
      completedAt: Date.now(),
      sessionsDone: 1,
      timesCompleted: 1,
      bestAccuracy: 1,
    }
  await seedAccount(page, state)
  const loaded = page.waitForResponse((response) => response.url().includes('strokes-kanji.json'))
  await page.goto(`/pelajaran/${id}?langkah=one`)
  await loaded
  await expect(page.getByText('Kanji baru')).toHaveCount(0)
})
