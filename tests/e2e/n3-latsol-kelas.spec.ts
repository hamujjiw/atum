import { readFileSync } from 'node:fs'
import { accountState, seedAccount } from './accounts.ts'
import { expect, test, type Page } from './base.ts'
import { expectNoHorizontalScroll } from './helpers.ts'
import latsolN3Json from '../../content/latsol-n3.json' with { type: 'json' }
import kotobaN3Json from '../../content/kotoba-n3.json' with { type: 'json' }
import stagesJson from '../../content/stages.json' with { type: 'json' }
import type { Course } from '../../src/domain/content.ts'
import { latsolSeed, latsolSet, type LatsolContent } from '../../src/domain/latsol.ts'
import { coursePawWordId, coursePawWords } from '../../src/domain/pawCourse.ts'
import { activeSrs } from '../../src/domain/taught.ts'
import { pawWordClass } from '../../src/domain/wordClass.ts'

const course = stagesJson as unknown as Course
const latsolN3 = latsolN3Json as unknown as LatsolContent
const kotobaN3ByKey = new Map(
  kotobaN3Json.themes.flatMap((theme) => theme.words.map((word) => [word.key, word] as const)),
)
const latsolSrsWord = (questionId: string) => {
  const kn3 = /^n3-kn3-(?:baca|tulis|pilih)-(.+)$/.exec(questionId)?.[1]
  if (kn3) {
    const word = kotobaN3ByKey.get(kn3)!
    return { id: word.id, jp: word.kana, meaningId: word.meaning }
  }
  const key = /^n3-(?:baca|tulis)-(.+)$/.exec(questionId)![1]!
  const word = coursePawWords[key]!
  return { id: coursePawWordId(key), jp: word.jp, meaningId: word.meaning.id }
}
const choices = (page: Page) => page.locator('main button:not([aria-label])')

test('latsol-n3: 100% kanji N3 ada di LOOKALIKE dan bank tulis melonjak drastis', () => {
  const py = readFileSync(
    new URL('../../tools/content-generator/latsol.py', import.meta.url),
    'utf8',
  )
  const block = /LOOKALIKE\s*=\s*\{([\s\S]*?)\n\}/.exec(py)?.[1] ?? ''
  const lookalike = new Map<string, string>()
  for (const [, key, value] of block.matchAll(/'(.)'\s*:\s*'([^']+)'/g)) {
    lookalike.set(key!, value!)
  }

  const n3Carriers = new Set<string>()
  for (let n = 97; n <= 168; n += 1) {
    const paw = JSON.parse(
      readFileSync(new URL(`../../content/paw-${n}.json`, import.meta.url), 'utf8'),
    ) as { carriers?: { char: string }[] }
    for (const carrier of paw.carriers ?? []) n3Carriers.add(carrier.char)
  }

  expect(n3Carriers.size).toBe(360)
  const missing = [...n3Carriers].filter((char) => !lookalike.has(char))
  expect(missing).toEqual([])
  for (const char of n3Carriers) {
    const distractors = [...(lookalike.get(char) ?? '')]
    expect(distractors.length).toBeGreaterThanOrEqual(2)
    expect(distractors).not.toContain(char)
    expect(new Set(distractors).size).toBe(distractors.length)
  }

  const kosakata = latsolN3.pools.kosakata
  const tulis = kosakata.filter((question) => question.kind === 'tulis')
  const baca = kosakata.filter((question) => question.kind === 'baca')
  expect(baca.length).toBeGreaterThanOrEqual(330)
  expect(tulis.length).toBeGreaterThanOrEqual(340)
  expect(kosakata.length).toBeGreaterThanOrEqual(670)
})

