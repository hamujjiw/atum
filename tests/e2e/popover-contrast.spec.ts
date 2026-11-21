import { expect, test } from './base.ts'
import { applyPreset } from './helpers.ts'
import { accountState, seedAccount } from './accounts.ts'
import stagesJson from '../../content/stages.json' with { type: 'json' }
import letters from '../../content/letters.json' with { type: 'json' }
import type { Course } from '../../src/domain/content.ts'
import { HIDDEN_CITIES, tahapOf, stageNumber } from '../../src/domain/city.ts'

const course = stagesJson as unknown as Course

for (const account of ['new', 'migrated'] as const) {
  test(`kontras contoh popover semua kota dan tahap — ${account}`, async ({ page }, info) => {
    if (info.project.name === 'chromium') await page.setViewportSize({ width: 1280, height: 800 })
    await page.emulateMedia({ reducedMotion: 'reduce', colorScheme: 'light' })
    await applyPreset(page, /^Pelajar aktif/)
    const state = accountState(account)
    state.user!.settings.arrivals = ['fukuoka', 'hiroshima', 'okayama']
    state.user!.settings.romaji = 'always'
    for (const letter of letters.letters)
      state.progress.lessons[letter.id] = {
        openedAt: Date.now(),
        completedAt: null,
        bestAccuracy: 0,
        timesCompleted: 0,
        sessionsDone: 0,
      }
    for (const stage of course.stages) {
      if (stage.kanaGate) state.progress.units[stage.kanaGate] = { status: 'completed' }
      for (const unit of stage.units) state.progress.units[unit.id] = { status: 'completed' }
    }
    await page.addInitScript((state) => {
      state.user!.settings.city = new URLSearchParams(location.search).get('kota') ?? 'hiroshima'
      localStorage.setItem('atum:v1', JSON.stringify(state))
    }, state)
    for (const city of ['hiroshima', 'fukuoka', 'okayama'].filter(
      (id) => !HIDDEN_CITIES.includes(id),
    )) {
      await page.goto(`/belajar?kota=${city}`)
      await page.keyboard.press('Escape')
      const saved = await page.evaluate(async () => {
        const path = '/src/services/local/store.ts'
        const { store } = await import(/* @vite-ignore */ path)
        return store.getState()
      })
      if (account === 'migrated') {
        expect(saved.progress.lessons['k1-u1-l1']).toBeUndefined()
        expect(
          Object.values(saved.progress.lessons).some(
            (lesson) => (lesson as { fromLegacy?: boolean }).fromLegacy,
          ),
        ).toBe(true)
      }
      for (const stage of course.stages.filter((entry) => entry.city === city)) {
        const lessons = stage.units.flatMap((unit) =>
          unit.lessons.map((lesson) => ({ unit, lesson })),
        )
        const chosen =
          lessons.find(({ lesson }) => lesson.title === 'Bilang pagi atau sore') ??
          lessons.find(({ lesson }) => lesson.examples?.length)
        expect(chosen).toBeTruthy()
        const { unit, lesson } = chosen!
        await page
          .locator(`[data-unit="${unit.id}"] [data-toe]`)
          .nth(unit.lessons.indexOf(lesson))
          .click()
        const panel = page.getByRole('dialog', { name: lesson.title, exact: true })
        await expect(panel).toBeVisible()
        await panel.evaluate(async (element) => {
          await Promise.all(element.getAnimations().map((animation) => animation.finished))
        })
        await expect(panel).toHaveCSS('opacity', '1')
        await expect(panel.locator('[lang="ja"]')).not.toHaveCount(0)
        await expect(panel.locator('[data-example-reading][lang="ja-Latn"]')).not.toHaveCount(0)
        for (const reading of await panel.locator('[data-example-reading][lang="ja-Latn"]').all())
          await expect(reading).toHaveCSS('font-family', /Plus Jakarta Sans/)
        const layout = await panel.locator('[data-examples]').evaluate((row) => {
          const walker = document.createTreeWalker(row, NodeFilter.SHOW_TEXT)
          const separators: string[] = []
          while (walker.nextNode()) {
            if (walker.currentNode.textContent?.includes(','))
              separators.push(walker.currentNode.textContent)
          }
          return {
            separators,
            examples: [...row.querySelectorAll('[data-example]')].map((example) => {
              const word = example.querySelector('[data-example-word]')!.getBoundingClientRect()
              const reading = example
                .querySelector('[data-example-reading]')!
                .getBoundingClientRect()
              return {
                centerOffset: Math.abs(word.x + word.width / 2 - reading.x - reading.width / 2),
                readingBottom: reading.bottom,
                wordTop: word.top,
              }
            }),
          }
        })
        expect(layout.separators).toEqual([])
        expect(layout.examples).toHaveLength(lesson.examples!.length)
        for (const example of layout.examples) {
          expect(example.centerOffset).toBeLessThanOrEqual(1)
          expect(example.readingBottom).toBeLessThanOrEqual(example.wordTop)
        }
        if (
          process.env.SHOTS &&
          account === 'new' &&
          city === 'hiroshima' &&
          [1, 2].includes(stageNumber(stage))
        ) {
          await page.screenshot({
            path: `${process.env.SHOTS}/${process.env.SHOT_PHASE ?? 'after'}-${info.project.name}-${city}-${stage.number}.png`,
          })
        }
        const rows = await panel.evaluate((panel) => {
          const rgb = (value: string) =>
            value
              .match(/[\d.]+/g)!
              .slice(0, 3)
              .map(Number)
          const luminance = (color: number[]) =>
            color
              .map((v) => {
                const s = v / 255
                return s <= 0.04045 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4
              })
              .reduce((sum, v, i) => sum + v * [0.2126, 0.7152, 0.0722][i]!, 0)
          const bg = luminance(rgb(getComputedStyle(panel).backgroundColor))
          return [...panel.querySelectorAll('[data-example-word], [data-example-reading]')]
            .filter((el) => el.textContent?.trim())
            .map((el) => {
              const fg = luminance(rgb(getComputedStyle(el).color))
              return {
                text: el.textContent,
                color: getComputedStyle(el).color,
                ratio: (Math.max(bg, fg) + 0.05) / (Math.min(bg, fg) + 0.05),
              }
            })
        })
        for (const row of rows)
          expect(
            row.ratio,
            `${city} tahap ${tahapOf(stage)} ${row.text} ${row.color}`,
          ).toBeGreaterThanOrEqual(4.5)
        await page.keyboard.press('Escape')
      }
    }
  })
}

