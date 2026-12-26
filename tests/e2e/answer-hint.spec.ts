import { readFileSync } from 'node:fs'
import { expect, test, type Page } from './base.ts'
import { accountState, seedAccount } from './accounts.ts'
import { choiceReason, orderHint, typedHint } from '../../src/domain/answerHint.ts'
import { emptyProgress } from '../../src/domain/progressModel.ts'
import { migrate } from '../../src/services/local/store.ts'

type Row = { on: string; given?: string; id: string; en: string }
const slips = JSON.parse(
  readFileSync(new URL('../../content/pattern-slips.json', import.meta.url), 'utf8'),
) as Record<string, Row[]>

const spans = (text: string, marked: ReadonlySet<number>) =>
  [...text].filter((_, at) => marked.has(at)).join('')
const kana = (...words: string[]) => words.map((text) => ({ text, kana: text }))

test('soal susun: salah pola diberi alasan, salah kata hanya ditandai', () => {
  const animal = orderHint([['ねこ', 'が', 'います']], ['ねこ', 'が', 'あります'], {
    paw: 9,
    key: 'iru',
  })
  expect(spans('ねこがいます', animal.marked)).toBe('います')
  expect(animal.reason?.id).toBe('Orang dan hewan pakai います.')

  const noun = orderHint([['魚', 'を', '食べます']], ['肉', 'を', '食べます'], {
    paw: 7,
    key: 'object',
  })
  expect(spans('魚を食べます', noun.marked)).toBe('魚')
  expect(noun.reason).toBeUndefined()

  // Semua kata benar tapi tertukar tempat: ditandai tanpa alasan.
  const moved = orderHint([['わたし', 'の', 'ほん', 'です']], ['ほん', 'の', 'わたし', 'です'], {
    paw: 2,
    key: 'relation',
  })
  expect(moved.marked.size).toBeGreaterThan(0)
  expect(moved.reason).toBeUndefined()

  // Susunan lain yang juga diterima: yang ditandai hanya kata yang memang salah, bukan urutannya.
  const other = orderHint(
    [
      ['きょう', '駅', 'に', '行きます'],
      ['駅', 'に', 'きょう', '行きます'],
    ],
    ['駅', 'を', 'きょう', '行きます'],
    { paw: 17, key: 'ni-iku' },
  )
  expect(spans('きょう駅に行きます', other.marked)).toBe('に')
  expect(other.reason?.id).toBe('Tempat tujuan pakai に.')
})

test('alasan melihat tulisan pengguna, bukan hanya jawaban benarnya', () => {
  const kono = (given: string) =>
    orderHint([['この', '本', 'です']], [given, '本', 'です'], { paw: 3, key: 'kono' }).reason?.id
  expect(kono('あの')).toBe('この: benda di dekatmu.')
  expect(kono('これ')).toBe('Di depan benda, pakai この.')
  expect(kono('コップ')).toBeUndefined()

  // Pola yang sama Paw 2, 3, dan 7: yang cocok dengan kalimatnya yang dipakai.
  const ask = { paw: 9, key: 'ask' }
  expect(choiceReason(['学生', 'です', 'か'], 'はい、学生です', ask)?.id).toBe(
    'Tambah か untuk bertanya.',
  )
  expect(choiceReason(['ますか'], 'ですか', ask, 'カレーを食べ')?.id).toBe(
    'Kata kerja pakai ますか.',
  )
  // Beda isi dengan akhiran yang sama tidak disalahkan ke akhirannya.
  expect(
    choiceReason(['コーヒー', 'を', '飲みます', 'か'], 'カレーを食べますか', ask),
  ).toBeUndefined()
})

test('soal ketik: partikel yang salah ditunjuk, kalimat yang terlalu jauh tidak', () => {
  const sentence = kana('ねこ', 'は', 'へや', 'に', 'います')
  const ref = { paw: 10, key: 'wa-ni' }
  const place = typedHint(sentence, 'ねこはへやでいます', ref)
  expect(spans('ねこはへやにいます', place!.marked)).toBe('に')
  expect(place!.reason?.id).toBe('Tempatnya ditandai に.')
  expect(typedHint(sentence, 'これはほんです', ref)).toBeUndefined()
  // Jam dan tempat tujuan sama-sama に: alasan tujuan hanya untuk に di depan kata kerja pergi.
  const trip = kana('ろくじ', 'に', 'いえ', 'に', 'かえります')
  const go = { paw: 17, key: 'ni-iku' }
  expect(typedHint(trip, 'ろくじでいえにかえります', go)!.reason).toBeUndefined()
  expect(typedHint(trip, 'ろくじにいえでかえります', go)!.reason?.id).toBe(
    'Tempat tujuan pakai に.',
  )
})

