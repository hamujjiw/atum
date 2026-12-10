import { expect, test } from './base'
import { accountState } from './accounts'
import { buildInterleavedCards } from '../../src/domain/pawInterleave'
import type { Card, Question } from '../../src/domain/content'

const wordCard = (id: string): Card => ({ kind: 'word', itemId: id })
const patternCard = (title: string): Card => ({
  kind: 'pattern',
  title,
  body: '',
  examples: [],
})

const wordQ = (id: string, itemId: string, jp: string): Question => ({
  id,
  type: 'L03',
  instruction: 'Apa artinya?',
  prompt: { jp },
  choices: ['a', 'b', 'c', 'd'],
  answer: 'a',
  items: [itemId],
})

const sentenceQ = (id: string, items: string[]): Question => ({
  id,
  type: 'L06',
  instruction: 'Susun kalimat',
  prompt: { id: 'Saya guru.' },
  tokens: ['わたし', 'は', 'せんせい', 'です'],
  items,
})

const cardLabel = (c: Card) => (c.kind === 'word' || c.kind === 'kana' ? c.itemId : c.title)

test('buildInterleavedCards membagi kartu kata 2-2 dan menunda kartu pola sebelum kalimat', () => {
  const cards: Card[] = [
    wordCard('vocab:paw-01:self'),
    wordCard('vocab:paw-01:student'),
    wordCard('vocab:paw-01:teacher'),
  ]
  const questions: Question[] = [
    wordQ('q0', 'vocab:paw-01:self', 'わたし'),
    wordQ('q1', 'vocab:paw-01:student', 'がくせい'),
    wordQ('q2', 'vocab:paw-01:teacher', 'せんせい'),
    sentenceQ('q3', ['vocab:paw-01:self', 'vocab:paw-01:teacher']),
  ]
  const schedule = buildInterleavedCards(cards, questions)
  expect(schedule.get(0)?.map(cardLabel)).toEqual(['vocab:paw-01:self', 'vocab:paw-01:student'])
  expect(schedule.get(2)?.map(cardLabel)).toEqual(['vocab:paw-01:teacher'])

  const withPattern = buildInterleavedCards(
    [wordCard('vocab:paw-01:you'), wordCard('vocab:paw-01:pupil'), patternCard('〜は〜です')],
    [
      wordQ('q0', 'vocab:paw-01:pupil', 'せいと'),
      sentenceQ('q1', ['vocab:paw-01:you', 'vocab:paw-01:pupil']),
    ],
  )
  expect(withPattern.get(0)?.map(cardLabel)).toEqual(['vocab:paw-01:you', 'vocab:paw-01:pupil'])
  expect(withPattern.get(1)?.map(cardLabel)).toEqual(['〜は〜です'])
})

test('Paw 01 menyelingi 2 kata awal -> 2 soal pengenalan -> kata ke-3 dan jarak KATA BARU rapi', async ({
  page,
}, testInfo) => {
  await page.setViewportSize({ width: 375, height: 660 })
  const state = accountState('new')
  await page.addInitScript((data) => localStorage.setItem('atum:v1', JSON.stringify(data)), state)
  await page.goto('/pelajaran/paw-01')

  // Kelompok kartu 1: hanya 2 kata awal (わたし, がくせい) sebelum soal pertama.
  await expect(page.getByRole('heading', { name: 'Kata baru', exact: true })).toBeVisible()
  await expect(page.getByText('わたし', { exact: true })).toBeVisible()
  await page.screenshot({
    path: testInfo.outputPath('mobile-01-card1.png'),
    animations: 'disabled',
  })
  await page.getByRole('button', { name: 'Lanjut', exact: true }).click()

  await expect(page.getByText('がくせい', { exact: true })).toBeVisible()
  await page.getByRole('button', { name: 'Lanjut', exact: true }).click()

  // Soal #1 langsung pengenalan kata ringan (bukan tumpukan kartu ke-3 dan bukan ketik/susun).
  await expect(page.getByRole('heading', { name: 'Apa artinya?', exact: true })).toBeVisible()
  await page.screenshot({
    path: testInfo.outputPath('mobile-02-warmup1.png'),
    animations: 'disabled',
  })

  // Jawab soal #1 (わたし = saya).
  await page.getByRole('button', { name: 'saya', exact: true }).click()
  await page.getByRole('button', { name: 'Periksa', exact: true }).click()
  await page.getByRole('button', { name: 'Lanjut', exact: true }).click()

  // Soal #2 pengenalan dengar (がくせい = mahasiswa).
  await expect(
    page.getByRole('heading', { name: 'Dengarkan, lalu pilih katanya', exact: true }),
  ).toBeVisible()
  await page.getByRole('button', { name: 'mahasiswa', exact: true }).click()
  await page.getByRole('button', { name: 'Periksa', exact: true }).click()
  await page.getByRole('button', { name: 'Lanjut', exact: true }).click()

  // Kelompok kartu 2 muncul sebagai selingan tepat sebelum soal #3: kata ke-3 (せんせい).
  await expect(page.getByRole('heading', { name: 'Kata baru', exact: true })).toBeVisible()
  await expect(page.getByText('せんせい', { exact: true })).toBeVisible()
  await page.screenshot({
    path: testInfo.outputPath('mobile-03-card3.png'),
    animations: 'disabled',
  })
  await page.getByRole('button', { name: 'Lanjut', exact: true }).click()

  // Soal #3 langsung menguji kata ke-3.
  await expect(page.getByRole('heading', { name: 'Apa artinya?', exact: true })).toBeVisible()
  await expect(page.getByText('せんせい', { exact: true })).toBeVisible()
})

