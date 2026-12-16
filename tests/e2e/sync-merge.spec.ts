import { expect, test } from './base.ts'
import { emptyCloset } from '../../src/domain/closet.ts'
import { applyStudied } from '../../src/domain/goals.ts'
import {
  mergeAccountState,
  mergeLesson,
  mergeSrsItem,
  mergeUnit,
} from '../../src/domain/syncMerge.ts'
import { initialState } from '../../src/services/local/store.ts'
import { newUser } from '../../src/services/local/defaults.ts'
import type { AppState } from '../../src/services/types.ts'

function account(change: (state: AppState) => void): AppState {
  const state = initialState()
  state.user = newUser(1000)
  state.user.closet = emptyCloset(4)
  change(state)
  return state
}

const lesson = (sessionsDone: number, completedAt: number | null = null, bestAccuracy = 0.8) => ({
  completedAt,
  bestAccuracy,
  timesCompleted: completedAt ? 1 : 0,
  sessionsDone,
})

test('gabung sinkron: pelajaran memakai yang paling maju dan tanda migrasi hilang begitu dimainkan', () => {
  expect(
    mergeLesson(
      { ...lesson(1, null, 0.9), xpEarned: 10 },
      { ...lesson(3, 500, 0.7), xpEarned: 30, fromLegacy: true },
    ),
  ).toEqual({ ...lesson(3, 500, 0.9), timesCompleted: 1, xpEarned: 30 })
  expect(mergeLesson(lesson(2, 900), lesson(2, 400)).completedAt).toBe(400)
})

test('gabung sinkron: butir SRS ikut jawaban terakhir dan hitungannya tidak turun', () => {
  const older = { lvl: 4, due: 9, ok: 5, ng: 1, last: 100 }
  const newer = { lvl: 2, due: 5, ok: 3, ng: 2, last: 200 }
  expect(mergeSrsItem(older, newer)).toEqual({ lvl: 2, due: 5, ok: 5, ng: 2, last: 200 })
  expect(mergeSrsItem({ ...older, savedFrom: 'letter' }, newer).savedFrom).toBe('letter')
})

test('gabung sinkron: entri dari kedua perangkat tetap ada dan unit selesai tidak kembali berjalan', () => {
  const mine = account((state) => {
    state.progress.lessons['paw-01:one'] = lesson(1)
    state.progress.units['f-u1'] = { status: 'inProgress' }
    state.srs.items['vocab:a'] = { lvl: 1, due: 0, ok: 1, ng: 0, last: 10 }
  })
  const theirs = account((state) => {
    state.progress.lessons['paw-02:one'] = lesson(2, 50)
    state.progress.units['f-u1'] = { status: 'completed', testScore: 0.9 }
    state.srs.items['vocab:b'] = { lvl: 3, due: 0, ok: 2, ng: 0, last: 20 }
  })
  const merged = mergeAccountState(mine, theirs, { preferMine: true })
  expect(Object.keys(merged.progress.lessons).sort()).toEqual(['paw-01:one', 'paw-02:one'])
  expect(merged.progress.units['f-u1']).toEqual({ status: 'completed', testScore: 0.9 })
  expect(Object.keys(merged.srs.items).sort()).toEqual(['vocab:a', 'vocab:b'])
})

test('gabung sinkron: riwayat percobaan simulasi dari dua perangkat digabung tanpa ganda, urut waktu', () => {
  const attempt = (at: number, official: boolean) => ({
    at,
    set: 'a',
    official,
    ratio: 0.5,
    passed: false,
    sections: { kosakata: { correct: 6, total: 13, skipped: 1 } },
  })
  const merged = mergeUnit(
    { status: 'inProgress', testScore: 0.5, attempts: [attempt(100, true), attempt(300, false)] },
    { status: 'inProgress', testScore: 0.4, attempts: [attempt(100, true), attempt(200, false)] },
  )
  expect(merged.attempts?.map((entry) => entry.at)).toEqual([100, 200, 300])
  expect(merged.testScore).toBe(0.5)
  expect(mergeUnit({ status: 'completed' }, { status: 'inProgress' })).toEqual({
    status: 'completed',
  })
})

test('gabung sinkron: XP dan koban dari dua perangkat dijumlah lewat nilai dasar, tanpa itu diambil yang terbesar', () => {
  const at = (xp: number, earned: number) =>
    account((state) => {
      state.user!.stats.xpTotal = xp
      state.user!.closet!.earned = earned
    })
  const base = { xp: 100, lessons: 0, earned: 40, spent: 0 }
  // Perangkat ini +15 XP dan +5 koban, perangkat lain sudah menaikkan akun ke 130 XP dan 60 koban.
  const merged = mergeAccountState(at(115, 45), at(130, 60), { preferMine: true, base })
  expect(merged.user!.stats.xpTotal).toBe(145)
  expect(merged.user!.closet!.earned).toBe(65)
  // Perangkat tanpa perubahan mengambil isi akun apa adanya.
  expect(
    mergeAccountState(at(100, 40), at(130, 60), { preferMine: false, base }).user!.stats.xpTotal,
  ).toBe(130)
  expect(
    mergeAccountState(at(115, 45), at(130, 60), { preferMine: true }).user!.stats.xpTotal,
  ).toBe(130)
})