test('petunjuk hanya untuk pola yang ada, dengan penanda yang bisa dipakai semua browser', () => {
  for (const [id, rows] of Object.entries(slips)) {
    expect(Number(id.slice(4, 6)), id).toBeLessThanOrEqual(24)
    for (const { on, given, id: indonesian, en } of rows) {
      for (const source of [on, given ?? '']) {
        expect(source, id).not.toMatch(/\(\?<[=!]/)
        expect(() => new RegExp(source.replace(/^=./, ''), 'u'), id).not.toThrow()
      }
      for (const line of [indonesian, en]) expect(line, id).toMatch(/^[^.]+\.$/)
    }
  }
  expect(orderHint([['a', 'b']], ['a', 'c'], { paw: 25, key: 'ask' }).reason).toBeUndefined()
})

async function openPractice(page: Page, paw: string) {
  const state = migrate(accountState('new'))
  const progress = emptyProgress()
  for (let number = 1; number <= 24; number += 1)
    progress.lessons[`paw-${String(number).padStart(2, '0')}:palm`] = {
      completedAt: 1,
      bestAccuracy: 1,
      timesCompleted: 1,
      sessionsDone: 1,
      xpEarned: 10,
    }
  state.progress.lessons = { ...state.progress.lessons, ...progress.lessons }
  await seedAccount(page, state)
  await page.goto(`/ulangan/pola?paw=${paw}`)
  await expect(page.getByRole('progressbar')).toBeVisible()
}

for (const { width, height } of [
  { width: 360, height: 640 },
  { width: 1280, height: 800 },
])
  test(`semua alasan muat satu baris di lembar salah: ${width}`, async ({ page }) => {
    await page.setViewportSize({ width, height })
    // Paw 9 selalu punya soal pilih tempat alasannya tampil di samping kucing.
    await openPractice(page, 'paw-09')
    const reason = page.locator('[data-feedback-reason]')
    const check = page.getByRole('button', { name: 'Periksa', exact: true })
    for (let at = 0; at < 10; at += 1) {
      await expect(check).toBeVisible()
      const box = page.getByRole('textbox')
      const bank = page.getByRole('group', { name: 'Potongan kata' })
      const choices = page.getByRole('group', { name: 'Jawabanmu' }).getByRole('button')
      await expect(box.or(bank).or(choices.first()).first()).toBeVisible()
      const choice = !(await box.count()) && !(await bank.count())
      if (await box.count()) await box.fill('これは本です')
      else if (await bank.count()) await bank.getByRole('button').first().click()
      else await choices.nth(at % 3).click()
      await check.click()
      const next = page.getByRole('button', { name: /^(Lanjut|Selesai)/ })
      await expect(next).toBeVisible()
      if (choice && (await reason.count())) break
      await next.click()
      await expect(next).toHaveCount(0)
    }
    await expect(reason).toBeVisible()
    const lines = [
      ...new Set(Object.values(slips).flatMap((rows) => rows.flatMap((r) => [r.id, r.en]))),
    ]
    const tall = await reason.evaluate((element, texts) => {
      const single = element.getBoundingClientRect().height
      return texts.filter((text) => {
        element.innerHTML = text.replace(/([぀-ヿ一-龯ー]+)/g, '<span lang="ja">$1</span>')
        return element.getBoundingClientRect().height > single * 1.5
      })
    }, lines)
    expect(tall).toEqual([])
    const root = await page.evaluate(() => {
      const { scrollHeight, clientHeight, scrollWidth, clientWidth } = document.scrollingElement!
      return Math.max(scrollHeight - clientHeight, scrollWidth - clientWidth)
    })
    expect(root).toBeLessThanOrEqual(0)
  })
