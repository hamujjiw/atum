import { expect, test } from '@playwright/test'
import { catGrowth, legacyStageForXp } from '../../src/domain/catGrowth.ts'
import { comboPageFor } from '../../src/domain/combo.ts'
import { diversifyLesson, isSentence, MAX_REPEAT } from '../../src/domain/sessionVariety.ts'
import {
  completedBetween,
  newPieces,
  ownedCostumes,
  PIECES_PER_COSTUME,
  pieceOrder,
  pieceSessions,
  placementCostumes,
  stagePieces,
  stagePuzzles,
} from '../../src/domain/costume.ts'
import { createRun, recordAnswer } from '../../src/domain/lessonQueue.ts'
import {
  canTakeVocab,
  nextCheckpoint,
  nextUnitProbe,
  placementStartUnit,
  probeUnits,
  unitProbeQuestions,
  type StageScore,
} from '../../src/domain/placement.ts'
import type { Question } from '../../src/domain/content.ts'
import { emptyProgress } from '../../src/domain/progressModel.ts'

const upcoming = (run: ReturnType<typeof createRun>) =>
  run.entries.slice(run.position).map((entry) => entry.index)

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

test('kostum: 3 per tahap, 6 keping, keping dari sebagian sesi secara acak per akun', () => {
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
  expect(PIECES_PER_COSTUME).toBe(6)

  // 60 sesi, 18 keping: tidak setiap sesi dapat keping, jadwalnya tetap untuk akun yang sama dan beda antarakun.
  const sessions = pieceSessions(stage, 1111)
  expect(sessions).toHaveLength(18)
  expect(new Set(sessions).size).toBe(18)
  expect(sessions.every((session, index) => index === 0 || session > sessions[index - 1]!)).toBe(
    true,
  )
  expect(Math.max(...sessions)).toBeLessThan(60)
  // Sesi pertama tahap selalu memberi keping, untuk akun mana pun.
  expect([1111, 2222, 3333].map((seed) => pieceSessions(stage, seed)[0])).toEqual([0, 0, 0])
  expect(pieceSessions(stage, 1111)).toEqual(sessions)
  const schedules = [2222, 3333, 4444, 5555].map((seed) =>
    JSON.stringify(pieceSessions(stage, seed)),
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
  expect(stagePieces(stage, progress, 1111)).toBe(sessions.filter((session) => session < 5).length)

  // Urutan keping sama untuk akun yang sama, beda untuk akun lain, dan tidak pernah kembar.
  const order = pieceOrder(stage, 1111)
  expect(pieceOrder(stage, 1111)).toEqual(order)
  expect(new Set(order.map((slot) => `${slot.costume}-${slot.piece}`)).size).toBe(18)
  expect(new Set(order.map((slot) => slot.costume))).toEqual(
    new Set(['onigiri', 'katak', 'maneki']),
  )
  const others = [2222, 3333, 4444, 5555].map((seed) => JSON.stringify(pieceOrder(stage, seed)))
  expect(others.some((other) => other !== JSON.stringify(order))).toBe(true)
  expect(newPieces(stage, 1111, 4, 5)).toEqual([order[4]])

  // Kostum pertama di giliran akun ini lengkap setelah 6 keping, yang lain belum.
  for (const id of ['u1', 'u2']) progress.units[id] = { status: 'completed', testScore: 0.9 }
  const got = stagePieces(stage, progress, 1111)
  expect(got).toBeGreaterThanOrEqual(6)
  expect(got).toBeLessThan(12)
  const puzzles = stagePuzzles(stage, progress, 1111)
  expect(puzzles[0]).toMatchObject({ owned: true, total: 6 })
  expect(puzzles[1]).toMatchObject({ owned: false })
  expect(puzzles[1]!.pieces).toHaveLength(got - 6)
  expect(ownedCostumes(course, progress, 1111)).toEqual([order[0]!.costume])

  // Semua unit lulus (termasuk lewat tes lompat): ketiga kostum lengkap.
  const before = structuredClone(progress)
  for (const id of ['u3', 'u4', 'u5']) progress.units[id] = { status: 'completed', testScore: 0.9 }
  expect(stagePieces(stage, progress, 1111)).toBe(18)
  expect(ownedCostumes(course, progress, 1111)).toHaveLength(3)
  expect(completedBetween(course, before, progress, 1111)).toHaveLength(2)

  // Samurai hanya untuk yang tes awalnya melewati seluruh Tahap 1.
  const later = { ...unit, id: 'u6', stage: 2, code: '6' }
  const twoStages = {
    ...course,
    stages: [...course.stages, { id: 2, title: '', available: true, units: [later] }],
  }
  expect(placementCostumes(twoStages, 'u1')).toEqual([])
  expect(placementCostumes(twoStages, 'u6')).toEqual(['samurai'])
  expect(placementCostumes(twoStages, undefined)).toEqual([])
  expect(ownedCostumes(twoStages, progress, 1111)).not.toContain('samurai')
  progress.placement = { result: 'u6', takenAt: 1 }
  expect(ownedCostumes(twoStages, progress, 1111)[0]).toBe('samurai')

  // Tahap dua unit (24 sesi): 18 keping, sesi pertama tepat satu, tidak ada sesi yang memberi dua.
  const shortStage = { ...course.stages[0]!, units: [1, 2].map(makeUnit) }
  for (const seed of [1111, 2222, 3333]) {
    const short = pieceSessions(shortStage, seed)
    expect(short).toHaveLength(18)
    expect(short[0]).toBe(0)
    expect(new Set(short).size).toBe(18)
    expect(Math.max(...short)).toBeLessThanOrEqual(23)
  }
})

test('kucing tumbuh: anak Lv 3, remaja Lv 8, muda Lv 17, dewasa Lv 24', () => {
  expect(catGrowth(0)).toMatchObject({ stage: 'bayi', level: 1, levelTo: 30 })
  expect(catGrowth(64).stage).toBe('bayi')
  expect(catGrowth(65)).toMatchObject({ stage: 'anak', level: 3 })
  expect(catGrowth(315)).toMatchObject({ stage: 'remaja', level: 8 })
  expect(catGrowth(1075)).toMatchObject({ stage: 'muda', level: 17 })
  expect(catGrowth(1775)).toMatchObject({
    stage: 'dewasa',
    level: 24,
    next: null,
    progressToNext: 1,
  })
  // Biaya per level naik 5 sampai paling banyak 100.
  expect(catGrowth(605)).toMatchObject({ level: 12, levelFrom: 605, levelTo: 690 })
  expect(catGrowth(1025)).toMatchObject({ level: 16, xpToLevel: 50, progressToLevel: 0.5 })
})

test('kucing tidak mengecil walau XP-nya di bawah batas bentuk yang sudah dicapai', () => {
  expect(legacyStageForXp(1500)).toBe('muda')
  expect(catGrowth(100, 'muda')).toMatchObject({
    stage: 'muda',
    next: 'dewasa',
    progressToNext: 0,
  })
  expect(catGrowth(5000, 'anak').stage).toBe('dewasa')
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

test('kombo: pop hanya di 5 dan 10', () => {
  expect([1, 4, 5, 6, 10, 15].map(comboPageFor)).toEqual([null, null, 5, null, 10, null])
})