test('gabung sinkron: streak ikut hari belajar terbaru, lencana dan kota tetap digabung', () => {
  const mine = account((state) => {
    Object.assign(state.user!.stats, {
      streakCurrent: 5,
      streakLongest: 5,
      lastGoalDate: '2026-11-30',
      restBank: 1,
      restEarn: 1,
      restDates: ['2026-11-28'],
    })
    state.user!.badges = { 'langkah-pertama': 300 }
    state.user!.settings.arrivals = ['fukuoka']
    state.user!.settings.theme = 'dark'
  })
  const theirs = account((state) => {
    Object.assign(state.user!.stats, {
      streakCurrent: 6,
      streakLongest: 6,
      lastGoalDate: '2026-12-01',
      restBank: 1,
      restEarn: 2,
      restDates: ['2026-11-28', '2026-11-29'],
    })
    state.user!.badges = { 'langkah-pertama': 200, 'unit-pertama': 400 }
    state.user!.settings.arrivals = ['fukuoka', 'hiroshima']
    state.user!.settings.theme = 'light'
  })
  const merged = mergeAccountState(mine, theirs, { preferMine: true }).user!
  expect(merged.stats).toMatchObject({
    streakCurrent: 6,
    streakLongest: 6,
    lastGoalDate: '2026-12-01',
    restBank: 1,
    restEarn: 2,
    restDates: ['2026-11-28', '2026-11-29'],
  })
  expect(merged.badges).toEqual({ 'langkah-pertama': 200, 'unit-pertama': 400 })
  expect(merged.settings.arrivals).toEqual(['fukuoka', 'hiroshima'])
  expect(merged.settings.theme).toBe('dark')
})

test('gabung sinkron: melepas kostum tidak boleh ditarik balik dari server, dan kostum admin tetap terjaga', () => {
  const ownedRamen = { ramen: { at: 100, price: 150, from: 'shop' as const } }
  const localUnequipped = account((state) => {
    state.user!.closet = { ...state.user!.closet!, owned: ownedRamen }
    delete state.user!.closet!.wear
  })
  const remoteWearing = account((state) => {
    state.user!.closet = { ...state.user!.closet!, owned: ownedRamen, wear: 'ramen' }
  })

  // 1. Pengguna baru saja melepas kostum di perangkat ini (preferMine: true) sementara server masih memakai ramen.
  expect(
    mergeAccountState(localUnequipped, remoteWearing, { preferMine: true }).user!.closet!.wear,
  ).toBeUndefined()

  // 2. Perangkat lain sudah melepas kostum di server (preferMine: false) sementara perangkat ini masih memakai ramen.
  expect(
    mergeAccountState(remoteWearing, localUnequipped, { preferMine: false }).user!.closet!.wear,
  ).toBeUndefined()

  // 3. Akun admin yang memakai set yang belum dibeli tetap terjaga saat sinkron, dan tetap lepas saat dilepas.
  const adminWearing = account((state) => {
    state.auth = { status: 'linked', provider: 'email', uid: 'admin-1', admin: true }
    state.user!.closet = { ...state.user!.closet!, owned: {}, wear: 'samurai' }
  })
  const adminEmpty = account((state) => {
    state.auth = { status: 'linked', provider: 'email', uid: 'admin-1', admin: true }
    state.user!.closet = { ...state.user!.closet!, owned: {} }
    delete state.user!.closet!.wear
  })
  expect(mergeAccountState(adminWearing, adminEmpty, { preferMine: true }).user!.closet!.wear).toBe(
    'samurai',
  )
  expect(
    mergeAccountState(adminEmpty, adminWearing, { preferMine: true }).user!.closet!.wear,
  ).toBeUndefined()
})

test('streak: tanggal mundur tidak mereset rangkaian, dan sinkron hari berurutan menyambungkan streak 1', () => {
  const before = {
    xpTotal: 100,
    lessonsCompleted: 5,
    streakCurrent: 4,
    streakLongest: 4,
    lastGoalDate: '2026-12-16',
    timezone: 'Asia/Jakarta',
    restBank: 1,
    restEarn: 2,
    restDates: [],
  }
  expect(applyStudied(before, '2026-12-15')).toBe(before)

  const yesterday = account((state) => {
    Object.assign(state.user!.stats, {
      streakCurrent: 3,
      streakLongest: 3,
      lastGoalDate: '2026-12-15',
      restBank: 0,
      restEarn: 3,
      restDates: ['2026-12-11'],
    })
  })
  const todayReset = account((state) => {
    Object.assign(state.user!.stats, {
      streakCurrent: 1,
      streakLongest: 1,
      lastGoalDate: '2026-12-16',
      restBank: 0,
      restEarn: 1,
      restDates: [],
    })
  })
  const merged = mergeAccountState(todayReset, yesterday, { preferMine: true }).user!.stats
  expect(merged).toMatchObject({
    streakCurrent: 4,
    streakLongest: 4,
    lastGoalDate: '2026-12-16',
    restBank: 1,
    restEarn: 0,
    restDates: ['2026-12-11'],
  })
  // Hari istirahat yang baru didapat menutupi satu hari terlewat berikutnya (2026-12-17).
  const afterSkip = applyStudied(merged, '2026-12-18')
  expect(afterSkip.streakCurrent).toBe(5)
  expect(afterSkip.restBank).toBe(0)
  expect(afterSkip.restDates).toEqual(['2026-12-11', '2026-12-17'])
})
