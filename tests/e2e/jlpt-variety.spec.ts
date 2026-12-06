import { expect, test } from './base.ts'
import type { Item, Question } from '../../src/domain/content.ts'
import {
  lexicalClassOf,
  scoreItemDistractor,
  scoreJpDistractor,
  scoreMeaningDistractor,
} from '../../src/domain/jlptDistractors.ts'
import { buildReviewQuestions } from '../../src/domain/reviewQuestions.ts'
import {
  challengeTier,
  isPassiveChoice,
  MAX_PASSIVE_RUN,
  selectSmartDistractors,
  settleRepeats,
  sharesTargetVocab,
  varyLesson,
  varyTest,
} from '../../src/domain/sessionVariety.ts'

test('variasi JLPT: anti-repetisi kata berurutan dan rotasi aktif-pasif pada sesi latihan', () => {
  const mkL03 = (id: string, jp: string, answer: string, vocab: string): Question => ({
    id,
    type: 'L03',
    prompt: { jp },
    choices: [answer, 'lain 1', 'lain 2', 'lain 3'],
    answer,
    items: [vocab],
  })
  const mkL04 = (id: string, meaning: string, answer: string, vocab: string): Question => ({
    id,
    type: 'L04',
    prompt: { id: meaning },
    choices: [answer, 'りんご', 'みず', 'おちゃ'],
    answer,
    items: [vocab],
  })
  const mkL06 = (id: string, meaning: string, tokens: string[], vocab: string): Question => ({
    id,
    type: 'L06',
    prompt: { id: meaning },
    tokens,
    items: [vocab, 'pattern:wa-desu'],
  })

  const questions: Question[] = [
    mkL03('q1', 'みず', 'air', 'vocab:mizu'),
    mkL04('q2', 'air', 'みず', 'vocab:mizu'),
    mkL03('q3', 'おちゃ', 'teh', 'vocab:ocha'),
    mkL04('q4', 'teh', 'おちゃ', 'vocab:ocha'),
    mkL03('q5', 'コーヒー', 'kopi', 'vocab:koohii'),
    mkL04('q6', 'kopi', 'コーヒー', 'vocab:koohii'),
    mkL06('q7', 'Ini adalah air.', ['これ', 'は', 'みず', 'です'], 'vocab:mizu'),
    mkL06('q8', 'Ini adalah teh.', ['これ', 'は', 'おちゃ', 'です'], 'vocab:ocha'),
    mkL06('q9', 'Ini adalah kopi.', ['これ', 'は', 'コーヒー', 'です'], 'vocab:koohii'),
  ]
  const ordered = varyTest(questions, () => true)

  expect(ordered).toHaveLength(questions.length)
  for (let i = 1; i < ordered.length; i += 1) {
    expect(sharesTargetVocab(ordered[i - 1]!, ordered[i]!)).toBe(false)
  }

  let passiveRun = 0
  let maxPassive = 0
  for (const q of ordered) {
    if (isPassiveChoice(q)) {
      passiveRun += 1
      maxPassive = Math.max(maxPassive, passiveRun)
    } else {
      passiveRun = 0
    }
  }
  expect(maxPassive).toBeLessThanOrEqual(MAX_PASSIVE_RUN)

  // settleRepeats memecah pengulangan kata target berurutan tanpa memindahkan jangkar pengenalan.
  const introAnchored: Question[] = [
    mkL03('i1', 'みず', 'air', 'vocab:mizu'),
    mkL03('i2', 'おちゃ', 'teh', 'vocab:ocha'),
    mkL04('p1', 'teh', 'おちゃ', 'vocab:ocha'),
    mkL04('p2', 'teh', 'おちゃ', 'vocab:ocha'),
    mkL06('p3', 'Ini adalah air.', ['これ', 'は', 'みず', 'です'], 'vocab:mizu'),
  ]
  const settled = settleRepeats(introAnchored, new Set(['pattern:wa-desu']))
  expect(settled[0]!.id).toBe('i1')
  expect(settled[1]!.id).toBe('i2')
  expect(sharesTargetVocab(settled[2]!, settled[3]!)).toBe(false)
})