test('wordClass: pawWordClass mengklasifikasikan kata sifat-i, sifat-na, keterangan, dan kerja N3 & N2', () => {
  const classify = (key: string) => {
    const word = coursePawWords[key]
    expect(word, `kata ${key} harus ada di coursePawWords`).toBeDefined()
    return pawWordClass(word!)
  }

  // N3 i-adjectives
  for (const key of ['ureshii', 'kuwashii', 'hazukashii', 'fukai', 'tsurai'])
    expect(classify(key), key).toBe('adjective')

  // N3 na-adjectives
  for (const key of ['tokubetsu', 'taisetsu', 'fukuzatsu', 'gutaiteki', 'ganko', 'teinei'])
    expect(classify(key), key).toBe('adjective')

  // N3 adverbs (termasuk yang dulu terseret TIME_EN: yahari, kekkyoku, youyaku)
  for (const key of ['tokuni', 'mattaku', 'shidaini', 'yahari', 'kekkyoku', 'youyaku', 'nidoto'])
    expect(classify(key), key).toBe('adverb')

  // N3 verbs (termasuk hikiteiru)
  for (const key of ['aseru-v', 'kotonaru', 'hikiteiru']) expect(classify(key), key).toBe('verb')

  // N2 i-adjectives & na-adjectives
  for (const key of ['awai', 'natsukashii', 'sawayaka', 'kichou', 'yuushuu'])
    expect(classify(key), key).toBe('adjective')

  // N3 nouns tetap noun
  for (const key of ['shain', 'kankyou', 'mokuteki']) expect(classify(key), key).toBe('noun')
})

test('latsol: Simpan ke ulangan menyimpan kata kosakata ke SRS secara idempoten (ID & EN)', async ({
  page,
}) => {
  await page.setViewportSize({ width: 375, height: 660 })
  const state = accountState('new')
  const seed = latsolSeed('N3', 'kosakata', String(state.user!.createdAt))
  const set0 = latsolSet(latsolN3.pools.kosakata, 0, seed)
  const wordIdOf = (index: number) => latsolSrsWord(set0[index]!.id).id
  const firstWordId = wordIdOf(0)
  const secondIdx = set0.findIndex((_, index) => index > 0 && wordIdOf(index) !== firstWordId)
  const secondWordId = wordIdOf(secondIdx)
  const thirdIdx = set0.findIndex(
    (_, index) =>
      index > secondIdx && wordIdOf(index) !== firstWordId && wordIdOf(index) !== secondWordId,
  )
  const thirdWordId = wordIdOf(thirdIdx)

  // Soal ke-2 sudah ada di srs.words (jalur lama): harus tampil pasif "Sudah di ulangan" tanpa menimpa.
  const existingRecord = {
    lvl: 4,
    due: Date.now() + 7 * 86_400_000,
    ok: 9,
    ng: 1,
    last: Date.now() - 3_600_000,
  }
  state.srs.words = { [secondWordId]: { ...existingRecord } }

  await seedAccount(page, state)
  await page.goto('/ujian/latsol/n3/kosakata')

  // Soal 1: belum ada di SRS -> klik "Simpan ke ulangan" menyimpan ke srs.items & aktif di activeSrs.
  await choices(page).nth(set0[0]!.answer).click()
  const saveButton = page.getByRole('button', { name: 'Simpan ke ulangan', exact: true })
  await expect(saveButton).toBeVisible()
  await expectNoHorizontalScroll(page)
  await saveButton.click()

  const savedButton = page.getByRole('button', { name: 'Tersimpan di ulangan', exact: true })
  await expect(savedButton).toBeVisible()
  await expect(savedButton).toBeDisabled()

  const afterSave = await page.evaluate(() => JSON.parse(localStorage.getItem('atum:v1')!))
  expect(afterSave.srs.items[firstWordId]).toMatchObject({ lvl: 1, savedFrom: 'latsol' })
  expect(afterSave.srs.items[firstWordId].due).toBeLessThanOrEqual(Date.now())
  const active = activeSrs(course, afterSave.progress, afterSave.srs.items, afterSave.srs.words)
  expect(active[firstWordId]?.savedFrom).toBe('latsol')

  // Maju sampai soal dengan secondWordId yang sudah ada di srs.words.
  for (let i = 0; i < secondIdx; i += 1) {
    if (i > 0) await choices(page).nth(set0[i]!.answer).click()
    await page.getByRole('button', { name: 'Lanjut', exact: true }).click()
  }
  await choices(page).nth(set0[secondIdx]!.answer).click()
  const alreadyButton = page.getByRole('button', { name: 'Sudah di ulangan', exact: true })
  await expect(alreadyButton).toBeVisible()
  await expect(alreadyButton).toBeDisabled()
  const afterSecond = await page.evaluate(() => JSON.parse(localStorage.getItem('atum:v1')!))
  expect(afterSecond.srs.words[secondWordId]).toEqual(existingRecord)
  expect(afterSecond.srs.items[secondWordId]).toBeUndefined()

  // Soal non-kosakata (tatabahasa): tombol Simpan ke ulangan tidak ditampilkan.
  await page.goto('/ujian/latsol/n3/tatabahasa')
  await choices(page).first().click()
  await expect(
    page.getByRole('button', { name: /Simpan ke ulangan|Sudah di ulangan/ }),
  ).toHaveCount(0)

  // Mode bahasa Inggris: label berubah ke "Already in review" dan "Save to review" -> "Saved to review".
  await page.evaluate(() => localStorage.setItem('atum:lang', 'en'))
  await page.goto('/ujian/latsol/n3/kosakata')
  await choices(page).nth(set0[0]!.answer).click()
  await expect(page.getByRole('button', { name: 'Already in review', exact: true })).toBeDisabled()
  for (let i = 0; i < thirdIdx; i += 1) {
    if (i > 0) await choices(page).nth(set0[i]!.answer).click()
    await page.getByRole('button', { name: 'Continue', exact: true }).click()
  }
  await choices(page).nth(set0[thirdIdx]!.answer).click()
  const enSave = page.getByRole('button', { name: 'Save to review', exact: true })
  await expect(enSave).toBeVisible()
  await enSave.click()
  await expect(page.getByRole('button', { name: 'Saved to review', exact: true })).toBeDisabled()
  const afterEn = await page.evaluate(() => JSON.parse(localStorage.getItem('atum:v1')!))
  expect(afterEn.srs.items[thirdWordId]).toMatchObject({ lvl: 1, savedFrom: 'latsol' })
})

