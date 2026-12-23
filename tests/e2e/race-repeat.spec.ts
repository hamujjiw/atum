import { expect, test } from './base.ts'
import { rankDayXp, weekXp } from '../../src/domain/rank.ts'
import { earlyPractice, earlyReviewXp, pawSkipped } from '../../src/domain/raceRepeat.ts'
import { initialState } from '../../src/services/local/store.ts'
import { mergeAccountState } from '../../src/domain/syncMerge.ts'
import { newUser } from '../../src/services/local/defaults.ts'

const BEFORE = '2026-12-21'
const AFTER = '2026-12-28'

test('balapan: mengulang paling banyak 100 XP sehari mulai 28 Desember 2026', () => {
  const day = (xp: number, repeat?: number) => ({ xp, lessons: 1, ...(repeat ? { repeat } : {}) })
  expect(rankDayXp(day(900, 800), BEFORE)).toBe(900)
  expect(rankDayXp(day(900, 800), AFTER)).toBe(200)
  expect(rankDayXp(day(300, 90), AFTER)).toBe(300)
  expect(rankDayXp(day(1500, 300), AFTER)).toBe(1000)
  expect(rankDayXp(day(50, 9999), AFTER)).toBe(50)
  expect(rankDayXp(undefined, AFTER)).toBe(0)
  expect(weekXp({ [AFTER]: day(200, 200), '2026-12-29': day(200, 200) }, AFTER)).toBe(200)
})

test('Paw di kota sebelum tiket yang lulus dihitung sudah lulus', () => {
  const { progress } = initialState()
  expect(pawSkipped(progress, 'paw-01')).toBe(false)
  progress.units['tiket-okayama'] = { status: 'completed' }
  expect(['paw-01', 'paw-48'].map((id) => pawSkipped(progress, id))).toEqual([true, true])
  expect(['paw-49', 'paw-73'].map((id) => pawSkipped(progress, id))).toEqual([false, false])
  progress.units['tiket-okayama'] = { status: 'inProgress' }
  expect(pawSkipped(progress, 'paw-01')).toBe(false)
})

test('latihan butir yang belum waktunya dihitung mengulang, yang baru atau jatuh tempo tidak', () => {
  const item = (due: number) => ({ lvl: 3, due, ok: 1, ng: 0, last: 0 })
  const srs = { a: item(500), b: item(500), c: item(5000), d: item(5000), e: item(5000) }
  expect(earlyPractice(['a', 'b', 'c'], srs, 1000)).toBe(false)
  expect(earlyPractice(['a', 'c', 'd', 'e'], srs, 1000)).toBe(true)
  expect(earlyPractice(['baru', 'c'], srs, 1000)).toBe(false)
  expect(earlyPractice([], srs, 1000)).toBe(true)
  const answers = new Map([
    ['a', true],
    ['b', false],
    ['c', true],
    ['d', true],
  ])
  expect(earlyReviewXp(answers, srs, 1000)).toBe(2)
})

test('gabung sinkron: catatan mengulang ikut sisi yang XP-nya dipakai', () => {
  const account = (day: { xp: number; repeat?: number }) => {
    const state = initialState()
    state.user = newUser(1000)
    state.user.history = { [AFTER]: { lessons: 1, reviews: 0, ...day } }
    return state
  }
  const merged = (a: { xp: number; repeat?: number }, b: { xp: number; repeat?: number }) =>
    mergeAccountState(account(a), account(b), { preferMine: true }).user?.history[AFTER]
  expect(merged({ xp: 300, repeat: 200 }, { xp: 500 })).toEqual({ xp: 500, lessons: 1, reviews: 0 })
  expect(merged({ xp: 500, repeat: 200 }, { xp: 300 })?.repeat).toBe(200)
  expect(merged({ xp: 500 }, { xp: 500, repeat: 200 })?.repeat).toBe(200)
})

test('sesi Paw: pertama kali penuh, diulang atau dilompati lewat tiket tercatat mengulang', async ({
  page,
}) => {
  await page.goto('/mulai')
  const days = await page.evaluate(async () => {
    // @ts-expect-error Disajikan server uji Vite.
    const { store } = await import('/src/services/local/store.ts')
    // @ts-expect-error Disajikan server uji Vite.
    const service = await import('/src/services/local/progressService.ts')
    const { finishPawStep, progressService } = service
    // @ts-expect-error Disajikan server uji Vite.
    const { newUser } = await import('/src/services/local/defaults.ts')
    const start = store.getState()
    const step = { key: 'one', exercises: [] }
    const result = { answers: [], accuracy: 1, perfect: true }
    const today = () => {
      const [day] = Object.values(
        store.getState().user.history as Record<string, { xp: number; repeat?: number }>,
      )
      return { xp: day!.xp, repeat: day!.repeat ?? 0 }
    }
    const fresh = () => store.replace({ ...start, user: newUser(Date.now()) })
    const out: Record<string, { xp: number; repeat: number }> = {}

    fresh()
    finishPawStep('paw-01', step, { index: 0, total: 1 }, [], result)
    out.baru = today()
    finishPawStep('paw-01', step, { index: 0, total: 1 }, [], result, true)
    out.ulang = today()

    fresh()
    const state = store.getState()
    store.replace({
      ...state,
      progress: { ...state.progress, units: { 'tiket-okayama': { status: 'completed' } } },
    })
    finishPawStep('paw-01', step, { index: 0, total: 1 }, [], result)
    out.dilompati = today()
    finishPawStep('paw-49', step, { index: 0, total: 1 }, [], result)
    out.levelnya = today()

    fresh()
    const chat = { unitId: 'f-u1', answers: [], accuracy: 1, perfect: true, durationMs: 1 }
    await progressService.completeChat(chat)
    out.obrolan = today()
    await progressService.completeChat(chat)
    out.obrolanLagi = today()

    fresh()
    const kana = {
      script: 'hira' as const,
      newItemIds: [],
      answers: [{ itemIds: ['kana:hira:あ'], correct: true }],
      perfect: true,
    }
    await progressService.completeKanaSession({ ...kana, newItemIds: ['kana:hira:あ'] })
    await progressService.completeKanaSession(kana)
    out.kanaBelumLulus = today()
    return out
  })
  expect(days).toEqual({
    baru: { xp: 15, repeat: 0 },
    ulang: { xp: 30, repeat: 15 },
    dilompati: { xp: 15, repeat: 15 },
    levelnya: { xp: 30, repeat: 15 },
    obrolan: { xp: 15, repeat: 0 },
    obrolanLagi: { xp: 30, repeat: 15 },
    kanaBelumLulus: { xp: 30, repeat: 0 },
  })
})
