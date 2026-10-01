import { expect, test } from '@playwright/test'
import { ownedCostumes, unitPieces } from '../../src/domain/costume.ts'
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
})
