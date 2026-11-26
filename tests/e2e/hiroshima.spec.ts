import { expect, test } from './base.ts'
import stagesJson from '../../content/stages.json' with { type: 'json' }
import placement from '../../content/placement.json' with { type: 'json' }
import items from '../../content/items.json' with { type: 'json' }
import { activeSrs, taughtBefore } from '../../src/domain/taught.ts'
import type { Course } from '../../src/domain/content.ts'
import { buildCourseView } from '../../src/domain/courseView.ts'
import { CURRICULUM_VERSION } from '../../src/domain/progressModel.ts'
import { migrate } from '../../src/services/local/store.ts'
import { accountState, seedAccount } from './accounts.ts'
import { expectNoHorizontalScroll, playUntil } from './helpers.ts'

const course = stagesJson as unknown as Course
const hiroshima = course.stages.filter((stage) => stage.city === 'hiroshima')
const now = 1_800_000_000_000
const done = { status: 'completed' as const, testScore: 0.9 }
const lesson = { completedAt: now - 1, bestAccuracy: 0.9, timesCompleted: 1, sessionsDone: 3 }
const due = { lvl: 2, due: 1, ok: 3, ng: 1, last: 1 }

function legacyHiroshima() {
  const state = accountState('migrated', now)
  const { user, progress, srs } = state
  user!.onboarding!.startUnit = 'u3'
  user!.settings.arrivals = ['fukuoka', 'hiroshima']
  user!.stats.xpTotal = 420
  user!.badges['langkah-pertama'] = now - 2
  user!.closet!.legacy = 75
  progress.placement = { result: 'u3', takenAt: now - 3 }
  progress.units['tiket-hiroshima'] = done
  progress.units['tahap-2-ujian'] = done
  // Pelajaran lama ini mengenalkan jam, setengah jam, pagi, dan sore. Pelajaran berikutnya belum selesai.
  progress.lessons['u3-l2'] = lesson
  progress.lessons['u3b-l1'] = { ...lesson, completedAt: null, sessionsDone: 1 }
  progress.lessons['surat-f1'] = lesson
  srs.items['vocab:ima'] = due
  srs.items['vocab:ginkou'] = due
  srs.items['vocab:butir-dihapus'] = due
  return state
}

test('Hiroshima: tiap tahap punya pos tes dari dua unit barunya', () => {
  expect(hiroshima.flatMap((stage) => stage.units.map((unit) => unit.id))).toEqual(
    Array.from({ length: 18 }, (_, i) => `h-u${i + 1}`),
  )
  const checkpoints = placement.kosakata.filter((post) =>
    hiroshima.some((stage) => stage.id === post.stage),
  )
  expect(checkpoints.map((post) => post.stage)).toEqual(hiroshima.map((stage) => stage.id))
  for (const post of checkpoints) {
    const units = hiroshima.find((stage) => stage.id === post.stage)!.units
    expect(post.unit).toBe(units[1]!.id)
    expect(post.questions).toHaveLength(6)
    for (const [index, unit] of units.entries()) {
      const own = new Set(unit.items.filter((id) => id.startsWith('pattern:')))
      for (const [position, question] of post.questions.entries())
        if (position % 2 === index) expect(question.items.some((id) => own.has(id))).toBe(true)
    }
  }
})

test('Hiroshima: v9 dan v10 hanya meneruskan pelajaran yang sudah diajarkan', () => {
  for (const version of [9, 10]) {
    const state = legacyHiroshima()
    state.user!.contentVersion = version
    const next = migrate(state, now)
    expect(next.user?.contentVersion).toBe(CURRICULUM_VERSION)
    const resumed = next.progress.lessons['h-u1-l1']
    expect(resumed).toMatchObject({ fromLegacy: true, completedAt: now })
    expect(resumed?.sessionsDone).toBe(hiroshima[0]!.units[0]!.lessons[0]!.sessions)
    expect(next.progress.lessons['h-u1-l2']?.fromLegacy).toBe(true)
    expect(next.progress.lessons['h-u1-l3']).toBeUndefined()
    expect(next.progress.lessons['h-u2-l1']).toBeUndefined()
    expect(next.progress.units['h-u1']).toBeUndefined()
    expect(next.progress.units['tahap-2-ujian']).toBeUndefined()
    expect(next.progress.units['tiket-hiroshima']).toEqual(done)
    expect(next.progress.units['tiket-okayama']).toBeUndefined()
    expect(next.progress.lessons['u3-l2']).toBeUndefined()
    expect(next.progress.lessons['surat-f1']).toEqual(lesson)
    expect(next.progress.placement).toEqual({ result: 'h-u1', takenAt: now - 3 })
    expect(next.user?.onboarding?.startUnit).toBe('h-u1')
    expect(next.user?.stats).toEqual(state.user?.stats)
    expect(next.user?.badges).toEqual(state.user?.badges)
    // Migrasi Hiroshima tidak memberi koban/hadiah baru; hanya set eksklusif retroaktif Kaligrafer Kana (harga 0)
    // yang diberikan karena akun sudah lulus kana.
    expect(next.user?.closet).toEqual({
      ...state.user!.closet!,
      owned: {
        ...state.user!.closet!.owned,
        'kaligrafer-kana': { at: now, price: 0, from: 'achievement' },
      },
    })
    expect(next.user?.history).toEqual(state.user?.history)
    expect(next.srs).toEqual(state.srs)
    expect(migrate(next, now + 100)).toEqual(next)
  }
})

