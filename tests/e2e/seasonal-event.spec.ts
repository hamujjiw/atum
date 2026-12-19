import { expect, test } from './base.ts'
import { accountState, seedAccount } from './accounts'
import { SET_ART } from '../../src/components/ui/setArtData'
import {
  CLOSET_VERSION,
  canBuy,
  catalogEntry,
  emptyCloset,
  inShop,
  mergeClosets,
  normalizeCloset,
  priceOf,
} from '../../src/domain/closet'
import {
  OSHOGATSU_EVENT,
  activeEvent,
  awardEventTasks,
  eventClaimKey,
  eventPoints,
  eventProgress,
  grantEarnedEventSets,
  isSetVisible,
} from '../../src/domain/seasonalEvent'
import { mergeAccountState } from '../../src/domain/syncMerge'
import { kanaProgress } from '../../src/domain/kanaGate'
import { newSrsItem } from '../../src/domain/srs'
import { newUser } from '../../src/services/local/defaults'
import { initialState, migrate } from '../../src/services/local/store'

test('event oshogatsu: batas tanggal, katalog eksklusif, dan visibilitas non-pemilik', () => {
  expect(activeEvent('2026-12-28')).toBeNull()
  expect(activeEvent('2026-12-29')?.id).toBe('oshogatsu-2027')
  expect(activeEvent('2027-01-11')?.id).toBe('oshogatsu-2027')
  expect(activeEvent('2027-01-12')).toBeNull()

  const entry = catalogEntry('oshogatsu')
  expect(entry).toMatchObject({ id: 'oshogatsu', tier: 'eksklusif', available: true })
  expect(priceOf(entry!)).toBe(0)
  expect(inShop(entry!, ['fukuoka', 'kyoto'])).toBe(false)

  const rich = { ...emptyCloset(CLOSET_VERSION), earned: 5000 }
  expect(canBuy(rich, 'oshogatsu', ['fukuoka'])).toEqual({ ok: false, reason: 'notForSale' })

  // Disembunyikan sepenuhnya di luar masa event bagi yang belum punya; pemilik tetap menyimpan selamanya.
  expect(isSetVisible('oshogatsu', rich, '2026-12-28')).toBe(false)
  expect(isSetVisible('oshogatsu', rich, '2026-12-29')).toBe(true)
  expect(isSetVisible('oshogatsu', rich, '2027-01-11')).toBe(true)
  expect(isSetVisible('oshogatsu', rich, '2027-01-12')).toBe(false)

  const owned = {
    ...rich,
    owned: { oshogatsu: { at: 1000, price: 0, from: 'achievement' as const } },
  }
  expect(isSetVisible('oshogatsu', owned, '2027-02-01')).toBe(true)

  // Fallback SVG rig lama tetap valid untuk kucing berbulu panjang.
  expect(Number.isFinite(SET_ART.oshogatsu.top)).toBe(true)
  expect(SET_ART.oshogatsu.head).toContain('#4B4146')
  expect(SET_ART.oshogatsu.body).toContain('data-arm="l"')
  expect(SET_ART.oshogatsu.body).toContain('data-arm="r"')
})