test('variasi JLPT: eskalasi kesulitan bertahap & rumpang partikel pada kemunculan ulang', () => {
  const known = new Set([
    'vocab:watashi',
    'vocab:gakusei',
    'vocab:sensei',
    'vocab:kaishain',
    'vocab:koohii',
    'vocab:ocha',
    'pattern:wa-desu',
    'pattern:wo-kudasai',
  ])
  const questions: Question[] = [
    {
      id: 'q1',
      type: 'L03',
      prompt: { jp: 'わたしはがくせいです。' },
      choices: ['Saya pelajar.', 'Saya guru.', 'Saya karyawan.', 'Tolong kopi.'],
      answer: 'Saya pelajar.',
      items: ['vocab:watashi', 'vocab:gakusei', 'pattern:wa-desu'],
    },
    {
      id: 'q2',
      type: 'L03',
      prompt: { jp: 'わたしはがくせいです。' },
      choices: ['Saya pelajar.', 'Saya guru.', 'Saya karyawan.', 'Tolong kopi.'],
      answer: 'Saya pelajar.',
      items: ['vocab:watashi', 'vocab:gakusei', 'pattern:wa-desu'],
    },
    {
      id: 'q3',
      type: 'L03',
      prompt: { jp: 'わたしはがくせいです。' },
      choices: ['Saya pelajar.', 'Saya guru.', 'Saya karyawan.', 'Tolong kopi.'],
      answer: 'Saya pelajar.',
      items: ['vocab:watashi', 'vocab:gakusei', 'pattern:wa-desu'],
    },
    {
      id: 'q4',
      type: 'L03',
      prompt: { jp: 'たなかさんはせんせいです。' },
      choices: ['Pak Tanaka guru.', 'Saya pelajar.', 'Saya karyawan.', 'Tolong kopi.'],
      answer: 'Pak Tanaka guru.',
      items: ['vocab:sensei', 'pattern:wa-desu'],
    },
    {
      id: 'q5',
      type: 'L03',
      prompt: { jp: 'コーヒーをください。' },
      choices: ['Tolong kopi.', 'Tolong teh.', 'Saya pelajar.', 'Pak Tanaka guru.'],
      answer: 'Tolong kopi.',
      items: ['vocab:koohii', 'pattern:wo-kudasai'],
    },
    {
      id: 'q6',
      type: 'L03',
      prompt: { jp: 'おちゃをください。' },
      choices: ['Tolong teh.', 'Tolong kopi.', 'Saya pelajar.', 'Pak Tanaka guru.'],
      answer: 'Tolong teh.',
      items: ['vocab:ocha', 'pattern:wo-kudasai'],
    },
  ]

  const out = varyLesson(questions, known, () => true)
  const particleCloze = out.find((q) => q.type === 'L09' && q.id.endsWith('~particle'))
  expect(particleCloze).toBeDefined()
  if (particleCloze && particleCloze.type === 'L09') {
    expect(particleCloze.answer).toBe('は')
    expect(particleCloze.prompt.before).toBe('わたし')
    expect(particleCloze.prompt.after).toBe('がくせいです。')
    expect(particleCloze.choices).toContain('は')
    expect(particleCloze.choices).toContain('を')
    expect(new Set(particleCloze.choices).size).toBe(particleCloze.choices.length)
  }
  expect(challengeTier(particleCloze!)).toBe(3)

  // Fallback aman untuk deck kecil/awal (1 soal saja).
  const tiny: Question[] = [
    {
      id: 't1',
      type: 'L03',
      prompt: { jp: 'みず' },
      choices: ['air', 'teh', 'kopi', 'susu'],
      answer: 'air',
      items: ['vocab:mizu'],
    },
  ]
  expect(varyLesson(tiny, new Set(), () => true)).toHaveLength(1)
})

test('pengecoh JLPT: mengutamakan satuan, panjang, kelas kata, modalitas, dan kontras partikel setara', () => {
  expect(lexicalClassOf('コーヒー')).toBe('katakana')
  expect(lexicalClassOf('たべます')).toBe('verb-masu')
  expect(lexicalClassOf('おおきい')).toBe('adj-i')
  expect(lexicalClassOf('食べる')).toBe('verb-dict')
  expect(lexicalClassOf('わたしはがくせいです。')).toBe('copula')

  const target = 'がくせいですか。'
  const strong = 'せんせいですか。'
  const weak = 'みず'
  expect(
    scoreJpDistractor(target, strong, ['pattern:wa-desu'], ['pattern:wa-desu']),
  ).toBeGreaterThan(scoreJpDistractor(target, weak, ['pattern:wa-desu'], []))

  expect(
    scoreMeaningDistractor(
      'Apakah Anda pelajar?',
      'Apakah Anda guru?',
      ['pattern:desu-ka'],
      ['pattern:desu-ka'],
    ),
  ).toBeGreaterThan(scoreMeaningDistractor('Apakah Anda pelajar?', 'air', ['pattern:desu-ka'], []))

  const entry = {
    jp: 'わたしはにほんじんです。',
    meaning: 'Saya orang Jepang.',
    items: ['vocab:watashi', 'vocab:nihon', 'pattern:wa-desu'],
  }
  const bank = [
    entry,
    {
      jp: 'わたしはインドネシアじんです。',
      meaning: 'Saya orang Indonesia.',
      items: ['vocab:watashi', 'pattern:wa-desu'],
    },
    {
      jp: 'たなかさんはにほんじんです。',
      meaning: 'Pak Tanaka orang Jepang.',
      items: ['vocab:nihon', 'pattern:wa-desu'],
    },
    {
      jp: 'さくらさんはがくせいです。',
      meaning: 'Sakura adalah pelajar.',
      items: ['pattern:wa-desu'],
    },
    { jp: 'みず', meaning: 'air', items: ['vocab:mizu'] },
    { jp: 'はい', meaning: 'ya', items: ['vocab:hai'] },
  ]
  const pickedJp = selectSmartDistractors(entry, bank, 'jp', 3)
  expect(pickedJp).toHaveLength(3)
  expect(pickedJp).not.toContain('みず')
  expect(pickedJp).not.toContain('はい')

  const pickedMeaning = selectSmartDistractors(entry, bank, 'meaning', 3)
  expect(pickedMeaning).toHaveLength(3)
  expect(pickedMeaning).not.toContain('air')
  expect(pickedMeaning).not.toContain('ya')

  const verbTarget: Item = {
    id: 'vocab:tabemasu',
    type: 'vocab',
    jp: 'たべます',
    audioText: 'たべます',
    meaning: 'makan',
    paw: 5,
    jlpt: 'N5',
  }
  const verbPeer: Item = {
    id: 'vocab:nomimasu',
    type: 'vocab',
    jp: 'のみます',
    audioText: 'のみます',
    meaning: 'minum',
    paw: 5,
    jlpt: 'N5',
  }
  const unrelatedKata: Item = {
    id: 'vocab:pan',
    type: 'vocab',
    jp: 'パン',
    audioText: 'パン',
    meaning: 'roti',
    paw: 12,
    jlpt: 'N5',
  }
  expect(scoreItemDistractor(verbTarget, verbPeer, 'jp')).toBeGreaterThan(
    scoreItemDistractor(verbTarget, unrelatedKata, 'jp'),
  )
})

