import { expect, test } from './base.ts'
import { accountState, passedKana } from './accounts.ts'
import { fakeSupabase } from './fakeSupabase.ts'
import { play01, session01, step01, teach01 } from './paw01Play.ts'
import { pawWords } from '../../src/domain/paw01.ts'
import type {
  ChoiceQuestion,
  Item,
  KanaTable,
  MatchQuestion,
  OrderQuestion,
  TypeQuestion,
} from '../../src/domain/content.ts'
import {
  resolveChoiceAutoAudio,
  resolveChoiceClickAudio,
  resolveOrderAutoAudio,
  resolveTypeAutoAudio,
  shouldSpeakMatchTile,
  speaksChoices,
} from '../../src/domain/exerciseAudio.ts'
import { MATCH_PAIRS, pickMatchItems } from '../../src/domain/matchPairs.ts'
import { drillQuestion } from '../../src/domain/pawDrill.ts'
import { buildPractice } from '../../src/domain/practice.ts'
import { planWordSession } from '../../src/domain/wordSession.ts'
import { kanaLearnQuestions, planKanaSession } from '../../src/domain/kanaSession.ts'
import { planKanjiSession } from '../../src/domain/kanjiSession.ts'
import itemsJson from '../../content/items.json' with { type: 'json' }
import kanaJson from '../../content/kana.json' with { type: 'json' }
import type { SrsItem } from '../../src/domain/srs.ts'

const allItems = itemsJson as unknown as Item[]
const dictionary = Object.fromEntries(allItems.map((item) => [item.id, item]))
const kanaTable = kanaJson as unknown as KanaTable
const kanaSet = new Set(allItems.filter((item) => item.type === 'kana').map((item) => item.jp))
const isKanaText = (text: string) => kanaSet.has(text)

const srsOf = (ids: string[]): Record<string, SrsItem> =>
  Object.fromEntries(ids.map((id) => [id, { lvl: 1, due: 0, ok: 1, ng: 0, last: 1 }]))

const matchRounds = <T extends { type: string }>(questions: T[]): MatchQuestion[] =>
  questions.filter((q): q is T & MatchQuestion => q.type === 'L05')

