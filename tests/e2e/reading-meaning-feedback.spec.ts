import { expect, test, type Page } from './base.ts'
import { accountState, seedAccount } from './accounts.ts'
import { playUntil } from './helpers.ts'
import { readingWordMeaning } from '../../src/domain/exerciseDisplay.ts'
import { planKanaSession } from '../../src/domain/kanaSession.ts'
import type { ChoiceQuestionL01, Item, KanaTable } from '../../src/domain/content.ts'
import kanaJson from '../../content/kana.json' with { type: 'json' }
import itemsJson from '../../content/items.json' with { type: 'json' }

const kanaTable = kanaJson as unknown as KanaTable
const kanaDict = Object.fromEntries(
  (itemsJson as Item[]).filter((item) => item.type === 'kana').map((item) => [item.id, item]),
)
const singleKanaSet = new Set(Object.values(kanaDict).map((item) => item.jp))

test('readingWordMeaning mengambil arti kata L01 sesuai bahasa dan kosong untuk huruf tunggal atau kata tanpa arti', () => {
  const wordQ: ChoiceQuestionL01 = {
    id: 'w1',
    type: 'L01',
    prompt: { jp: 'あお' },
    meaning: 'biru',
    choices: ['ao', 'aka', 'ie'],
    answer: 'ao',
    items: ['kana:hira:a', 'kana:hira:o'],
  }
  expect(readingWordMeaning(wordQ, {}, (text) => singleKanaSet.has(text))).toEqual({
    word: 'あお',
    meaning: 'biru',
  })

  // Huruf tunggal tidak menampilkan arti kata.
  const letterQ: ChoiceQuestionL01 = {
    id: 'k1',
    type: 'L01',
    prompt: { jp: 'あ' },
    meaning: 'seharusnya diabaikan',
    choices: ['a', 'i', 'u', 'e'],
    answer: 'a',
    items: ['kana:hira:a'],
  }
  expect(readingWordMeaning(letterQ, {}, (text) => singleKanaSet.has(text))).toBeNull()

  // Kata tanpa arti di question maupun kamus tidak mengarang arti.
  const missingQ: ChoiceQuestionL01 = {
    id: 'w2',
    type: 'L01',
    prompt: { jp: 'あいう' },
    choices: ['aiu', 'ao', 'ie'],
    answer: 'aiu',
    items: ['kana:hira:a'],
  }
  expect(readingWordMeaning(missingQ, {}, (text) => singleKanaSet.has(text))).toBeNull()

  // Fallback kamus vocab bila question.meaning tidak diisi.
  const vocabItems: Record<string, Item> = {
    'vocab:kasa': {
      id: 'vocab:kasa',
      type: 'vocab',
      jp: 'かさ',
      audioText: 'かさ',
      meaning: 'payung',
    },
  }
  const fallbackQ: ChoiceQuestionL01 = {
    id: 'w3',
    type: 'L01',
    prompt: { jp: 'かさ' },
    choices: ['kasa', 'saka', 'isu'],
    answer: 'kasa',
    items: [],
  }
  expect(readingWordMeaning(fallbackQ, vocabItems, (text) => singleKanaSet.has(text))).toEqual({
    word: 'かさ',
    meaning: 'payung',
  })

  // Arti panjang diringkas ke arti pertama sebelum koma dan tanpa keterangan dalam kurung di akhir.
  const longCases: readonly [string, string, string][] = [
    ['だんだん', 'makin lama makin, sedikit demi sedikit', 'makin lama makin'],
    ['いじんかん', 'rumah orang asing zaman dulu (Kitano)', 'rumah orang asing zaman dulu'],
    ['もみじまんじゅう', 'momiji manju (kue isi kacang merah)', 'momiji manju'],
    ['いやがります', '(orang lain) tidak mau, tidak suka', '(orang lain) tidak mau'],
    ['かざみどり', 'penunjuk arah angin berbentuk ayam', 'penunjuk arah angin berbentuk ayam'],
    ['てすと', '(keterangan saja)', '(keterangan saja)'],
    ['てすと2', 'arti utama (catatan, tambahan)', 'arti utama'],
    ['いじんかん', 'old foreign residence (Kitano)', 'old foreign residence'],
  ]
  for (const [jp, raw, expected] of longCases) {
    const q: ChoiceQuestionL01 = {
      id: `long-${jp}`,
      type: 'L01',
      prompt: { jp },
      meaning: raw,
      choices: ['a', 'b', 'c'],
      answer: 'a',
      items: [],
    }
    expect(
      readingWordMeaning(q, {}, (text) => singleKanaSet.has(text)),
      raw,
    ).toEqual({
      word: jp,
      meaning: expected,
    })
  }

  // Sesi kana (ID dan EN) menyertakan meaning pada soal baca kata, bukan pada huruf tunggal.
  const learnedTwoRows = Object.fromEntries(
    kanaTable.hira.gojuon
      .slice(0, 2)
      .flat()
      .filter((cell): cell is NonNullable<typeof cell> => Boolean(cell))
      .map((cell) => [cell.id, { lvl: 2, due: 0, ok: 3, ng: 0, last: 1 }]),
  )
  for (const locale of ['id', 'en'] as const) {
    const plan = planKanaSession(
      'practice',
      kanaTable,
      'hira',
      learnedTwoRows,
      kanaDict,
      undefined,
      false,
      locale,
    )
    const wordQuestions = plan.questions.filter(
      (q): q is ChoiceQuestionL01 => q.type === 'L01' && !singleKanaSet.has(q.prompt.jp),
    )
    const letterQuestions = plan.questions.filter(
      (q): q is ChoiceQuestionL01 => q.type === 'L01' && singleKanaSet.has(q.prompt.jp),
    )
    expect(wordQuestions.length).toBeGreaterThan(0)
    for (const q of wordQuestions) {
      expect(q.meaning?.trim().length).toBeGreaterThan(0)
    }
    for (const q of letterQuestions) {
      expect(q.meaning).toBeUndefined()
    }
  }
})

