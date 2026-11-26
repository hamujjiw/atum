import { expect, test } from './base'
import { accountState, seedAccount } from './accounts'
import { checkRuby } from './rubyCheck'
import type { Page } from '@playwright/test'

for (const theme of ['light', 'dark'] as const)
  test(`choice furigana stays above kanji on the surrounding kana baseline: ${theme}`, async ({
    page,
  }) => {
    test.setTimeout(30_000)
    await page.emulateMedia({ reducedMotion: 'reduce' })
    await page.setViewportSize({ width: 375, height: 660 })
    const state = accountState('new')
    state.user!.settings.romaji = 'never'
    state.srs.items = {}
    await seedAccount(page, state)
    await page.goto('/_soal?say=何を食べますか&romaji=0')
    await expect(page.locator('ruby').first()).toBeVisible()
    await page.evaluate(async (theme) => {
      await document.fonts.ready
      document.documentElement.dataset.theme = theme
      const reactPath = '/node_modules/.vite/deps/react.js'
      const domPath = '/node_modules/.vite/deps/react-dom_client.js'
      const componentPath = '/src/components/exercises/ChoiceExercise.tsx'
      const examPath = '/content/exams/tahap-3-ujian.json'
      const react = await import(/* @vite-ignore */ reactPath)
      const dom = await import(/* @vite-ignore */ domPath)
      const { ChoiceExercise } = await import(/* @vite-ignore */ componentPath)
      const { default: exam } = await import(/* @vite-ignore */ examPath)
      const root = document.createElement('div')
      root.id = 'choice-reading-regression'
      Object.assign(root.style, {
        position: 'fixed',
        inset: '0',
        padding: '16px',
        background: 'var(--color-bg)',
        zIndex: '10000',
      })
      document.body.append(root)
      ;(dom.default ?? dom).createRoot(root).render(
        (react.default ?? react).createElement(ChoiceExercise, {
          question: exam.questions.find((question: { id: string }) => question.id === 'e15'),
          checked: false,
          selected: null,
          onSelect: () => {},
          autoAudio: false,
        }),
      )
    }, theme)
    const answers = page.locator('#choice-reading-regression [role="group"]')
    await expect(answers.locator('button')).toHaveCount(3)
    await expect(answers.locator('ruby')).toHaveCount(4)
    await page.waitForFunction(() =>
      document
        .getElementById('choice-reading-regression')!
        .getAnimations({ subtree: true })
        .every((animation) => animation.playState === 'finished'),
    )
    expect((await checkRuby(page, '#choice-reading-regression')).failures).toEqual([])
    const misaligned = await answers.locator('ruby[data-furigana]').evaluateAll((rubies) =>
      rubies.flatMap((ruby) => {
        const word = ruby.parentElement!
        const kana = [...word.childNodes].find(
          (node) => node.nodeType === Node.TEXT_NODE && node.textContent?.trim(),
        )
        if (!kana) return []
        const rect = (node: Node) => {
          const range = document.createRange()
          range.selectNodeContents(node)
          return range.getBoundingClientRect()
        }
        const difference = Math.abs(rect(ruby.firstChild!).top - rect(kana).top)
        return difference > 1 ? [`${ruby.textContent}: ${difference.toFixed(1)}px`] : []
      }),
    )
    expect(misaligned).toEqual([])
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true)
  })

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
  await expect(page.locator('#reading-regression')).toBeVisible()
}

test('story text keeps kanji furigana but never adds romaji', async ({ page }) => {
  await mountReading(page, 'HintText', 'ここは私にはらわせてください。')
  await expect(page.locator('#reading-regression ruby[data-furigana] rt')).toHaveText('わたし')
  await expect(page.locator('#reading-regression rt[lang="ja-Latn"]')).toHaveCount(0)
  const report = await checkRuby(page, '#reading-regression')
  expect(report.failures.filter((failure) => failure.includes('menumpuk'))).toEqual([])
})

for (const wordClass of ['word', 'sheetWord', 'exampleWord'] as const)
  test(`kana-only words have no romaji in ${wordClass}`, async ({ page }) => {
    await mountReading(page, 'ReadingWord', 'すし', wordClass)
    await expect(page.locator('#reading-regression')).toHaveText('すし')
    await expect(page.locator('#reading-regression rt')).toHaveCount(0)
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

test('shared ruby keeps irregular and partial-compound readings whole and hides fully learned kanji', async ({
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
      weekdayPartial: show('何曜日', 'なんようび', '何'),
      fourOclockPartial: show('四時', 'よじ', '四'),
      nineOclockPartial: show('九時', 'くじ', '九'),
      learned: show('何時', 'なんじ', '何時'),
      singleLearned: show('私', 'わたし', '私'),
      irregular: show('今日', 'きょう', '今'),
      irregularLearned: show('今日', 'きょう', '今日'),
      okurigana: show('食べ物', 'たべもの', ''),
      okuriganaPartial: show('食べ物', 'たべもの', '食'),
      voiced: show('学校', 'がっこう', ''),
    }
  })
  expect(parts).toEqual({
    partial: [
      { text: '何', reading: 'なん' },
      { text: '時', reading: 'じ' },
    ],
    weekdayPartial: [
      { text: '何', reading: 'なん' },
      { text: '曜', reading: 'よう' },
      { text: '日', reading: 'び' },
    ],
    fourOclockPartial: [
      { text: '四', reading: 'よ' },
      { text: '時', reading: 'じ' },
    ],
    nineOclockPartial: [
      { text: '九', reading: 'く' },
      { text: '時', reading: 'じ' },
    ],
    learned: [{ text: '何時' }],
    singleLearned: [{ text: '私' }],
    irregular: [{ text: '今日', reading: 'きょう' }],
    irregularLearned: [{ text: '今日' }],
    okurigana: [{ text: '食', reading: 'た' }, { text: 'べ' }, { text: '物', reading: 'もの' }],
    okuriganaPartial: [{ text: '食' }, { text: 'べ' }, { text: '物', reading: 'もの' }],
    voiced: [
      { text: '学', reading: 'がっ' },
      { text: '校', reading: 'こう' },
    ],
  })
})