test('L05 Match the pairs: tepat 5 pasang bila pool >= 5, dan tanpa duplikasi saat pool < 5', () => {
  const mkWord = (index: number): Item => ({
    id: `vocab:w${index}`,
    type: 'vocab',
    jp: `ことば${index}`,
    kana: `ことば${index}`,
    audioText: `ことば${index}`,
    meaning: `arti ${index}`,
    emoji: `🔹${index}`,
  })

  // Helper pickMatchItems
  const seven = Array.from({ length: 7 }, (_, i) => mkWord(i + 1))
  const picked5 = pickMatchItems(seven.slice(0, 3), seven, (w) => ({
    id: w.id,
    left: w.jp,
    right: w.meaning ?? '',
  }))
  expect(picked5).toHaveLength(MATCH_PAIRS)
  expect(new Set(picked5.map((w) => w.id)).size).toBe(MATCH_PAIRS)

  const three = seven.slice(0, 3)
  const picked3 = pickMatchItems(three, three, (w) => ({
    id: w.id,
    left: w.jp,
    right: w.meaning ?? '',
  }))
  expect(picked3).toHaveLength(3)
  expect(new Set(picked3.map((w) => w.id)).size).toBe(3)

  // practice.ts: 8 kata unik (pool >= 5, sisa ronde kedua 3 kata) -> semua ronde tepat 5 pasang
  const eightWords = Array.from({ length: 8 }, (_, i) => mkWord(i + 1))
  const eightDict = Object.fromEntries(eightWords.map((w) => [w.id, w]))
  const eightSrs = srsOf(eightWords.map((w) => w.id))
  const practicePairs = buildPractice('pairs', eightSrs, eightDict, 1)
  expect(practicePairs.length).toBeGreaterThanOrEqual(2)
  for (const round of matchRounds(practicePairs)) {
    expect(round.pairs).toHaveLength(MATCH_PAIRS)
    expect(new Set(round.items).size).toBe(MATCH_PAIRS)
  }

  // wordSession.ts: mode learn & practice dengan >= 5 kata -> tepat 5 pasang
  const tenWords = Array.from({ length: 10 }, (_, i) => mkWord(i + 1))
  const wordPractice = planWordSession(
    'practice',
    srsOf(tenWords.slice(0, 6).map((w) => w.id)),
    tenWords,
  )
  expect(matchRounds(wordPractice.questions)[0]!.pairs).toHaveLength(MATCH_PAIRS)

  const wordLearn = planWordSession('learn', srsOf(tenWords.slice(0, 4).map((w) => w.id)), tenWords)
  expect(matchRounds(wordLearn.questions)[0]!.pairs).toHaveLength(MATCH_PAIRS)

  // wordSession.ts: hanya 3 kata total -> 3 pasang tanpa duplikasi
  const wordLearnSmall = planWordSession('learn', {}, tenWords.slice(0, 3))
  expect(matchRounds(wordLearnSmall.questions)[0]!.pairs).toHaveLength(3)

  // kanaSession.ts: learn & practice dengan >= 5 kana -> tepat 5 pasang
  const hiraItems = allItems.filter((item) => item.id.startsWith('kana:hira:')).slice(0, 8)
  const kanaLearn = kanaLearnQuestions(hiraItems.slice(5, 7), hiraItems.slice(0, 5))
  expect(matchRounds(kanaLearn)[0]!.pairs).toHaveLength(MATCH_PAIRS)

  const kanaPractice = planKanaSession(
    'practice',
    kanaTable,
    'hira',
    srsOf(hiraItems.map((i) => i.id)),
    dictionary,
  )
  expect(matchRounds(kanaPractice.questions)[0]!.pairs).toHaveLength(MATCH_PAIRS)

  // kanjiSession.ts: learn & practice dengan >= 5 kanji -> tepat 5 pasang
  const kanjiItems = allItems.filter((item) => item.type === 'kanji').slice(0, 8)
  const kanjiLearn = planKanjiSession(
    'learn',
    srsOf(kanjiItems.slice(0, 5).map((i) => i.id)),
    dictionary,
  )
  expect(matchRounds(kanjiLearn.questions)[0]!.pairs).toHaveLength(MATCH_PAIRS)

  const kanjiPractice = planKanjiSession(
    'practice',
    srsOf(kanjiItems.slice(0, 6).map((i) => i.id)),
    dictionary,
  )
  expect(matchRounds(kanjiPractice.questions)[0]!.pairs).toHaveLength(MATCH_PAIRS)
})

