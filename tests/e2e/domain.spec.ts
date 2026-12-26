import { expect, test } from './base.ts'
import { toKana } from '../../src/domain/romaji.ts'
import { exerciseSpelling, learnedKanjiOf } from '../../src/domain/exerciseDisplay.ts'
import { buildPractice, practiceSize } from '../../src/domain/practice.ts'
import { buildReviewQuestions } from '../../src/domain/reviewQuestions.ts'
import { buildFlashDeck } from '../../src/domain/flash.ts'
import { kanjiGlyphReading } from '../../src/domain/kanjiGlyph.ts'
import { fillDictionary, tileDictionary } from '../../src/domain/fillReading.ts'
import type { Gloss } from '../../src/domain/hints.ts'

test('bacaan glyph kanji: bacaan huruf, bukan seluruh kata pembawa, dan data tanpa bacaan', () => {
  const item: Item = {
    id: 'kanji:人',
    type: 'kanji',
    jp: '人',
    on: 'ジン、ニン',
    kun: 'ひと',
    audioText: 'ひと',
  }
  expect(kanjiGlyphReading(item)).toBe('ひと')
  expect(
    kanjiGlyphReading({
      ...item,
      jp: '習',
      on: 'シュウ',
      kun: 'なら（う）',
      audioText: 'れんしゅうします',
    }),
  ).toBe('しゅう')
  expect(
    kanjiGlyphReading({ ...item, jp: '万', on: 'マン・バン', kun: '', audioText: 'まん' }),
  ).toBe('まん')
  expect(
    kanjiGlyphReading({ ...item, jp: '青', on: '', kun: 'あお.い', audioText: 'あおい' }),
  ).toBe('あお')
  expect(kanjiGlyphReading({ ...item, on: undefined, kun: undefined })).toBe('ひと')
  expect(kanjiGlyphReading({ ...item, on: undefined, kun: undefined, audioText: '' })).toBe('')
})

test('pilihan dan pasangan: homofon tetap berbeda sesudah ejaan mengikuti kanji yang dipelajari', () => {
  const words: Item[] = [
    ['来ます', 'きます', 'datang'],
    ['着ます', 'きます', 'memakai'],
    ['行きます', 'いきます', 'pergi'],
    ['見ます', 'みます', 'melihat'],
    ['飲みます', 'のみます', 'minum'],
    ['食べます', 'たべます', 'makan'],
  ].map(([jp, kana, meaning], index) => ({
    id: `word-${index}`,
    type: 'vocab',
    jp: jp!,
    kana: kana!,
    audioText: kana!,
    meaning: meaning!,
  }))
  const dictionary = Object.fromEntries(words.map((item) => [item.id, item]))
  const srs = Object.fromEntries(
    words.map((item) => [item.id, { lvl: 2, due: 0, ok: 0, ng: 0, last: 0 }]),
  )
  const key = (text: string) => {
    const word = words.find((item) => item.jp === text)
    return exerciseSpelling(text, word?.kana, new Set())
  }
  const pairs = buildPractice('pairs', srs, dictionary, 1)
  expect(pairs).toHaveLength(1)
  for (const question of pairs) {
    if (question.type !== 'L05') throw new Error('Expected match question')
    const spellings = question.pairs.map(([jp]) => key(jp))
    expect(spellings).toHaveLength(5)
    expect(new Set(spellings).size).toBe(spellings.length)
  }
  for (const questions of [
    buildPractice('bare', srs, dictionary, 1),
    buildPractice('listen', srs, dictionary, 1),
    buildReviewQuestions(Object.keys(srs), srs, dictionary, () => true),
    buildFlashDeck(srs, dictionary, 'all', () => true),
  ]) {
    expect(questions.length).toBeGreaterThan(0)
    for (const question of questions) {
      if (!('choices' in question)) continue
      const displayed = question.choices.map(key)
      expect(displayed).toHaveLength(4)
      expect(new Set(displayed).size).toBe(4)
      expect(question.choices).toContain(question.answer)
    }
  }
  const few = Object.fromEntries(words.slice(0, 5).map((word) => [word.id, word]))
  expect(practiceSize('pairs', srs, few, 1)).toBe(0)
  expect(buildPractice('pairs', {}, {}, 1)).toEqual([])
  expect(buildFlashDeck({}, {}, 'all')).toEqual([])
  const kanji = learnedKanjiOf({
    'kanji:来': { lvl: 1 },
    'kanji:着': { lvl: 0 },
    'word-0': { lvl: 6 },
  })
  expect([...kanji]).toEqual(['来'])
  expect(exerciseSpelling('来ます', 'きます', kanji)).toBe('来ます')
  expect(exerciseSpelling('着ます', 'きます', kanji)).toBe('きます')
})

test('kunci pengecoh: homofon dan kata berkanji yang sudah dipelajari', () => {
  expect(exerciseSpelling('学校', 'がっこう', new Set())).toBe('がっこう')
  expect(exerciseSpelling('学校', 'がっこう', new Set(['学']))).toBe('がっこう')
  expect(exerciseSpelling('学校', 'がっこう', new Set(['学', '校']))).toBe('学校')
  expect(exerciseSpelling('行きます', 'いきます', new Set())).toBe('いきます')
  expect(exerciseSpelling('行きます', 'いきます', new Set(['行']))).toBe('行きます')
  expect(exerciseSpelling('人々', 'ひとびと', new Set(['人']))).toBe('人々')
  expect(exerciseSpelling('𠮷田', 'よしだ', new Set(['田']))).toBe('よしだ')
})

test('kunci pengecoh: kana, tanda baca, kosong, dan bacaan yang hilang', () => {
  expect(exerciseSpelling('', undefined, new Set())).toBe('')
  expect(exerciseSpelling('カフェ。', undefined, new Set())).toBe('カフェ。')
  expect(() => exerciseSpelling('未知', undefined, new Set())).toThrow(
    'Missing exercise reading: 未知',
  )
  expect(() => exerciseSpelling('未知', '', new Set())).toThrow('Missing exercise reading: 未知')
})

import { initialState, migrate } from '../../src/services/local/store.ts'
import {
  colorOptions,
  eyeOptions,
  normalizeLook,
  STARTER_LOOK,
  withColor,
  withPattern,
} from '../../src/domain/catLook.ts'
import { moraLetter, voiceKey } from '../../src/domain/voice.ts'
import {
  kanaLearnQuestions,
  kanaOrder,
  nextKanaToLearn,
  planKanaSession,
} from '../../src/domain/kanaSession.ts'
import type { SrsItem } from '../../src/domain/srs.ts'
import kanaJson from '../../content/kana.json' with { type: 'json' }
import itemsJson from '../../content/items.json' with { type: 'json' }
import unitFU9 from '../../content/units/f-u9.json' with { type: 'json' }
import { buildUnitPractice, UNIT_PRACTICE_SIZE } from '../../src/domain/practice.ts'
import { planWordSession } from '../../src/domain/wordSession.ts'
import { TICKET_PER_STAGE } from '../../src/domain/city.ts'
import { ticketQuestions } from '../../src/domain/ticket.ts'
import { BADGE_IDS, CURRICULUM_VERSION } from '../../src/domain/progressModel.ts'
import { applyStudied, displayStreak, streakView, type Stats } from '../../src/domain/goals.ts'
import {
  aidOn,
  kanjiReadingMap,
  missingReadings,
  readingLetters,
} from '../../src/domain/readingLetters.ts'
import { comboPageFor, comboTierFor } from '../../src/domain/combo.ts'
import { diversifyLesson, isSentence, MAX_REPEAT } from '../../src/domain/sessionVariety.ts'
import { placementCostumes } from '../../src/domain/costume.ts'
import {
  availableIds,
  awardKoban,
  balance,
  buy,
  canBuy,
  CATALOG,
  catalogEntry,
  cheapestBuyable,
  type Closet,
  CLOSET_VERSION,
  DAILY_CAP,
  emptyCloset,
  grantAchievement,
  grantKanaMasterySet,
  grantPlacement,
  inShop,
  KOBAN,
  kobanToday,
  LEGACY_PIECES_PER_COSTUME,
  LEGACY_REFUND,
  legacyOwnedCostumes,
  legacyPieceOrder,
  legacyPieceSessions,
  legacyStagePieces,
  markShopNudged,
  markShopSeen,
  mergeClosets,
  migrateKoban,
  migrateLegacy,
  migrateSetCloset,
  normalizeCloset,
  openCities,
  PRICES,
  priceOf,
  setWear,
  shopReady,
} from '../../src/domain/closet.ts'
import { KANA_MASTERY_SET, SETS, isSet } from '../../src/domain/costume.ts'
import { SET_ART } from '../../src/components/ui/setArtData.ts'
import { newUser } from '../../src/services/local/defaults.ts'
import { chatFor, chatKey, migrateChatCounter, nextChat } from '../../src/domain/chat.ts'
import type { LessonProgress } from '../../src/domain/progressModel.ts'
import type { Course } from '../../src/domain/content.ts'
import {
  cpm,
  readVerdict,
  letterSpeaker,
  letterToOffer,
  newLetters,
  READ_MAX_MS,
  sheetChars,
  unlockedLetters,
  type LetterScript,
} from '../../src/domain/letters.ts'
import {
  applyAnswers,
  KANJI_RECOGNITION_CAP,
  MASTERED_LEVEL,
  markDue,
} from '../../src/domain/srs.ts'
import { availableKanji, kanjiPawCity } from '../../src/domain/kanjiAvailability.ts'
import {
  kanjiOrder,
  kanjiSessionDictionary,
  nextKanjiToLearn,
  planKanjiSession,
} from '../../src/domain/kanjiSession.ts'
import { kanjiLibrary } from '../../src/domain/kanjiShelves.ts'
import lettersJson from '../../content/letters.json' with { type: 'json' }
import { pickInvite } from '../../src/domain/hosts.ts'
import { createRun, recordAnswer } from '../../src/domain/lessonQueue.ts'
import { classifyStroke, matchesSamples, toleranceScale } from '../../src/domain/strokeMatch.ts'
import {
  canTakeVocab,
  nextCheckpoint,
  nextUnitProbe,
  placementStartUnit,
  probeUnits,
  cityOffer,
  unitProbeQuestions,
  type StageScore,
} from '../../src/domain/placement.ts'
import type { CitySign, Item, Question } from '../../src/domain/content.ts'
import { emptyProgress } from '../../src/domain/progressModel.ts'
import { buildCourseView } from '../../src/domain/courseView.ts'
import stagesJson from '../../content/stages.json' with { type: 'json' }

test('romaji: pending n supports incremental conversion and existing kana', () => {
  for (const raw of [
    'na',
    'ni',
    'nya',
    'janai',
    'jannai',
    'gakuseijanaidesu',
    'konnichiha',
    'honnwo',
    "n'",
    "kin'en",
    'gakkou',
    'shinjuku',
    '',
  ]) {
    let incremental = ''
    for (const char of raw) incremental = toKana(incremental + char)
    expect(incremental, raw).toBe(toKana(raw))
    expect(toKana(incremental, { final: true }), raw).toBe(toKana(raw, { final: true }))
  }
  for (const [raw, pending, final] of [
    ['n', 'n', 'ん'],
    ['nn', 'nn', 'ん'],
    ['jann', 'じゃnn', 'じゃん'],
    ['じゃnい', 'じゃnい', 'じゃんい'],
    ['じゃnnい', 'じゃnnい', 'じゃんい'],
    ['じゃnnaい', 'じゃんない', 'じゃんない'],
    ['じゃnあ', 'じゃnあ', 'じゃんあ'],
    ['じゃnaい', 'じゃない', 'じゃない'],
    ['konnichiha', 'こんにちは', 'こんにちは'],
    ['honnwo', 'ほんを', 'ほんを'],
    ["kin'en", 'きんえn', 'きんえん'],
    ["n'", 'ん', 'ん'],
    ['', '', ''],
    ['#', '#', '#'],
  ]) {
    expect(toKana(raw!), raw).toBe(pending)
    expect(toKana(raw!, { final: true }), raw).toBe(final)
  }
  expect(toKana('じゃnい', { katakana: true })).toBe('ジャnイ')
  for (const raw of [
    'n語',
    'ni語',
    'nn語',
    'pennn',
    'nnna',
    'nnnn',
    'onnanoko',
    'onnnanokogaimasu',
    'nnnwo',
    "n'n",
  ]) {
    let incremental = ''
    for (const char of raw) incremental = toKana(incremental + char)
    expect(incremental, raw).toBe(toKana(raw))
    expect(toKana(incremental, { final: true }), raw).toBe(toKana(raw, { final: true }))
  }
  for (const [raw, pending, final] of [
    ['n語', 'n語', 'ん語'],
    ['ni語', 'に語', 'に語'],
    ['nn語', 'nn語', 'ん語'],
    ['nni語', 'んに語', 'んに語'],
    ['nnn', 'nn', 'ん'],
    ['nnna', 'んな', 'んな'],
    ['nnnn', 'nn', 'ん'],
    ['nnnwo', 'んを', 'んを'],
    ['onnanoko', 'おんなのこ', 'おんなのこ'],
    ['onnnanokogaimasu', 'おんなのこがいます', 'おんなのこがいます'],
    ["n'n", 'んn', 'んん'],
  ]) {
    expect(toKana(raw!), raw).toBe(pending)
    expect(toKana(raw!, { final: true }), raw).toBe(final)
  }
  let kataIncremental = ''
  for (const char of 'pennn') kataIncremental = toKana(kataIncremental + char, { katakana: true })
  expect(kataIncremental).toBe('ペnn')
  expect(toKana('pennn', { katakana: true })).toBe('ペnn')
  expect(toKana('pennn', { katakana: true, final: true })).toBe('ペン')
})

const upcoming = (run: ReturnType<typeof createRun>) =>
  run.entries.slice(run.position).map((entry) => entry.index)

test('suara satu suku kata: partikel berbunyi sesuai pemakaiannya', () => {
  expect(moraLetter('は', true)).toBe('わ')
  expect(moraLetter('へ', true)).toBe('え')
  expect(moraLetter('を', true)).toBe('お')
  expect(moraLetter('か', true)).toBe('か')
  expect(moraLetter('に', true)).toBe('に')
  expect(moraLetter('は', false)).toBe('は')
  expect(moraLetter('を。', true)).toBe('お')
})

test('antrean: soal yang salah diulang sebelum bagian tanpa bantuan', () => {
  let run = createRun(5, [false, false, false, true, true])
  run = recordAnswer(run, false)
  run = recordAnswer(run, true)
  expect(upcoming(run)).toEqual([2, 0, 3, 4])
  run = recordAnswer(run, false)
  expect(upcoming(run)).toEqual([0, 2, 3, 4])
  run = recordAnswer(run, true)
  run = recordAnswer(run, true)
  run = recordAnswer(run, false)
  expect(upcoming(run)).toEqual([4, 3])
})

