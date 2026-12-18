import { expect, test, type Locator, type Page } from './base.ts'
import { accountState, seedAccount } from './accounts.ts'
import items from '../../content/items.json' with { type: 'json' }
import { pawWords } from '../../src/domain/paw01.ts'
import { play01, session01, step01, teach01 } from './paw01Play.ts'

const button = (page: Page, name: string) => page.getByRole('button', { name, exact: true })

async function plainChoiceTexts(group: Locator) {
  return group.getByRole('button').evaluateAll((elements) =>
    elements.map((element) => {
      const copy = element.cloneNode(true) as HTMLElement
      copy.querySelectorAll('rt, .sr-only').forEach((node) => node.remove())
      return (copy.textContent ?? '').replace(/\s+/g, ' ').trim()
    }),
  )
}

async function pauseClock(page: Page) {
  const now = await page.evaluate(() => Date.now())
  await page.clock.pauseAt(now + 1000)
}

test('FeedbackPanel: Lanjut tetap fokus saat salah, menahan klik cepat dan Enter berulang, lalu lanjut setelah 400ms', async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.clock.install()
  await seedAccount(page, accountState('new'))
  await page.goto('/pelajaran/paw-01')
  await teach01(page, 'one', 0)

  const order = session01('one', 0).exercises
  const firstQ = step01('one').exercises.find((entry) => entry.key === order[0])!
  if (firstQ.kind !== 'drill') throw new Error('Expected drill question')
  const answer = firstQ.choices![firstQ.answer ?? 0]!
  const correctText = (typeof answer === 'string' ? answer : answer.id).replace(/\s+/g, '')

  const group = page.getByRole('group', { name: 'Jawabanmu', exact: true })
  await expect(group).toBeVisible()
  const texts = await plainChoiceTexts(group)
  const wrongIndex = texts.findIndex((text) => text.replace(/\s+/g, '') !== correctText)
  expect(wrongIndex).toBeGreaterThanOrEqual(0)
  await group.getByRole('button').nth(wrongIndex).click()

  await pauseClock(page)
  await button(page, 'Periksa').click()

  const next = button(page, 'Lanjut')
  const wrong = page.getByText('Belum tepat.', { exact: true })
  await expect(wrong).toBeVisible()
  await expect(next).toBeFocused()
  await expect(next).toHaveAttribute('aria-disabled', 'true')
  expect(await next.evaluate((element) => (element as HTMLButtonElement).disabled)).toBe(false)

  await page.clock.runFor(100)
  await next.click({ force: true })
  await page.evaluate(() => {
    document.body.dispatchEvent(
      new KeyboardEvent('keydown', { key: 'Enter', bubbles: true, cancelable: true }),
    )
  })
  await expect(wrong).toBeVisible()

  await page.clock.runFor(350)
  await expect(next).not.toHaveAttribute('aria-disabled')
  await expect(next).toBeEnabled()
  const prevented = await next.evaluate((element) => {
    const event = new KeyboardEvent('keydown', {
      key: 'Enter',
      repeat: true,
      bubbles: true,
      cancelable: true,
    })
    return !element.dispatchEvent(event)
  })
  expect(prevented).toBe(true)
  await page.evaluate(() => {
    document.body.dispatchEvent(
      new KeyboardEvent('keydown', {
        key: 'Enter',
        repeat: true,
        bubbles: true,
        cancelable: true,
      }),
    )
  })
  await expect(wrong).toBeVisible()

  await next.click()
  await expect(wrong).toHaveCount(0)
})