test('ulangan SRS: urutan tidak mengulang target kata berurutan dan level tinggi memprioritaskan tantangan', () => {
  const words: Item[] = [
    {
      id: 'vocab:tabemasu',
      type: 'vocab',
      jp: 'たべます',
      audioText: 'たべます',
      meaning: 'makan',
      paw: 5,
    },
    {
      id: 'vocab:nomimasu',
      type: 'vocab',
      jp: 'のみます',
      audioText: 'のみます',
      meaning: 'minum',
      paw: 5,
    },
    {
      id: 'vocab:ikimasu',
      type: 'vocab',
      jp: 'いきます',
      audioText: 'いきます',
      meaning: 'pergi',
      paw: 5,
    },
    {
      id: 'vocab:mimasu',
      type: 'vocab',
      jp: 'みます',
      audioText: 'みます',
      meaning: 'melihat',
      paw: 5,
    },
    {
      id: 'vocab:kikimasu',
      type: 'vocab',
      jp: 'ききます',
      audioText: 'ききます',
      meaning: 'mendengar',
      paw: 5,
    },
    { id: 'pattern:wo-tabemasu', type: 'pattern', jp: 'NをVます', audioText: 'を' },
  ]
  const dictionary = Object.fromEntries(words.map((item) => [item.id, item]))
  const srs = Object.fromEntries(
    words.map((item) => [item.id, { lvl: 4, due: 0, ok: 5, ng: 0, last: 0 }]),
  )
  const patternPool: Question[] = [
    {
      id: 'p-easy',
      type: 'L03',
      prompt: { jp: 'すしをたべます。' },
      choices: ['Makan sushi.', 'Minum teh.', 'Pergi ke sekolah.', 'Melihat film.'],
      answer: 'Makan sushi.',
      items: ['vocab:tabemasu', 'pattern:wo-tabemasu'],
    },
    {
      id: 'p-hard',
      type: 'L06',
      prompt: { id: 'Makan sushi.' },
      tokens: ['すし', 'を', 'たべます'],
      items: ['vocab:tabemasu', 'pattern:wo-tabemasu'],
    },
  ]
  const review = buildReviewQuestions(
    ['pattern:wo-tabemasu', 'vocab:tabemasu', 'vocab:nomimasu', 'vocab:ikimasu'],
    srs,
    dictionary,
    () => true,
    patternPool,
  )
  expect(review.length).toBeGreaterThanOrEqual(3)
  const patternQ = review.find((q) => q.id === 'r-pattern:wo-tabemasu')
  expect(patternQ?.type).toBe('L06')
  for (let i = 1; i < review.length; i += 1) {
    expect(sharesTargetVocab(review[i - 1]!, review[i]!)).toBe(false)
  }
})

test('pengecoh G44: soal kalimat hasil acak tidak pernah memakai kata lepas sebagai pilihan (ujian tahap 29)', async () => {
  const { readFileSync } = await import('node:fs')
  const { isJpSentence } = await import('../../src/domain/jlptDistractors.ts')
  const exam = JSON.parse(readFileSync('content/exams/tahap-29-ujian.json', 'utf8')) as {
    questions: Question[]
  }
  // Dulu 出発 bisa muncul di antara pilihan kalimat soal dengar hasil acak.
  for (let run = 0; run < 200; run++) {
    for (const question of varyTest(exam.questions, () => true)) {
      if (question.type !== 'L02' && question.type !== 'L04') continue
      const units = new Set(question.choices.map(isJpSentence))
      expect(units.size, `${question.id}: ${question.choices.join(' / ')}`).toBe(1)
    }
  }
})