test('kostum sistem keping lama (dasar migrasi): 3 per tahap, 6 keping, keping dari sebagian sesi secara acak per akun', () => {
  const makeUnit = (index: number) => ({
    id: `u${index}`,
    stage: 1,
    order: index,
    code: String(index),
    title: '',
    goal: '',
    romajiMode: 'tap' as const,
    items: [],
    lessons: [1, 2, 3, 4].map((n) => ({
      id: `u${index}-l${n}`,
      title: '',
      kind: 'kata' as const,
      sessions: 3,
      playableSessions: 3,
    })),
    test: { id: `u${index}-test`, title: '', playable: true },
  })
  const unit = makeUnit(1)
  const course = {
    contentVersion: 1,
    stages: [
      {
        id: 1,
        title: '',
        available: true,
        units: [1, 2, 3, 4, 5].map(makeUnit),
        exam: { id: 'tahap-1-ujian', title: '', badge: '' },
      },
    ],
  }
  const stage = course.stages[0]!
  expect(LEGACY_PIECES_PER_COSTUME).toBe(6)

  // 60 sesi, 18 keping: tidak setiap sesi dapat keping, jadwalnya tetap untuk akun yang sama dan beda antarakun.
  const sessions = legacyPieceSessions(stage, 1111)
  expect(sessions).toHaveLength(18)
  expect(new Set(sessions).size).toBe(18)
  expect(sessions.every((session, index) => index === 0 || session > sessions[index - 1]!)).toBe(
    true,
  )
  expect(Math.max(...sessions)).toBeLessThan(60)
  // Sesi pertama tahap selalu memberi keping, untuk akun mana pun.
  expect([1111, 2222, 3333].map((seed) => legacyPieceSessions(stage, seed)[0])).toEqual([0, 0, 0])
  expect(legacyPieceSessions(stage, 1111)).toEqual(sessions)
  const schedules = [2222, 3333, 4444, 5555].map((seed) =>
    JSON.stringify(legacyPieceSessions(stage, seed)),
  )
  expect(schedules.some((other) => other !== JSON.stringify(sessions))).toBe(true)

  const progress = emptyProgress()
  progress.lessons['u1-l1'] = {
    completedAt: 1,
    bestAccuracy: 1,
    timesCompleted: 1,
    sessionsDone: 3,
  }
  progress.lessons['u1-l2'] = {
    completedAt: null,
    bestAccuracy: 1,
    timesCompleted: 0,
    sessionsDone: 2,
  }
  expect(legacyStagePieces(stage, progress, 1111)).toBe(
    sessions.filter((session) => session < 5).length,
  )

  // Urutan keping sama untuk akun yang sama, beda untuk akun lain, dan tidak pernah kembar.
  const order = legacyPieceOrder(stage, 1111)
  expect(legacyPieceOrder(stage, 1111)).toEqual(order)
  expect(new Set(order.map((slot) => `${slot.costume}-${slot.piece}`)).size).toBe(18)
  expect(new Set(order.map((slot) => slot.costume))).toEqual(
    new Set(['onigiri', 'katak', 'maneki']),
  )
  const others = [2222, 3333, 4444, 5555].map((seed) =>
    JSON.stringify(legacyPieceOrder(stage, seed)),
  )
  expect(others.some((other) => other !== JSON.stringify(order))).toBe(true)

  // Kostum pertama di giliran akun ini lengkap setelah 6 keping, yang lain belum.
  for (const id of ['u1', 'u2']) progress.units[id] = { status: 'completed', testScore: 0.9 }
  const got = legacyStagePieces(stage, progress, 1111)
  expect(got).toBeGreaterThanOrEqual(6)
  expect(got).toBeLessThan(12)
  expect(legacyOwnedCostumes(course, progress, 1111)).toEqual([order[0]!.costume])

  // Semua unit lulus (termasuk lewat tes lompat): ketiga kostum lengkap.
  for (const id of ['u3', 'u4', 'u5']) progress.units[id] = { status: 'completed', testScore: 0.9 }
  expect(legacyStagePieces(stage, progress, 1111)).toBe(18)
  expect(legacyOwnedCostumes(course, progress, 1111)).toHaveLength(3)

  // Samurai hanya untuk yang tes awalnya melewati seluruh Tahap 1.
  const later = { ...unit, id: 'u6', stage: 2, code: '6' }
  const twoStages = {
    ...course,
    stages: [...course.stages, { id: 2, title: '', available: true, units: [later] }],
  }
  expect(placementCostumes(twoStages, 'u1')).toEqual([])
  expect(placementCostumes(twoStages, 'u6')).toEqual(['samurai'])
  expect(placementCostumes(twoStages, undefined)).toEqual([])
  expect(legacyOwnedCostumes(twoStages, progress, 1111)).not.toContain('samurai')
  progress.placement = { result: 'u6', takenAt: 1 }
  expect(legacyOwnedCostumes(twoStages, progress, 1111)[0]).toBe('samurai')

  // Tahap dua unit (24 sesi): 18 keping, sesi pertama tepat satu, tidak ada sesi yang memberi dua.
  const shortStage = { ...course.stages[0]!, units: [1, 2].map(makeUnit) }
  for (const seed of [1111, 2222, 3333]) {
    const short = legacyPieceSessions(shortStage, seed)
    expect(short).toHaveLength(18)
    expect(short[0]).toBe(0)
    expect(new Set(short).size).toBe(18)
    expect(Math.max(...short)).toBeLessThanOrEqual(23)
  }
})

test('koban: saldo dihitung dari koban lama, koban baru, bonus, dan yang dibelanjakan', () => {
  expect(PRICES).toEqual({ biasa: 150, spesial: 300, langka: 600, legendaris: 1200 })
  expect(LEGACY_REFUND).toBe(150)
  const closet = {
    ...emptyCloset(CLOSET_VERSION),
    legacy: 700,
    earned: 200,
    bonus: 300,
    spent: 450,
  }
  expect(balance(closet)).toBe(750)
  // Saldo tidak pernah negatif.
  expect(balance({ ...emptyCloset(CLOSET_VERSION), legacy: 100, spent: 150 })).toBe(0)
  expect(balance(emptyCloset())).toBe(0)
})

// Tiap event bulanan menambah satu set eksklusif; 34 set dijual (11.550 koban) tetap.
test('katalog set: 39 set, tingkat, kota, dan harga', () => {
  const ids = CATALOG.map((entry) => entry.id)
  expect(ids).toHaveLength(39)
  expect(new Set(ids).size).toBe(39)
  expect([...ids].sort()).toEqual([...SETS].sort())
  for (const entry of CATALOG) expect(isSet(entry.id) && entry.available).toBe(true)
  expect(availableIds()).toHaveLength(39)
  expect(priceOf(catalogEntry('kerja')!)).toBe(150)
  expect(priceOf(catalogEntry('yatai')!)).toBe(150)
  expect(priceOf(catalogEntry('tsuyu')!)).toBe(150)
  expect(priceOf(catalogEntry('kissaten')!)).toBe(150)
  expect(priceOf(catalogEntry('roti')!)).toBe(150)
  expect(priceOf(catalogEntry('kimono')!)).toBe(300)
  expect(priceOf(catalogEntry('matcha')!)).toBe(300)
  expect(priceOf(catalogEntry('momiji')!)).toBe(300)
  expect(priceOf(catalogEntry('persik')!)).toBe(300)
  expect(priceOf(catalogEntry('peri')!)).toBe(600)
  expect(priceOf(catalogEntry('hanabi')!)).toBe(600)
  expect(priceOf(catalogEntry('astronot')!)).toBe(600)
  expect(priceOf(catalogEntry('penyelam')!)).toBe(600)
  expect(priceOf(catalogEntry('kitsune')!)).toBe(1200)
  expect(priceOf(catalogEntry('samurai')!)).toBe(0)
  expect(priceOf(catalogEntry('kaligrafer-kana')!)).toBe(0)
  // 34 set dijual dengan total 11.550 koban: 13 Biasa (1.950), 12 Spesial (3.600), 8 Langka (4.800), 1 Legendaris (1.200).
  const sold = CATALOG.filter((entry) => entry.tier !== 'eksklusif')
  expect(sold).toHaveLength(34)
  expect(sold.reduce((sum, entry) => sum + priceOf(entry), 0)).toBe(11550)
  // Toko menampilkan set umum + kota yang sudah terbuka, tanpa set eksklusif.
  const shop = (cities: string[]) =>
    CATALOG.filter((entry) => inShop(entry, cities)).map((entry) => entry.id)
  expect(shop(['fukuoka'])).toHaveLength(28)
  expect(shop(['fukuoka'])).toContain('yatai')
  expect(shop(['fukuoka'])).toContain('penyelam')
  expect(shop(['fukuoka'])).not.toContain('momiji')
  expect(shop(['fukuoka'])).not.toContain('persik')
  expect(shop(['fukuoka'])).not.toContain('samurai')
  expect(shop(['fukuoka'])).not.toContain('kaligrafer-kana')
  expect(shop(['fukuoka', 'hiroshima'])).toHaveLength(29)
  expect(shop(['fukuoka', 'hiroshima'])).toContain('momiji')
  expect(
    shop(['fukuoka', 'hiroshima', 'okayama', 'kobe', 'osaka', 'kyoto', 'nagoya']),
  ).toHaveLength(34)
  expect(catalogEntry('yatai')).toMatchObject({ tier: 'biasa', city: 'fukuoka' })
  expect(catalogEntry('momiji')).toMatchObject({ tier: 'spesial', city: 'hiroshima' })
  expect(catalogEntry('penyelam')).toMatchObject({ tier: 'langka' })
  expect(catalogEntry('samurai')).toMatchObject({ tier: 'eksklusif' })
  expect(catalogEntry('kaligrafer-kana')).toMatchObject({ tier: 'eksklusif' })
})

test('batch 2 kostum: 12 set (4 tier), kunci 5 kota aktif, dan SVG set valid', () => {
  const rich = { ...emptyCloset(CLOSET_VERSION), earned: 5000 }
  const citySets = [
    ['persik', 'okayama', 'spesial', 300],
    ['pelabuhan', 'kobe', 'spesial', 300],
    ['takoyaki', 'osaka', 'spesial', 300],
    ['shachihoko', 'nagoya', 'spesial', 300],
    ['kitsune', 'kyoto', 'legendaris', 1200],
  ] as const
  for (const [id, city, tier, price] of citySets) {
    expect(catalogEntry(id)).toMatchObject({ tier, city })
    expect(canBuy(rich, id, ['fukuoka', 'hiroshima'])).toEqual({ ok: false, reason: 'locked' })
    expect(canBuy(rich, id, ['fukuoka', city])).toEqual({ ok: true, price })
  }
  const batch2 = [
    'roti',
    'pos',
    'taiyaki',
    'bento',
    'persik',
    'pelabuhan',
    'takoyaki',
    'shachihoko',
    'astronot',
    'sakura',
    'awan',
    'kitsune',
  ] as const
  for (const id of batch2) {
    const art = SET_ART[id]
    expect(art).toBeDefined()
    expect(Number.isFinite(art.top)).toBe(true)
    expect(art.head.length).toBeGreaterThan(20)
    expect(art.body).toContain('data-arm="l"')
    expect(art.body).toContain('data-arm="r"')
    expect(art.head).toContain('#4B4146')
    expect(art.body).toContain('#4B4146')
    // Jangan pernah pakai garis 3,6 di dalam detail badan depan (flagged oleh costume-check).
    expect(art.body).not.toContain('stroke-width="3.6"')
  }
  for (const backed of [
    'persik',
    'pelabuhan',
    'takoyaki',
    'shachihoko',
    'astronot',
    'sakura',
    'awan',
    'kitsune',
  ] as const) {
    expect(SET_ART[backed].back).toBeTruthy()
    expect(SET_ART[backed].back).toContain('#4B4146')
  }
  for (const rare of ['astronot', 'sakura', 'awan'] as const) {
    expect(catalogEntry(rare)).toMatchObject({ tier: 'langka' })
    expect(canBuy(rich, rare, ['fukuoka'])).toEqual({ ok: true, price: 600 })
    expect(SET_ART[rare].front).toBeTruthy()
  }
  expect(SET_ART.kitsune.aura).toBeTruthy()
  expect(SET_ART.kitsune.front).toBeTruthy()
})

test('batch 1 kostum: kunci kota fukuoka/hiroshima, eksklusif kaligrafer-kana, dan SVG set valid', () => {
  const rich = { ...emptyCloset(CLOSET_VERSION), earned: 1000 }
  // Set kota Fukuoka terbuka di Fukuoka; set Hiroshima terkunci sampai Hiroshima terbuka.
  expect(canBuy(rich, 'yatai', [])).toEqual({ ok: false, reason: 'locked' })
  expect(canBuy(rich, 'yatai', ['fukuoka'])).toEqual({ ok: true, price: 150 })
  expect(canBuy(rich, 'momiji', ['fukuoka'])).toEqual({ ok: false, reason: 'locked' })
  expect(canBuy(rich, 'momiji', ['fukuoka', 'hiroshima'])).toEqual({ ok: true, price: 300 })
  // Eksklusif Kaligrafer Kana tidak dijual, tetapi terbuka otomatis & tanpa duplikasi saat kana dikuasai.
  expect(canBuy(rich, 'kaligrafer-kana', ['fukuoka', 'hiroshima'])).toEqual({
    ok: false,
    reason: 'notForSale',
  })
  expect(grantKanaMasterySet(rich, false, 100)).toBe(rich)
  const unlocked = grantKanaMasterySet(rich, true, 100)
  expect(unlocked.owned[KANA_MASTERY_SET]).toEqual({ at: 100, price: 0, from: 'achievement' })
  expect(grantKanaMasterySet(unlocked, true, 200)).toBe(unlocked)
  expect(grantAchievement(unlocked, [KANA_MASTERY_SET], 300)).toBe(unlocked)

  // Retroaktif via migrate() untuk pengguna lama yang sudah menguasai Hiragana + Katakana.
  const legacyKanaUser = initialState()
  legacyKanaUser.user = {
    ...newUser(1),
    badges: { 'penakluk-kana': 555 },
    closet: emptyCloset(CLOSET_VERSION),
  }
  const migrated = migrate(legacyKanaUser, 999)
  expect(migrated.user?.closet?.owned['kaligrafer-kana']).toEqual({
    at: 555,
    price: 0,
    from: 'achievement',
  })
  expect(migrate(migrated, 1000).user?.closet).toEqual(migrated.user?.closet)

  // Semua 7 set Batch 1 punya seni SVG lengkap, stroke #4B4146, top valid, dan back khusus hanabi.
  const batch1 = [
    'yatai',
    'tsuyu',
    'kissaten',
    'matcha',
    'momiji',
    'hanabi',
    'kaligrafer-kana',
  ] as const
  for (const id of batch1) {
    const art = SET_ART[id]
    expect(art).toBeDefined()
    expect(Number.isFinite(art.top)).toBe(true)
    expect(art.head.length).toBeGreaterThan(20)
    expect(art.body).toContain('data-arm="l"')
    expect(art.body).toContain('data-arm="r"')
    expect(art.head).toContain('#4B4146')
    expect(art.body).toContain('#4B4146')
  }
  expect(SET_ART.hanabi.back).toBeTruthy()
  expect(SET_ART.hanabi.back).toContain('#4B4146')
})

test('beli set: saldo kurang, sudah dimiliki, eksklusif, dan tidak dikenal', () => {
  const cities = ['fukuoka']
  const empty = { ...emptyCloset(CLOSET_VERSION), earned: 450 }

  expect(canBuy(empty, 'ramen', cities)).toEqual({ ok: true, price: 150 })
  expect(canBuy({ ...empty, earned: 100 }, 'ramen', cities)).toEqual({
    ok: false,
    reason: 'balance',
    short: 50,
  })
  expect(canBuy(empty, 'kimono', cities)).toEqual({ ok: true, price: 300 })
  expect(canBuy(empty, 'peri', cities)).toEqual({
    ok: false,
    reason: 'balance',
    short: 150,
  })
  expect(canBuy(empty, 'samurai', cities)).toEqual({ ok: false, reason: 'notForSale' })
  expect(canBuy(empty, 'katak', cities)).toEqual({ ok: false, reason: 'unknown' })

  const bought = buy(empty, 'ramen', cities, 1000)
  if (!bought.ok) throw new Error('seharusnya berhasil')
  expect(bought.closet.owned.ramen).toEqual({ at: 1000, price: 150, from: 'shop' })
  expect(bought.closet.spent).toBe(150)
  expect(bought.balance).toBe(300)
  // Closet awal tidak diubah, dan membeli lagi ditolak.
  expect(empty.owned).toEqual({})
  expect(canBuy(bought.closet, 'ramen', cities)).toEqual({ ok: false, reason: 'owned' })

  const second = buy(bought.closet, 'kimono', cities, 2000)
  if (!second.ok) throw new Error('seharusnya berhasil')
  expect(second.closet.spent).toBe(450)
  expect(second.balance).toBe(0)
  expect(buy(second.closet, 'sekolah', cities, 3000)).toMatchObject({
    ok: false,
    reason: 'balance',
    short: 150,
  })
})

test('pakai set: satu set, harus dimiliki, null melepasnya', () => {
  let closet = { ...emptyCloset(CLOSET_VERSION), earned: 2000 }
  for (const id of ['ramen', 'pelaut']) {
    const result = buy(closet, id, ['fukuoka'], 1)
    if (!result.ok) throw new Error('seharusnya berhasil')
    closet = result.closet
  }
  // Belum dimiliki: ditolak tanpa mengubah apa pun.
  expect(setWear(closet, 'peri')).toBe(closet)
  closet = setWear(closet, 'ramen')
  expect(closet.wear).toBe('ramen')
  // Mengganti set mengganti seluruhnya; null melepasnya.
  closet = setWear(closet, 'pelaut')
  expect(closet.wear).toBe('pelaut')
  closet = setWear(closet, null)
  expect(closet.wear).toBeUndefined()
  expect('wear' in closet).toBe(false)
  // Normalisasi membuang set yang tidak dimiliki atau tidak dikenal.
  expect(normalizeCloset({ ...closet, wear: 'peri' }).wear).toBeUndefined()
  expect(normalizeCloset({ ...closet, wear: 'ramen' }).wear).toBe('ramen')
  expect(normalizeCloset({ ...closet, wear: { head: 'ramen' } }).wear).toBeUndefined()
})

test('titik merah Toko: saldo pertama kali cukup untuk set termurah yang belum dimiliki', () => {
  const cities = ['fukuoka']
  const empty = emptyCloset(CLOSET_VERSION)
  const rich = (closet: Closet, earned: number): Closet => ({ ...closet, earned })
  expect(cheapestBuyable(empty, cities)?.id).toBe('kerja')
  expect(shopReady(rich(empty, 149), cities)).toBe(false)
  expect(shopReady(rich(empty, 150), cities)).toBe(true)
  // Set termurah yang sudah dimiliki tidak dihitung: yang berikutnya (juga 150) yang jadi acuan.
  let closet = empty
  for (const entry of CATALOG.filter((item) => item.tier === 'biasa')) {
    const result = buy(rich(closet, 10000 + closet.spent), entry.id, cities, 1)
    if (result.ok) closet = result.closet
  }
  // Semua yang Biasa dimiliki: acuan naik ke Spesial (300) dan saldo harus mencukupinya.
  expect(cheapestBuyable(closet, cities)?.tier).toBe('spesial')
  expect(shopReady(rich(closet, closet.spent + 299), cities)).toBe(false)
  expect(shopReady(rich(closet, closet.spent + 300), cities)).toBe(true)
  // Penanda sekali pakai.
  expect(markShopSeen(markShopSeen(empty)).shopSeen).toBe(1)
  expect(markShopNudged(empty).shopNudged).toBe(1)
})

