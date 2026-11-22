import { expect, test } from './base'
import { accountState, seedAccount } from './accounts'
import { checkRuby } from './rubyCheck'
import type { Page } from '@playwright/test'

async function mountReading(
  page: Page,
  component: 'HintText' | 'ReadingWord' | 'Jp',
  text: string,
  wordClass?: 'word' | 'sheetWord' | 'exampleWord',
) {
  const state = accountState('new')
  state.user!.settings.romaji = 'always'
  await seedAccount(page, state)
  await page.goto('/_soal?say=今日&romaji=1')
  await page.evaluate(
    async ({ component, text, wordClass }) => {
      await document.fonts.ready
      const reactPath = '/node_modules/.vite/deps/react.js'
      const domPath = '/node_modules/.vite/deps/react-dom_client.js'
      const componentPath =
        component === 'Jp' ? '/src/components/ui/Jp.tsx' : '/src/components/exercises/HintText.tsx'
      const react = await import(/* @vite-ignore */ reactPath)
      const dom = await import(/* @vite-ignore */ domPath)
      const { createElement } = react.default ?? react
      const { createRoot } = dom.default ?? dom
      const module = await import(/* @vite-ignore */ componentPath)
      const root = document.createElement('div')
      root.id = 'reading-regression'
      root.lang = 'ja'
      Object.assign(root.style, { width: '320px', fontSize: '20px' })
      if (wordClass) {
        const stylePath =
          wordClass === 'exampleWord'
            ? '/src/components/player/Teach.module.css'
            : '/src/screens/words/Words.module.css'
        const { default: styles } = await import(/* @vite-ignore */ stylePath)
        root.className = styles[wordClass]
      }
      document.body.append(root)
      const props =
        component === 'Jp'
          ? { children: text }
          : component === 'ReadingWord'
            ? { text, kana: text }
            : { text }
      createRoot(root).render(createElement(module[component], props))
    },
    { component, text, wordClass },
  )
  await expect(page.locator('#reading-regression ruby')).not.toHaveCount(0)
}

test('furigana stays clear of neighboring romaji in story text', async ({ page }) => {
  await mountReading(page, 'HintText', 'ここは私にはらわせてください。')
  await expect(page.locator('#reading-regression ruby[data-furigana] rt')).toHaveText('わたし')
  expect(await page.locator('#reading-regression rt[lang="ja-Latn"]').count()).toBeGreaterThan(0)
  const report = await checkRuby(page, '#reading-regression')
  expect(report.failures.filter((failure) => failure.includes('menumpuk'))).toEqual([])
})

for (const wordClass of ['word', 'sheetWord', 'exampleWord'] as const)
  test(`kana-only romaji retains 13px in ${wordClass}`, async ({ page }) => {
    await mountReading(page, 'ReadingWord', 'すし', wordClass)
    const readings = page.locator('#reading-regression rt[lang="ja-Latn"]')
    expect(await readings.count()).toBeGreaterThan(0)
    for (const reading of await readings.all()) await expect(reading).toHaveCSS('font-size', '13px')
  })

test('Japanese café replies preserve spaces between words', async ({ page }) => {
  await mountReading(page, 'Jp', '私 は 学生 です')
  const spaces = await page.locator('#reading-regression').evaluate((root) => {
    const widths: number[] = []
    const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT)
    for (let node = walker.nextNode(); node; node = walker.nextNode()) {
      if (node.parentElement?.closest('rt')) continue
      for (const match of (node.textContent ?? '').matchAll(/ /g)) {
        const range = document.createRange()
        range.setStart(node, match.index)
        range.setEnd(node, match.index + 1)
        widths.push(range.getBoundingClientRect().width)
      }
    }
    return widths
  })
  expect(spaces).toHaveLength(3)
  for (const width of spaces) expect(width).toBeGreaterThan(1)
})

