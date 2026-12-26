import { readFileSync } from 'node:fs'
import { expect, test, type Page } from './base.ts'
import { accountState, seedAccount } from './accounts.ts'
import {
  addSeen,
  parseSeen,
  particleEntries,
  pickParticles,
  pickPractice,
  readyParticles,
  type ParticleRow,
  type PracticeEntry,
} from '../../src/domain/patternPractice.ts'
import { emptyProgress } from '../../src/domain/progressModel.ts'
import { migrate } from '../../src/services/local/store.ts'

const rows = JSON.parse(
  readFileSync(new URL('../../content/partikel.json', import.meta.url), 'utf8'),
) as ParticleRow[]
const pawId = (number: number) => `paw-${String(number).padStart(2, '0')}`
const played = { completedAt: 1, bestAccuracy: 1, timesCompleted: 1, sessionsDone: 1, xpEarned: 10 }
const learnedTo = (last: number) => {
  const progress = emptyProgress()
  for (let number = 1; number <= last; number += 1)
    progress.lessons[`${pawId(number)}:palm`] = { ...played }
  return progress
}
const checkOf = (last: number) => ({
  access: null,
  progress: learnedTo(last),
  now: 1,
  admin: false,
  allLearned: false,
})

test('soal latihan berputar: yang baru muncul tidak keluar lagi selama masih ada yang lain', () => {
  const entries: PracticeEntry[] = Array.from({ length: 40 }, (_, index) => ({
    id: `pola-${index % 4}:soal-${index}`,
    group: `pola-${index % 4}`,
    type: index % 3 === 0 ? 'L07' : index % 3 === 1 ? 'L06' : 'L09',
    sentence: `kalimat-${index}`,
  }))
  let seen = ''
  const first = new Set<string>()
  for (let round = 0; round < 2; round += 1) {
    const picked = pickPractice(entries, parseSeen(seen))
    expect(picked).toHaveLength(10)
    expect(picked.filter(({ type }) => type === 'L07').length).toBeLessThanOrEqual(3)
    expect(new Set(picked.map(({ group }) => group)).size).toBe(4)
    for (const { id } of picked) {
      expect(first.has(id)).toBe(false)
      first.add(id)
    }
    seen = addSeen(
      seen,
      picked.map(({ id }) => id),
    )
  }
  expect(parseSeen(addSeen(seen, ['x']))).toHaveLength(21)
})

test('partikel: hanya dari Paw yang sudah lulus, dan satu partikel tetap punya soal pembanding', () => {
  expect(readyParticles(particleEntries(rows, checkOf(2)))).toEqual([])
  expect(readyParticles(particleEntries(rows, checkOf(9)))).toEqual(['は', 'が', 'を'])
  const entries = particleEntries(rows, checkOf(24))
  expect(entries.every(({ row }) => Number(row.paw.slice(4)) <= 24)).toBe(true)
  for (const target of readyParticles(entries)) {
    const picked = pickParticles(entries, target, [])
    expect(picked).toHaveLength(10)
    const same = picked.filter(({ group }) => group === target).length
    expect(same).toBeGreaterThanOrEqual(5)
    expect(same).toBeLessThanOrEqual(6)
    expect(new Set(picked.map(({ sentence }) => sentence)).size).toBe(10)
  }
  expect(pickParticles(particleEntries(rows, checkOf(9)), 'で', [])).toEqual([])
})

async function open(page: Page, last: number, path = '/ulangan?bagian=pola') {
  const state = migrate(accountState('new'))
  state.progress.lessons = { ...state.progress.lessons, ...learnedTo(last).lessons }
  await seedAccount(page, state)
  await page.goto(path)
  return state
}

async function finishParticles(page: Page) {
  await expect(page.getByRole('progressbar')).toBeVisible()
  for (let at = 0; at < 10; at += 1) {
    const choices = page.getByRole('group', { name: 'Jawabanmu' }).getByRole('button')
    await expect(choices).toHaveCount(4)
    // Umpan balik soal sebelumnya sudah tertutup.
    await expect(page.getByRole('button', { name: 'Periksa' })).toBeVisible()
    const plain = (await choices.allInnerTexts()).map((option) => option.replace(/[\s\d]/g, ''))
    const text = await page.evaluate(() => {
      const copy = document.body.cloneNode(true) as HTMLElement
      for (const reading of copy.querySelectorAll('rt, rp')) reading.remove()
      return copy.textContent.replace(/\s+/g, '')
    })
    // Satu kalimat bisa punya dua soal dengan rumpang berbeda, jadi kedua sisinya harus cocok.
    const matches = rows.filter(
      ({ before, after, particle, wrong }) =>
        text.includes(before) &&
        text.includes(after) &&
        [particle, ...wrong].every((choice) => plain.includes(choice)),
    )
    const [match] = matches.sort((a, b) => b.before.length - a.before.length)
    expect(match, `${text} ${plain.join('/')}`).toBeTruthy()
    await choices.nth(plain.indexOf(match!.particle)).click()
    await page.getByRole('button', { name: 'Periksa' }).click()
    await page.getByRole('button', { name: /^(Lanjut|Selesai)/ }).click()
  }
}

test('latihan partikel dari tab Pola sampai hasil, tanpa mengubah hafalan', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 660 })
  const before = await open(page, 24)
  await page.getByRole('button', { name: 'Latihan partikel' }).click()
  const sheet = page.getByRole('dialog', { name: 'Partikel mana?' })
  await expect(sheet.getByRole('button', { name: 'から' })).toBeVisible()
  await sheet.getByRole('button', { name: 'Campur semua' }).click()
  await expect(page).toHaveURL(/\/ulangan\/pola\?partikel=semua/)
  await finishParticles(page)
  await expect(page.getByText('Total XP')).toBeVisible()
  const after = await page.evaluate(() => JSON.parse(localStorage.getItem('atum:v1')!))
  expect(after.srs.items).toEqual(before.srs.items)
  const day = Object.values(after.user.history).at(-1) as {
    xp: number
    repeat?: number
    lessons: number
  }
  expect(day.repeat).toBe(day.xp)
  expect(day.lessons).toBe(1)
})

for (const viewport of [
  { width: 360, height: 640 },
  { width: 375, height: 660 },
  { width: 1280, height: 800 },
]) {
  test(`latihan pola satu Paw dan satu kota muat tanpa gulir: ${viewport.width}`, async ({
    page,
  }) => {
    await page.setViewportSize(viewport)
    await open(page, 24)
    await page.getByRole('button', { name: 'Latihan pola Paw 24' }).click()
    await expect(page).toHaveURL(/\/ulangan\/pola\?paw=paw-24/)
    const fits = () =>
      page.evaluate(() => {
        const root = document.scrollingElement!
        return [root.scrollHeight > root.clientHeight, root.scrollWidth > root.clientWidth]
      })
    await expect(page.getByRole('progressbar')).toBeVisible()
    expect(await fits()).toEqual([false, false])
    await page.goto('/ulangan/pola?kota=fukuoka')
    await expect(page.getByRole('progressbar')).toBeVisible()
    expect(await fits()).toEqual([false, false])
  })
}

test('alamat langsung untuk materi yang belum dipelajari kembali ke tab Pola', async ({ page }) => {
  for (const query of ['paw=paw-30', 'kota=okayama', 'partikel=で', 'paw=ngawur', '']) {
    await open(page, 9, `/ulangan/pola?${query}`)
    await expect(page).toHaveURL(/\/ulangan(\?|$)/)
  }
  await expect(page.getByRole('radio', { name: 'Pola', exact: true })).toBeChecked()
})