test('kota terbuka untuk Toko: Okayama baru terbuka lewat tiket atau unit sebelumnya', () => {
  const course = stagesJson as unknown as Course
  expect(openCities(course, emptyProgress())).toEqual(['fukuoka'])
  const progress = emptyProgress()
  progress.units['tiket-hiroshima'] = { status: 'completed' }
  progress.units['tiket-okayama'] = { status: 'completed' }
  expect(openCities(course, progress)).toEqual(['fukuoka', 'hiroshima', 'okayama'])
})

test('kota terbuka untuk Toko: Kobe baru terbuka lewat tiket Kobe', () => {
  const course = stagesJson as unknown as Course
  const progress = emptyProgress()
  progress.units['tiket-hiroshima'] = { status: 'completed' }
  progress.units['tiket-okayama'] = { status: 'completed' }
  expect(openCities(course, progress)).not.toContain('kobe')
  progress.units['tiket-kobe'] = { status: 'completed' }
  expect(openCities(course, progress)).toEqual(['fukuoka', 'hiroshima', 'okayama', 'kobe'])
})

test('tes tiket Kobe: 5 soal dari tiap ujian tahap Okayama', async () => {
  const { readFileSync } = await import('node:fs')
  const exams = Array.from({ length: 8 }, (_, i) =>
    JSON.parse(readFileSync(`content/exams/tahap-${9 + i}-ujian.json`, 'utf8')),
  )
  const questions = ticketQuestions(exams, {}, [])
  expect(questions).toHaveLength(8 * TICKET_PER_STAGE)
})

test('migrasi kostum set lama: dikembalikan 150 koban, Samurai jadi set samurai', () => {
  const closet = migrateLegacy(['katak', 'bebek', 'samurai', 'jam-weker', 'katak'], { now: 5 })
  expect(closet.migrated).toBe(3)
  expect(closet.owned).toEqual({ samurai: { at: 5, price: 0, from: 'placement' } })
  // Tiga kostum biasa (katak, bebek, jam-weker); kostum kembar tidak dihitung dua kali.
  expect(closet.bonus).toBe(3 * LEGACY_REFUND)
  expect(closet.spent).toBe(0)
  expect(closet.wear).toBeUndefined()
  expect(migrateLegacy([], { now: 1 })).toEqual(emptyCloset(3))

  const granted = grantPlacement(emptyCloset(CLOSET_VERSION), ['samurai'], 9)
  expect(granted.owned.samurai).toEqual({ at: 9, price: 0, from: 'placement' })
  expect(grantPlacement(granted, ['samurai'], 99).owned.samurai?.at).toBe(9)

  expect(normalizeCloset({})).toEqual(emptyCloset(0))
  expect(normalizeCloset(null)).toEqual(emptyCloset(0))
  expect(
    normalizeCloset({
      owned: { ramen: { at: 1, price: 0, from: 'shop' }, katak: { at: 1 }, hantu: {} },
      spent: 150,
    }),
  ).toEqual({
    ...emptyCloset(0),
    owned: { ramen: { at: 1, price: 0, from: 'shop' } },
    spent: 150,
  })
})

test('migrasi lemari versi 2 ke 3: aksesori dikembalikan penuh, kabuto jadi set samurai', () => {
  const old = {
    owned: {
      'topi-koki': { at: 1, price: 150, from: 'shop' },
      mahkota: { at: 2, price: 600, from: 'shop' },
      kabuto: { at: 3, price: 0, from: 'placement' },
    },
    wear: { head: 'kabuto', body: 'celemek' },
    spent: 750,
    bonus: 150,
    migrated: 2,
    seen: 1,
  }
  const closet = normalizeCloset(old)
  expect(closet.migrated).toBe(3)
  expect(closet.owned).toEqual({ samurai: { at: 3, price: 0, from: 'placement' } })
  expect(closet.wear).toBe('samurai')
  // Harga yang benar-benar dibayar dikembalikan ke bonus; spent tidak berubah, jadi saldo naik 750.
  expect(closet.bonus).toBe(150 + 150 + 600)
  expect(closet.spent).toBe(750)
  expect(closet.seen).toBeUndefined()
  const oldBalance = 1000 + old.bonus - old.spent
  // Lemari versi 3 belum membekukan XP, jadi saldonya dihitung sesudah naik ke versi 4.
  const frozen = migrateKoban(closet, { xpTotal: 1000, progress: emptyProgress() })
  expect(balance(frozen) - oldBalance).toBe(750)
  // Data lokal versi 2 ikut berubah saat dimuat, sampai versi 4.
  const state = initialState()
  state.user = { ...newUser(1), closet: old as never }
  state.user.stats = { ...state.user.stats, xpTotal: 1000 }
  expect(migrate(state, 9).user!.closet).toEqual(frozen)
  // Tanpa pembelian: kartu pemberitahuan yang sudah dibaca tetap terbaca; wear lain dikosongkan.
  const plain = migrateSetCloset({
    owned: {},
    wear: { head: 'topi-koki' },
    spent: 0,
    bonus: 0,
    migrated: 2,
    seen: 1,
  })
  expect(plain).toEqual({ ...emptyCloset(3), seen: 1 })
})

test('migrasi lemari saat dimuat: dari kepemilikan sistem keping, sekali per versi', () => {
  const course = stagesJson as unknown as Course
  const unitsOf = (stageId: number) =>
    course.stages.find((stage) => stage.id === stageId)!.units.map((unit) => unit.id)
  const base = () => {
    const state = initialState()
    state.user = { ...newUser(1111), contentVersion: CURRICULUM_VERSION, closet: undefined }
    // Tahap 1 dan tahap 2 tamat: enam kostum set lama.
    for (const id of [...unitsOf(1), ...unitsOf(2)])
      state.progress.units[id] = { status: 'completed', testScore: 0.9 }
    return state
  }

  const state = base()
  const next = migrate(state, 77)
  const closet = next.user!.closet!
  expect(closet.owned).toEqual({})
  expect(closet.bonus).toBe(6 * LEGACY_REFUND)
  expect(closet.migrated).toBe(CLOSET_VERSION)
  expect(closet.wear).toBeUndefined()
  expect(balance(closet)).toBe(next.user!.stats.xpTotal + 900)
  // Hanya sekali: dimuat lagi tidak mengubah apa pun, juga setelah ada pembelian.
  expect(migrate(next, 99)).toEqual(next)

  // Lemari dari versi migrasi sebelumnya (kostum set per kostum, tanpa wear) diulang dari progres.
  const old = base()
  old.user = {
    ...old.user!,
    closet: {
      owned: { katak: { at: 1, price: 0, from: 'legacy' } },
      spent: 0,
      bonus: 0,
      migrated: 1,
    } as never,
  }
  const redone = migrate(old, 5).user!
  expect(redone.closet!.migrated).toBe(CLOSET_VERSION)
  expect(redone.closet!.owned).toEqual({})
  expect(redone.closet!.bonus).toBe(6 * LEGACY_REFUND)

  // Kolom costume lama dari penyimpanan lokal dibuang.
  const legacyUser = base()
  legacyUser.user = { ...legacyUser.user!, costume: 'katak' } as never
  expect('costume' in migrate(legacyUser, 1).user!).toBe(false)

  // Penampilan kucing dari pilihan lama dipetakan ke pilihan terdekat; yang sudah baru tidak berubah.
  const oldLook = base()
  oldLook.user = {
    ...oldLook.user!,
    settings: {
      ...oldLook.user!.settings,
      look: { ...STARTER_LOOK, pattern: 'telon', color: 'krem', eyes: 'tembaga' } as never,
    },
  }
  const fitted = migrate(oldLook, 1).user!
  expect(fitted.settings.look).toMatchObject({ pattern: 'calico', color: 'oranye', eyes: 'kuning' })
  expect(migrate({ ...oldLook, user: fitted }, 1).user!.settings).toBe(fitted.settings)

  // Samurai hadiah tes awal ikut dipindah dengan tanda `placement`.
  const placed = base()
  placed.progress.placement = { result: unitsOf(2)[0]!, takenAt: 1 }
  const withSamurai = migrate(placed, 1).user!.closet!
  expect(withSamurai.owned.samurai?.from).toBe('placement')
  expect(withSamurai.bonus).toBe(6 * LEGACY_REFUND)

  // Akun baru langsung dianggap sudah dimigrasi dan tidak dapat pengembalian.
  const fresh = initialState()
  fresh.user = newUser(5)
  expect(fresh.user.closet).toEqual(emptyCloset(CLOSET_VERSION))
  expect(migrate(fresh, 1).user!.closet).toEqual(emptyCloset(CLOSET_VERSION))
})

test('kucing tidak tumbuh: data lama dengan catStage dan lencana anak-kucing dimuat tanpa lencana itu', () => {
  const base = initialState()
  const old = {
    ...base,
    user: {
      displayName: null,
      provider: null,
      contentVersion: CURRICULUM_VERSION,
      onboarding: null,
      settings: {},
      stats: {
        xpTotal: 900,
        lessonsCompleted: 12,
        streakCurrent: 0,
        streakLongest: 0,
        lastGoalDate: null,
        catStage: 'muda',
        timezone: 'UTC',
      },
      history: {},
      badges: { 'langkah-pertama': 1, 'anak-kucing': 2 },
    },
  } as unknown as Parameters<typeof migrate>[0]
  const loaded = migrate(old)
  expect(Object.keys(loaded.user?.badges ?? {})).toEqual(['langkah-pertama'])
  expect(loaded.user?.stats.xpTotal).toBe(900)
  expect(BADGE_IDS as readonly string[]).not.toContain('anak-kucing')
})

test('tes penempatan: lompat dua tahap kalau lulus, mundur satu tahap kalau gagal', () => {
  const all = [1, 2, 3, 4, 5, 6, 7, 8]
  const pass = (stage: number): StageScore => ({ stage, correct: 6, total: 6 })
  const fail = (stage: number): StageScore => ({ stage, correct: 4, total: 6 })
  expect(nextCheckpoint([], all)).toBe(1)
  expect(nextCheckpoint([pass(1)], all)).toBe(3)
  expect(nextCheckpoint([pass(1), pass(3)], all)).toBe(5)
  expect(nextCheckpoint([pass(1), pass(3), pass(5), pass(7)], all)).toBe(8)
  expect(nextCheckpoint([pass(1), pass(3), pass(5), pass(7), pass(8)], all)).toBeNull()
  expect(nextCheckpoint([pass(1), fail(3)], all)).toBe(2)
  expect(nextCheckpoint([pass(1), fail(3), pass(2)], all)).toBeNull()
  expect(nextCheckpoint([pass(1), pass(3), fail(5), fail(4)], all)).toBeNull()
  expect(nextCheckpoint([fail(1)], all)).toBeNull()

  const stages = [
    { id: 1, units: ['u1', 'u2'] },
    { id: 2, units: ['u3'] },
    { id: 3, units: ['u4', 'u5'] },
  ]
  const hiragana = [
    { tier: 'dasar' as const, correct: 4, total: 4 },
    { tier: 'lanjut' as const, correct: 4, total: 4 },
  ]
  const start = (scores: StageScore[]) =>
    placementStartUnit({ hiragana, katakana: null, stages: scores }, stages)
  expect(start([fail(1)])).toBe('u1')
  expect(start([pass(1), fail(3), pass(2)])).toBe('u4')
  expect(start([pass(1), pass(3)])).toBe('u5')
  expect(placementStartUnit({ hiragana: [], katakana: null, stages: [pass(1)] }, stages)).toBe('u1')
})

test('tes penempatan: paling jauh melewati Tahap 4, sisanya selalu dijalani', () => {
  const stages = Array.from({ length: 8 }, (_, index) => ({
    id: index + 1,
    units: [`u${index * 2 + 1}`, `u${index * 2 + 2}`],
  }))
  const hiragana = [{ tier: 'dasar' as const, correct: 4, total: 4 }]
  const pass = (stage: number) => ({ stage, correct: 6, total: 6 })
  const scores = { hiragana, katakana: null, stages: [1, 3, 5, 7, 8].map(pass) }
  expect(placementStartUnit(scores, stages)).toBe('u9')
  expect(probeUnits(scores, stages)).toEqual([])
})

test('tes penempatan: tes Hiroshima hanya ditawarkan kalau bagian Fukuoka hampir sempurna', () => {
  const fluent = [
    { tier: 'dasar' as const, correct: 4, total: 4 },
    { tier: 'lanjut' as const, correct: 4, total: 4 },
  ]
  const post = (stage: number, correct = 6) => ({ stage, correct, total: 6 })
  const scores = (stages: ReturnType<typeof post>[], katakana = fluent) => ({
    hiragana: fluent,
    katakana,
    stages,
  })
  expect(cityOffer(scores([post(1), post(3), post(4)]), 4)).toBe(true)
  expect(cityOffer(scores([post(1), post(3), post(4, 5)]), 4)).toBe(true)
  // Dua salah di seluruh pos: tidak ditawarkan walau semua pos lulus.
  expect(cityOffer(scores([post(1, 5), post(3), post(4, 5)]), 4)).toBe(false)
  expect(cityOffer(scores([post(1), post(3, 4), post(2)]), 4)).toBe(false)
  expect(cityOffer(scores([post(1), post(3)]), 4)).toBe(false)
  expect(cityOffer(scores([post(1), post(3), post(4)], [fluent[0]!]), 4)).toBe(false)
  // Tanpa tawaran, tahap terakhir Fukuoka diuji per unit, jadi nilai bagus tetap mulai di Fukuoka.
  const stages = [1, 2, 3, 4].map((id) => ({ id, units: [`k${id}a`, `k${id}b`] }))
  const almost = scores([post(1, 5), post(3), post(4, 5)])
  expect(probeUnits(almost, stages, 3)).toEqual(['k4a', 'k4b'])
})

test('tes penempatan: kosakata hanya diuji kalau hiragana dan katakana sama-sama lulus', () => {
  const pass = [{ tier: 'dasar' as const, correct: 4, total: 4 }]
  const fail = [{ tier: 'dasar' as const, correct: 1, total: 4 }]
  expect(canTakeVocab({ hiragana: pass, katakana: pass, stages: [] })).toBe(true)
  expect(canTakeVocab({ hiragana: pass, katakana: fail, stages: [] })).toBe(false)
  expect(canTakeVocab({ hiragana: fail, katakana: pass, stages: [] })).toBe(false)
})

test('tes penempatan: aturan yang tidak boleh dilanggar untuk semua kombinasi skor', () => {
  const stages = Array.from({ length: 8 }, (_, index) => ({
    id: index + 1,
    units: [`u${index * 2 + 1}`, `u${index * 2 + 2}`],
  }))
  const unitNumber = (unit: string) => Number(unit.slice(1))
  const tiers = (passed: number) =>
    (['dasar', 'lanjut'] as const).map((tier, index) => ({
      tier,
      correct: index < passed ? 4 : 0,
      total: 4,
    }))
  const stageScores = (correct: number[]) =>
    correct.map((value, index) => ({ stage: index + 1, correct: value, total: 6 }))
  const levels = [0, 1, 2]
  const grades = [0, 4, 5, 6]
  for (const hira of levels)
    for (const kata of [...levels, null])
      for (const a of grades)
        for (const b of grades)
          for (const c of grades)
            for (const d of grades) {
              const scores = {
                hiragana: tiers(hira),
                katakana: kata === null ? null : tiers(kata),
                stages: stageScores([a, b, c, d, 6, 6, 6, 6]),
              }
              const start = unitNumber(placementStartUnit(scores, stages))
              const label = JSON.stringify({ hira, kata, a, b, c, d })
              // Tidak pernah melewati Tahap 4: paling jauh mulai di Unit 9.
              expect(start, label).toBeLessThanOrEqual(9)
              // Tanpa hiragana dan katakana dasar yang lulus, tidak ada unit yang dilewati.
              if (hira === 0 || kata === 0) expect(start, label).toBe(1)
            }
})

test('tes penempatan: unit di tahap awal dicari dengan pencarian biner', () => {
  const stages = [
    { id: 1, units: ['u1', 'u2', 'u3', 'u4', 'u5'] },
    { id: 2, units: ['u6', 'u7', 'u8', 'u9', 'u10', 'u11', 'u12'] },
    { id: 3, units: ['u13'] },
  ]
  const hiragana = [{ tier: 'dasar' as const, correct: 4, total: 4 }]
  const scores = {
    hiragana,
    katakana: null,
    stages: [
      { stage: 1, correct: 4, total: 4 },
      { stage: 3, correct: 1, total: 4 },
      { stage: 2, correct: 2, total: 4 },
    ],
  }
  const units = probeUnits(scores, stages)
  expect(units[0]).toBe('u6')
  const pass = (unit: string) => ({ unit, correct: 3, total: 3 })
  const fail = (unit: string) => ({ unit, correct: 1, total: 3 })
  expect(nextUnitProbe(units, [])).toBe('u9')
  expect(nextUnitProbe(units, [pass('u9')])).toBe('u11')
  expect(nextUnitProbe(units, [pass('u9'), fail('u11')])).toBe('u10')
  expect(nextUnitProbe(units, [pass('u9'), fail('u11'), pass('u10')])).toBeNull()
  expect(
    placementStartUnit({ ...scores, units: [pass('u9'), fail('u11'), pass('u10')] }, stages),
  ).toBe('u11')
  // Tidak mulai dari Unit 6 hanya karena pos Tahap 2 belum lulus.
  expect(placementStartUnit({ ...scores, units: [pass('u9'), pass('u11')] }, stages)).toBe('u12')
  // Pos tahap yang tidak benar sama sekali: mulai dari unit pertamanya tanpa uji unit.
  const blank = {
    ...scores,
    stages: [scores.stages[0]!, scores.stages[1]!, { stage: 2, correct: 0, total: 4 }],
  }
  expect(probeUnits(blank, stages)).toEqual([])

  const q = (id: string, type: string, items: string[]) =>
    ({ id, type, items }) as unknown as Question
  const picked = unitProbeQuestions([
    q('a', 'L03', ['vocab:a']),
    q('b', 'L05', ['vocab:b']),
    q('c', 'L03', ['kanji:半']),
    q('d', 'L06', ['pat:x']),
    q('e', 'L09', ['vocab:e']),
    q('f', 'L02', ['vocab:f']),
  ])
  expect(picked.map((question) => question.id)).toEqual(['d', 'e', 'a'])
})