test('event oshogatsu: poin idempoten per hari, buka otomatis di 10 poin, dan abaikan luar rentang', () => {
  let closet = emptyCloset(CLOSET_VERSION)
  // Di luar masa event tidak menambah poin atau klaim.
  const before = awardEventTasks(closet, ['sesi', 'target'], '2026-12-28', 100)
  expect(before.closet).toBe(closet)
  expect(before.gained).toBe(0)
  expect(before.eventId).toBeNull()

  // Duplikat di hari yang sama tetap +1.
  const d1a = awardEventTasks(closet, ['sesi', 'sesi'], '2026-12-29', 100)
  expect(d1a.gained).toBe(1)
  expect(d1a.points).toBe(1)
  expect(d1a.unlockedSet).toBeNull()
  const d1b = awardEventTasks(d1a.closet, ['sesi', 'target', 'ulangan'], '2026-12-29', 200)
  expect(d1b.gained).toBe(2)
  expect(d1b.points).toBe(3)
  expect(d1b.unlockedSet).toBeNull()
  closet = d1b.closet

  // Hari 2 dan 3 (+3 +3 = 9), belum terbuka.
  closet = awardEventTasks(closet, ['sesi', 'target', 'ulangan'], '2026-12-30', 300).closet
  const d3 = awardEventTasks(closet, ['sesi', 'target', 'ulangan'], '2026-12-31', 400)
  expect(d3.points).toBe(9)
  expect(d3.unlockedSet).toBeNull()
  expect(d3.closet.owned.oshogatsu).toBeUndefined()
  closet = d3.closet

  // Hari 4 poin ke-10 membuka set otomatis dan langsung masuk lemari.
  const d4a = awardEventTasks(closet, ['sesi'], '2027-01-01', 500)
  expect(d4a.gained).toBe(1)
  expect(d4a.points).toBe(10)
  expect(d4a.unlockedSet).toBe('oshogatsu')
  expect(d4a.closet.owned.oshogatsu).toEqual({ at: 500, price: 0, from: 'achievement' })

  // Setelah 10/10, tugas harian tetap tercatat agar 3 centang terisi, tanpa duplikasi atau poin 11/10.
  const d4b = awardEventTasks(d4a.closet, ['target', 'ulangan'], '2027-01-01', 600)
  expect(d4b.gained).toBe(0)
  expect(d4b.points).toBe(10)
  expect(d4b.unlockedSet).toBeNull()
  expect(d4b.closet.owned.oshogatsu?.at).toBe(500)
  const prog = eventProgress(d4b.closet, '2027-01-01')
  expect(prog?.todayDone).toBe(3)
  expect(prog?.todayTotal).toBe(3)
  expect(prog?.unlocked).toBe(true)

  // Klaim dengan tanggal di luar rentang tidak ikut dihitung.
  const dirty = {
    ...emptyCloset(CLOSET_VERSION),
    claims: {
      [eventClaimKey(OSHOGATSU_EVENT, 'sesi', '2026-12-28')]: 1 as const,
      [eventClaimKey(OSHOGATSU_EVENT, 'sesi', '2027-01-12')]: 1 as const,
      'ev:oshogatsu2027:bogus:2026-12-29': 1 as const,
      [eventClaimKey(OSHOGATSU_EVENT, 'sesi', '2026-12-29')]: 1 as const,
    },
  }
  expect(eventPoints(normalizeCloset(dirty), OSHOGATSU_EVENT)).toBe(1)
})

test('event oshogatsu: gabung lintas perangkat, tamu ke akun, dan migrate membuka set di 10 poin', () => {
  const keys = [
    eventClaimKey(OSHOGATSU_EVENT, 'sesi', '2026-12-29'),
    eventClaimKey(OSHOGATSU_EVENT, 'target', '2026-12-29'),
    eventClaimKey(OSHOGATSU_EVENT, 'ulangan', '2026-12-29'),
    eventClaimKey(OSHOGATSU_EVENT, 'sesi', '2026-12-30'),
    eventClaimKey(OSHOGATSU_EVENT, 'target', '2026-12-30'),
    eventClaimKey(OSHOGATSU_EVENT, 'ulangan', '2026-12-30'),
    eventClaimKey(OSHOGATSU_EVENT, 'sesi', '2026-12-31'),
    eventClaimKey(OSHOGATSU_EVENT, 'target', '2026-12-31'),
    eventClaimKey(OSHOGATSU_EVENT, 'ulangan', '2026-12-31'),
    eventClaimKey(OSHOGATSU_EVENT, 'sesi', '2027-01-01'),
  ]
  const deviceA = {
    ...emptyCloset(CLOSET_VERSION),
    claims: Object.fromEntries(keys.slice(0, 5).map((k) => [k, 1 as const])),
  }
  const deviceB = {
    ...emptyCloset(CLOSET_VERSION),
    // Satu kunci tumpang tindih (indeks 4), total unik tetap 10.
    claims: Object.fromEntries(keys.slice(4, 10).map((k) => [k, 1 as const])),
  }
  const mergedCloset = grantEarnedEventSets(mergeClosets(deviceA, deviceB), 777)
  expect(eventPoints(mergedCloset, OSHOGATSU_EVENT)).toBe(10)
  expect(mergedCloset.owned.oshogatsu).toEqual({ at: 777, price: 0, from: 'achievement' })

  // mergeAccountState otomatis memberi set saat gabungan dua perangkat menembus 10 poin.
  const stateA = { ...initialState(), user: { ...newUser(1), closet: deviceA } }
  const stateB = { ...initialState(), user: { ...newUser(1), closet: deviceB } }
  const synced = mergeAccountState(stateA, stateB, { preferMine: true, now: 888 })
  expect(synced.user?.closet?.owned.oshogatsu).toEqual({ at: 888, price: 0, from: 'achievement' })

  // migrate() juga merekonsiliasi set bila klaim sudah 10 tetapi owned belum terisi.
  const ungranted = {
    ...initialState(),
    user: {
      ...newUser(1),
      closet: { ...emptyCloset(CLOSET_VERSION), claims: mergedCloset.claims },
    },
  }
  const migrated = migrate(ungranted, 999)
  expect(migrated.user?.closet?.owned.oshogatsu).toEqual({ at: 999, price: 0, from: 'achievement' })
})

