import { expect, test, type Page } from './base'
import { accountState, seedAccount } from './accounts'
import { markPawsCompleted } from '../../src/domain/pawMap.ts'

async function expectNoRomaji(page: Page) {
  await expect(page.locator('[lang="ja-Latn"]')).toHaveCount(0)
  await expect(page.locator('[class*="Romaji"], [class*="_romaji_"]')).toHaveCount(0)
}

test('kana listening excludes same-sound spelling alternatives', async ({ page }) => {
  await seedAccount(page, accountState('new'))
  await page.goto('/_soal?say=今日&romaji=0')
  const reports = await page.evaluate(async () => {
    const policyPath = '/src/domain/exerciseDisplay.ts'
    const contentPath = '/src/services/local/contentService.ts'
    const { kanaListeningQuestion } = await import(/* @vite-ignore */ policyPath)
    const { itemsById } = await import(/* @vite-ignore */ contentPath)
    return [
      ['お', 'を'],
      ['オ', 'ヲ'],
      ['じ', 'ぢ'],
      ['ず', 'づ'],
    ].map(([jp, homophone]) => {
      const item = Object.values(itemsById).find((item) => (item as { jp: string }).jp === jp) as {
        id: string
        romaji: string
      }
      const question = kanaListeningQuestion(
        {
          id: 'homophones',
          type: 'L01',
          prompt: { jp },
          choices: [item.romaji, 'wo', 'a', 'i'],
          answer: item.romaji,
          items: [item.id],
        },
        itemsById,
      )
      return {
        type: question.type,
        choices: question.choices,
        answer: question.answer,
        jp,
        homophone,
      }
    })
  })
  for (const report of reports) {
    expect(report.type).toBe('L02')
    expect(report.answer).toBe(report.jp)
    expect(report.choices).toHaveLength(4)
    expect(report.choices).not.toContain(report.homophone)
  }
})

for (const level of [1, 4]) {
  test(`Review kana uses Japanese listening choices at level ${level}`, async ({ page }) => {
    const state = accountState('new')
    state.user!.settings.romaji = 'always'
    state.srs.items = Object.fromEntries(
      ['shi', 'so', 'tsu', 'nu'].map((letter) => [
        `kana:kata:${letter}`,
        { lvl: level, due: letter === 'shi' ? 1 : Date.now() + 1e10, last: 1, ok: 1, ng: 0 },
      ]),
    )
    await seedAccount(page, state)
    await page.goto('/ulangan/sesi')
    await expect(page.getByRole('button', { name: /[シソツヌ]/ })).toHaveCount(4)
    await expect(page.getByRole('button', { name: /\b(shi|so|tsu|nu)\b/i })).toHaveCount(0)
    await expectNoRomaji(page)
  })
}

test('kata satu huruf di Ulangan ditanya artinya, bukan bunyi huruf', async ({ page }) => {
  // Laporan 25 Desember 2026: ご (lima) memakai judul "Mana huruf untuk bunyi ini?" padahal tidak ada bunyinya.
  await page.addInitScript(() => {
    Math.random = () => 0.1
  })
  const state = accountState('new')
  state.progress.lessons = markPawsCompleted(
    {},
    ['paw-01', 'paw-02', 'paw-03', 'paw-04'],
    Date.now() - 1e8,
  )
  state.srs.items = Object.fromEntries(
    ['five', 'one', 'two', 'three', 'four', 'six'].map((key) => [
      `vocab:paw-04:${key}`,
      { lvl: 3, due: key === 'five' ? 1 : Date.now() + 1e10, last: 1, ok: 2, ng: 0 },
    ]),
  )
  for (const letter of ['ki', 'ko', 'ji', 'to'])
    state.srs.items[`kana:hira:${letter}`] = {
      lvl: 3,
      due: Date.now() + 1e10,
      last: 1,
      ok: 2,
      ng: 0,
    }
  await seedAccount(page, state)
  await page.goto('/ulangan/sesi')
  await expect(page.getByText('lima', { exact: true })).toBeVisible()
  await expect(page.getByText('Pilih terjemahan yang benar')).toBeVisible()
  await expect(page.getByText('Mana huruf untuk bunyi ini?')).toHaveCount(0)
})

async function mountKanaTeaching(page: Page, kana: string, showRomaji = false) {
  await seedAccount(page, accountState('new'))
  await page.goto('/_soal?say=今日&romaji=0')
  await page.evaluate(
    async ({ kana, showRomaji }) => {
      const reactPath = '/node_modules/.vite/deps/react.js'
      const domPath = '/node_modules/.vite/deps/react-dom_client.js'
      const cardPath = '/src/components/player/TeachCard.tsx'
      const contentPath = '/src/services/local/contentService.ts'
      const react = await import(/* @vite-ignore */ reactPath)
      const dom = await import(/* @vite-ignore */ domPath)
      const { TeachCard } = await import(/* @vite-ignore */ cardPath)
      const { itemsById } = await import(/* @vite-ignore */ contentPath)
      const { createElement } = react.default ?? react
      const { createRoot } = dom.default ?? dom
      const item = Object.values(itemsById).find(
        (item) =>
          (item as { type: string; jp: string }).type === 'kana' &&
          (item as { jp: string }).jp === kana,
      )
      if (!item) throw new Error(`Missing kana item: ${kana}`)
      const root = document.createElement('div')
      root.id = 'teaching-regression'
      document.body.append(root)
      createRoot(root).render(
        createElement(TeachCard, { item, autoAudio: false, showRomaji, onContinue: () => {} }),
      )
    },
    { kana, showRomaji },
  )
  return page.locator('#teaching-regression')
}