test('sesi: satu kata tidak diulang terus, sisanya diganti soal kalimat', () => {
  const word = (id: string, item: string) =>
    ({
      id,
      type: 'L03',
      prompt: { jp: item },
      choices: ['a', 'b'],
      answer: 'a',
      items: [`vocab:${item}`],
    }) as unknown as Question
  const sentence = (id: string, items: string[], jp: string) =>
    ({ id, type: 'L06', prompt: { id: 'x' }, tokens: [jp, 'です'], items }) as unknown as Question
  const session = [1, 2, 3, 4, 5, 6].map((n) => word(`q${n}`, 'mizu'))
  const pool = [
    sentence('q1', ['vocab:mizu', 'pattern:desu'], 'みず'),
    sentence('q2', ['vocab:ocha'], 'おちゃ'),
    sentence('q3', ['vocab:asa'], 'あさ'),
    sentence('q4', ['vocab:pan'], 'パン'),
    sentence('q5', ['vocab:gohan'], 'ごはん'),
    sentence('q6', ['vocab:koohii'], 'コーヒー'),
  ]
  const known = new Set(['pattern:desu', 'vocab:ocha', 'vocab:pan', 'vocab:gohan', 'vocab:koohii'])
  const out = diversifyLesson(session, pool, known, () => true)
  // Soal perkenalan tetap di depan, kata tidak lebih dari batas, kalimat hanya dari butir yang dikenal.
  expect(out[0]).toBe(session[0])
  expect(
    out.filter((question) => question.items.includes('vocab:mizu')).length,
  ).toBeLessThanOrEqual(MAX_REPEAT)
  expect(out.filter(isSentence).length).toBeGreaterThan(0)
  expect(out.some((question) => question.items.includes('vocab:asa'))).toBe(false)
  expect(new Set(out.map((question) => question.id)).size).toBe(out.length)
})

test('kombo: pop di 5 dan 10, eskalasi 3 tier akurat', () => {
  expect([1, 4, 5, 6, 10, 15].map(comboPageFor)).toEqual([null, null, 5, null, 10, null])
  expect([0, 1, 2, 4, 5, 9, 10, 18].map(comboTierFor)).toEqual([null, null, 1, 1, 2, 2, 3, 3])
})

test.describe('menulis goresan', () => {
  // Jalur lurus dari (10, 50) ke (90, 50), diambil di 25 titik seperti pemutar.
  const line = (length: number) =>
    Array.from({ length: 25 }, (_, i) => ({ x: 10 + (length * i) / 24, y: 50 }))
  const along = (from: number, to: number, y = 50, count = 12) =>
    Array.from({ length: count }, (_, i) => ({ x: from + ((to - from) * i) / (count - 1), y }))

  test('goresan yang mengikuti jalur diterima, arah terbalik atau menyimpang ditolak', () => {
    const samples = line(80)
    expect(matchesSamples(samples, 80, along(10, 90))).toBe(true)
    expect(matchesSamples(samples, 80, along(90, 10))).toBe(false)
    expect(matchesSamples(samples, 80, along(10, 90, 75))).toBe(false)
    expect(matchesSamples(samples, 80, along(10, 30))).toBe(false)
  })

  test('goresan pendek dan kanji yang ramai dinilai lebih longgar, huruf biasa tidak', () => {
    expect(toleranceScale(60, 3)).toBe(1)
    expect(toleranceScale(60, 12)).toBeGreaterThan(1)
    expect(toleranceScale(10, 3)).toBeGreaterThan(toleranceScale(60, 12))
    // Titik kecil yang mulainya meleset 16 satuan masih diterima, tapi 40 satuan tidak.
    const dot = Array.from({ length: 25 }, (_, i) => ({
      x: 50 + (6 * i) / 24,
      y: 50 + (6 * i) / 24,
    }))
    const drift = [
      { x: 62, y: 61 },
      { x: 59, y: 58 },
      { x: 56, y: 56 },
    ]
    expect(matchesSamples(dot, 8.5, drift, 3)).toBe(true)
    const far = [
      { x: 90, y: 90 },
      { x: 70, y: 70 },
      { x: 56, y: 56 },
    ]
    expect(matchesSamples(dot, 8.5, far, 3)).toBe(false)
    // Goresan panjang tidak dilonggarkan: awal yang meleset 20 satuan ditolak.
    expect(matchesSamples(line(80), 80, along(30, 90))).toBe(false)
  })

  // Pemilik, 29 November 2026: urutan goresan yang keliru tidak membuat jawaban salah, tapi tetap tidak diterima.
  test('goresan yang cocok dengan goresan berikutnya dinilai urutan keliru, bukan meleset', () => {
    const at = (y: number) => ({ samples: line(80).map((p) => ({ ...p, y })), total: 80 })
    const strokes = [at(20), at(50), at(80)]
    expect(classifyStroke(strokes, 0, along(10, 90, 20))).toBe('match')
    expect(classifyStroke(strokes, 0, along(10, 90, 50))).toBe('order')
    expect(classifyStroke(strokes, 0, along(10, 90, 80))).toBe('order')
    expect(classifyStroke(strokes, 1, along(10, 90, 20))).toBe('miss')
    const backwardTwin = [at(20), { samples: [...at(20).samples].reverse(), total: 80 }]
    expect(classifyStroke(backwardTwin, 0, along(90, 10, 20))).toBe('miss')
    const nearTwin = [at(20), { samples: [...at(28).samples].reverse(), total: 80 }]
    expect(classifyStroke(nearTwin, 0, along(90, 10, 28))).toBe('order')
    expect(classifyStroke(nearTwin, 0, along(90, 10, 20))).toBe('miss')
    expect(classifyStroke(strokes, 0, along(90, 10, 50))).toBe('miss')
    expect(classifyStroke(strokes, 2, along(10, 90, 80))).toBe('match')
  })
})

// Ajakan Mochi ke "Pelajari kata" dihapus: kata baru hanya dikenalkan di peta Paw (pilot, 28 November 2026).
test('ajakan santai: Ace untuk jawaban keliru, lalu Miko untuk kanji, tanpa ajakan kata', () => {
  const unit = { items: ['vocab:hon', 'kanji:日'] }
  const done = { lvl: 1, due: 0, seen: 1, wrong: 0 } as never
  expect(pickInvite({ mistakes: 2, unit, items: {} })).toMatchObject({
    host: 'ace',
    count: 2,
    path: '/ulangan/sesi?jenis=weak',
  })
  expect(pickInvite({ mistakes: 0, unit, items: {} })).toMatchObject({ host: 'miko' })
  // Tidak ada yang relevan: tidak ada ajakan.
  expect(pickInvite({ mistakes: 0, unit, items: { 'kanji:日': done } })).toBeNull()
})

test('kanji di jalan: sesi kanji melatih kata, susun kata, dan papan kota', async () => {
  const { kanjiOrder, planKanjiSession } = await import('../../src/domain/kanjiSession.ts')
  const { readFileSync } = await import('node:fs')
  const items = JSON.parse(readFileSync('content/items.json', 'utf8')) as Item[]
  const signs = JSON.parse(readFileSync('content/signs.json', 'utf8')).signs as CitySign[]
  const dictionary = Object.fromEntries(items.map((item) => [item.id, item]))
  const kanji = items.filter((item) => item.type === 'kanji')
  // Setiap kanji punya daftar kata dengan bacaannya, paling banyak 6.
  for (const item of kanji) expect(item.words?.length ?? 0).toBeLessThanOrEqual(6)
  expect(dictionary['kanji:日']?.words?.map((word) => word.jp)).toContain('日本')
  // Semua kanji sudah dipelajari: latihan memakai cara baca kata dan papan kota.
  const done = { lvl: 1, due: 0, ok: 0, ng: 0, last: 0 }
  const srs = Object.fromEntries(kanji.map((item) => [item.id, done]))
  const practice = planKanjiSession('practice', srs, dictionary, signs)
  expect(practice.questions.some((q) => q.type === 'L03' && q.sign)).toBe(true)
  const reading = practice.questions.find((q) => q.type === 'L04' && q.reading)
  expect(reading).toBeDefined()
  if (reading?.type === 'L04')
    expect(reading.choices.every((choice) => !/[一-龯]/.test(choice))).toBe(true)
  // Kenalan 学 dan 生: soal susun kata dari ubin kanji 学 + 生.
  // Kanji sebelum 学 diambil dari urutan cakupan.
  const ordered = kanjiOrder(dictionary)
  const before = Object.fromEntries(
    ordered
      .slice(
        0,
        ordered.findIndex((item) => item.jp === '学'),
      )
      .map((item) => [item.id, done]),
  )
  const learn = planKanjiSession('learn', before, dictionary, signs)
  expect(learn.freshIds).toEqual(['kanji:学', 'kanji:生'])
  expect(learn.questions.some((q) => q.type === 'L04' && q.reading)).toBe(false)
  const build = learn.questions.find((q) => q.type === 'L06')
  expect(build?.type === 'L06' && build.tokens).toEqual(['学', '生'])
})

test('kanji di jalan: kata kana ditulis kanji hanya mulai unit bentuk kanjinya', async () => {
  const { readFileSync } = await import('node:fs')
  const unit = (id: string) => readFileSync(`content/units/${id}.json`, 'utf8')
  // Kota 1 tanpa kanji sama sekali.
  const kota1 = Array.from({ length: 16 }, (_, i) => unit(`f-u${i + 1}`)).join('')
  expect(/[一-龯]/.test(kota1)).toBe(false)
  // Angka dikenalkan dalam kana di Fukuoka, lalu dipakai dengan kanji pada jam di awal Hiroshima.
  expect(unit('f-u7')).toContain('いち')
  expect(unit('h-u1')).toContain('一時')
  const items = JSON.parse(readFileSync('content/items.json', 'utf8')) as Item[]
  expect(items.find((item) => item.id === 'vocab:ichi')).toMatchObject({
    jp: 'いち',
    kanji: '一',
    kanjiFrom: 'h-u1',
  })
})

test('pustaka kanji: cakupan per paw, lalu kanji lama, dengan hitungan kota', () => {
  const dictionary = Object.fromEntries((itemsJson as Item[]).map((item) => [item.id, item]))
  const ordered = kanjiOrder(dictionary)
  expect(ordered.slice(0, 7).map((item) => item.jp)).toEqual([
    '人',
    '名',
    '国',
    '学',
    '生',
    '何',
    '本',
  ])
  expect(ordered.slice(0, 100).every((item) => item.jlpt === 'N5')).toBe(true)
  expect(ordered.slice(100).every((item) => item.jlpt !== 'N5')).toBe(true)
  for (let index = 1; index < 100; index++)
    expect(ordered[index]!.paw!).toBeGreaterThanOrEqual(ordered[index - 1]!.paw!)
  expect(ordered.filter((item) => item.paw === 37).map((item) => item.jp)).toEqual([
    '多',
    '少',
    '赤',
    '安',
  ])
  const later = Object.fromEntries(
    Object.entries(dictionary).filter(([, item]) => item.jlpt !== 'N5'),
  )
  expect(ordered.slice(100)).toEqual(kanjiOrder(later))
  expect(kanjiLibrary(ordered).map((group) => [group.id, group.kanji.length])).toEqual([
    ['fukuoka', 54],
    ['hiroshima', 46],
    ['okayama', 96],
    ['kobe', 110],
    ['osaka', 120],
    ['kyoto', 120],
    ['nagoya', 120],
    ['shizuoka', 120],
    ['yokohama', 120],
    ['tokyo', 120],
    ['sendai', 120],
  ])
  expect(kanjiOrder({})).toEqual([])
  expect(kanjiLibrary([])).toEqual([])
})

test('kanji tersedia: paw belum dikirim, selesai, berikutnya aktif, dan masih terkunci', () => {
  const characters = [2, 3, 4].map((paw): Item => ({
    id: `kanji:${paw}`,
    type: 'kanji',
    jp: String(paw),
    audioText: '',
    jlpt: 'N5',
    paw,
  }))
  const later: Item = { id: 'kanji:後', type: 'kanji', jp: '後', audioText: '' }
  const course = {
    stages: [{ units: [{ id: 'paw-02', lessons: [{ id: 'paw-03' }] }] }],
  } as unknown as Course
  const progress = emptyProgress()
  expect([...availableKanji(characters, course, progress, [null])]).toEqual(['kanji:4'])
  expect([...availableKanji(characters, course, progress, ['paw-02'])]).toEqual(['kanji:4'])
  expect([...availableKanji(characters, course, progress, ['paw-03'])]).toEqual([
    'kanji:2',
    'kanji:4',
  ])
  progress.units['paw-02'] = { status: 'completed' }
  progress.lessons['paw-03'] = {
    completedAt: 1,
    bestAccuracy: 1,
    timesCompleted: 1,
    sessionsDone: 1,
  }
  expect([...availableKanji(characters, course, progress, [])]).toEqual(
    characters.map((item) => item.id),
  )
  // Kanji yatim tanpa Paw tidak terbuka sebelum dipetakan ke kurikulum.
  expect([...availableKanji([later], course, progress, [])]).toEqual([])
  expect([...availableKanji([], course, progress, [])]).toEqual([])
  expect([
    ...availableKanji(characters, { contentVersion: 11, stages: [] }, emptyProgress(), []),
  ]).toEqual(characters.map((item) => item.id))
})

test('kanji tersedia: Kobe sudah rilis, kanjinya mengikuti aturan Paw biasa', () => {
  expect([kanjiPawCity(2), kanjiPawCity(25), kanjiPawCity(72), kanjiPawCity(73)]).toEqual([
    'fukuoka',
    'hiroshima',
    'okayama',
    'kobe',
  ])
  const dictionary = Object.fromEntries((itemsJson as Item[]).map((item) => [item.id, item]))
  const ordered = kanjiOrder(dictionary)
  const kobe = ordered.filter((item) => item.paw !== undefined && item.paw > 72 && item.paw <= 168)
  expect(kobe.map((item) => item.jp).slice(0, 2)).toEqual(['住', '家'])
  const course = { stages: [] } as unknown as Course
  const progress = emptyProgress()
  const user = availableKanji(ordered, course, progress, [null])
  expect(kobe.every((item) => user.has(item.id))).toBe(true)
  const admin = availableKanji(ordered, course, progress, [null], true)
  expect([...admin].filter((id) => (dictionary[id]?.paw ?? 0) <= 168)).toEqual([...user])
  expect(admin.size).toBeGreaterThan(user.size)
  // Seperti pengguna yang sudah tamat Okayama: semua kanji ber-Paw sampai Paw 72 sudah dipelajari, jadi kanji
  // berikutnya datang dari Kobe Paw 73, sama untuk pengguna biasa dan admin.
  const learned = Object.fromEntries(
    ordered
      .filter((item) => item.paw !== undefined && item.paw <= 72)
      .map((item) => [item.id, { lvl: 1, due: 1, last: 1, ok: 1, ng: 0 }]),
  )
  expect(nextKanjiToLearn(dictionary, learned, user).map((item) => item.jp)).toEqual(['住', '家'])
  expect(nextKanjiToLearn(dictionary, learned, admin).map((item) => item.jp)).toEqual(['住', '家'])
})

test('sesi kanji: kata pembawa dahulu, latihan dipandu, lalu produksi mandiri', () => {
  const dictionary = Object.fromEntries((itemsJson as Item[]).map((item) => [item.id, item]))
  const available = new Set(['kanji:学', 'kanji:生'])
  const plan = planKanjiSession('learn', {}, dictionary, [], {}, available)
  expect(plan.freshIds).toEqual(['kanji:学', 'kanji:生'])
  const teaching = kanjiSessionDictionary(dictionary)
  for (const id of plan.freshIds) {
    const item = dictionary[id]!
    const carrierId = `kanjicarrier:${item.jp}`
    const carrierIndex = plan.questions.findIndex((question) => question.items.includes(carrierId))
    const kanjiIndex = plan.questions.findIndex((question) => question.items.includes(id))
    expect(carrierIndex).toBeLessThan(kanjiIndex)
    expect(teaching[carrierId]).toMatchObject({
      jp: item.carrier!.jp,
      meaning: item.carrier!.meaning,
    })
    expect(teaching[carrierId]!.romaji).toBeUndefined()
    expect(
      plan.questions.some(
        (question) => question.type === 'L08' && question.guided && question.items.includes(id),
      ),
    ).toBe(true)
  }
  expect(
    plan.questions.slice(-2).map((question) => question.type === 'L08' && !question.guided),
  ).toEqual([true, true])
  expect(planKanjiSession('learn', {}, dictionary, [], {}, new Set()).questions).toEqual([])
})