test('Autoplay audio soal listening (L02, L10, L06, L07): patuh autoAudio dan tetap aktif di L02 bare/Paw', () => {
  const l02: ChoiceQuestion = {
    id: 'q-l02',
    type: 'L02',
    audioText: 'わたしはがくせいです',
    choices: ['わたしはがくせいです', 'わたしはせんせいです'],
    answer: 'わたしはがくせいです',
    items: ['vocab:gakusei'],
  }

  // L02 selalu autoplay saat autoAudio=true, termasuk pada mode no-hint (aidAudio=false)
  expect(
    resolveChoiceAutoAudio({
      question: l02,
      autoAudio: true,
      aidAudio: true,
      introducing: false,
      kanaDrill: false,
      letterAudio: false,
    }),
  ).toEqual({ text: 'わたしはがくせいです' })
  expect(
    resolveChoiceAutoAudio({
      question: l02,
      autoAudio: true,
      aidAudio: false,
      introducing: false,
      kanaDrill: false,
      letterAudio: false,
    }),
  ).toEqual({ text: 'わたしはがくせいです' })
  // Hormati autoAudio=false
  expect(
    resolveChoiceAutoAudio({
      question: l02,
      autoAudio: false,
      aidAudio: true,
      introducing: false,
      kanaDrill: false,
      letterAudio: false,
    }),
  ).toBeNull()

  // L02 dialog Paw dengan audioParts ketika gabungan tidak punya klip -> fallback ke part pertama
  const l02Dialog: ChoiceQuestion = {
    ...l02,
    id: 'q-dialog',
    audioText: 'わたしはがくせいです。わたしはせんせいじゃないです',
    audioParts: [
      { text: 'わたしはがくせいです', label: 'Pembicara 1' },
      { text: 'わたしはせんせいじゃないです', label: 'Pembicara 2' },
    ],
  }
  expect(
    resolveChoiceAutoAudio({
      question: l02Dialog,
      autoAudio: true,
      aidAudio: true,
      introducing: false,
      kanaDrill: false,
      letterAudio: false,
      hasVoice: (text) => !text.includes('。'),
    }),
  ).toEqual({ text: 'わたしはがくせいです' })

  // L10 kartu kata (bukan emoji) autoplay saat autoAudio & aidAudio aktif
  const l10Word: ChoiceQuestion = {
    id: 'q-l10',
    type: 'L10',
    face: 'word',
    choices: ['air', 'teh'],
    answer: 'air',
    items: ['vocab:mizu'],
  }
  expect(
    resolveChoiceAutoAudio({
      question: l10Word,
      autoAudio: true,
      aidAudio: true,
      introducing: false,
      kanaDrill: false,
      letterAudio: false,
      wordAudioText: 'みず',
    }),
  ).toEqual({ text: 'みず' })

  // L06 & L07 patuh autoAudio dan aidAudio
  const l06: OrderQuestion = {
    id: 'q-l06',
    type: 'L06',
    prompt: { jp: 'わたしはがくせいです' },
    tokens: ['Saya', 'mahasiswa'],
    items: ['vocab:gakusei'],
  }
  expect(resolveOrderAutoAudio({ question: l06, autoAudio: true, aidAudio: true })).toBe(
    'わたしはがくせいです',
  )
  expect(resolveOrderAutoAudio({ question: l06, autoAudio: false, aidAudio: true })).toBeNull()

  const l07: TypeQuestion = {
    id: 'q-l07',
    type: 'L07',
    prompt: { id: 'Tulis yang kamu dengar' },
    audioText: 'こんにちは',
    accept: ['こんにちは'],
    items: ['vocab:konnichiwa'],
  }
  expect(resolveTypeAutoAudio({ question: l07, autoAudio: true, aidAudio: true })).toBe(
    'こんにちは',
  )
  expect(resolveTypeAutoAudio({ question: l07, autoAudio: false, aidAudio: true })).toBeNull()
})