for (const { kana, formation } of [
  { kana: 'が', formation: ['か', '゛', 'が'] },
  { kana: 'ぱ', formation: ['は', '゜', 'ぱ'] },
  { kana: 'きゃ', formation: ['き', 'ゃ', 'きゃ'] },
  { kana: 'マ', formation: ['ま', 'マ'] },
]) {
  test(`kana teaching preserves ${kana} formation without romaji`, async ({ page }) => {
    const card = await mountKanaTeaching(page, kana)
    await expect(card.locator('[class*="_partKana_"]')).toHaveText(formation)
    await expect(card.locator('[class*="_relationNote_"]')).toBeVisible()
    await expect(card.locator('[class*="Romaji"], [class*="_romaji_"]')).toHaveCount(0)
    await expect(card.getByText('Dibaca', { exact: true })).toHaveCount(0)
  })
}

test('kana-stage formation can still show its romaji labels', async ({ page }) => {
  const card = await mountKanaTeaching(page, 'が', true)
  await expect(card.locator('[class*="_partRomaji_"]')).toHaveText(['ka', 'ga'])
})

for (const romaji of ['always', 'auto'] as const) {
  test(`Paw story ignores ${romaji} romaji and respects learned kanji`, async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 660 })
    const state = accountState('new')
    state.user!.settings.romaji = romaji
    state.progress.units['k2-u12'] = { status: 'completed' }
    state.srs.items = {}
    await seedAccount(page, state)
    await page.goto('/cerita/k2-u12')
    await page.getByRole('button', { name: 'Lanjut', exact: true }).click()
    // Semua kanji yang belum dipelajari berfurigana (店長 dan 九時 juga); yang diperiksa di sini 私.
    const watashi = page.locator('ruby[data-furigana]').filter({ hasText: '私' })
    await expect(watashi.locator('rt')).toHaveText('わたし')
    await expectNoRomaji(page)
    const reading = watashi.locator('rt > span')
    await expect(reading).toBeVisible()
    expect(
      await reading.evaluate((node) => {
        const transform = getComputedStyle(node).transform
        return transform === 'none' ? 1 : new DOMMatrixReadOnly(transform).a
      }),
    ).toBeGreaterThanOrEqual(0.95)
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true)

    await page.evaluate(() => {
      const state = JSON.parse(localStorage.getItem('atum:v1')!)
      state.srs.items['kanji:私'] = { lvl: 4, due: 1, last: 1, ok: 4, ng: 0 }
      localStorage.setItem('atum:v1', JSON.stringify(state))
    })
    await page.reload()
    await page.getByRole('button', { name: 'Lanjut', exact: true }).click()
    await expect(page.locator('ruby[data-furigana]').filter({ hasText: '店' })).not.toHaveCount(0)
    await expect(page.locator('ruby[data-furigana]').filter({ hasText: '私' })).toHaveCount(0)
    await expectNoRomaji(page)
  })
}

test('Words list and detail contain no romaji', async ({ page }) => {
  const state = accountState('new')
  state.user!.settings.romaji = 'always'
  await seedAccount(page, state)
  await page.goto('/kata')
  const word = page.getByRole('button', { name: /^がくせい, / }).first()
  await expect(word).toBeVisible()
  await expectNoRomaji(page)
  await word.click()
  await expect(page.locator('dialog[open]')).toBeVisible()
  await expectNoRomaji(page)
})

test('Paw teaching cards and profile do not restore romaji', async ({ page }) => {
  const state = accountState('new')
  state.user!.settings.romaji = 'always'
  state.user!.settings.romajiNotice = false
  await seedAccount(page, state)
  await page.goto('/pelajaran/k2-u1-l1')
  await expect(page.getByRole('button', { name: 'Lanjut', exact: true })).toBeVisible()
  await expectNoRomaji(page)
  await page.goto('/profil')
  await expect(page.getByRole('button', { name: 'Pengaturan', exact: true }).first()).toBeVisible()
  await expectNoRomaji(page)
})

test('kana introduction retains its romaji', async ({ page }) => {
  await seedAccount(page, accountState('new'))
  await page.goto('/kana')
  const letter = page.getByRole('button', { name: /^あ[,、]/ })
  await expect(letter).toBeVisible()
  await expect(letter).toContainText('a')
  await page.goto('/pelajari-kana/hira')
  await expect(page.getByText('Huruf baru', { exact: true })).toBeVisible()
  await expect(page.getByText('Dibaca', { exact: true }).locator('..')).toContainText('a')
})

test('kana romaji preference controls the board, detail and introduction', async ({ page }) => {
  const state = accountState('new')
  state.user!.settings.romaji = 'never'
  await seedAccount(page, state)
  await page.goto('/kana')
  const letter = page.getByRole('button', { name: /^あ[,、]/ })
  await expect(letter).toHaveText('あ')
  await expect(letter).not.toHaveAttribute('aria-label', /, a,/)
  await letter.click()
  await expect(page.getByRole('dialog')).toBeVisible()
  await expectNoRomaji(page)
  await page.goto('/pelajari-kana/hira')
  await expect(page.getByText('Huruf baru', { exact: true })).toBeVisible()
  await expect(page.getByText('Dibaca', { exact: true })).toHaveCount(0)
  await expectNoRomaji(page)

  await page.goto('/pengaturan')
  const setting = page.getByRole('switch', { name: 'Romaji kana', exact: true })
  await expect(setting).not.toBeChecked()
  await setting.click()
  await expect(setting).toBeChecked()
  await page.goto('/kana')
  await expect(letter).toContainText('a')
  await page.goto('/pelajari-kana/hira')
  await expect(page.getByText('Dibaca', { exact: true }).locator('..')).toContainText('a')
})