test('kanji: pengenalan tidak menguasai, hanya produksi mandiri yang bisa melewati batas', () => {
  const now = 1_800_000_000_000
  const base = { lvl: KANJI_RECOGNITION_CAP, due: 0, ok: 4, ng: 0, last: 0 }
  const before = { 'kanji:人': base, 'vocab:hito': base }
  for (const type of ['L03', 'L04', 'L05', 'L06', 'reading', 'guided L08']) {
    const answer = { itemIds: ['kanji:人', 'vocab:hito'], correct: true }
    const result = applyAnswers(before, [answer], now)
    expect(result.items['kanji:人']!.lvl, type).toBe(KANJI_RECOGNITION_CAP)
    expect(result.items['vocab:hito']!.lvl).toBe(MASTERED_LEVEL)
  }
  const production = { itemIds: ['kanji:人'], correct: true, production: true }
  expect(applyAnswers(before, [production], now).items['kanji:人']!.lvl).toBe(MASTERED_LEVEL)
  expect(
    applyAnswers(before, [{ ...production, production: false }, production], now).items['kanji:人']!
      .lvl,
  ).toBe(MASTERED_LEVEL)
  expect(
    applyAnswers(before, [{ ...production, correct: false }, production], now).items['kanji:人']!
      .lvl,
  ).toBeLessThan(KANJI_RECOGNITION_CAP)
  expect(applyAnswers(before, [{ ...production, correct: false }], now).items['kanji:人']!.ng).toBe(
    1,
  )
  expect(
    applyAnswers({ 'kanji:人': { ...base, due: now + 1 } }, [production], now).items['kanji:人']!
      .lvl,
  ).toBe(KANJI_RECOGNITION_CAP)
  expect(applyAnswers({}, [production], now).items).toEqual({})
  expect(applyAnswers(before, [], now).items).toEqual(before)
})

test('tantangan kilat: deret soal dari kata yang dipelajari dan bonus waktu tiap kombo 5', async () => {
  const { buildFlashDeck, flashBonus, FLASH_MIN_WORDS } = await import('../../src/domain/flash.ts')
  const { readFileSync } = await import('node:fs')
  const items = JSON.parse(readFileSync('content/items.json', 'utf8')) as Item[]
  const dictionary = Object.fromEntries(items.map((item) => [item.id, item]))
  const vocab = items.filter((item) => item.type === 'vocab' && item.meaning).slice(0, 80)
  const srs = Object.fromEntries(
    vocab.map((item, index) => [item.id, { lvl: 1, due: 0, ok: 0, ng: 0, last: index }]),
  )
  // Terlalu sedikit kata: belum bisa dimainkan.
  const few = Object.fromEntries(Object.entries(srs).slice(0, FLASH_MIN_WORDS - 1))
  expect(buildFlashDeck(few, dictionary, 'all')).toEqual([])
  const recent = buildFlashDeck(srs, dictionary, 'recent')
  expect(recent.length).toBeGreaterThanOrEqual(40)
  // Cakupan "Terbaru": hanya 60 kata yang terakhir disentuh.
  const newest = new Set(vocab.slice(-60).map((item) => item.id))
  expect(recent.every((q) => q.items.every((id) => newest.has(id)))).toBe(true)
  expect(new Set(recent.map((q) => q.type))).toEqual(new Set(['L03', 'L04']))
  expect(recent.every((q) => q.choices.includes(q.answer))).toBe(true)
  expect([1, 4, 5, 6, 10].map(flashBonus)).toEqual([0, 0, 2, 0, 2])
})

test('ganti corak: warna tetap kalau ada, kalau tidak pakai warna terdekat', () => {
  const abu = { ...STARTER_LOOK, pattern: 'tabby' as const, color: 'abu' as const }
  expect(withPattern(abu, 'polos').color).toBe('abu')
  expect(withPattern({ ...abu, color: 'oranye' }, 'polos').color).toBe('hitam')
  expect(withPattern({ ...abu, color: 'oranye' }, 'tuxedo').color).toBe('hitam')
  expect(withPattern({ ...abu, color: 'hitam' }, 'calico').color).toBe('oranye')
  expect(withPattern({ ...abu, color: 'oranye' }, 'siam').color).toBe('cokelat')
})

test('penampilan kucing: belang tiga satu kombinasi, mata biru hanya siam dan putih polos', () => {
  expect(colorOptions('calico')).toEqual(['oranye'])
  expect(eyeOptions({ pattern: 'siam', color: 'abu' })).toEqual(['biru'])
  expect(eyeOptions({ pattern: 'polos', color: 'putih' })).toContain('biru')
  expect(eyeOptions({ pattern: 'tabby', color: 'oranye' })).not.toContain('biru')
  const kuning = { ...STARTER_LOOK, eyes: 'kuning' as const }
  expect(withPattern(kuning, 'siam').eyes).toBe('biru')
  const putih = {
    ...STARTER_LOOK,
    pattern: 'polos' as const,
    color: 'putih' as const,
    eyes: 'biru' as const,
  }
  expect(withColor(putih, 'hitam').eyes).toBe('kuning')
  expect(withPattern(putih, 'tabby')).toMatchObject({ color: 'krem', eyes: 'kuning' })
})

test('penampilan kucing: pilihan lama dipetakan ke pilihan terdekat', () => {
  const old = (look: Record<string, string>) => normalizeLook({ ...STARTER_LOOK, ...look })
  expect(old({ pattern: 'tutul', color: 'emas', eyes: 'tembaga' })).toMatchObject({
    pattern: 'tabby',
    color: 'oranye',
    eyes: 'kuning',
  })
  expect(old({ pattern: 'tabby', color: 'perak', eyes: 'emas' })).toMatchObject({
    color: 'abu',
    eyes: 'kuning',
  })
  expect(old({ pattern: 'telon', color: 'krem' })).toMatchObject({
    pattern: 'calico',
    color: 'oranye',
  })
  expect(old({ pattern: 'kembang', color: 'abu' })).toMatchObject({
    pattern: 'calico',
    color: 'oranye',
  })
  expect(old({ pattern: 'siam', color: 'oranye', eyes: 'hijau' })).toMatchObject({
    color: 'cokelat',
    eyes: 'biru',
  })
  expect(old({ pattern: 'tabby', color: 'oranye', eyes: 'biru' }).eyes).toBe('kuning')
  expect(normalizeLook({ pattern: 'asli', eyes: 'biru' })).toMatchObject({
    pattern: 'asli',
    eyes: 'biru',
  })
  expect(normalizeLook(undefined)).toEqual(normalizeLook({}))
})

test('kunci suara: soal pelajaran tetap, suara kucing diberi awalan pembicara', () => {
  expect(voiceKey('おちゃを のみますか。')).toBe('おちゃをのみますか')
  expect(voiceKey('おちゃを のみますか。', true)).toBe('slow:おちゃをのみますか')
  expect(voiceKey('おちゃを のみますか。', false, 'atum')).toBe('atum|おちゃをのみますか')
  expect(voiceKey('どうも。', false, 'me')).toBe('me|どうも')
})

test('huruf bersuara: sesi Pelajari huruf memuat soal dengar lalu pilih huruf', () => {
  const letter = (jp: string, romaji: string) => ({
    id: `kana:hira:${romaji}`,
    type: 'kana' as const,
    jp,
    romaji,
    audioText: jp,
  })
  const fresh = [letter('か', 'ka'), letter('き', 'ki')]
  const known = [letter('あ', 'a'), letter('い', 'i'), letter('う', 'u')]
  const silent = kanaLearnQuestions(fresh, known)
  expect(silent.some((question) => question.type === 'L02')).toBe(false)
  const voiced = kanaLearnQuestions(fresh, known, [], () => true)
  const listen = voiced.filter((question) => question.type === 'L02')
  expect(listen.length).toBeGreaterThan(0)
  for (const question of listen) {
    if (question.type !== 'L02') continue
    expect(question.choices).toContain(question.answer)
    expect(question.audioText).toBe(question.answer)
  }
})

test('pelajari huruf: satu baris tabel per sesi, baris pendek disambung', () => {
  const table = kanaJson as unknown as Parameters<typeof nextKanaToLearn>[0]
  const learn = (done: string[]) => {
    const srs = Object.fromEntries(
      done.map((id) => [id, { lvl: 1, due: 0, ok: 1, ng: 0, last: 0 }]),
    )
    return nextKanaToLearn(table, 'hira', srs)
      .map((cell) => cell.kana)
      .join('')
  }
  const ids = (kana: string) =>
    [...kana].map(
      (char) =>
        Object.values(table.hira)
          .flat(2)
          .find((cell) => cell?.kana === char)?.id ?? '',
    )
  expect(learn([])).toBe('あいうえお')
  expect(learn(ids('あいうえお'))).toBe('かきくけこ')
  const gojuon = 'あいうえおかきくけこさしすせそたちつてとなにぬねのはひふへほまみむめも'
  expect(learn(ids(gojuon))).toBe('やゆよ')
  expect(learn(ids(gojuon + 'やゆよらりるれろ'))).toBe('わをん')
  expect(learn(ids('あいう'))).toBe('えお')
})

test('latihan huruf sesudah lulus kana: huruf bergiliran ke semua huruf, yang lemah tetap didahulukan', () => {
  const table = kanaJson as unknown as Parameters<typeof kanaOrder>[0]
  const dictionary = Object.fromEntries(
    (itemsJson as unknown as Item[]).map((item) => [item.id, item]),
  )
  const ids = kanaOrder(table, 'hira').map((cell) => cell.id)
  const DAY = 24 * 3600 * 1000
  let now = 1_800_000_000_000
  // Lulus kana memberi semua huruf level dan waktu yang sama (seedKanaReview).
  let srs: Record<string, SrsItem> = Object.fromEntries(
    ids.map((id) => [id, { lvl: 3, due: now + 2 * DAY, ok: 3, ng: 0, last: now }]),
  )
  const practised = (questions: Question[]) =>
    new Set(
      questions
        .filter((q) => q.type === 'L01' || q.type === 'L02' || q.type === 'L04')
        .flatMap((q) => q.items)
        .filter((id) => ids.includes(id)),
    )
  const seen = new Set<string>()
  let previous = new Set<string>()
  for (let session = 0; session < 16; session += 1) {
    now += 60_000
    const { questions } = planKanaSession('practice', table, 'hira', srs, dictionary)
    const focus = practised(questions)
    expect(focus.size).toBeGreaterThanOrEqual(5)
    expect(questions.filter((q) => q.type === 'L08')).toHaveLength(2)
    expect([...focus].filter((id) => previous.has(id)).length).toBeLessThan(focus.size)
    for (const id of questions.flatMap((q) => q.items)) if (ids.includes(id)) seen.add(id)
    previous = focus
    srs = applyAnswers(
      srs,
      questions.map((q) => ({ itemIds: q.items, correct: true })),
      now,
    ).items
  }
  expect(seen.size).toBe(ids.length)

  const weak = ids[ids.length - 1]!
  srs = { ...srs, [weak]: { ...srs[weak]!, lvl: 1, ng: 2 } }
  for (let session = 0; session < 3; session += 1) {
    const { questions } = planKanaSession('practice', table, 'hira', srs, dictionary)
    expect(practised(questions).has(weak)).toBe(true)
  }
})

test('latihan bebas berganti butir tiap sesi walau level tidak naik', () => {
  const items = itemsJson as unknown as Item[]
  const dictionary = Object.fromEntries(items.map((item) => [item.id, item]))
  const now = 1_800_000_000_000
  const words = items.filter((item) => item.type === 'vocab').slice(0, 300)
  const kanji = items.filter((item) => item.type === 'kanji').slice(0, 100)
  const open = new Set(kanji.map((item) => item.jp))
  const unit = words.slice(0, 40).map((item) => item.id)
  type Srs = Record<string, SrsItem>
  const plans: { name: string; learned: Item[]; plan: (srs: Srs, now: number) => Question[] }[] = [
    {
      name: 'kata',
      learned: words,
      plan: (srs) => planWordSession('practice', srs, words).questions,
    },
    {
      name: 'kanji',
      learned: kanji,
      plan: (srs) => planKanjiSession('practice', srs, dictionary, [], {}, open).questions,
    },
    {
      name: 'kata lemah',
      learned: words,
      plan: (srs, at) => buildPractice('weak', srs, dictionary, at, () => true),
    },
    {
      name: 'ulang unit',
      learned: words.slice(0, 40),
      plan: (srs, at) => buildUnitPractice(unit, srs, dictionary, [], at, () => true),
    },
    {
      name: 'kilat terbaru',
      learned: words,
      plan: (srs) => buildFlashDeck(srs, dictionary, 'recent', () => true).slice(0, 20),
    },
  ]
  // Semua setara, atau tiga butir lebih lemah dari yang lain.
  for (const weaker of [0, 3])
    for (const { name, learned, plan } of plans) {
      let srs: Srs = Object.fromEntries(
        learned.map((item, i) => [
          item.id,
          { lvl: i < weaker ? 1 : 3, due: now * 2, ok: 1, ng: 0, last: now - 1000 - i },
        ]),
      )
      const times = new Map<string, number>()
      for (let session = 0; session < 6; session += 1) {
        const at = now + session * 60_000
        const ids = [...new Set(plan(srs, at).flatMap((question) => question.items))].filter(
          (id) => srs[id],
        )
        for (const id of ids) times.set(id, (times.get(id) ?? 0) + 1)
        srs = applyAnswers(
          srs,
          ids.map((id) => ({ itemIds: [id], correct: true })),
          at,
        ).items
      }
      expect(times.size, name).toBeGreaterThanOrEqual(30)
      expect(Math.max(...times.values()), name).toBeLessThan(6)
    }
})

test('ulang unit tamat: soal kalimat dari unit itu, bukan pola sebagai kata', () => {
  const dictionary = Object.fromEntries(
    (itemsJson as unknown as Item[]).map((item) => [item.id, item]),
  )
  const lessons = (unitFU9 as unknown as { lessons: { sessions: { questions: Question[] }[] }[] })
    .lessons
  const pool = lessons.flatMap((lesson) => lesson.sessions.flatMap((session) => session.questions))
  const unitItems = [...new Set(pool.flatMap((question) => question.items))]
  const srs = Object.fromEntries(
    Object.keys(dictionary).map((id) => [id, { lvl: 2, due: 0, ok: 1, ng: 0, last: 0 }]),
  )
  const questions = buildUnitPractice(unitItems, srs, dictionary, pool, 1)
  expect(questions.length).toBe(UNIT_PRACTICE_SIZE)
  for (const question of questions) {
    if (question.type === 'L03') expect(question.prompt.jp).not.toMatch(/^(N|〜)/)
  }
})

test('gerbang kana: tahap tempat kanji mulai menunggu ujian tahap sebelumnya', () => {
  const course = stagesJson as unknown as Parameters<typeof buildCourseView>[0]
  const index = course.stages.findIndex((stage) => stage.city === 'hiroshima')
  const gate = course.stages[index]
  expect(gate?.units[0]?.id).toBe('h-u1')
  expect(gate?.kanaGate).toBe(course.stages[index - 1]?.exam?.id)
  const progress = emptyProgress()
  for (const stage of course.stages.slice(0, index))
    for (const unit of stage.units) progress.units[unit.id] = { status: 'completed' }
  const hiroshima = (view: ReturnType<typeof buildCourseView>) =>
    view.stages.find((stage) => stage.city === 'hiroshima')?.units[0]
  const closed = hiroshima(buildCourseView(course, progress))
  expect(closed?.status).toBe('locked')
  expect(closed?.gated).toBe(true)
  expect(hiroshima(buildCourseView(course, progress, true))?.status).toBe('current')
  progress.units[gate?.kanaGate ?? ''] = { status: 'completed' }
  expect(hiroshima(buildCourseView(course, progress))?.status).toBe('current')
})

test('surat: terbuka setelah ujian tahap lulus, satu tawaran, kpm', () => {
  const course = stagesJson as unknown as Course
  const base = lettersJson.letters as unknown as LetterScript[]
  const first = base[0] as LetterScript
  // Surat kedua tiruan di tahap sesudahnya, untuk memeriksa bahwa hanya satu yang ditawarkan.
  const later = course.stages.find((stage) => stage.id === 5)
  const second = { ...first, id: 'surat-tes', stage: later?.id ?? 5 }
  const letters = [first, second]
  const progress = emptyProgress()
  expect(unlockedLetters(course, progress, letters)).toHaveLength(0)
  expect(letterToOffer(course, progress, letters)).toBeNull()

  const exam = (id: number) => course.stages.find((stage) => stage.id === id)?.exam?.id ?? ''
  progress.units[exam(first.stage)] = { status: 'completed' }
  expect(unlockedLetters(course, progress, letters).map((l) => l.id)).toEqual([first.id])
  expect(letterToOffer(course, progress, letters)?.id).toBe(first.id)

  // Dua surat terbuka (lompat tahap): hanya tahap paling akhir yang ditawarkan, yang lain menunggu.
  progress.units[exam(second.stage)] = { status: 'completed' }
  expect(newLetters(course, progress, letters)).toHaveLength(2)
  expect(letterToOffer(course, progress, letters)?.id).toBe('surat-tes')

  // Sudah dibuka: tidak lagi baru, tidak ditawarkan.
  progress.lessons['surat-tes'] = {
    completedAt: null,
    bestAccuracy: 0,
    timesCompleted: 0,
    sessionsDone: 0,
    openedAt: 1,
  }
  expect(letterToOffer(course, progress, letters)?.id).toBe(first.id)
  progress.lessons[first.id] = { ...progress.lessons['surat-tes'] }
  expect(letterToOffer(course, progress, letters)).toBeNull()
  expect(unlockedLetters(course, progress, letters)).toHaveLength(2)

  expect(first.sheets.reduce((sum, sheet) => sum + sheetChars(sheet), 0)).toBe(first.chars)
  expect(cpm(120, 60000)).toBe(120)
  expect(cpm(139, 90000)).toBe(93)
  expect(cpm(120, READ_MAX_MS + 1)).toBeNull()
  expect(cpm(120, 0)).toBeNull()
})