test('Audio klik pilihan bahasa Jepang: normal vs no-hint, tes JLPT, L02, dan non-Jepang', () => {
  const l04Jp: ChoiceQuestion = {
    id: 'q-l04',
    type: 'L04',
    prompt: { id: 'air' },
    choices: ['みず', 'おちゃ', 'コーヒー'],
    answer: 'みず',
    items: ['vocab:mizu'],
  }
  const l03Id: ChoiceQuestion = {
    id: 'q-l03',
    type: 'L03',
    prompt: { jp: 'みず' },
    choices: ['air', 'teh', 'kopi'],
    answer: 'air',
    items: ['vocab:mizu'],
  }
  const l02Jp: ChoiceQuestion = {
    id: 'q-l02',
    type: 'L02',
    audioText: 'みず',
    choices: ['みず', 'おちゃ', 'コーヒー'],
    answer: 'みず',
    items: ['vocab:mizu'],
  }

  // Normal: klik pilihan bahasa Jepang memutar suara
  expect(
    resolveChoiceClickAudio({
      question: l04Jp,
      choice: 'みず',
      aidAudio: true,
      muteChoiceAudio: false,
      isKanaText,
    }),
  ).toEqual({ text: 'みず' })

  // Pilihan non-Jepang (Indonesia/Inggris): TIDAK memutar suara
  expect(
    resolveChoiceClickAudio({
      question: l03Id,
      choice: 'air',
      aidAudio: true,
      muteChoiceAudio: false,
      isKanaText,
    }),
  ).toBeNull()

  // Pengecualian 1: soal tanpa bantuan / no-hint (NO_AID -> aidAudio: false): diam
  expect(
    resolveChoiceClickAudio({
      question: l04Jp,
      choice: 'みず',
      aidAudio: false,
      muteChoiceAudio: false,
      isKanaText,
    }),
  ).toBeNull()

  // Pengecualian 2: Tes JLPT (muteChoiceAudio: true): diam
  expect(
    resolveChoiceClickAudio({
      question: l04Jp,
      choice: 'みず',
      aidAudio: true,
      muteChoiceAudio: true,
      isKanaText,
    }),
  ).toBeNull()

  // Pengecualian 3: soal listening L02: diam agar tidak membocorkan jawaban
  expect(
    resolveChoiceClickAudio({
      question: l02Jp,
      choice: 'みず',
      aidAudio: true,
      muteChoiceAudio: false,
      isKanaText,
    }),
  ).toBeNull()

  // MatchExercise (L05): sisi kiri Jepang berbunyi saat normal, diam saat no-hint / JLPT / sisi kanan
  const matchQ: MatchQuestion = {
    id: 'q-l05',
    type: 'L05',
    pairs: [
      ['みず', 'air'],
      ['おちゃ', 'teh'],
      ['ほん', 'buku'],
      ['ねこ', 'kucing'],
      ['いぬ', 'anjing'],
    ],
    items: ['vocab:mizu', 'vocab:ocha', 'vocab:hon', 'vocab:neko', 'vocab:inu'],
  }
  expect(
    shouldSpeakMatchTile({
      question: matchQ,
      side: 'left',
      text: 'みず',
      matched: false,
      aidAudio: true,
      muteChoiceAudio: false,
    }),
  ).toEqual({ text: 'みず' })
  expect(
    shouldSpeakMatchTile({
      question: matchQ,
      side: 'right',
      text: 'air',
      matched: false,
      aidAudio: true,
      muteChoiceAudio: false,
    }),
  ).toBeNull()
  expect(
    shouldSpeakMatchTile({
      question: matchQ,
      side: 'left',
      text: 'みず',
      matched: false,
      aidAudio: false,
      muteChoiceAudio: false,
    }),
  ).toBeNull()
  expect(
    shouldSpeakMatchTile({
      question: matchQ,
      side: 'left',
      text: 'みず',
      matched: false,
      aidAudio: true,
      muteChoiceAudio: true,
    }),
  ).toBeNull()
})

// Pedoman G47: soal isian yang menutup bagian pola (にたいして, ばかり) tidak punya klip untuk potongannya, jadi diam
// saat diketuk dan tidak masuk daftar teks yang diputar (scripts/voice). Soal isian partikel tetap berbunyi.
test('Soal isian L09: pilihan partikel berbunyi, pilihan potongan pola diam', () => {
  const fill = (choices: string[]): ChoiceQuestion => ({
    id: 'q-l09',
    type: 'L09',
    prompt: { before: 'おおさかに引っ越した', after: 'です', id: 'Saya baru pindah ke Osaka.' },
    choices,
    answer: choices[0]!,
    items: [],
  })
  const click = (question: ChoiceQuestion, choice: string) =>
    resolveChoiceClickAudio({
      question,
      choice,
      aidAudio: true,
      muteChoiceAudio: false,
      isKanaText,
    })

  const particles = fill(['に', 'は', 'も'])
  expect(speaksChoices(particles)).toBe(true)
  expect(click(particles, 'に')).toEqual({ text: 'に' })
  const longParticles = fill(['から', 'は', 'まで'])
  expect(speaksChoices(longParticles)).toBe(true)
  expect(click(longParticles, 'から')).toEqual({ text: 'から' })

  const chunks = fill(['ばかり', 'とたん', 'うえで'])
  expect(speaksChoices(chunks)).toBe(false)
  for (const choice of chunks.choices) expect(click(chunks, choice)).toBeNull()
  // Satu pilihan potongan saja sudah membuat soalnya diam, supaya jawabannya tidak bocor lewat bunyi.
  const mixed = fill(['にたいして', 'に', 'は'])
  expect(speaksChoices(mixed)).toBe(false)
  expect(click(mixed, 'に')).toBeNull()

  // Jenis soal lain tidak berubah.
  const l04: ChoiceQuestion = {
    id: 'q-l04',
    type: 'L04',
    prompt: { id: 'air' },
    choices: ['ばかり', 'とたん', 'うえで'],
    answer: 'ばかり',
    items: [],
  }
  expect(speaksChoices(l04)).toBe(true)
})

