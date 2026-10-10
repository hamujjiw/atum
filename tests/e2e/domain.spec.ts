import { expect, test } from '@playwright/test'
import { catGrowth, legacyStageForXp } from '../../src/domain/catGrowth.ts'
import { ownedCostumes, placementCostumes, unitPieces } from '../../src/domain/costume.ts'
import { createRun, recordAnswer } from '../../src/domain/lessonQueue.ts'
import { nextCheckpoint, placementStartUnit, type StageScore } from '../../src/domain/placement.ts'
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

test('kostum: keping dari sesi, kostum terbuka saat unit lulus', () => {
  const lessons = [1, 2, 3, 4].map((n) => ({
    id: `u1-l${n}`,
    title: '',
    kind: 'kata' as const,
    sessions: 3,
    playableSessions: 3,
  }))
  const unit = {
    id: 'u1',
    stage: 1,
    order: 1,
    code: '1',
    title: '',
    goal: '',
    romajiMode: 'tap' as const,
    items: [],
    lessons,
    test: { id: 'u1-test', title: '', playable: true },
  }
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
  expect(unitPieces(unit, progress)).toBe(5)
  const course = {
    contentVersion: 1,
    stages: [
      {
        id: 1,
        title: '',
        available: true,
        units: [unit],
        exam: { id: 'tahap-1-ujian', title: '', badge: '' },
      },
    ],
  }
  expect(ownedCostumes(course, progress)).toEqual([])
  progress.units.u1 = { status: 'completed', testScore: 0.9 }
  expect(unitPieces(unit, progress)).toBe(12)
  expect(ownedCostumes(course, progress)).toEqual(['onigiri'])
  progress.units['tahap-1-ujian'] = { status: 'completed', testScore: 0.9 }
  expect(ownedCostumes(course, progress)).toEqual(['onigiri', 'daruma'])

  // Samurai hanya untuk yang tes awalnya melewati seluruh Tahap 1.
  const later = { ...unit, id: 'u6', stage: 2, code: '6' }
  const twoStages = {
    ...course,
    stages: [...course.stages, { id: 2, title: '', available: true, units: [later] }],
  }
  expect(placementCostumes(twoStages, 'u1')).toEqual([])
  expect(placementCostumes(twoStages, 'u6')).toEqual(['samurai'])
  expect(placementCostumes(twoStages, undefined)).toEqual([])
  expect(ownedCostumes(twoStages, progress)).not.toContain('samurai')
  progress.placement = { result: 'u6', takenAt: 1 }
  expect(ownedCostumes(twoStages, progress)).toEqual(['samurai', 'onigiri', 'daruma'])
})

test('kucing tumbuh: anak Lv 3, remaja Lv 10, muda Lv 20, dewasa Lv 35', () => {
  expect(catGrowth(0)).toMatchObject({ stage: 'bayi', level: 1, levelTo: 50 })
  expect(catGrowth(124).stage).toBe('bayi')
  expect(catGrowth(125)).toMatchObject({ stage: 'anak', level: 3 })
  expect(catGrowth(1350)).toMatchObject({ stage: 'remaja', level: 10 })
  expect(catGrowth(4325)).toMatchObject({ stage: 'muda', level: 20 })
  expect(catGrowth(8825)).toMatchObject({
    stage: 'dewasa',
    level: 35,
    next: null,
    progressToNext: 1,
  })
  // Biaya per level naik 25 sampai paling banyak 300.
  expect(catGrowth(1925)).toMatchObject({ level: 12, levelFrom: 1925, levelTo: 2225 })
  expect(catGrowth(2075)).toMatchObject({ level: 12, xpToLevel: 150, progressToLevel: 0.5 })
})

test('kucing pengguna lama tidak mengecil saat batas diubah', () => {
  expect(legacyStageForXp(1500)).toBe('muda')
  expect(catGrowth(1600, 'muda')).toMatchObject({
    stage: 'muda',
    next: 'dewasa',
    progressToNext: 0,
  })
  expect(catGrowth(5000, 'anak').stage).toBe('muda')
})

test('tes penempatan: lompat dua tahap kalau lulus, mundur satu tahap kalau gagal', () => {
  const all = [1, 2, 3, 4, 5, 6, 7, 8]
  const pass = (stage: number): StageScore => ({ stage, correct: 4, total: 4 })
  const fail = (stage: number): StageScore => ({ stage, correct: 1, total: 4 })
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