test('surat: simpan kata menandai butir jatuh tempo', () => {
  const now = 1_000_000
  const fresh = markDue({}, 'vocab:letter-he', now)
  expect(fresh.due).toBe(now)
  expect(fresh.lvl).toBe(1)
  const known = { lvl: 4, due: now + 99999, ok: 5, ng: 1, last: 5 }
  expect(markDue({ a: known }, 'a', now)).toEqual({ ...known, due: now })
  const overdue = { ...known, due: now - 5 }
  expect(markDue({ a: overdue }, 'a', now).due).toBe(now - 5)
})

test('surat: waktu baca dibandingkan dengan waktu terbaik', () => {
  expect(readVerdict(undefined, 80_000)).toEqual({ kind: 'first', ms: 80_000 })
  expect(readVerdict(80_000, 65_000)).toEqual({ kind: 'faster', ms: 65_000, by: 15_000 })
  expect(readVerdict(65_000, 80_000)).toEqual({ kind: 'best', ms: 80_000, best: 65_000 })
  expect(readVerdict(65_000, null)).toEqual({ kind: 'none' })
  expect(readVerdict(65_000, READ_MAX_MS + 1)).toEqual({ kind: 'none' })
})

test('ngobrol: penghitung lama dimigrasi per unit, unit tanpa naskah dilompati', () => {
  const course = stagesJson as unknown as Course
  const all = course.stages.flatMap((stage) => stage.units)
  const lessons: Record<string, LessonProgress> = {
    ngobrol: { completedAt: 1, bestAccuracy: 1, timesCompleted: 5, sessionsDone: 0 },
  }
  for (const unit of all) {
    const last = unit.lessons.at(-1)!
    lessons[last.id] = {
      completedAt: 1,
      bestAccuracy: 1,
      timesCompleted: 1,
      sessionsDone: last.sessions,
      xpEarned: 30,
    }
  }
  const state = initialState()
  state.user = newUser(7)
  state.progress = { ...state.progress, lessons }
  const migrated = migrate(state).progress
  // N unit pertama (urutan lama, semua unit) ditandai selesai, dan migrasi tidak mengulang.
  for (const unit of all.slice(0, 5)) expect(migrated.lessons[chatKey(unit.id)]).toBeDefined()
  expect(migrated.lessons[chatKey(all[5]!.id)]).toBeUndefined()
  expect(migrateChatCounter(course, migrated)).toBe(migrated)

  const mascot = 'atum' as const
  const every = new Set(all.map((unit) => unit.id))
  expect(nextChat(course, migrated, mascot, every)?.unit.id).toBe(all[5]!.id)
  const without = new Set([...every].filter((id) => id !== all[5]!.id))
  expect(nextChat(course, migrated, mascot, without)?.unit.id).toBe(all[6]!.id)
  // Lawan bicara ditentukan nomor unit, bukan urutan tawaran.
  expect(nextChat(course, migrated, mascot, without)?.partner).toBe(
    chatFor(course, all[6]!.id, mascot)?.partner,
  )
})

test('surat: suara pembaca ikut pengirim, surat bersama Atum, surat-h9 Mochi', () => {
  const letters = lettersJson.letters as unknown as LetterScript[]
  for (const letter of letters) {
    const expected =
      letter.id === 'surat-h9' ? 'mochi' : letter.sender === 'bersama' ? 'atum' : letter.sender
    expect(letterSpeaker(letter), letter.id).toBe(expected)
  }
  expect(letterSpeaker({ id: 'surat-o8', sender: 'bersama' })).toBe('atum')
})

test('bacaan per huruf: kana kecil, っ, ー, partikel, dan kanji', () => {
  const dictionary = new Map([
    ['わたし', { romaji: 'watashi', meaning: 'saya' }],
    ['は', { romaji: 'wa', meaning: '' }],
    ['へ', { romaji: 'e', meaning: '' }],
    ['を', { romaji: 'o', meaning: '' }],
    ['こんにちは', { romaji: 'konnichiwa', meaning: 'halo' }],
    ['学校', { romaji: 'gakkō', meaning: 'sekolah', kana: 'がっこう' }],
    ['行きます', { romaji: 'ikimasu', meaning: 'pergi', kana: 'いきます' }],
    ['一人', { romaji: 'hitori', meaning: 'sendiri', kana: 'ひとり' }],
    ['に', { romaji: 'ni', meaning: '' }],
  ])
  const readings = kanjiReadingMap([
    { type: 'kanji', jp: '学', on: 'ガク', kun: 'まな（ぶ）' },
    { type: 'kanji', jp: '校', on: 'コウ', kun: '' },
    { type: 'kanji', jp: '行', on: 'コウ、ギョウ', kun: 'い（く）' },
    { type: 'kanji', jp: '一', on: 'イチ', kun: 'ひと（つ）' },
    { type: 'kanji', jp: '人', on: 'ジン、ニン', kun: 'ひと' },
  ])
  const show = (text: string) =>
    readingLetters(text, dictionary, readings)
      .flatMap((word) => word.units)
      .filter((unit) => unit.kind === 'kana' || unit.kind === 'kanji')
      .map((unit) => `${unit.text}:${unit.romaji}`)
  expect(show('いらっしゃいませ。')).toEqual([
    'い:i',
    'ら:ra',
    'っしゃ:ssha',
    'い:i',
    'ま:ma',
    'せ:se',
  ])
  expect(show('ちょっと')).toEqual(['ちょ:cho', 'っと:tto'])
  expect(show('サンドイッチ')).toEqual(['サ:sa', 'ン:n', 'ド:do', 'イ:i', 'ッチ:cchi'])
  expect(show('にゃ')).toEqual(['にゃ:nya'])
  expect(show('コーヒー')).toEqual(['コー:kō', 'ヒー:hī'])
  expect(show('わたしはこんにちはをへ')).toEqual([
    'わ:wa',
    'た:ta',
    'し:shi',
    'は:wa',
    'こ:ko',
    'ん:n',
    'に:ni',
    'ち:chi',
    'は:wa',
    'を:o',
    'へ:e',
  ])
  expect(show('学校へ行きます。')).toEqual([
    '学:gak',
    '校:kou',
    'へ:e',
    '行:i',
    'き:ki',
    'ま:ma',
    'す:su',
  ])
  // Pembagian bacaan yang tidak pasti tetap satu kelompok.
  expect(show('一人')).toEqual(['一人:hitori'])
  const kanji = readingLetters('学校', dictionary, readings).flatMap((word) => word.units)
  expect(kanji.map((unit) => unit.kana)).toEqual(['がっ', 'こう'])
  expect(missingReadings(readingLetters('みず です。', dictionary, readings))).toEqual([])
  // Kanji tanpa bacaan dilaporkan.
  expect(
    missingReadings(readingLetters('漢', dictionary, readings)).map((unit) => unit.text),
  ).toEqual(['漢'])
})

test('soal isian: kata berkanji yang terbelah rumpang dibaca dari kalimat utuhnya', () => {
  const word = (kana: string) => ({ romaji: '', meaning: 'arti', kana })
  // Kamus tampilan memuat kanji tunggal dengan bacaan pertamanya (on), seperti displayGlossary.
  const dictionary = new Map<string, Gloss>([
    ['買', word('ばい')],
    ['買って', word('かって')],
    ['高', word('こう')],
    ['高すぎます', word('たかすぎます')],
    ['手', word('しゅ')],
    ['伝', word('でん')],
    ['手伝って', word('てつだって')],
    ['品物', word('しなもの')],
    ['おきます', { romaji: 'okimasu', meaning: 'menaruh dulu' }],
  ])
  const readings = kanjiReadingMap([
    { type: 'kanji', jp: '買', on: 'バイ', kun: 'か（う）' },
    { type: 'kanji', jp: '高', on: 'コウ', kun: 'たか（い）' },
    { type: 'kanji', jp: '手', on: 'シュ', kun: 'て' },
    { type: 'kanji', jp: '伝', on: 'デン', kun: 'つた（える）' },
    { type: 'kanji', jp: '品', on: 'ヒン', kun: 'しな' },
    { type: 'kanji', jp: '物', on: 'ブツ', kun: 'もの' },
  ])
  const kanaOf = (text: string, glosses: ReadonlyMap<string, Gloss>) =>
    readingLetters(text, glosses, readings)
      .flatMap((word) => word.units)
      .map((unit) => (unit.kind === 'kanji' ? unit.kana : unit.text))
      .join('')
  // [sebelum, jawaban, sesudah, bacaan sebelum]
  const cases = [
    ['あらかじめきっぷを買っ', 'ておきます', '', 'あらかじめきっぷをかっ'],
    ['この品物はねだんが高', 'すぎ', 'ます', 'このしなものはねだんがたか'],
    ['ちょっと手伝っ', 'て', 'ください', 'ちょっとてつだっ'],
  ] as const
  for (const [before, answer, after, reading] of cases)
    expect(kanaOf(before, fillDictionary(before, answer, after, dictionary, readings))).toBe(
      reading,
    )
  // Tanpa kamus soal, potongan jatuh ke bacaan kanji tunggal.
  expect(kanaOf('あらかじめきっぷを買っ', dictionary)).toBe('あらかじめきっぷをばいっ')
  // Kalimat tanpa kata berkanji yang terbelah memakai kamus tampilan apa adanya.
  expect(fillDictionary('これは', 'ほん', 'です', dictionary, readings)).toBe(dictionary)
})

test('furigana ubin soal susun dibaca dari kalimat utuh: 人 di 五人 にん, 何 di 何ですか なん', () => {
  const word = (kana: string) => ({ romaji: '', meaning: 'arti', kana })
  const dictionary = new Map<string, Gloss>([
    ['人', word('ひと')],
    ['五', word('ご')],
    ['五人', word('ごにん')],
    ['何', word('なに')],
    ['何ですか', word('なんですか')],
  ])
  const readings = kanjiReadingMap([
    { type: 'kanji', jp: '人', on: 'ジン、ニン', kun: 'ひと' },
    { type: 'kanji', jp: '五', on: 'ゴ', kun: 'いつ（つ）' },
    { type: 'kanji', jp: '何', on: 'カ', kun: 'なに、なん' },
  ])
  const tiles = tileDictionary(['子ども', 'は', '五', '人', 'です'], dictionary, readings)
  expect(tiles.get('人')?.kana).toBe('にん')
  expect(tiles.get('五')?.kana).toBe('ご')
  expect(tileDictionary(['それ', 'は', '何', 'ですか'], dictionary, readings).get('何')?.kana).toBe(
    'なん',
  )
  // Ubin yang bacaannya sama dengan kamus biasa tidak mengubah apa pun.
  expect(tileDictionary(['この', '人', 'は'], dictionary, readings).get('人')?.kana).toBe('ひと')
})

test('pengaturan bacaan cuma Nyala atau Mati; nilai lama Otomatis dibaca Nyala', () => {
  expect(aidOn(undefined)).toBe(true)
  expect(aidOn('auto')).toBe(true)
  expect(aidOn('always')).toBe(true)
  expect(aidOn(true)).toBe(true)
  expect(aidOn('never')).toBe(false)
  expect(aidOn(false)).toBe(false)
})

test('streak: satu kegiatan belajar sehari sudah menghitung, tanpa target XP', () => {
  const base: Stats = {
    xpTotal: 0,
    lessonsCompleted: 0,
    streakCurrent: 0,
    streakLongest: 0,
    lastGoalDate: null,
  }
  const first = applyStudied(base, '2026-11-14')
  expect(first.streakCurrent).toBe(1)
  expect(displayStreak(first, '2026-11-14')).toBe(1)
  // Belajar lagi di hari yang sama tidak menambah.
  expect(applyStudied(first, '2026-11-14')).toBe(first)
  // Kemarin belajar, hari ini belajar: bertambah.
  const second = applyStudied(first, '2026-11-15')
  expect(second.streakCurrent).toBe(2)
  expect(second.streakLongest).toBe(2)
  // Bolong sehari: tampilan jadi 0, belajar lagi mulai dari 1, rekor tetap.
  expect(displayStreak(second, '2026-11-17')).toBe(0)
  const restart = applyStudied(second, '2026-11-17')
  expect(restart.streakCurrent).toBe(1)
  expect(restart.streakLongest).toBe(2)
})

test('hari istirahat kucing: 4 hari belajar dapat 1 (maks 2), menutup bolong tanpa menambah angka', () => {
  let stats: Stats = {
    xpTotal: 0,
    lessonsCompleted: 0,
    streakCurrent: 0,
    streakLongest: 0,
    lastGoalDate: null,
  }
  // Belajar 4 hari berturut-turut: hari ke-4 memberi 1 hari istirahat dan restEarn kembali 0.
  stats = applyStudied(stats, '2026-11-01')
  expect({ s: stats.streakCurrent, b: stats.restBank, e: stats.restEarn }).toEqual({
    s: 1,
    b: 0,
    e: 1,
  })
  stats = applyStudied(stats, '2026-11-02')
  stats = applyStudied(stats, '2026-11-03')
  expect({ s: stats.streakCurrent, b: stats.restBank, e: stats.restEarn }).toEqual({
    s: 3,
    b: 0,
    e: 3,
  })
  stats = applyStudied(stats, '2026-11-04')
  expect({ s: stats.streakCurrent, b: stats.restBank, e: stats.restEarn }).toEqual({
    s: 4,
    b: 1,
    e: 0,
  })

  // Bolong 1 hari (Nov 5) dengan saldo 1: displayStreak & streakView di Nov 6 tetap 4, kemarin ditandai istirahat.
  const preview = streakView(stats, '2026-11-06')
  expect(preview.streak).toBe(4)
  expect(preview.restBank).toBe(0)
  expect(preview.restedYesterday).toBe(true)
  expect(preview.restDates).toEqual(['2026-11-05'])
  expect(displayStreak(stats, '2026-11-06')).toBe(4)

  // Belajar lagi di Nov 6: hari istirahat terpakai, tidak menambah angka hari (4 -> 5, bukan 6).
  const resumed = applyStudied(stats, '2026-11-06')
  expect(resumed.streakCurrent).toBe(5)
  expect(resumed.restBank).toBe(0)
  expect(resumed.restEarn).toBe(1)
  expect(resumed.restDates).toEqual(['2026-11-05'])

  // Isi sampai penuh 2 hari istirahat (7 hari belajar lagi = total 8 hari belajar sejak Nov 6).
  let full = resumed
  for (let d = 7; d <= 13; d += 1) {
    full = applyStudied(full, `2026-11-${String(d).padStart(2, '0')}`)
  }
  expect(full.restBank).toBe(2)
  expect(full.restEarn).toBe(0)
  // Saat sudah 2, belajar hari berikutnya menjaga restEarn berhenti di 0.
  const capped = applyStudied(full, '2026-11-14')
  expect(capped.restBank).toBe(2)
  expect(capped.restEarn).toBe(0)

  // Bolong 2 hari (Nov 15 & 16) dengan saldo 2: aman, keduanya tercatat di restDates.
  expect(displayStreak(capped, '2026-11-17')).toBe(capped.streakCurrent)
  const afterTwoRest = applyStudied(capped, '2026-11-17')
  expect(afterTwoRest.streakCurrent).toBe(capped.streakCurrent + 1)
  expect(afterTwoRest.restBank).toBe(0)
  expect(afterTwoRest.restDates).toContain('2026-11-15')
  expect(afterTwoRest.restDates).toContain('2026-11-16')

  // Bolong 2 hari dengan saldo 1: putus ke 1, restBank tetap 1, restEarn direset sebelum kredit hari ini.
  const withOne: Stats = {
    ...stats,
    streakCurrent: 6,
    streakLongest: 6,
    lastGoalDate: '2026-11-20',
    restBank: 1,
    restEarn: 3,
    restDates: [],
  }
  expect(displayStreak(withOne, '2026-11-23')).toBe(0)
  const broken = applyStudied(withOne, '2026-11-23')
  expect(broken.streakCurrent).toBe(1)
  expect(broken.streakLongest).toBe(6)
  expect(broken.restBank).toBe(1)
  expect(broken.restEarn).toBe(1)
  expect(broken.restDates).toEqual([])

  // restDates dibatasi paling banyak 14 tanggal terakhir.
  const manyDates = Array.from(
    { length: 16 },
    (_, i) => `2026-10-${String(i + 1).padStart(2, '0')}`,
  )
  const trimmed = applyStudied(
    { ...withOne, lastGoalDate: '2026-11-20', restBank: 1, restDates: manyDates },
    '2026-11-22',
  )
  expect(trimmed.restDates).toHaveLength(14)
  expect(trimmed.restDates!.at(-1)).toBe('2026-11-21')
})