test('Sesi Paw: drill L03 punya audio (bukan showAudio: false) dan patuh bare/NO_AID', () => {
  const pawL03 = drillQuestion(
    {
      key: 'paw-l03-test',
      kind: 'drill',
      type: 'L03',
      words: ['watashi', 'student'],
      jp: 'わたしはがくせいです',
      choices: [
        { id: 'Saya adalah mahasiswa.', en: 'I am a college student.' },
        { id: 'Saya adalah guru.', en: 'I am a teacher.' },
      ],
      answer: 0,
    },
    (text) => text.id,
    ['vocab:watashi', 'vocab:gakusei'],
    1,
  )
  expect(pawL03.type).toBe('L03')
  if (pawL03.type !== 'L03') throw new Error('expected L03')
  expect(pawL03.showAudio).not.toBe(false)

  // Autoplay aktif saat normal (aidAudio=true, autoAudio=true)
  expect(
    resolveChoiceAutoAudio({
      question: pawL03,
      autoAudio: true,
      aidAudio: true,
      introducing: false,
      kanaDrill: false,
      letterAudio: false,
      meaningAudio: pawL03.prompt.jp,
    }),
  ).toEqual({ text: 'わたしはがくせいです' })

  // Tetap diam saat mode no-hint / bare (aidAudio=false)
  expect(
    resolveChoiceAutoAudio({
      question: { ...pawL03, bare: true },
      autoAudio: true,
      aidAudio: false,
      introducing: false,
      kanaDrill: false,
      letterAudio: false,
      meaningAudio: pawL03.prompt.jp,
    }),
  ).toBeNull()
})

test('kanji mirip: suara otomatis kata pembawa memakai kata utuh, bukan teks berkotak', () => {
  expect(
    resolveChoiceAutoAudio({
      question: {
        id: 'mirip-1',
        type: 'L04',
        prompt: { id: 'besar', jp: '□きい', audioText: 'おおきい' },
        choices: ['大', '犬', '太'],
        answer: '大',
        items: ['kanji:大'],
      },
      autoAudio: true,
      aidAudio: true,
      introducing: false,
      kanaDrill: false,
      letterAudio: false,
    }),
  ).toEqual({ text: 'おおきい' })
})