test.describe('event oshogatsu: alur progressService dan Lemari', () => {
  test.use({ timezoneId: 'UTC', viewport: { width: 375, height: 660 } })

  test('kredit sesi baru, kana, target, ulangan; replay, verifikasi, dan penempatan tidak dihitung', async ({
    page,
  }) => {
    const day1 = Date.parse('2026-12-29T10:00:00Z')
    await page.clock.setFixedTime(day1)
    const state = accountState('new', day1)
    state.user!.onboarding!.dailyGoal = 1
    state.progress.kana = kanaProgress()
    await seedAccount(page, state)
    await page.goto('/kana')

    const res1 = await page.evaluate(async () => {
      const load = (p: string) => import(/* @vite-ignore */ p)
      const { progressService } = await load('/src/services/local/progressService.ts')
      const { store } = await load('/src/services/local/store.ts')
      const { KANA_GROUPS, kanaProgress, kanaQuestions } = await load('/src/domain/kanaGate.ts')
      const g = KANA_GROUPS[0]!
      const qs = kanaQuestions([g], kanaProgress(store.getState().progress.kana))
      // 1. Tes verifikasi / lewati tidak memberi poin event.
      progressService.recordKanaAttempt(
        [g.id],
        qs.map((q: { answer: string }) => q.answer),
        { verification: true, questions: qs },
      )
      const afterVerify = { ...(store.getState().user?.closet?.claims ?? {}) }

      // 2. Ulang dari grup kedua sebagai lulus sesi baru (tanpa verification) -> +1 sesi.
      const g2 = KANA_GROUPS[1]!
      const qs2 = kanaQuestions([g2], kanaProgress(store.getState().progress.kana))
      progressService.recordKanaAttempt(
        [g2.id],
        qs2.map((q: { answer: string }) => q.answer),
        { questions: qs2 },
      )
      const afterPass = { ...(store.getState().user?.closet?.claims ?? {}) }
      return { afterVerify, afterPass }
    })
    expect(res1.afterVerify['ev:oshogatsu2027:sesi:2026-12-29']).toBeUndefined()
    expect(res1.afterPass['ev:oshogatsu2027:sesi:2026-12-29']).toBe(1)

    // Hari 2: replay Paw tidak memberi `sesi`; sesi baru + target harian + ulangan >= 5 memberi poin.
    const day2 = Date.parse('2026-12-30T10:00:00Z')
    await page.clock.setFixedTime(day2)
    const state2 = accountState('new', day2)
    state2.user!.onboarding!.dailyGoal = 1
    // Siapkan 6 butir SRS jatuh tempo dari Paw 1.
    const { pawItemIds } = await import('../../src/domain/pawMap')
    const dueIds = pawItemIds(['paw-01']).slice(0, 6)
    for (const id of dueIds) {
      state2.srs.items[id] = { ...newSrsItem(day2 - 86_400_000), due: day2 - 60_000, ok: 1 }
    }
    state2.progress.lessons['paw-01:one'] = {
      completedAt: day1,
      sessionsDone: 1,
      timesCompleted: 1,
      bestAccuracy: 1,
      xpEarned: 10,
    }
    await page.evaluate((d) => localStorage.setItem('atum:v1', JSON.stringify(d)), state2)
    await page.reload()

    const res2 = await page.evaluate(
      async ({ dueIds }) => {
        const load = (p: string) => import(/* @vite-ignore */ p)
        const { finishPawStep, progressService } = await load(
          '/src/services/local/progressService.ts',
        )
        const { store } = await load('/src/services/local/store.ts')
        const step = { key: 'one', exercises: [{ key: 'e1', kind: 'choose', words: [] }] }
        const ok = {
          answers: [{ questionId: 'e1', itemIds: [], correct: true }],
          accuracy: 1,
          perfect: true,
        }
        finishPawStep('paw-01', step, { index: 0, total: 1 }, [], ok, true)
        const afterReplay = { ...(store.getState().user?.closet?.claims ?? {}) }

        const step2 = { key: 'two', exercises: [{ key: 'e2', kind: 'choose', words: [] }] }
        const ok2 = {
          answers: [{ questionId: 'e2', itemIds: [], correct: true }],
          accuracy: 1,
          perfect: true,
        }
        const outNew = finishPawStep('paw-01', step2, { index: 0, total: 1 }, [], ok2, false)
        const afterNew = { ...(store.getState().user?.closet?.claims ?? {}) }

        // Ulangan 4 butir jatuh tempo -> belum cukup (< 5).
        await progressService.completeReview({
          answers: dueIds.slice(0, 4).map((itemId) => ({ itemId, correct: true })),
          durationMs: 1000,
        })
        const afterRev4 = { ...(store.getState().user?.closet?.claims ?? {}) }

        // Ulangan 5+ butir jatuh tempo -> +1 ulangan.
        const now = Date.now()
        const cur = store.getState()
        const refreshed = { ...cur.srs.items }
        for (const id of dueIds) refreshed[id] = { ...refreshed[id]!, due: now - 60_000 }
        store.replace({ ...cur, srs: { ...cur.srs, items: refreshed } })
        await progressService.completeReview({
          answers: dueIds.slice(0, 5).map((itemId) => ({ itemId, correct: true })),
          durationMs: 1000,
        })
        const afterRev5 = { ...(store.getState().user?.closet?.claims ?? {}) }
        return { afterReplay, afterNew, afterRev4, afterRev5, outNew }
      },
      { dueIds },
    )
    expect(res2.afterReplay['ev:oshogatsu2027:sesi:2026-12-30']).toBeUndefined()
    expect(res2.afterNew['ev:oshogatsu2027:sesi:2026-12-30']).toBe(1)
    expect(res2.afterNew['ev:oshogatsu2027:target:2026-12-30']).toBe(1)
    expect(res2.outNew?.event?.gained).toBe(1)
    expect(res2.afterRev4['ev:oshogatsu2027:ulangan:2026-12-30']).toBeUndefined()
    expect(res2.afterRev5['ev:oshogatsu2027:ulangan:2026-12-30']).toBe(1)

    // Hari 3: applyPlacement tidak memberi poin event.
    const day3 = Date.parse('2026-12-31T10:00:00Z')
    await page.clock.setFixedTime(day3)
    const state3 = accountState('new', day3)
    await page.evaluate((d) => localStorage.setItem('atum:v1', JSON.stringify(d)), state3)
    await page.reload()
    const claimsAfterPlacement = await page.evaluate(async () => {
      const load = (p: string) => import(/* @vite-ignore */ p)
      const { progressService } = await load('/src/services/local/progressService.ts')
      const { store } = await load('/src/services/local/store.ts')
      await progressService.applyPlacement({
        startUnit: 'paw-05',
        skippedUnitIds: ['paw-01', 'paw-02', 'paw-03', 'paw-04'],
        knownScripts: ['hira', 'kata'],
        knownKanaIds: [],
      })
      return store.getState().user?.closet?.claims ?? {}
    })
    expect(
      Object.keys(claimsAfterPlacement).filter((k) => k.startsWith('ev:oshogatsu2027:')),
    ).toEqual([])
  })

  test('setelah 11 Januari: hilang dari Toko/Lemari non-pemilik, tetap ada bagi pemilik', async ({
    page,
  }) => {
    const after = Date.parse('2027-01-12T10:00:00Z')
    await page.clock.setFixedTime(after)
    const withoutSet = accountState('new', after)
    await seedAccount(page, withoutSet)
    await page.goto('/lemari?tab=toko')
    await expect(page.getByText('Boneka Salju')).toHaveCount(0)
    await page.goto('/lemari')
    await expect(page.getByText('Boneka Salju')).toHaveCount(0)

    const withSet = accountState('new', after)
    withSet.user!.closet!.owned.oshogatsu = {
      at: after - 86_400_000,
      price: 0,
      from: 'achievement',
    }
    withSet.user!.closet!.wear = 'oshogatsu'
    await page.evaluate((d) => localStorage.setItem('atum:v1', JSON.stringify(d)), withSet)
    await page.reload()
    await expect(page.getByText('Boneka Salju', { exact: true })).toBeVisible()
    await expect(page.getByText('Hadiah event', { exact: true })).toBeVisible()
    await expect(page.locator('[data-costume="oshogatsu"]').first()).toBeVisible()
  })
})