test('latsol: kata pertama yang disimpan di akun baru langsung bisa diulang di /ulangan', async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.setViewportSize({ width: 375, height: 660 })
  const state = accountState('new')
  const seed = latsolSeed('N3', 'kosakata', String(state.user!.createdAt))
  const set0 = latsolSet(latsolN3.pools.kosakata, 0, seed)
  const first = latsolSrsWord(set0[0]!.id)
  const firstWordId = first.id

  await seedAccount(page, state)
  await page.goto('/ujian/latsol/n3/kosakata')

  // Jawab 1 soal lalu simpan kata pertamanya ke ulangan pada akun kosong (tanpa kosakata lain).
  await choices(page).nth(set0[0]!.answer).click()
  await page.getByRole('button', { name: 'Simpan ke ulangan', exact: true }).click()
  await expect(
    page.getByRole('button', { name: 'Tersimpan di ulangan', exact: true }),
  ).toBeDisabled()

  // Buka /ulangan: tombol Mulai ulangan tampil dan membuka sesi ulangan untuk kata tersimpan tersebut.
  await page.goto('/ulangan')
  await expect(page.getByText('1 item', { exact: true })).toBeVisible()
  const start = page.getByRole('button', { name: 'Mulai ulangan', exact: true })
  await expect(start).toBeVisible()
  await start.click()
  await expect(page).toHaveURL(/\/ulangan\/sesi$/)

  // Sesi menampilkan soal ketik L07 dengan arti kata yang disimpan dan menerima jawabannya.
  await expect(page.getByText(first.meaningId, { exact: true })).toBeVisible()
  await expectNoHorizontalScroll(page)
  const input = page.getByRole('textbox')
  await input.fill(first.jp)
  await page.getByRole('button', { name: 'Periksa', exact: true }).click()
  await page.getByRole('button', { name: 'Lanjut', exact: true }).click()

  // Ringkasan selesai tampil dan SRS kata tersimpan naik level serta dijadwalkan ulang.
  await expect(page.getByRole('heading', { name: 'Nilai sempurna!', exact: true })).toBeVisible()
  const afterReview = await page.evaluate(() => JSON.parse(localStorage.getItem('atum:v1')!))
  expect(afterReview.srs.items[firstWordId]).toMatchObject({
    lvl: 2,
    ok: 1,
    ng: 0,
    savedFrom: 'latsol',
  })
  expect(afterReview.srs.items[firstWordId].due).toBeGreaterThan(Date.now())

  // Kembali ke /ulangan melewati langkah ringkasan (bila ada langkah beruntun): tidak ada lagi ulangan jatuh tempo.
  for (let step = 0; step < 3 && !/\/ulangan$/.test(page.url()); step += 1) {
    await page.getByRole('button', { name: 'Lanjut', exact: true }).click()
  }
  await expect(page).toHaveURL(/\/ulangan$/)
  await expect(page.getByRole('button', { name: 'Mulai ulangan', exact: true })).toHaveCount(0)
})