test('Mobile 390x844 Paw 01: posisi judul & kartu soal tidak nge-jump (<= 1px) saat feedback benar/salah muncul, termasuk L05 Match', async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await page.emulateMedia({ reducedMotion: 'reduce' })

  const profile = {
    id: '22222222-2222-4222-8222-222222222221',
    email: 'nojump@example.com',
    password: 'kata-sandi-uji',
    provider: 'email' as const,
    name: 'Ayu',
  }
  const server = await fakeSupabase(page, [profile])
  const state = accountState('migrated')
  const user = state.user!
  server.seed('profiles', {
    id: profile.id,
    display_name: profile.name,
    provider: profile.provider,
    content_version: user.contentVersion,
    created_at: new Date(user.createdAt).toISOString(),
    onboarding: user.onboarding,
    settings: { ...user.settings, romaji: 'always', furigana: 'always', sfx: false },
    stats: user.stats,
    history: {},
    badges: {},
  })
  server.seed('progress', {
    user_id: profile.id,
    lessons: {},
    units: state.progress.units,
    placement: { kana: passedKana() },
    guest_lesson_used: false,
  })
  server.seed('srs', { user_id: profile.id, items: state.srs.items })

  await page.goto(
    `http://localhost:5198/masuk?mode=masuk&dari=${encodeURIComponent('/pelajaran/paw-01')}`,
  )
  await page.getByLabel('Email').fill(profile.email)
  await page.getByLabel('Kata sandi', { exact: true }).fill(profile.password)
  await page.locator('form').getByRole('button', { name: 'Masuk', exact: true }).click()
  await expect(page).toHaveURL('http://localhost:5198/pelajaran/paw-01')

  // Lewati kelompok kartu pertama sesi 1 (kartu kata berseling, G7).
  await teach01(page, 'one', 0)

  // 1. Soal pilihan pertama sesi (soal pengenalan kata): uji feedback SALAH -> 0px jump; soal salah lanjut dan diulang di akhir sesi
  const order = session01('one', 0).exercises
  const readQ = step01('one').exercises.find((e) => e.key === order[0])!
  if (readQ.kind !== 'drill') throw new Error('expected drill')
  const answer = readQ.choices![readQ.answer ?? 0]!
  const correctRead = typeof answer === 'string' ? answer : answer.id
  const title = page.locator('h1').first()
  await expect(title).toBeVisible()
  const readYBeforeWrong = (await title.boundingBox())!.y

  // Pilih jawaban salah
  const choiceButtons = page.getByRole('group', { name: 'Jawabanmu' }).getByRole('button')
  const wrongChoice = choiceButtons.filter({ hasNotText: correctRead }).first()
  await wrongChoice.click()
  await page.getByRole('button', { name: 'Periksa', exact: true }).click()
  await expect(page.getByRole('button', { name: 'Lanjut', exact: true })).toBeVisible()
  await expect(page.getByRole('button', { name: 'Coba lagi', exact: true })).toHaveCount(0)
  const readYAfterWrong = (await title.boundingBox())!.y
  expect(Math.abs(readYAfterWrong - readYBeforeWrong)).toBeLessThanOrEqual(1)

  // Pastikan tidak ada pill kotak kombo yang numpuk di atas progress bar
  await expect(page.getByText(/^(?:Kombo|Combo) x\d+$/)).toHaveCount(0)

  // Jawab benar soal berikutnya sampai soal L05 Match sesi ini.
  await page.getByRole('button', { name: 'Lanjut', exact: true }).click()
  const matchIndex = order.findIndex(
    (key) => step01('one').exercises.find((e) => e.key === key)!.kind === 'match',
  )
  await play01(page, 'one', 0, 1, matchIndex)

  // Pastikan setelah 2 benar berturut-turut pun TIDAK ada pill kotak kombo di atas progress bar
  await expect(page.getByText(/^(?:Kombo|Combo) x\d+$/)).toHaveCount(0)

  // 2. Soal L05 Match (one-04-l05): ukur y judul & kartu pertama SEBELUM dan SESUDAH semua pasangan cocok
  const matchTitle = page.getByRole('heading', { name: 'Pasangkan yang cocok', exact: true })
  const card = page.getByRole('heading', { name: /^(?:Kata baru|〜)/ })
  await expect(matchTitle.or(card).first()).toBeVisible()
  while (await card.isVisible()) {
    await page.getByRole('button', { name: 'Lanjut', exact: true }).click()
    await expect(matchTitle.or(card).first()).toBeVisible()
  }
  await expect(matchTitle).toBeVisible()
  const firstMatchTile = page.locator('button[lang="ja"]').first()
  await expect(firstMatchTile).toBeVisible()

  const matchTitleYBefore = (await matchTitle.boundingBox())!.y
  const matchTileYBefore = (await firstMatchTile.boundingBox())!.y

  const matchQ = step01('one').exercises.find((e) => e.key === order[matchIndex])!
  if (matchQ.kind !== 'match') throw new Error('expected match')
  for (const key of matchQ.words) {
    const word = pawWords[key]!
    await page
      .getByRole('button', { name: new RegExp(`^${[...word.jp].join('\\s*')}$`, 'u') })
      .click()
    await page.getByRole('button', { name: word.meaning.id, exact: true }).click()
  }

  await expect(page.getByRole('button', { name: 'Lanjut', exact: true })).toBeVisible()
  const matchTitleYAfter = (await matchTitle.boundingBox())!.y
  const matchTileYAfter = (await firstMatchTile.boundingBox())!.y

  expect(Math.abs(matchTitleYAfter - matchTitleYBefore)).toBeLessThanOrEqual(1)
  expect(Math.abs(matchTileYAfter - matchTileYBefore)).toBeLessThanOrEqual(1)
})