async function measureShot(page: Page, url: string) {
  await page.goto(url)
  await page.locator('[data-shot]').waitFor()
  await page.evaluate(() => document.fonts.ready)
  await page.evaluate(() =>
    Promise.all(document.getAnimations().map((animation) => animation.finished)),
  )
  return page.evaluate(() => {
    const screen = document.querySelector<HTMLElement>('[data-shot]')!
    const choices = [...screen.querySelectorAll<HTMLElement>('[role="group"] button')].map((el) => {
      const r = el.getBoundingClientRect()
      return { y: Math.round(r.y), bottom: Math.round(r.bottom) }
    })
    const feedback = screen.querySelector<HTMLElement>('section[class*="feedback"]')
    const meaning = screen.querySelector<HTMLElement>('[data-feedback-meaning]')
    const meaningJp = meaning?.querySelector<HTMLElement>('[lang="ja"]') ?? null
    const meaningLines = (() => {
      if (!meaning) return 0
      const lineHeight = parseFloat(getComputedStyle(meaning).lineHeight) || 20
      return Math.max(1, Math.round(meaning.getBoundingClientRect().height / lineHeight))
    })()
    return {
      scrollHeight: document.documentElement.scrollHeight,
      innerHeight: window.innerHeight,
      scrollWidth: document.documentElement.scrollWidth,
      innerWidth: window.innerWidth,
      choices,
      feedbackY: feedback ? Math.round(feedback.getBoundingClientRect().y) : null,
      feedbackBottom: feedback ? Math.round(feedback.getBoundingClientRect().bottom) : null,
      hasAnswerCard: Boolean(feedback?.querySelector('[class*="fbAnswer"]')),
      meaningText: meaning?.textContent?.trim() ?? null,
      meaningLines,
      meaningFontSize: meaning ? getComputedStyle(meaning).fontSize : null,
      meaningJpFontSize: meaningJp ? getComputedStyle(meaningJp).fontSize : null,
      meaningScrollWidth: meaning ? meaning.scrollWidth : 0,
      meaningClientWidth: meaning ? meaning.clientWidth : 0,
      meaningOverflow: meaning ? getComputedStyle(meaning).textOverflow : null,
      meaningBottom: meaning ? Math.round(meaning.getBoundingClientRect().bottom) : null,
    }
  })
}