for (const account of ['new', 'migrated'] as const) {
  test(`furigana contoh hanya di atas kanji — ${account}`, async ({ page }, info) => {
    if (info.project.name === 'chromium') await page.setViewportSize({ width: 1280, height: 800 })
    await page.emulateMedia({ reducedMotion: 'reduce' })
    const state = accountState(account)
    Object.assign(state.user!.settings, {
      city: 'hiroshima',
      arrivals: ['fukuoka', 'hiroshima'],
      romaji: 'never',
      furigana: 'always',
    })
    for (const stage of course.stages)
      for (const unit of stage.units) state.progress.units[unit.id] = { status: 'completed' }
    for (const letter of letters.letters)
      state.progress.lessons[letter.id] = {
        openedAt: Date.now(),
        completedAt: null,
        bestAccuracy: 0,
        timesCompleted: 0,
        sessionsDone: 0,
      }
    await seedAccount(page, state)
    await page.goto('/belajar')
    const unit = course.stages
      .flatMap((stage) => stage.units)
      .find((unit) => unit.lessons.some((lesson) => lesson.examples?.includes('食べます')))!
    const index = unit.lessons.findIndex((lesson) => lesson.examples?.includes('食べます'))
    await page.locator(`[data-unit="${unit.id}"] [data-toe]`).nth(index).click()
    const panel = page.getByRole('dialog', { name: unit.lessons[index]!.title, exact: true })
    await expect(panel).toBeVisible()
    await expect(panel.locator('[data-example-reading]')).toHaveText(['た', 'の'])
    await expect(panel.locator('[data-example-base]')).toHaveText(['食', '飲'])
    const offsets = await panel.locator('[data-example-part]').evaluateAll((parts) =>
      parts.map((part) => {
        const reading = part.querySelector('[data-example-reading]')!.getBoundingClientRect()
        const kanji = part.querySelector('[data-example-base]')!.getBoundingClientRect()
        return {
          center: Math.abs(reading.x + reading.width / 2 - kanji.x - kanji.width / 2),
          bottom: reading.bottom,
          top: kanji.top,
        }
      }),
    )
    for (const offset of offsets) {
      expect(offset.center).toBeLessThanOrEqual(1)
      expect(offset.bottom).toBeLessThanOrEqual(offset.top)
    }
    await page.evaluate(async () => {
      const path = '/src/services/index.ts'
      const { progressService } = await import(/* @vite-ignore */ path)
      await progressService.updateSettings({ furigana: 'never' })
    })
    await expect(panel.locator('ruby [data-example-reading]')).toHaveText(['た', 'の'])
    await expect(panel.locator('[data-example-base]')).toHaveText(['食', '飲'])
  })
}
