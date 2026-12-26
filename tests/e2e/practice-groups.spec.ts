import { readFileSync } from 'node:fs'
import { expect, test, type Page } from './base.ts'
import { accountState, seedAccount } from './accounts.ts'
import { playUntil } from './helpers.ts'
import { draw } from './strokes.ts'
import type { Item } from '../../src/domain/content.ts'
import { planKanjiSession } from '../../src/domain/kanjiSession.ts'
import { pawWordSections } from '../../src/domain/pawWords.ts'
import { addMarks, parseMarks, writtenGroups } from '../../src/domain/practiceMarks.ts'
import { planWordSession } from '../../src/domain/wordSession.ts'

const items = Object.fromEntries(
  (
    JSON.parse(readFileSync(new URL('../../content/items.json', import.meta.url), 'utf8')) as Item[]
  ).map((item) => [item.id, item]),
)
const kanjiOf = (paw: number) =>
  Object.values(items).filter((item) => item.type === 'kanji' && item.paw === paw)
const known = { lvl: 2, due: 0, ok: 1, ng: 0, last: 0 }
const learned = (ids: string[]) => Object.fromEntries(ids.map((id) => [id, { ...known }]))
const wordsOf = (paw: string) => pawWordSections.find(({ pawId }) => pawId === paw)!.words

test('tanda pecahan: tidak dobel, dan kelompok menulis selesai kalau semua hurufnya ditulis', () => {
  const marks = addMarks(addMarks('', ['kanji:paw-02']), ['kanji:paw-02', 'words:paw-01'])
  expect([...parseMarks(marks)]).toEqual(['kanji:paw-02', 'words:paw-01'])
  expect([...parseMarks('')]).toEqual([])
  const groups = [
    { id: 'wa', letters: ['wa', 'wo', 'n'] },
    { id: 'a', letters: ['a', 'i'] },
    { id: 'kosong', letters: [] },
  ]
  expect(writtenGroups(groups, new Set(['wa', 'wo', 'a']))).toEqual([])
  expect(writtenGroups(groups, new Set(['wa', 'wo', 'n', 'a']))).toEqual(['wa'])
})

test('ulang kanji satu Paw: hanya kanji Paw itu yang dikenalkan, dan yang belum dipelajari tidak bocor', () => {
  const second = kanjiOf(2).map(({ id }) => id)
  const third = kanjiOf(3).map(({ id }) => id)
  const srs = learned([...second, ...third.slice(0, 2)])
  const plan = planKanjiSession('learn', srs, items, [], {}, undefined, false, new Set(second))
  expect(plan.freshIds).toEqual([])
  const asked = new Set(plan.questions.flatMap((question) => question.items))
  for (const id of second) expect(asked.has(id)).toBe(true)
  for (const id of third.slice(2)) expect(asked.has(id)).toBe(false)
  // Paw yang belum dipelajari sama sekali tidak bisa dibuka lewat alamat.
  const locked = planKanjiSession(
    'learn',
    srs,
    items,
    [],
    {},
    undefined,
    false,
    new Set(kanjiOf(8).map(({ id }) => id)),
  )
  expect(locked.questions).toEqual([])
})

test('ulang kanji: panjang sesinya wajar di semua Paw, dan setiap kanjinya dikenalkan, ditulis, dan diuji', () => {
  const all = Object.values(items).filter((item) => item.type === 'kanji')
  const srs = learned(all.map(({ id }) => id))
  for (let paw = 1; paw <= 168; paw += 1) {
    const ids = kanjiOf(paw).map(({ id }) => id)
    if (ids.length === 0) continue
    const { questions } = planKanjiSession(
      'learn',
      srs,
      items,
      [],
      {},
      undefined,
      false,
      new Set(ids),
    )
    expect(questions.length, `paw-${paw}`).toBeLessThanOrEqual(24)
    for (const id of ids) {
      const own = questions.filter((question) => question.items.includes(id))
      expect(own.some(({ type }) => type === 'L08')).toBe(true)
      expect(own.filter(({ type }) => type !== 'L08').length).toBeGreaterThanOrEqual(2)
    }
    for (const question of questions)
      if (question.type === 'L03' || question.type === 'L04') {
        expect(question.choices).toContain(question.answer)
        expect(new Set(question.choices).size).toBe(question.choices.length)
      }
  }
})