for (const lang of ['id', 'en'] as const) {
  for (const viewport of [
    { width: 375, height: 660 },
    { width: 360, height: 640 },
  ] as const) {
    test(`soal baca kata L01 menampilkan arti di umpan balik benar dan salah tanpa geser atau gulir (${viewport.width}x${viewport.height}, ${lang})`, async ({
      page,
    }) => {
      await page.setViewportSize(viewport)
      await page.emulateMedia({ reducedMotion: 'reduce' })
      await page.addInitScript((value) => {
        localStorage.setItem('atum:lang', value)
        Math.random = () => 0.42
      }, lang)

      const meaning = lang === 'en' ? 'blue' : 'biru'
      const base = `/_soal?type=L01&word=${encodeURIComponent('あお')}&answer=ao&wrong=aka&wrong=ie&meaning=${encodeURIComponent(meaning)}&romaji=0`

      const idle = await measureShot(page, `${base}&state=idle`)
      const right = await measureShot(page, `${base}&state=right`)
      const wrong = await measureShot(page, `${base}&state=wrong`)

      for (const [label, snap] of [
        ['idle', idle],
        ['right', right],
        ['wrong', wrong],
      ] as const) {
        expect(snap.scrollWidth, `${label} scrollWidth`).toBeLessThanOrEqual(snap.innerWidth)
        expect(snap.scrollHeight, `${label} scrollHeight`).toBeLessThanOrEqual(snap.innerHeight)
      }

      for (const [label, snap] of [
        ['right', right],
        ['wrong', wrong],
      ] as const) {
        expect(snap.meaningText, `${label} arti kata`).toBe(`あお → ${meaning}`)
        expect(snap.meaningFontSize, `${label} arti --type-caption`).toBe('14px')
        expect(snap.meaningJpFontSize, `${label} kata Jepang --jp-xs`).toBe('16px')
        expect(snap.hasAnswerCard, `${label} tanpa fbAnswer`).toBe(false)
        expect(snap.meaningLines, `${label} maksimal 2 baris`).toBeLessThanOrEqual(2)
        expect(snap.meaningScrollWidth, `${label} tidak terpotong samping`).toBeLessThanOrEqual(
          snap.meaningClientWidth,
        )
        expect(snap.meaningOverflow, `${label} tanpa elipsis`).not.toBe('ellipsis')
        expect(snap.meaningBottom!, `${label} di dalam lembar`).toBeLessThanOrEqual(
          snap.feedbackBottom!,
        )
        const lastChoiceBottom = Math.max(...snap.choices.map((c) => c.bottom))
        expect(snap.feedbackY!, `${label} tidak menutupi pilihan`).toBeGreaterThanOrEqual(
          lastChoiceBottom - 1,
        )
        for (let i = 0; i < idle.choices.length; i += 1) {
          expect(Math.abs(snap.choices[i]!.y - idle.choices[i]!.y)).toBeLessThanOrEqual(1)
        }
      }
    })
  }
}

const LONG_DICTIONARY_CASES = [
  {
    lang: 'id' as const,
    word: 'だんだん',
    answer: 'dandan',
    wrong: ['kantan', 'sanzan'],
    rawMeaning: 'makin lama makin, sedikit demi sedikit',
    expected: 'だんだん → makin lama makin',
  },
  {
    lang: 'en' as const,
    word: 'だんだん',
    answer: 'dandan',
    wrong: ['kantan', 'sanzan'],
    rawMeaning: 'gradually',
    expected: 'だんだん → gradually',
  },
  {
    lang: 'id' as const,
    word: 'かざみどり',
    answer: 'kazamidori',
    wrong: ['kazarimono', 'kazegusuri'],
    rawMeaning: 'penunjuk arah angin berbentuk ayam',
    expected: 'かざみどり → penunjuk arah angin berbentuk ayam',
  },
  {
    lang: 'id' as const,
    word: 'いじんかん',
    answer: 'ijinkan',
    wrong: ['ichiban', 'ijimeru'],
    rawMeaning: 'rumah orang asing zaman dulu (Kitano)',
    expected: 'いじんかん → rumah orang asing zaman dulu',
  },
  {
    lang: 'en' as const,
    word: 'おすそわけ',
    answer: 'osusowake',
    wrong: ['otoshidama', 'otsukaresama'],
    rawMeaning: 'sharing (a gift) with others',
    expected: 'おすそわけ → sharing (a gift) with others',
  },
] as const

