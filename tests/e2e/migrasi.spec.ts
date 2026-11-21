import { expect, test } from './base'
import { migrate } from '../../src/services/local/store'
import { initialState } from '../../src/services/local/store'
import map from '../../content/migrations/fukuoka-v10.json' with { type: 'json' }
import type { AppState } from '../../src/services/types'
import { CURRICULUM_VERSION } from '../../src/domain/progressModel'

const NOW = 1_800_000_000_000

function oldState(version: number, patch: (state: AppState) => void): AppState {
  const state = initialState()
  state.user = {
    createdAt: NOW - 1e9,
    contentVersion: version,
    badges: {},
    onboarding: {
      reason: 'x',
      dailyGoal: 10,
      kana: 'none',
      startUnit: 'k1-u1',
      completedAt: NOW - 1e9,
    },
    closet: { migrated: 3 },
    settings: {},
    stats: {},
    history: [],
  } as never
  patch(state)
  return state
}
const done = (n: number) => ({
  completedAt: NOW - 1000,
  bestAccuracy: 0.9,
  timesCompleted: 1,
  sessionsDone: n,
})

/** Pelajaran baru yang selesai bila unit lama 1 sampai n tamat (dihitung langsung dari tabel migrasi). */
function expectedLessons(n: number): string[] {
  const taught = new Set<string>()
  for (const [id, items] of Object.entries(map.oldLessons))
    if (Number(id.slice(4, id.indexOf('-l'))) <= n) items.forEach((item) => taught.add(item))
  const done: string[] = []
  for (const unit of Object.keys(map.new)) {
    let allDone = true
    for (const [id, intro] of Object.entries(map.newLessons)) {
      if (!id.startsWith(`${unit}-l`)) continue
      const ok = intro.length > 0 ? intro.every((item) => taught.has(item)) : allDone
      if (ok) done.push(id)
      else allDone = false
    }
  }
  return done
}

for (const n of [4, 8]) {
  test(`tamat Unit 1 sampai ${n} lama: pelajaran baru yang butir kenalannya sudah diajarkan selesai`, () => {
    const state = oldState(9, (s) => {
      for (let u = 1; u <= n; u++) {
        s.progress.units[`k1-u${u}`] = { status: 'completed' }
        for (let l = 1; l <= 4; l++) s.progress.lessons[`k1-u${u}-l${l}`] = done(3)
      }
      s.progress.units['tiket-fukuoka'] = { status: 'completed' }
      ;(s.user!.badges as Record<string, number>)['jago-katakana'] = 123
      s.srs.items['vocab:mizu'] = { lvl: 2, due: 1, ok: 1, ng: 0, last: 1 }
    })
    const next = migrate(state, NOW)
    const lessons = Object.keys(next.progress.lessons)
      .filter((id) => id.startsWith('f-u'))
      .sort()
    expect(lessons).toEqual(expectedLessons(n).sort())
    expect(lessons.length).toBeGreaterThan(0)
    for (const [id, unit] of Object.entries(next.progress.units))
      if (id.startsWith('f-u')) expect(unit.fromLegacy).toBe(true)
    expect(Object.keys(next.progress.lessons).some((id) => id.includes('k1-u'))).toBe(false)
    expect(next.progress.lessons['f-u1-l2']?.completedAt).not.toBeNull()
    if (n === 4) {
      // Hasil nyata: f-u1 pelajaran 2 dan 3 selesai, pelajaran 1 (pattern:san) dan 4 (ittekimasu) belum.
      expect(lessons.filter((id) => id.startsWith('f-u1-'))).toEqual(['f-u1-l2', 'f-u1-l3'])
      expect(next.progress.units['f-u1']).toBeUndefined()
    }
    expect((next.user!.badges as Record<string, number>)['penunjuk-jalan']).toBe(123)
    expect((next.user!.badges as Record<string, number>)['jago-katakana']).toBeUndefined()
    expect(next.user!.onboarding?.startUnit).toBe('f-u1')
    expect(next.user!.contentVersion).toBe(CURRICULUM_VERSION)
    expect(next.srs.items['vocab:mizu']).toBeDefined()
  })
}

test('sudah lulus tiket Hiroshima: semua unit dan ujian Fukuoka selesai', () => {
  const state = oldState(9, (s) => {
    s.progress.units['tiket-hiroshima'] = { status: 'completed' }
    s.progress.lessons['k2-u1-l1'] = done(3)
  })
  const next = migrate(state, NOW)
  for (let u = 1; u <= 16; u++) expect(next.progress.units[`f-u${u}`]?.status).toBe('completed')
  for (const stage of [1, 17, 18, 19, 30, 31, 32, 33])
    expect(next.progress.units[`tahap-${stage}-ujian`]?.status).toBe('completed')
  expect(next.progress.lessons['k2-u1-l1']).toBeDefined()
})

test('pengguna baru tanpa progres tidak mendapat unit selesai', () => {
  const next = migrate(
    oldState(9, () => {}),
    NOW,
  )
  expect(Object.keys(next.progress.units)).toEqual([])
  expect(next.user!.contentVersion).toBe(CURRICULUM_VERSION)
})