test('tanpa bantuan: semua soal arti tampil polos, dan hanya dari kota yang dipilih', () => {
  const ids = [2, 3, 4, 5].flatMap((paw) => kanjiOf(paw).map(({ id }) => id))
  const only = new Set(ids.slice(0, 6))
  for (let round = 0; round < 20; round += 1) {
    const { questions } = planKanjiSession(
      'practice',
      learned(ids),
      items,
      [],
      {},
      undefined,
      false,
      only,
      true,
    )
    expect(questions.length).toBeGreaterThan(3)
    for (const question of questions)
      if (question.type === 'L03' || question.type === 'L04') expect(question.bare).toBe(true)
  }
})

test('latihan kata satu Paw: yang diuji hanya kata Paw itu', () => {
  const order = ['paw-02', 'paw-03'].flatMap((paw) =>
    wordsOf(paw).map((word): Item => ({
      id: word.id,
      type: 'vocab',
      jp: word.jp,
      audioText: word.jp,
      meaning: word.meaning.id,
    })),
  )
  const only = new Set(wordsOf('paw-03').map(({ id }) => id))
  const { questions } = planWordSession('practice', learned(order.map(({ id }) => id)), order, only)
  expect(questions.length).toBeGreaterThan(3)
  for (const question of questions)
    if (question.type === 'L10') for (const id of question.items) expect(only.has(id)).toBe(true)
})

async function open(page: Page, ids: string[], path: string) {
  await page.setViewportSize({ width: 375, height: 660 })
  const state = accountState('new')
  state.auth = { status: 'linked', provider: 'email' }
  Object.assign(state.srs.items, learned(ids))
  for (const paw of ['paw-01', 'paw-02'])
    for (const step of ['one', 'two', 'three', 'four', 'palm'])
      state.progress.lessons[`${paw}:${step}`] = {
        completedAt: 1,
        bestAccuracy: 1,
        timesCompleted: 1,
        sessionsDone: 3,
        xpEarned: 10,
      }
  await seedAccount(page, state)
  await page.goto(path)
}
const openDrill = async (page: Page, menu: string, name: string) => {
  await page.getByRole('button', { name: menu, exact: true }).click()
  await page.getByRole('button', { name, exact: true }).click()
}

test('kata per Paw: tandanya emas sesudah sesi selesai, bukan saat keluar di tengah', async ({
  page,
}) => {
  test.setTimeout(120_000)
  await open(
    page,
    ['paw-01', 'paw-02'].flatMap((paw) => wordsOf(paw).map(({ id }) => id)),
    '/kata',
  )
  const sheet = page.getByRole('dialog', { name: 'Paw yang mana?' })
  const cells = sheet.locator('[class*="cell"]')
  await openDrill(page, 'Lainnya', 'Kata per Paw')
  await expect(cells).toHaveCount(2)
  await expect(sheet.getByRole('button', { name: /sudah dilatih/ })).toHaveCount(0)
  await cells.first().click()
  await expect(page).toHaveURL(/latihan-kata\?paw=paw-01/)
  await expect(page.getByRole('progressbar')).toBeVisible()
  await page.goto('/kata')
  await openDrill(page, 'Lainnya', 'Kata per Paw')
  await expect(cells).toHaveCount(2)
  await expect(sheet.getByRole('button', { name: /sudah dilatih/ })).toHaveCount(0)
  await cells.first().click()
  await playUntil(page, /Latihan selesai|sempurna/i)
  await page.goto('/kata')
  await openDrill(page, 'Lainnya', 'Kata per Paw')
  const done = sheet.getByRole('button', { name: /^Paw 1: .*, sudah dilatih$/ })
  await expect(done).toBeVisible()
  await expect(sheet.getByRole('button', { name: /sudah dilatih/ })).toHaveCount(1)
  // Tetap bisa diulang.
  await done.click()
  await expect(page.getByRole('progressbar')).toBeVisible()
})