test('Desktop 1280x800 terang & gelap + jarak chip KATA BARU rapi', async ({
  browser,
}, testInfo) => {
  // 1. Cek chip KATA BARU pada pelajaran biasa (k2-u1-l1) di HP 375x660.
  {
    const context = await browser.newContext({
      viewport: { width: 375, height: 660 },
      reducedMotion: 'reduce',
    })
    const page = await context.newPage()
    const state = accountState('new')
    state.progress.units['k2-u1'] = { status: 'inProgress' }
    await page.addInitScript((data) => localStorage.setItem('atum:v1', JSON.stringify(data)), state)
    await page.goto('/pelajaran/k2-u1-l1')
    const chip = page.locator('[class*="newChip"]')
    const next = page.getByRole('button', { name: 'Lanjut', exact: true })
    for (let i = 0; i < 8; i++) {
      await chip.or(next).first().waitFor()
      if (await chip.isVisible()) break
      await next.click()
    }
    await expect(chip).toBeVisible()
    const title = page.getByRole('heading').first()
    await expect(async () => {
      const chipBox = (await chip.boundingBox())!
      const titleBox = (await title.boundingBox())!
      expect(titleBox.y - (chipBox.y + chipBox.height)).toBeGreaterThanOrEqual(6)
      expect(
        Math.abs(chipBox.x + chipBox.width / 2 - (titleBox.x + titleBox.width / 2)),
      ).toBeLessThanOrEqual(4)
    }).toPass()
    await page.screenshot({
      path: testInfo.outputPath('mobile-04-kata-baru.png'),
      animations: 'disabled',
    })
    await context.close()
  }

  // 2. Desktop 1280x800 terang & gelap pada alur selingan Paw 01.
  for (const theme of ['light', 'dark'] as const) {
    const context = await browser.newContext({
      viewport: { width: 1280, height: 800 },
      colorScheme: theme,
    })
    const page = await context.newPage()
    const seeded = accountState('new')
    seeded.user!.settings.theme = theme
    await page.addInitScript(
      (data) => localStorage.setItem('atum:v1', JSON.stringify(data)),
      seeded,
    )
    await page.goto('/pelajaran/paw-01')
    await expect(page.getByText('わたし', { exact: true })).toBeVisible()
    await page.getByRole('button', { name: 'Lanjut', exact: true }).click()
    await expect(page.getByText('がくせい', { exact: true })).toBeVisible()
    await page.getByRole('button', { name: 'Lanjut', exact: true }).click()
    await expect(page.getByRole('heading', { name: 'Apa artinya?', exact: true })).toBeVisible()
    await page.screenshot({
      path: testInfo.outputPath(`desktop-${theme}-warmup.png`),
      animations: 'disabled',
    })
    await context.close()
  }
})
