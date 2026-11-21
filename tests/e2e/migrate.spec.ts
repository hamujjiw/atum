import { expect, test } from './base.ts'
import { CURRICULUM_VERSION } from '../../src/domain/progressModel.ts'
import { newUser } from '../../src/services/local/defaults.ts'
import { initialState, migrate, splitUnits } from '../../src/services/local/store.ts'

const done = { status: 'completed' as const, testScore: 0.9 }
const lesson = { completedAt: 1, bestAccuracy: 0.9, timesCompleted: 1, sessionsDone: 3 }

test('migrasi versi 9: unit Hiroshima yang dipecah dan ujian tahapnya', () => {
  const state = initialState()
  state.user = { ...newUser(1), contentVersion: 8 }
  state.progress.units = {
    u3: done,
    u4: done,
    u5: done,
    u6: { status: 'inProgress' },
    'tahap-2-ujian': done,
    'tiket-hiroshima': { status: 'completed' },
  }
  state.progress.lessons = {
    'u3-l1': lesson,
    'u3-l3': lesson,
    'u3-l4': lesson,
    'u6-l3': { ...lesson, completedAt: null, sessionsDone: 1 },
  }
  const next = splitUnits(state)
  expect(next.user?.contentVersion).toBe(9)
  // Tamat unit lama berarti tamat kedua paruhnya.
  expect(next.progress.units.u3b).toEqual(done)
  expect(next.progress.units.u4b).toEqual(done)
  expect(next.progress.units.u6b).toBeUndefined()
  // Pelajaran 3 dan 4 lama pindah ke pelajaran 1 dan 2 paruh kedua.
  expect(next.progress.lessons['u3-l1']).toEqual(lesson)
  expect(next.progress.lessons['u3b-l1']).toEqual(lesson)
  expect(next.progress.lessons['u3b-l2']).toEqual(lesson)
  expect(next.progress.lessons['u3-l3']).toBeUndefined()
  expect(next.progress.lessons['u6b-l1']?.sessionsDone).toBe(1)
  // Ujian tahap 2 lama (Unit 3 dan 4) mencakup tahap 2 dan 3 yang baru, tidak tahap 4.
  expect(next.progress.units['tahap-2-ujian']?.status).toBe('completed')
  expect(next.progress.units['tahap-3-ujian']?.status).toBe('completed')
  expect(next.progress.units['tahap-4-ujian']).toBeUndefined()
  // Tiket kota tidak berubah, dan tiket Okayama tidak ikut diberikan.
  expect(next.progress.units['tiket-hiroshima']?.status).toBe('completed')
  expect(next.progress.units['tiket-okayama']).toBeUndefined()
  // Migrasi hanya sekali.
  expect(splitUnits(next)).toEqual(next)
  const current = migrate(next)
  expect(current.user?.contentVersion).toBe(CURRICULUM_VERSION)
  expect(migrate(current)).toEqual(current)
})