for (const start of ['tiket-okayama', 'k2-u1-l1', 'k4-u1']) {
  test(`Hiroshima: progres ${start} menyelesaikan jalur lama tanpa hadiah baru`, () => {
    const state = legacyHiroshima()
    if (start.endsWith('-l1')) state.progress.lessons[start] = lesson
    else state.progress.units[start] = done
    const next = migrate(state, now)
    for (const stage of hiroshima) {
      expect(next.progress.units[stage.exam!.id]).toMatchObject({
        status: 'completed',
        fromLegacy: true,
      })
      for (const unit of stage.units) {
        expect(next.progress.units[unit.id]).toMatchObject({
          status: 'completed',
          fromLegacy: true,
        })
        for (const meta of unit.lessons)
          expect(next.progress.lessons[meta.id]).toMatchObject({
            fromLegacy: true,
            sessionsDone: meta.sessions,
          })
      }
    }
    expect(next.user?.closet).toEqual({
      ...state.user!.closet!,
      owned: {
        ...state.user!.closet!.owned,
        'kaligrafer-kana': { at: now, price: 0, from: 'achievement' },
      },
    })
    expect(next.progress.placement?.result).toBe('k2-u1')
  })
}

test('Hiroshima: butir dari jari berikutnya belum boleh dipakai untuk ulangan', () => {
  const next = migrate(legacyHiroshima(), now)
  const taught = taughtBefore(course, 'h-u1-l3')
  expect(taught?.has('vocab:ima')).toBe(true)
  expect(taught?.has('vocab:ginkou')).toBe(false)
  const active = activeSrs(course, next.progress, next.srs.items)
  expect(active['vocab:ima']).toEqual(due)
  expect(active['vocab:ginkou']).toBeUndefined()
  expect(active['vocab:butir-dihapus']).toBeUndefined()
  expect(items.some((item) => item.id === 'vocab:ima')).toBe(true)
})

test('Hiroshima: ujian lama tetap lulus hanya jika kedua unit barunya selesai', () => {
  const state = legacyHiroshima()
  for (const id of [
    'u3',
    'u3b',
    'u4',
    'u4b',
    'u5',
    'u6',
    'u6b',
    'u7',
    'u8',
    'u8b',
    'u9',
    'u10',
    'u11',
    'u12',
    'u13',
    'u14',
    'u15',
    'u16',
  ])
    state.progress.units[id] = done
  state.progress.units['tahap-3-ujian'] = done
  const next = migrate(state, now)
  expect(next.progress.units['h-u3']).toMatchObject({ status: 'completed', fromLegacy: true })
  expect(next.progress.units['h-u4']).toMatchObject({ status: 'completed', fromLegacy: true })
  expect(next.progress.units['tahap-3-ujian']).toEqual(done)
  expect(next.progress.units['tahap-2-ujian']).toBeUndefined()
  expect(next.progress.units['tahap-5-ujian']).toBeUndefined()
})

for (const account of ['new', 'migrated'] as const) {
  test(`Hiroshima: rute pelajaran pertama yang belum selesai — ${account}`, async ({
    page,
  }, testInfo) => {
    const state = account === 'new' ? accountState('new', now) : legacyHiroshima()
    if (account === 'new') {
      // Pengguna versi sekarang baru tiba dari Fukuoka tanpa progres Hiroshima.
      for (const stage of course.stages.filter((stage) => stage.city === 'fukuoka'))
        for (const unit of stage.units) state.progress.units[unit.id] = done
      state.progress.units[hiroshima[0]!.kanaGate!] = done
      state.user!.settings.arrivals = ['fukuoka', 'hiroshima']
    }
    await seedAccount(page, state)
    const lesson = account === 'new' ? 'h-u1-l1' : 'h-u1-l3'
    expect(buildCourseView(course, migrate(state, now).progress).currentLessonId).toBe(lesson)
    await page.goto(`/pelajaran/${lesson}`)
    await expect(page.getByRole('button', { name: 'Keluar dari pelajaran' })).toBeVisible()
    await expect(page).toHaveURL(new RegExp(`/pelajaran/${lesson}$`))
    await expectNoHorizontalScroll(page)
    await expect
      .poll(() => page.evaluate(() => document.documentElement.scrollHeight - window.innerHeight))
      .toBeLessThanOrEqual(0)
    await page.screenshot({ path: testInfo.outputPath(`hiroshima-${account}.png`) })
    await playUntil(page, /Pelajaran selesai|Nilai sempurna/)
    const saved = await page.evaluate(() => JSON.parse(localStorage.getItem('atum:v1')!))
    expect(saved.user.contentVersion).toBe(CURRICULUM_VERSION)
    expect(saved.progress.lessons[lesson].sessionsDone).toBe(1)
    if (account === 'migrated') {
      expect(saved.progress.lessons['h-u1-l1']).toMatchObject({ fromLegacy: true })
      expect(saved.progress.lessons['u3-l2']).toBeUndefined()
    }
  })
}