for (const sample of LONG_DICTIONARY_CASES) {
  for (const viewport of [
    { width: 375, height: 660 },
    { width: 360, height: 640 },
  ] as const) {
    test(`arti panjang kamus (${sample.word}, ${sample.lang}) muat tanpa elipsis atau gulir di ${viewport.width}x${viewport.height}`, async ({
      page,
    }) => {
      await page.setViewportSize(viewport)
      await page.emulateMedia({ reducedMotion: 'reduce' })
      await page.addInitScript((value) => {
        localStorage.setItem('atum:lang', value)
        Math.random = () => 0.42
      }, sample.lang)

      const q = new URLSearchParams({
        type: 'L01',
        word: sample.word,
        answer: sample.answer,
        meaning: sample.rawMeaning,
        romaji: '0',
      })
      for (const w of sample.wrong) q.append('wrong', w)

      const idle = await measureShot(page, `/_soal?${q}&state=idle`)
      const right = await measureShot(page, `/_soal?${q}&state=right`)
      const wrong = await measureShot(page, `/_soal?${q}&state=wrong`)

      for (const [label, snap] of [
        ['idle', idle],
        ['right', right],
        ['wrong', wrong],
      ] as const) {
        expect(snap.scrollWidth, `${label} scrollWidth`).toBeLessThanOrEqual(snap.innerWidth)
        expect(snap.scrollHeight, `${label} scrollHeight`).toBeLessThanOrEqual(snap.innerHeight)
      }

      for (const [label, snap] of [
        ['right', right],
        ['wrong', wrong],
      ] as const) {
        expect(snap.meaningText, `${label} teks penuh`).toBe(sample.expected)
        expect(snap.meaningFontSize, `${label} arti --type-caption`).toBe('14px')
        expect(snap.meaningJpFontSize, `${label} kata Jepang --jp-xs`).toBe('16px')
        expect(snap.hasAnswerCard, `${label} tanpa fbAnswer`).toBe(false)
        expect(snap.meaningLines, `${label} maksimal 2 baris`).toBeLessThanOrEqual(2)
        expect(snap.meaningScrollWidth, `${label} tidak terpotong samping`).toBeLessThanOrEqual(
          snap.meaningClientWidth,
        )
        expect(snap.meaningOverflow, `${label} tanpa elipsis`).not.toBe('ellipsis')
        expect(snap.meaningBottom!, `${label} di dalam lembar`).toBeLessThanOrEqual(
          snap.feedbackBottom!,
        )
        const lastChoiceBottom = Math.max(...snap.choices.map((c) => c.bottom))
        expect(snap.feedbackY!, `${label} tidak menutupi pilihan`).toBeGreaterThanOrEqual(
          lastChoiceBottom - 1,
        )
        for (let i = 0; i < idle.choices.length; i += 1) {
          expect(Math.abs(snap.choices[i]!.y - idle.choices[i]!.y)).toBeLessThanOrEqual(1)
        }
      }
    })
  }
}

test('sesi latihan Kana nyata menampilkan arti kata saat soal Baca kata ini dijawab benar maupun salah', async ({
  page,
}) => {
  await page.setViewportSize({ width: 375, height: 660 })
  await page.emulateMedia({ reducedMotion: 'reduce' })
  const state = accountState('new')
  // Pelajari 2 baris Hiragana (あいうえお + かきくけこ) agar soal baca kata pendek (seperti あお/あか/えき) pasti muncul.
  for (const cell of kanaTable.hira.gojuon.slice(0, 2).flat()) {
    if (cell) state.srs.items[cell.id] = { lvl: 2, due: 0, ok: 3, ng: 0, last: Date.now() }
  }
  await seedAccount(page, state)

  await page.goto('/latihan-kana/hira')
  await playUntil(page, /Baca kata ini/)
  const firstChoice = page.locator('[role="group"] button').first()
  await firstChoice.click()
  await page.getByRole('button', { name: 'Periksa', exact: true }).click()
  const meaning = page.locator('[data-feedback-meaning]')
  await expect(meaning).toBeVisible()
  const text = (await meaning.textContent())?.trim() ?? ''
  expect(text).toMatch(/^.+ → .+$/)
})