test('FlashChallenge: salah bertahan melewati 420ms, bisa ditutup lebih awal setelah 350ms, dan rekap tampil di hasil', async ({
  page,
}) => {
  const baseTime = new Date('2026-12-01T12:00:00Z')
  await page.setViewportSize({ width: 360, height: 640 })
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.clock.install({ time: baseTime })

  const state = accountState('new', baseTime.getTime())
  state.progress.units['h-u1'] = { status: 'completed' }
  state.user!.settings.romaji = 'never'
  state.user!.settings.furigana = 'always'
  const wordIds = ['vocab:ima', 'vocab:nanji', 'vocab:han', 'vocab:gozen']
  const pool = wordIds.map((id) => items.find((item) => item.id === id)!)
  for (const item of pool) {
    state.srs.items[item.id] = { lvl: 2, due: 0, ok: 1, ng: 0, last: baseTime.getTime() }
    for (const char of item.jp) {
      state.srs.items[`kanji:${char}`] = { lvl: 1, due: 0, ok: 1, ng: 0, last: baseTime.getTime() }
    }
  }
  await seedAccount(page, state)
  await page.goto('/ulangan/kilat')
  await expect(page.getByRole('heading', { name: 'Tantangan kilat' })).toBeVisible()

  await pauseClock(page)
  await button(page, 'Mulai').click()

  const clock = page.locator('[class*="clock"]')
  const group = page.getByRole('group', { name: 'Jawabanmu', exact: true })
  await expect(clock).toHaveText('60')
  await expect(group).toBeVisible()

  const stagePrompt = () =>
    page.locator('[class*="fast"]').evaluate((element) => {
      const copy = element.cloneNode(true) as HTMLElement
      copy.querySelectorAll('rt, [role="group"], .sr-only').forEach((node) => node.remove())
      return (copy.textContent ?? '').replace(/\s+/g, ' ').trim()
    })

  // Soal pertama (L03): prompt kanji, pilihan arti.
  const firstPrompt = (await stagePrompt()).replace(/\s+/g, '')
  const firstItem = pool.find((item) => firstPrompt.includes(item.jp))!
  expect(firstItem).toBeTruthy()
  const firstTexts = await plainChoiceTexts(group)
  const firstWrongIdx = firstTexts.findIndex((text) => text !== firstItem.meaning)
  expect(firstWrongIdx).toBeGreaterThanOrEqual(0)
  const firstWrong = firstTexts[firstWrongIdx]!
  await group.getByRole('button').nth(firstWrongIdx).click()

  await page.clock.runFor(700)
  await expect(group.locator('button[class*="wrong"]')).toHaveCount(1)
  await expect(group.locator('button[class*="correct"]')).toHaveCount(1)
  await expect(clock).toHaveText('60')

  await page.clock.runFor(800)
  await expect(group.locator('button[class*="wrong"]')).toHaveCount(0)

  // Soal kedua (L04): prompt arti, pilihan kanji.
  const secondPrompt = await stagePrompt()
  const secondItem = pool.find((item) => secondPrompt.includes(item.meaning!))!
  expect(secondItem).toBeTruthy()
  const secondTexts = await plainChoiceTexts(group)
  const secondWrongIdx = secondTexts.findIndex((text) => text.replace(/\s+/g, '') !== secondItem.jp)
  expect(secondWrongIdx).toBeGreaterThanOrEqual(0)
  await group.getByRole('button').nth(secondWrongIdx).click()

  await page.clock.runFor(200)
  await group.getByRole('button').first().click({ force: true })
  await expect(group.locator('button[class*="wrong"]')).toHaveCount(1)

  await page.clock.runFor(200)
  await group.getByRole('button').first().click({ force: true })
  await expect(group.locator('button[class*="wrong"]')).toHaveCount(0)

  await page.clock.fastForward(61_000)
  await expect(page.getByText(/Waktu habis!|Rekor baru!/)).toBeVisible()

  const recap = page.getByRole('region', { name: 'Perlu dicek lagi' })
  await expect(recap).toBeVisible()
  await expect(recap).toHaveAttribute('tabindex', '0')
  await expect(recap.getByRole('listitem')).toHaveCount(2)
  await expect(recap.locator('ruby').first()).toBeVisible()
  const recapPlain = await recap.evaluate((element) => {
    const copy = element.cloneNode(true) as HTMLElement
    copy.querySelectorAll('rt').forEach((node) => node.remove())
    return (copy.textContent ?? '').replace(/\s+/g, ' ').trim()
  })
  expect(recapPlain).toContain(firstItem.jp)
  expect(recapPlain).toContain(firstWrong)
  expect(recapPlain).toContain(firstItem.meaning!)
  expect(recapPlain).toContain(secondItem.meaning!)
  expect(recapPlain).toContain(secondItem.jp)
  expect(recapPlain).toContain('Jawabanmu:')
  expect(recapPlain).toContain('Jawaban yang benar:')

  const overflow = await page.evaluate(
    () => document.documentElement.scrollWidth > window.innerWidth,
  )
  expect(overflow).toBe(false)
})

test('MatchExercise dan PawSummary: kilas salah bertahan melewati 450ms dan jumlah salah tampil di ringkasan', async ({
  page,
}) => {
  await page.setViewportSize({ width: 375, height: 660 })
  await page.emulateMedia({ reducedMotion: 'reduce' })
  const state = accountState('new')
  state.auth = { status: 'guest', provider: null }
  state.progress.guestLessonUsed = false
  await seedAccount(page, state)

  await page.goto('/pelajaran/paw-01')
  await teach01(page, 'one', 0)

  const order = session01('one', 0).exercises
  const matchIdx = order.findIndex(
    (key) => step01('one').exercises.find((entry) => entry.key === key)?.kind === 'match',
  )
  expect(matchIdx).toBeGreaterThan(0)
  await play01(page, 'one', 0, 0, matchIdx)

  const matchTitle = page.getByRole('heading', { name: 'Pasangkan yang cocok', exact: true })
  const card = page.getByRole('heading', { name: /^(?:Kata baru|〜)/ })
  await expect(matchTitle.or(card).first()).toBeVisible()
  while (await card.isVisible()) {
    await button(page, 'Lanjut').click()
    await expect(matchTitle.or(card).first()).toBeVisible()
  }

  const matchQ = step01('one').exercises.find((entry) => entry.key === order[matchIdx])!
  if (matchQ.kind !== 'match') throw new Error('Expected match question')
  const words = matchQ.words.map((key) => pawWords[key]!)

  await page
    .getByRole('button', { name: new RegExp(`^${[...words[0]!.jp].join('\\s*')}$`, 'u') })
    .click()
  await button(page, words[1]!.meaning.id).click()

  const wrongTiles = page.locator('button[class*="matchWrong"]')
  await expect(wrongTiles).toHaveCount(2)
  await page.waitForTimeout(500)
  await expect(wrongTiles).toHaveCount(2)

  for (const word of words) {
    await page
      .getByRole('button', { name: new RegExp(`^${[...word.jp].join('\\s*')}$`, 'u') })
      .click()
    await button(page, word.meaning.id).click()
  }

  await expect(page.getByRole('status').filter({ hasText: 'Masih ada yang keliru.' })).toBeVisible()
  await page.waitForTimeout(450)
  await button(page, 'Lanjut').click()

  await expect(page.getByRole('heading', { name: '〜は〜です', exact: true })).toBeVisible()
  await button(page, 'Lanjut').click()

  await play01(page, 'one', 0, matchIdx + 1)
  await expect(page.getByRole('heading', { name: 'Pelajaran selesai!', exact: true })).toBeVisible()
  await expect(page.getByText('Percobaan salah: 1', { exact: true })).toBeVisible()

  const fits = await page.evaluate(
    () =>
      document.documentElement.scrollWidth <= window.innerWidth &&
      document.documentElement.scrollHeight <= window.innerHeight,
  )
  expect(fits).toBe(true)
})