test('awardKoban: klaim ganda dilewati dan sumber tanpa kunci selalu diberikan', () => {
  const start = emptyCloset(CLOSET_VERSION)
  const first = awardKoban(
    start,
    [{ key: 'sesi:f-u1-l1:1', amount: KOBAN.sesi, daily: true }],
    '2026-11-14',
  )
  expect(first.gained).toBe(2)
  expect(first.capped).toBe(false)
  expect(first.closet.earned).toBe(2)
  expect(first.closet.today).toEqual({ d: '2026-11-14', n: 2 })
  expect(first.closet.claims['sesi:f-u1-l1:1']).toBe(1)
  // Mengulang kunci yang sama memberi 0 dan tidak mengubah lemari.
  const again = awardKoban(
    first.closet,
    [{ key: 'sesi:f-u1-l1:1', amount: KOBAN.sesi, daily: true }],
    '2026-11-14',
  )
  expect(again.gained).toBe(0)
  expect(again.capped).toBe(false)
  expect(again.closet).toBe(first.closet)
  // Tanpa kunci: tidak ada klaim, selalu diberikan.
  const loose = awardKoban(first.closet, [{ amount: 1, daily: false }], '2026-11-14')
  expect(loose.gained).toBe(1)
  expect(loose.closet.earned).toBe(3)
  expect(Object.keys(loose.closet.claims)).toEqual(['sesi:f-u1-l1:1'])
  // Jumlah yang tidak masuk akal tidak merusak saldo.
  expect(awardKoban(start, [{ amount: -5, daily: false }], '2026-11-14').closet.earned).toBe(0)
})

test('awardKoban: batas harian memotong, kunci tetap tercatat, ganti hari mulai dari nol', () => {
  expect(DAILY_CAP).toBe(15)
  let closet: Closet = {
    ...emptyCloset(CLOSET_VERSION),
    earned: 40,
    today: { d: '2026-11-14', n: 13 },
  }
  const cut = awardKoban(
    closet,
    [
      { key: 'paw:f-u1-l1', amount: KOBAN.paw, daily: true },
      { key: 'target:2026-11-14', amount: KOBAN.target, daily: true },
    ],
    '2026-11-14',
  )
  expect(cut.gained).toBe(2)
  expect(cut.capped).toBe(true)
  expect(cut.closet.today).toEqual({ d: '2026-11-14', n: 15 })
  expect(kobanToday(cut.closet, '2026-11-14')).toBe(15)
  expect(cut.closet.earned).toBe(42)
  // Yang terpotong jadi 0 tetap diklaim, jadi tidak bisa diambil besok.
  expect(cut.closet.claims['target:2026-11-14']).toBe(1)
  // Penuh: award harian baru memberi 0, tetap ditandai terpotong.
  const full = awardKoban(
    cut.closet,
    [{ key: 'sesi:f-u1-l2:1', amount: KOBAN.sesi, daily: true }],
    '2026-11-14',
  )
  expect(full.gained).toBe(0)
  expect(full.capped).toBe(true)
  // Pencapaian tidak dibatasi harian walau jatah penuh.
  const big = awardKoban(
    full.closet,
    [
      { key: 'unit:f-u1', amount: KOBAN.unit, daily: false },
      { key: 'tahap:1', amount: KOBAN.tahap, daily: false },
    ],
    '2026-11-14',
  )
  expect(big.gained).toBe(45)
  expect(big.capped).toBe(false)
  expect(big.closet.today).toEqual({ d: '2026-11-14', n: 15 })
  // Hari lain: jatah harian kembali, tanggal lama dianggap 0.
  expect(kobanToday(big.closet, '2026-11-15')).toBe(0)
  closet = big.closet
  const next = awardKoban(
    closet,
    [{ key: 'sesi:f-u1-l2:2', amount: KOBAN.sesi, daily: true }],
    '2026-11-15',
  )
  expect(next.gained).toBe(2)
  expect(next.closet.today).toEqual({ d: '2026-11-15', n: 2 })
  // Tanpa award baru dan tanpa hari ini, lemari tidak berubah.
  expect(awardKoban(closet, [], '2026-11-16').closet).toBe(closet)
})

test('migrasi koban: saldo sebelum dan sesudah sama, yang sudah selesai tidak bisa diklaim lagi', () => {
  const build = (xpTotal: number, bonus: number, spent: number) => {
    const state = initialState()
    state.user = {
      ...newUser(1),
      stats: { ...newUser(1).stats, xpTotal },
      closet: { owned: {}, spent, bonus, migrated: 3, seen: 1 } as never,
      badges: { 'penakluk-kana': 5 },
    }
    state.progress.lessons['f-u1-l1'] = {
      completedAt: 10,
      bestAccuracy: 1,
      timesCompleted: 1,
      sessionsDone: 2,
    }
    state.progress.lessons['f-u1-l2'] = {
      completedAt: null,
      bestAccuracy: 0.8,
      timesCompleted: 0,
      sessionsDone: 1,
    }
    state.progress.lessons['cerita-f-u1'] = {
      completedAt: 11,
      bestAccuracy: 1,
      timesCompleted: 1,
      sessionsDone: 0,
    }
    state.progress.lessons['ngobrol-f-u1'] = { ...state.progress.lessons['cerita-f-u1']! }
    state.progress.lessons['surat-h3'] = { ...state.progress.lessons['cerita-f-u1']! }
    state.progress.units['f-u1'] = { status: 'completed', testScore: 1 }
    state.progress.units['tahap-2-ujian'] = { status: 'completed' }
    state.progress.units['tiket-hiroshima'] = { status: 'completed' }
    return state
  }
  for (const [xp, bonus, spent] of [
    [1234, 150, 300],
    [0, 0, 0],
    [50, 0, 150],
    [9000, 900, 4500],
  ] as const) {
    const state = build(xp, bonus, spent)
    const before = Math.max(0, xp + bonus - spent)
    const next = migrate(state, 99).user!.closet!
    expect(balance(next)).toBe(before)
    expect(next.migrated).toBe(CLOSET_VERSION)
    expect(next.legacy).toBe(xp)
    expect(next.earned).toBe(0)
    expect(next.seen).toBeUndefined()
    // Hanya sekali.
    expect(migrate(migrate(state, 99), 100).user!.closet).toEqual(next)
  }
  const closet = migrate(build(10, 0, 0), 1).user!.closet!
  for (const key of [
    'sesi:f-u1-l1:1',
    'sesi:f-u1-l1:2',
    'paw:f-u1-l1',
    'sesi:f-u1-l2:1',
    'cerita:f-u1',
    'obrolan:f-u1',
    'surat:surat-h3',
    'unit:f-u1',
    'tahap:2',
    'tiket:hiroshima',
    'kana:hira',
    'kana:kata',
  ])
    expect(closet.claims[key], key).toBe(1)
  // Sesi kedua yang belum selesai dan paw yang belum selesai masih bisa diklaim.
  expect(closet.claims['sesi:f-u1-l2:2']).toBeUndefined()
  expect(closet.claims['paw:f-u1-l2']).toBeUndefined()
  // Pengguna baru: saldo 0, tidak ada klaim.
  const fresh = initialState()
  fresh.user = newUser(5)
  expect(migrate(fresh, 1).user!.closet).toMatchObject({ legacy: 0, earned: 0, claims: {} })
  // Lemari versi 4 tidak diubah lagi walau XP bertambah.
  const done = migrateKoban(emptyCloset(CLOSET_VERSION), {
    xpTotal: 777,
    progress: emptyProgress(),
  })
  expect(done.legacy).toBe(0)
})

test('normalizeCloset: data koban rusak jadi nol atau kosong', () => {
  const clean = normalizeCloset({
    legacy: -5,
    earned: 'x',
    today: { d: 'kemarin', n: 3 },
    claims: ['a'],
    migrated: 4,
  })
  expect(clean).toMatchObject({ legacy: 0, earned: 0, migrated: 4 })
  expect(clean.today).toBeUndefined()
  expect(clean.claims).toEqual({})
  const ok = normalizeCloset({
    legacy: 12.9,
    earned: 7,
    today: { d: '2026-11-14', n: 4 },
    claims: { 'unit:a': 1, 'unit:b': 0 },
    migrated: 4,
  })
  expect(ok.legacy).toBe(12)
  expect(ok.today).toEqual({ d: '2026-11-14', n: 4 })
  expect(ok.claims).toEqual({ 'unit:a': 1 })
  expect(normalizeCloset(null)).toEqual(emptyCloset(0))
})

test('gabung lemari tamu ke akun: saldo terbesar, klaim digabung, today terbaru', () => {
  const account: Closet = {
    ...emptyCloset(CLOSET_VERSION),
    legacy: 100,
    earned: 20,
    spent: 150,
    owned: { ramen: { at: 1, price: 150, from: 'shop' } },
    wear: 'ramen',
    claims: { 'unit:a': 1 },
    today: { d: '2026-11-13', n: 9 },
  }
  const guest: Closet = {
    ...emptyCloset(CLOSET_VERSION),
    legacy: 80,
    earned: 60,
    spent: 0,
    bonus: 30,
    owned: { kerja: { at: 2, price: 150, from: 'shop' } },
    claims: { 'unit:b': 1 },
    today: { d: '2026-11-14', n: 5 },
  }
  const merged = mergeClosets(account, guest)
  expect(merged).toMatchObject({ legacy: 100, earned: 60, spent: 150, bonus: 30 })
  expect(merged.claims).toEqual({ 'unit:a': 1, 'unit:b': 1 })
  expect(Object.keys(merged.owned).sort()).toEqual(['kerja', 'ramen'])
  expect(merged.wear).toBe('ramen')
  expect(merged.today).toEqual({ d: '2026-11-14', n: 5 })
  // Tanggal sama: yang terbesar; tidak ada today di satu sisi: yang ada dipakai.
  expect(mergeClosets({ ...account, today: { d: '2026-11-14', n: 9 } }, guest).today).toEqual({
    d: '2026-11-14',
    n: 9,
  })
  expect(mergeClosets({ ...account, today: undefined }, guest).today).toEqual(guest.today)
  expect(mergeClosets(account, { ...guest, today: undefined }).today).toEqual(account.today)
  // Penggabungan tidak mengubah masukan.
  expect(account.claims).toEqual({ 'unit:a': 1 })
})

test('G44: soal isian materi lama dan pengecoh yang tidak mirip ditolak', async () => {
  const checker = '../../scripts/check-g44.mjs'
  const { checkG44 } = await import(/* @vite-ignore */ checker)
  const line = (jp: string, words: string[], pattern: string | null, id: string) => ({
    jp,
    words,
    pattern,
    meaning: { id, en: id },
  })
  const old = line('わたしはがくせいです', ['self', 'student'], 'desu', 'Saya murid.')
  const fresh = line(
    'こうべにすむことにしました',
    ['kobe', 'live'],
    'koto-ni-suru',
    'Saya memutuskan.',
  )
  const near = line('きょうとにすむことにしました', ['kyoto', 'live'], 'koto-ni-suru', 'Ke Kyoto.')
  const far = line('まいあさろくじにおきます', ['six', 'wake'], null, 'Saya bangun.')
  const paw = (n: number, words: string[], pattern: string, exercises: unknown[]) => ({
    id: `paw-${String(n).padStart(2, '0')}`,
    words: words.map((key) => ({ key, jp: key, meaning: { id: key, en: key } })),
    patterns: { [pattern]: {} },
    carriers: [],
    steps: [
      {
        key: 'one',
        cards: [],
        exercises,
        sessions: [{ exercises: exercises.map((e) => (e as { key: string }).key) }],
      },
    ],
  })
  const paws = [
    paw(1, ['self', 'student', 'six', 'wake'], 'desu', [
      { key: 'a', kind: 'read', lines: [old], choices: [[old], [far]] },
    ]),
    paw(20, ['kobe', 'live', 'kyoto'], 'koto-ni-suru', [
      {
        key: 'stale',
        kind: 'drill',
        type: 'L03',
        words: old.words,
        jp: old.jp,
        choices: [old.meaning, far.meaning],
        answer: 0,
      },
      { key: 'good', kind: 'read', lines: [fresh], choices: [[fresh], [near]] },
      { key: 'stray', kind: 'read', lines: [fresh], choices: [[fresh], [far]] },
    ]),
  ]
  const { stale, stray } = checkG44(paws)
  expect(stale.map((q: { exercise: { key: string } }) => q.exercise.key)).toEqual(['stale'])
  const strayKeys = stray.map((q: { exercise: { key: string } }) => q.exercise.key)
  expect(strayKeys).toContain('stray')
  expect(strayKeys).not.toContain('good')
})

test('kata mirip: deteksi pasangan beda satu ciri dan sesi tanpa pengecoh acak', async () => {
  const { isConfusableKanaPair, findConfusableWordPairs, centralChoice } =
    await import('../../src/domain/confusable.ts')
  const { wordConfusableAvailable, planWordConfusableSession } =
    await import('../../src/domain/wordSession.ts')

  // Empat ciri bunyi sesuai spesifikasi: vokal panjang, っ kecil, tenten/maru, dan ゃゅょ kecil.
  expect(isConfusableKanaPair('おばさん', 'おばあさん')).toBe('long-vowel')
  expect(isConfusableKanaPair('きて', 'きって')).toBe('sokuon')
  expect(isConfusableKanaPair('かき', 'かぎ')).toBe('dakuten')
  expect(isConfusableKanaPair('びょういん', 'びよういん')).toBe('yoon')
  // Katakana vokal panjang (ー) dan handakuten (maru) juga dikenali.
  expect(isConfusableKanaPair('カード', 'かど')).toBe('long-vowel')
  expect(isConfusableKanaPair('パン', 'はん')).toBe('dakuten')
  // Sama persis, beda dua ciri, atau tidak mirip ditolak.
  expect(isConfusableKanaPair('みず', 'みず')).toBeNull()
  expect(isConfusableKanaPair('かき', 'がぎ')).toBeNull()
  expect(isConfusableKanaPair('みず', 'おちゃ')).toBeNull()
  expect(isConfusableKanaPair('あし', 'いあし')).toBeNull()

  const vocab = (id: string, jp: string, kana: string, meaning: string): Item => ({
    id,
    type: 'vocab',
    jp,
    kana,
    audioText: kana,
    meaning,
  })
  const words = [
    vocab('vocab:obasan', 'おばさん', 'おばさん', 'bibi'),
    vocab('vocab:obaasan', 'おばあさん', 'おばあさん', 'nenek'),
    vocab('vocab:kaki', 'かき', 'かき', 'kesemek'),
    vocab('vocab:kagi', 'かぎ', 'かぎ', 'kunci'),
    vocab('vocab:mizu', 'みず', 'みず', 'air'),
  ]
  const pairs = findConfusableWordPairs(words)
  expect(pairs).toHaveLength(2)
  expect(pairs.map((p) => p.feature).sort()).toEqual(['dakuten', 'long-vowel'])

  const done = { lvl: 1, due: 0, ok: 1, ng: 0, last: 1 }
  // Tanpa pasangan yang dipelajari: terkunci dan tidak pernah membuat soal pengecoh acak.
  const noPairProgress = { 'vocab:obasan': done, 'vocab:kaki': done, 'vocab:mizu': done }
  expect(wordConfusableAvailable(noPairProgress, words)).toBe(false)
  expect(planWordConfusableSession(noPairProgress, words).questions).toEqual([])

  // Dengan satu pasangan dipelajari: soal L02 memakai pasangannya, ditambah bentuk lain kata jawaban yang beda satu
  // ciri bunyi (bukan kata acak seperti みず), sampai minimal tiga pilihan.
  const onePairProgress = { 'vocab:obasan': done, 'vocab:obaasan': done, 'vocab:mizu': done }
  expect(wordConfusableAvailable(onePairProgress, words)).toBe(true)
  const plan = planWordConfusableSession(onePairProgress, words)
  expect(plan.questions.length).toBe(2)
  for (const q of plan.questions) {
    expect(q.type).toBe('L02')
    if (q.type !== 'L02') continue
    expect(q.choices).toContain('おばさん')
    expect(q.choices).toContain('おばあさん')
    expect(q.choices.length).toBeGreaterThanOrEqual(3)
    expect(q.choices).not.toContain('みず')
    expect(centralChoice(q.answer, q.choices)).toBe(false)
  }

  // はん dan パン (Paw 4 dan 5): kedua arah selalu jadi soal, apa pun urutan acak bentuk lainnya.
  const hanPan = [
    vocab('vocab:han', 'はん', 'はん', 'setengah'),
    vocab('vocab:pan', 'パン', 'パン', 'roti'),
  ]
  const hanPanProgress = { 'vocab:han': done, 'vocab:pan': done }
  for (let run = 0; run < 20; run += 1) {
    const questions = planWordConfusableSession(hanPanProgress, hanPan).questions
    expect(questions.map((q) => (q.type === 'L02' ? q.answer : '')).sort()).toEqual([
      'はん',
      'パン',
    ])
    for (const q of questions)
      if (q.type === 'L02') expect(centralChoice(q.answer, q.choices)).toBe(false)
  }

  // うん dan ううん tidak punya bentuk ketiga yang aman: tidak jadi soal, dan ubin Kata mirip tetap terkunci.
  const shortPair = [
    vocab('vocab:un', 'うん', 'うん', 'ya'),
    vocab('vocab:uun', 'ううん', 'ううん', 'bukan'),
  ]
  const shortProgress = { 'vocab:un': done, 'vocab:uun': done }
  expect(planWordConfusableSession(shortProgress, shortPair).questions).toEqual([])
  expect(wordConfusableAvailable(shortProgress, shortPair)).toBe(false)
})