for (const account of ['new', 'migrated'] as const)
  for (const romaji of ['always', 'never'] as const)
    for (const width of [360, 375])
      test(`furigana maps each kanji: ${account}, ${romaji}, ${width}`, async ({ page }) => {
        await page.setViewportSize({ width, height: width === 360 ? 640 : 660 })
        const state = accountState(account)
        state.user!.settings.romaji = romaji
        state.srs.items = {}
        await seedAccount(page, state)
        await page.goto(`/_soal?say=今何時ですか&romaji=${romaji === 'always' ? 1 : 0}`)
        const ruby = page.locator('ruby').filter({ has: page.locator('rt:not([lang])') })
        await expect(ruby.locator('rt')).toHaveText(['いま', 'なん', 'じ'])
        expect(
          await ruby.evaluateAll((nodes) => nodes.map((node) => node.firstChild?.textContent)),
        ).toEqual(['今', '何', '時'])
        await page.evaluate(() => document.fonts.ready)
        for (const rt of await ruby.locator('rt').all()) {
          const size = await rt.evaluate((node) => ({
            reading: parseFloat(getComputedStyle(node).fontSize),
            base: parseFloat(getComputedStyle(node.parentElement!).fontSize),
            readingColor: getComputedStyle(node).color,
            baseColor: getComputedStyle(node.parentElement!).color,
          }))
          expect(size.reading).toBeCloseTo(Math.min(13, Math.max(11, size.base * 0.45)), 1)
          expect(size.readingColor).toBe(size.baseColor)
        }
        expect((await checkRuby(page)).failures).toEqual([])
        const spacing = await page
          .locator('ruby')
          .first()
          .locator('..')
          .evaluate((word) => {
            const plain = word.cloneNode(true) as HTMLElement
            for (const ruby of plain.querySelectorAll('ruby'))
              ruby.replaceWith(document.createTextNode(ruby.firstChild?.textContent ?? ''))
            plain.style.position = 'absolute'
            plain.style.visibility = 'hidden'
            word.after(plain)
            const difference =
              word.getBoundingClientRect().width - plain.getBoundingClientRect().width
            plain.remove()
            return difference
          })
        expect(Math.abs(spacing)).toBeLessThanOrEqual(0.5)
        expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(
          true,
        )
      })

test('furigana fitting ignores entrance transforms and preserves base spacing', async ({
  page,
}) => {
  await seedAccount(page, accountState('new'))
  await page.goto('/_soal?say=今何時ですか&romaji=0')
  await expect(page.locator('ruby rt')).toHaveText(['いま', 'なん', 'じ'])
  const widths = await page.evaluate(async () => {
    await document.fonts.ready
    const path = '/src/lib/fitFurigana.ts'
    const { fitFurigana } = await import(/* @vite-ignore */ path)
    const root = document.querySelector<HTMLElement>('[lang="ja"]:has(ruby)')!
    const read = () =>
      [...root.querySelectorAll<HTMLElement>('rt > span')].map((node) => {
        const transform = getComputedStyle(node).transform
        return transform === 'none' ? 1 : new DOMMatrixReadOnly(transform).a
      })
    fitFurigana(root, false)
    const normal = read()
    root.style.transform = 'scale(0.6)'
    root.style.display = 'inline-block'
    fitFurigana(root, false)
    const entrance = read()
    root.style.transform = ''
    return { normal, entrance }
  })
  widths.normal.forEach((width, index) => expect(widths.entrance[index]).toBeCloseTo(width, 2))
  expect((await checkRuby(page)).failures).toEqual([])
})

test('shared ruby keeps irregular readings whole and hides only learned kanji', async ({
  page,
}) => {
  await seedAccount(page, accountState('new'))
  await page.goto('/_soal?say=今日&romaji=0')
  await expect(page.locator('ruby rt')).toHaveText(['きょう'])
  const parts = await page.evaluate(async () => {
    const path = '/src/hooks/useReadingAid.ts'
    const { unreadKanjiParts } = await import(/* @vite-ignore */ path)
    const show = (text: string, kana: string, learned: string) =>
      unreadKanjiParts({ text, gloss: { kana, romaji: '', meaning: '' } }, (char: string) =>
        learned.includes(char),
      )
    return {
      partial: show('何時', 'なんじ', '何'),
      learned: show('何時', 'なんじ', '何時'),
      irregular: show('今日', 'きょう', '今'),
      irregularLearned: show('今日', 'きょう', '今日'),
      okurigana: show('食べ物', 'たべもの', ''),
      voiced: show('学校', 'がっこう', ''),
    }
  })
  expect(parts).toEqual({
    partial: [{ text: '何' }, { text: '時', reading: 'じ' }],
    learned: [{ text: '何時' }],
    irregular: [{ text: '今日', reading: 'きょう' }],
    irregularLearned: [{ text: '今日' }],
    okurigana: [{ text: '食', reading: 'た' }, { text: 'べ' }, { text: '物', reading: 'もの' }],
    voiced: [
      { text: '学', reading: 'がっ' },
      { text: '校', reading: 'こう' },
    ],
  })
})
