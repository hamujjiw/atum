import { expect, test } from '@playwright/test'
import { catGrowth } from '../../src/domain/catGrowth.ts'
import { ownedCostumes, placementCostumes, unitPieces } from '../../src/domain/costume.ts'
import { createRun, recordAnswer } from '../../src/domain/lessonQueue.ts'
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

test('kucing tumbuh: bayi 0, anak 100, remaja 500, muda 1.500, dewasa 4.000', () => {
  expect(catGrowth(0).stage).toBe('bayi')
  expect(catGrowth(99).stage).toBe('bayi')
  expect(catGrowth(100).stage).toBe('anak')
  expect(catGrowth(500).stage).toBe('remaja')
  expect(catGrowth(1500).stage).toBe('muda')
  expect(catGrowth(4000)).toMatchObject({ stage: 'dewasa', next: null, progressToNext: 1 })
  expect(catGrowth(300)).toMatchObject({ next: 'remaja', xpToNext: 200, progressToNext: 0.5 })
})