test('kanji mirip dan kilat kanji: kelompok pilot dan syarat lvl > 0', async () => {
  const { KANJI_GROUPS } = await import('../../src/domain/confusable.ts')
  const {
    kanjiOrder,
    confusableKanjiGroups,
    kanjiConfusableAvailable,
    planKanjiConfusableSession,
    kanjiFlashAvailable,
    buildKanjiFlashDeck,
  } = await import('../../src/domain/kanjiSession.ts')

  const dictionary = Object.fromEntries((itemsJson as Item[]).map((item) => [item.id, item]))
  const ordered = kanjiOrder(dictionary)
  const allGlyphs = new Set(ordered.map((item) => item.jp))

  // Semua kanji di kelompok KANJI_GROUPS benar-benar ada di kurikulum dan tiap kelompok minimal 3 kanji unik.
  expect(KANJI_GROUPS.length).toBeGreaterThanOrEqual(140)
  for (const group of KANJI_GROUPS) {
    const chars = [...new Set([...group])]
    expect(chars.length, `Kelompok ${group} harus minimal 3 kanji`).toBeGreaterThanOrEqual(3)
    for (const ch of chars) {
      expect(allGlyphs.has(ch), `Kanji ${ch} dari ${group}`).toBe(true)
    }
  }

  // Kelompok dengan kurang dari 3 kanji tersedia tidak ikut, supaya soalnya selalu tiga pilihan.
  const srsOf = (ids: Iterable<string>, lvl = 1) =>
    Object.fromEntries([...ids].map((id) => [id, { lvl, due: 0, ok: lvl, ng: 0, last: 1 }]))
  const single = ['kanji:人', 'kanji:大', 'kanji:名']
  expect(confusableKanjiGroups(dictionary, new Set(single))).toEqual([])
  expect(kanjiConfusableAvailable(dictionary, srsOf(single))).toBe(false)
  expect(planKanjiConfusableSession(srsOf(single), dictionary).questions).toEqual([])

  // Akun baru belum punya kanji, jadi latihannya terkunci.
  expect(kanjiConfusableAvailable(dictionary, {})).toBe(false)
  expect(planKanjiConfusableSession({}, dictionary).questions).toEqual([])

  // Hanya 人入八 yang lengkap dipelajari (大犬 tanpa 天 tidak ikut): setiap soal L04 menampilkan bacaan+arti dan dua
  // pengecoh dari kelompok yang sama.
  const some = srsOf(['kanji:人', 'kanji:入', 'kanji:八', 'kanji:大', 'kanji:犬', 'kanji:名'])
  expect(kanjiConfusableAvailable(dictionary, some)).toBe(true)
  // Kanji yang pernah dilihat tetapi belum dipelajari (lvl 0) belum ikut.
  expect(kanjiConfusableAvailable(dictionary, { ...some, ...srsOf(['kanji:八'], 0) })).toBe(false)
  const plan = planKanjiConfusableSession(some, dictionary)
  expect(plan.questions.length).toBe(3)
  for (const q of plan.questions) {
    expect(q.type).toBe('L04')
    if (q.type !== 'L04') continue
    expect(q.choices.length).toBe(3)
    expect(q.prompt.id.length).toBeGreaterThan(0)
    expect(q.prompt.jp?.length ?? 0).toBeGreaterThan(0)
    expect(q.choices).not.toContain('名')
    const matchingGroups = KANJI_GROUPS.filter((g) => g.includes(q.answer))
    const allowed = new Set(matchingGroups.flatMap((g) => [...g]))
    for (const choice of q.choices) {
      expect(allowed.has(choice), `pilihan ${choice} untuk jawaban ${q.answer}`).toBe(true)
    }
  }

  // Kilat kanji: butuh minimal 4 kanji yang sudah dipelajari (lvl > 0).
  const seenOnly = { lvl: 0, due: 0, ok: 0, ng: 0, last: 1 }
  const learned = { lvl: 1, due: 0, ok: 1, ng: 0, last: 1 }
  expect(
    kanjiFlashAvailable(dictionary, {
      'kanji:人': learned,
      'kanji:大': learned,
      'kanji:日': learned,
      'kanji:本': seenOnly,
    }),
  ).toBe(false)
  const fourLearned = {
    'kanji:人': learned,
    'kanji:大': learned,
    'kanji:日': learned,
    'kanji:本': learned,
  }
  expect(kanjiFlashAvailable(dictionary, fourLearned)).toBe(true)
  const deck = buildKanjiFlashDeck(dictionary, fourLearned)
  expect(deck.length).toBeGreaterThanOrEqual(40)
  expect(deck.some((q) => q.type === 'L03' && q.bare === true)).toBe(true)
  expect(deck.some((q) => q.type === 'L04' && q.reading === true)).toBe(true)
})

test('latihan kanji (mirip, biasa, kilat) hanya memakai kanji yang sudah dipelajari di tiap tahap', async () => {
  const { kanjiOrder, planKanjiConfusableSession, planKanjiSession, buildKanjiFlashDeck } =
    await import('../../src/domain/kanjiSession.ts')
  const dictionary = Object.fromEntries((itemsJson as Item[]).map((item) => [item.id, item]))
  const { readFileSync } = await import('node:fs')
  const signs = JSON.parse(readFileSync('content/signs.json', 'utf8')).signs as CitySign[]
  const glyphs = (text: string) => [...text].filter((char) => /[\u4e00-\u9fff]/.test(char))
  for (const lastPaw of [2, 3, 6, 12, 24, 48, 96]) {
    const learned = kanjiOrder(dictionary).filter((item) => (item.paw ?? 999) <= lastPaw)
    const known = new Set(learned.map((item) => item.jp))
    const srs = Object.fromEntries(
      learned.map((item) => [item.id, { lvl: 1, due: 0, ok: 1, ng: 0, last: 1 }]),
    )
    for (let round = 0; round < 6; round += 1) {
      const questions = [
        ...planKanjiConfusableSession(srs, dictionary).questions,
        ...planKanjiSession('practice', srs, dictionary, signs).questions,
        ...buildKanjiFlashDeck(dictionary, srs),
      ]
      for (const question of questions) {
        const shown = [
          'prompt' in question && question.prompt && 'jp' in question.prompt
            ? (question.prompt.jp ?? '')
            : '',
          ...('choices' in question ? question.choices : []),
          ...('tokens' in question ? question.tokens : []),
          ...('pairs' in question ? question.pairs.flat() : []),
        ].join('')
        expect(
          glyphs(shown).filter((char) => !known.has(char)),
          `Paw ${lastPaw}: ${shown}`,
        ).toEqual([])
      }
    }
  }
})

test('latihan mirip (hiragana, katakana, kanji, kotoba): berotasi antar sesi tanpa pengulangan kaku dan Fukuoka punya variasi luas', async () => {
  const { resetConfusableHistory, centralChoice, soundKey, findConfusableWordClusters } =
    await import('../../src/domain/confusable.ts')
  const { kanaOrder, planKanaSession } = await import('../../src/domain/kanaSession.ts')
  const { kanjiOrder, confusableKanjiGroups, planKanjiConfusableSession } =
    await import('../../src/domain/kanjiSession.ts')
  const { planWordConfusableSession, wordConfusableAvailable } =
    await import('../../src/domain/wordSession.ts')
  const { pawWordSections } = await import('../../src/domain/pawWords.ts')

  resetConfusableHistory()
  const dictionary = Object.fromEntries((itemsJson as Item[]).map((item) => [item.id, item]))
  const known = { lvl: 2, due: 0, ok: 2, ng: 0, last: 100 }

  // 1. Hiragana & Katakana: dua sesi beruntun memutar huruf fokus (tumpang tindih 0 saat pool luas).
  const table = kanaJson as unknown as Parameters<typeof kanaOrder>[0]
  for (const script of ['hira', 'kata'] as const) {
    const cells = kanaOrder(table, script)
    const srs = Object.fromEntries(cells.map((cell) => [cell.id, { ...known }]))
    const s1 = planKanaSession('confusable', table, script, srs, dictionary, () => true)
    const s2 = planKanaSession('confusable', table, script, srs, dictionary, () => true)
    const letterIds = (qs: typeof s1.questions) =>
      new Set(qs.filter((q) => q.type !== 'L05' && q.items.length === 1).map((q) => q.items[0]!))
    const a = letterIds(s1.questions)
    const b = letterIds(s2.questions)
    expect(a.size).toBeGreaterThanOrEqual(6)
    expect(b.size).toBeGreaterThanOrEqual(6)
    const overlap = [...a].filter((id) => b.has(id)).length
    expect(overlap, `Tumpang tindih ${script} terlalu besar: ${overlap}`).toBeLessThanOrEqual(2)
    // Soal pasangkan (L05) juga mengikuti huruf fokus sesi yang sudah dirotasi.
    for (const [plan, ids] of [
      [s1, a],
      [s2, b],
    ] as const) {
      const match = plan.questions.find((q) => q.type === 'L05')
      expect(match).toBeDefined()
      if (match) expect(match.items.every((id) => ids.has(id))).toBe(true)
    }
  }

  // 2. Kanji mirip: Fukuoka saja sudah punya kelompok mirip, dan 2 sesi N5 beruntun berotasi tanpa mengulang sama.
  const orderedKanji = kanjiOrder(dictionary)
  const fukuokaKanji = new Set(
    orderedKanji.filter((item) => (item.paw ?? 999) <= 24).map((item) => item.id),
  )
  expect(confusableKanjiGroups(dictionary, fukuokaKanji).length).toBeGreaterThanOrEqual(5)

  const n5Kanji = new Set(
    orderedKanji.filter((item) => (item.paw ?? 999) <= 48).map((item) => item.id),
  )
  const n5KanjiSrs = Object.fromEntries([...n5Kanji].map((id) => [id, { ...known }]))
  const k1 = planKanjiConfusableSession(n5KanjiSrs, dictionary)
  const k2 = planKanjiConfusableSession(n5KanjiSrs, dictionary)
  expect(k1.questions.length).toBe(10)
  expect(k2.questions.length).toBe(10)
  const k1Ids = new Set(k1.questions.map((q) => q.items[0]!))
  const k2Ids = new Set(k2.questions.map((q) => q.items[0]!))
  expect([...k1Ids].filter((id) => k2Ids.has(id)).length).toBe(0)

  // 3. Kata mirip: Fukuoka saja punya puluhan gugus minimal-pair nyata, 2 sesi beruntun punya 0 tumpang tindih,
  //    tidak ada duplikat bunyi di satu sesi, dan semua pilihan lolos soundKey & !centralChoice.
  const fukuokaWords: Item[] = pawWordSections
    .filter((section) => section.city === 'fukuoka')
    .flatMap((section) =>
      section.words.map((word) => ({
        id: word.id,
        type: 'vocab' as const,
        jp: word.jp,
        kana: word.jp,
        audioText: word.jp,
        meaning: word.meaning.id,
      })),
    )
  const fukWordSrs = Object.fromEntries(fukuokaWords.map((word) => [word.id, { ...known }]))
  expect(findConfusableWordClusters(fukuokaWords).length).toBeGreaterThanOrEqual(30)
  expect(wordConfusableAvailable(fukWordSrs, fukuokaWords)).toBe(true)

  const w1 = planWordConfusableSession(fukWordSrs, fukuokaWords)
  const w2 = planWordConfusableSession(fukWordSrs, fukuokaWords)
  expect(w1.questions.length).toBe(10)
  expect(w2.questions.length).toBe(10)
  const w1Ids = new Set(w1.questions.map((q) => q.items[0]!))
  const w2Ids = new Set(w2.questions.map((q) => q.items[0]!))
  expect([...w1Ids].filter((id) => w2Ids.has(id)).length).toBe(0)
  for (const plan of [w1, w2]) {
    const answerSounds = new Set<string>()
    for (const q of plan.questions) {
      expect(q.type).toBe('L02')
      if (q.type !== 'L02') continue
      expect(q.choices.length).toBeGreaterThanOrEqual(3)
      expect(new Set(q.choices.map(soundKey)).size).toBe(q.choices.length)
      expect(centralChoice(q.answer, q.choices)).toBe(false)
      answerSounds.add(soundKey(q.answer))
    }
    expect(answerSounds.size).toBe(plan.questions.length)
  }
})

test('G44 poin 3: jawaban yang ketahuan dari satu kata ditolak, varian bentuk akhir lolos', async () => {
  const checker = '../../scripts/check-g44.mjs'
  const { checkG44 } = await import(/* @vite-ignore */ checker)
  const line = (jp: string, words: string[], id: string) => ({
    jp,
    words,
    pattern: 'to-iwarete-iru',
    meaning: { id, en: id },
  })
  const answer = line('こうべはみなとのまちだといわれています', ['kobe', 'port', 'town'], 'Kobe.')
  const summit = line('ちょうじょうからまちがみえます', ['summit', 'town'], 'Puncak.')
  const festival = line(
    'みなとのまつりはにぎやかだといわれています',
    ['port', 'festival'],
    'Festival.',
  )
  const mountain = line(
    'こうべはやまのまちだといわれています',
    ['kobe', 'mountain', 'town'],
    'Gunung.',
  )
  const big = line('こうべはおおきいまちだといわれています', ['kobe', 'big', 'town'], 'Besar.')
  const kana: Record<string, string> = {
    kobe: 'こうべ',
    port: 'みなと',
    town: 'まち',
    summit: 'ちょうじょう',
    festival: 'まつり',
    mountain: 'やま',
    big: 'おおきい',
  }
  const l04 = (key: string, choices: string[]) => ({
    key,
    kind: 'drill',
    type: 'L04',
    words: answer.words,
    meaning: answer.meaning,
    choices,
    answer: 0,
  })
  const exercises = [
    { key: 'lines', kind: 'read', lines: [answer], choices: [[answer], [mountain], [festival]] },
    l04('subject', [answer.jp, summit.jp, festival.jp]),
    l04('content', [answer.jp, mountain.jp, big.jp]),
    l04('variants', [
      answer.jp,
      'こうべはみなとのまちだそうです',
      'こうべはみなとのまちだとおもいます',
    ]),
    {
      key: 'meaning',
      kind: 'drill',
      type: 'L03',
      words: answer.words,
      jp: answer.jp,
      choices: [answer.meaning, summit.meaning, festival.meaning],
      answer: 0,
    },
    { key: 'other-lines', kind: 'read', lines: [summit], choices: [[summit], [big]] },
  ]
  const paws = [
    {
      id: 'paw-73',
      words: Object.entries(kana).map(([key, jp]) => ({ key, jp, meaning: { id: key, en: key } })),
      patterns: { 'to-iwarete-iru': {} },
      carriers: [],
      steps: [
        {
          key: 'one',
          cards: [],
          exercises,
          // Soal baca hanya untuk mengindeks kalimat, di luar sesi.
          sessions: [{ exercises: exercises.slice(1, -1).map((e) => e.key) }],
        },
      ],
    },
  ]
  const { given } = checkG44(paws)
  const keys = given.map((q: { exercise: { key: string } }) => q.exercise.key)
  // Pokok beda (ちょうじょう, みなとのまつり) dan kata isi みなと yang hanya ada di jawaban sama-sama cacat.
  expect(keys.sort()).toEqual(['content', 'meaning', 'subject'])
  const reasons = Object.fromEntries(
    given.map((q: { exercise: { key: string }; reason: string }) => [q.exercise.key, q.reason]),
  )
  expect(reasons.subject).toMatch(/pokok kalimat/)
  expect(reasons.content).toMatch(/port/)
})

test('G44 poin 3: pengecoh yang hanya beda kala ditolak kecuali arti jawaban menandai waktunya', async () => {
  const checker = '../../scripts/check-g44.mjs'
  const { tenseTwin, tenseMarked } = await import(/* @vite-ignore */ checker)
  // じゃないです ↔ じゃなかったです: sangkal sama, kala beda.
  expect(tenseTwin('てんきははれじゃなかったです', 'てんきははれじゃないです')).toEqual({
    past: true,
  })
  expect(tenseTwin('ことばのいみがわかります', 'ことばのいみがわかりました')).toEqual({
    past: false,
  })
  // Beda sangkal bukan kembaran kala.
  expect(tenseTwin('りんごをたべます', 'りんごをたべません')).toBeNull()
  // "Cuacanya tidak cerah." tidak menandai kala; "Kemarin cuacanya tidak cerah." menandai lampau.
  expect(tenseMarked('Cuacanya tidak cerah.', true)).toBe(false)
  expect(tenseMarked('Kemarin cuacanya tidak cerah.', true)).toBe(true)
  expect(tenseMarked('Walaupun lelah, saya belajar setiap hari.', false)).toBe(false)
  expect(tenseMarked('Besok saya pergi ke Miyajima.', false)).toBe(true)
  // Penanda di anak kalimat "yang ..." menerangkan kata benda, bukan kata kerja utama.
  expect(
    tenseMarked('Teman yang baru saja tiba di gerbang tiket ikut mengantar keberangkatan.', true),
  ).toBe(false)
  // "lalu" hanya penanda dalam frasa waktu, bukan "kemudian".
  expect(tenseMarked('Saya makan, lalu tidur.', true)).toBe(false)
  expect(tenseMarked('Minggu lalu saya ke Hiroshima.', true)).toBe(true)
})