test('ulang kanji satu Paw sampai selesai, lalu kotaknya bertanda', async ({ page }) => {
  test.setTimeout(120_000)
  await open(
    page,
    [2, 3].flatMap((paw) => kanjiOf(paw).map(({ id }) => id)),
    '/kana',
  )
  const reopen = async () => {
    await page.getByRole('radio', { name: 'Kanji', exact: true }).click()
    await openDrill(page, 'Latihan', 'Ulangi kanji')
  }
  await reopen()
  const sheet = page.getByRole('dialog', { name: 'Ulangi yang mana?' })
  await sheet.getByRole('button', { name: /Paw 2/ }).click()
  await expect(page.getByText('Diingat lagi')).toBeVisible()
  await expect(page.getByText('Kanji baru')).toHaveCount(0)
  await playUntil(page, /Latihan selesai|sempurna/i)
  await page.goto('/kana')
  await reopen()
  await expect(sheet.getByRole('button', { name: /Paw 2.*sudah dilatih/ })).toBeVisible()
  await expect(sheet.getByRole('button', { name: /sudah dilatih/ })).toHaveCount(1)
})

test('kanji lama tanpa Paw tidak jadi kotak yang tidak bisa dibuka', async ({ page }) => {
  const old = Object.values(items)
    .filter((item) => item.type === 'kanji' && item.paw === undefined)
    .map(({ id }) => id)
  expect(old.length).toBeGreaterThan(0)
  await open(
    page,
    [...[73, 74].flatMap((paw) => kanjiOf(paw).map(({ id }) => id)), ...old],
    '/kana',
  )
  await page.getByRole('radio', { name: 'Kanji', exact: true }).click()
  await page.getByRole('radio', { name: 'N4', exact: true }).click()
  await expect(page.getByRole('progressbar', { name: /^Kobe/ })).toBeVisible()
  await openDrill(page, 'Latihan', 'Ulangi kanji')
  const sheet = page.getByRole('dialog', { name: 'Ulangi yang mana?' })
  await expect(sheet.locator('[class*="cell"]')).toHaveCount(2)
  await expect(sheet.locator('[class*="cell"]').last()).toContainText('Paw 74')
})

test('menulis satu baris: pindah di dalam barisnya saja, dan bertanda sesudah semuanya ditulis', async ({
  page,
}) => {
  await open(
    page,
    ['a', 'i', 'wa', 'wo', 'n'].map((key) => `kana:hira:${key}`),
    '/kana',
  )
  await openDrill(page, 'Latihan', 'Menulis')
  const sheet = page.getByRole('dialog', { name: 'Tulis yang mana?' })
  await expect(sheet.locator('[class*="cell"]')).toHaveCount(2)
  await sheet.getByRole('button', { name: /わをん/ }).click()
  const writing = page.locator('dialog[open]')
  for (const letter of ['わ', 'を', 'ん']) {
    const area = writing.getByRole('img', { name: new RegExp(letter) })
    await expect(area).toBeVisible()
    const total = Number(
      (await writing.getByText(/^Goresan 1 dari \d+$/).textContent())!.match(/\d+$/)![0],
    )
    for (let index = 0; index < total; index += 1) await draw(page, index)
    const next = writing.getByRole('button', { name: 'Huruf berikutnya' })
    await expect(next).toBeVisible()
    if (letter !== 'ん') await next.click()
  }
  await writing.getByRole('button', { name: 'Tutup' }).click()
  await page.getByRole('button', { name: 'Menulis', exact: true }).click()
  await expect(sheet.getByRole('button', { name: /わをん.*sudah dilatih/ })).toBeVisible()
  await expect(sheet.getByRole('button', { name: /sudah dilatih/ })).toHaveCount(1)
})
