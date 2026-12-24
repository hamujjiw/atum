import { existsSync, readFileSync } from 'node:fs'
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
  type Closet,
} from '../../src/domain/closet'
import {
  EVENT_PLANS,
  EVENT_REPEAT_KOBAN,
  EVENT_TASKS,
  activeEvent,
  awardEventTasks,
  eventClaimKey,
  eventOf,
  eventPoints,
  eventProgress,
  grantEarnedEventSets,
  isEventRewardSet,
  isSetVisible,
  missedEvents,
  visibleEventSets,
  awardCatchUp,
} from '../../src/domain/seasonalEvent'
import { mergeAccountState } from '../../src/domain/syncMerge'
import { kanaProgress } from '../../src/domain/kanaGate'
import { newSrsItem } from '../../src/domain/srs'
import { newUser } from '../../src/services/local/defaults'
import { initialState, migrate } from '../../src/services/local/store'

const SANTA_EVENT = eventOf('santa', 2026)!
const OSHOGATSU_EVENT = eventOf('oshogatsu', 2027)!

test('event bulanan: batas tanggal Santa dan Oshogatsu, katalog eksklusif, dan visibilitas', () => {
  expect(activeEvent('2026-12-19')).toBeNull()
  expect(activeEvent('2026-12-20')?.id).toBe('santa-2026')
  expect(activeEvent('2026-12-31')?.id).toBe('santa-2026')
  expect(activeEvent('2027-01-01')?.id).toBe('oshogatsu-2027')
  expect(activeEvent('2027-01-25')?.id).toBe('oshogatsu-2027')
  expect(activeEvent('2027-01-26')).toBeNull()
  expect(SANTA_EVENT).toMatchObject({ target: 10, rewardSet: 'santa', rewardScale: 'langka' })
  expect(OSHOGATSU_EVENT).toMatchObject({
    target: 12,
    rewardSet: 'oshogatsu',
    rewardScale: 'langka',
  })
  expect(isEventRewardSet('santa')).toBe(true)
  expect(isEventRewardSet('oshogatsu')).toBe(true)
  expect(isEventRewardSet('kerja')).toBe(false)

  const rich = { ...emptyCloset(CLOSET_VERSION), earned: 5000 }
  for (const id of ['santa', 'oshogatsu'] as const) {
    const entry = catalogEntry(id)
    expect(entry).toMatchObject({ id, tier: 'eksklusif', available: true })
    expect(priceOf(entry!)).toBe(0)
    expect(inShop(entry!, ['fukuoka', 'kyoto'])).toBe(false)
    expect(canBuy(rich, id, ['fukuoka'])).toEqual({ ok: false, reason: 'notForSale' })
  }

  // Disembunyikan di luar masa event bagi yang belum punya; pemilik tetap menyimpan selamanya.
  expect(isSetVisible('santa', rich, '2026-12-19')).toBe(false)
  expect(isSetVisible('santa', rich, '2026-12-20')).toBe(true)
  expect(isSetVisible('santa', rich, '2027-01-01')).toBe(false)
  expect(isSetVisible('oshogatsu', rich, '2026-12-31')).toBe(false)
  expect(isSetVisible('oshogatsu', rich, '2027-01-01')).toBe(true)
  expect(isSetVisible('oshogatsu', rich, '2027-01-26')).toBe(false)

  const owned = {
    ...rich,
    owned: {
      santa: { at: 1000, price: 0, from: 'achievement' as const },
      oshogatsu: { at: 2000, price: 0, from: 'achievement' as const },
    },
  }
  expect(isSetVisible('santa', owned, '2027-02-01')).toBe(true)
  expect(isSetVisible('oshogatsu', owned, '2027-02-01')).toBe(true)

  // Tab Event Lemari: hadiah event aktif dulu, lalu set event milik sendiri; non-pemilik di luar event kosong.
  expect(visibleEventSets(rich, '2026-12-21')).toEqual(['santa'])
  expect(visibleEventSets(rich, '2027-01-02')).toEqual(['oshogatsu'])
  expect(visibleEventSets(rich, '2027-01-26')).toEqual([])
  expect(visibleEventSets(owned, '2027-01-26')).toEqual(['santa', 'oshogatsu'])
  expect(visibleEventSets(owned, '2027-01-02')[0]).toBe('oshogatsu')

  // Fallback SVG rig lama tetap valid untuk kucing berbulu panjang.
  for (const id of ['santa', 'oshogatsu'] as const) {
    expect(Number.isFinite(SET_ART[id].top)).toBe(true)
    expect(SET_ART[id].body).toContain('data-arm="l"')
    expect(SET_ART[id].body).toContain('data-arm="r"')
  }
  expect(SET_ART.oshogatsu.head).toContain('#4B4146')
})

test('event santa: poin idempoten per hari, buka otomatis di 10 cap, dan abaikan luar rentang', () => {
  let closet = emptyCloset(CLOSET_VERSION)
  // Di luar masa event tidak menambah poin atau klaim.
  const before = awardEventTasks(closet, ['sesi', 'target'], '2026-12-19', 100)
  expect(before.closet).toBe(closet)
  expect(before.gained).toBe(0)
  expect(before.eventId).toBeNull()

  // Duplikat di hari yang sama tetap +1.
  const d1a = awardEventTasks(closet, ['sesi', 'sesi'], '2026-12-20', 100)
  expect(d1a.gained).toBe(1)
  expect(d1a.points).toBe(1)
  expect(d1a.unlockedSet).toBeNull()
  const d1b = awardEventTasks(d1a.closet, ['sesi', 'target', 'ulangan'], '2026-12-20', 200)
  expect(d1b.gained).toBe(2)
  expect(d1b.points).toBe(3)
  expect(d1b.unlockedSet).toBeNull()
  closet = d1b.closet

  // Hari 2 dan 3 (+3 +3 = 9), belum terbuka.
  closet = awardEventTasks(closet, ['sesi', 'target', 'ulangan'], '2026-12-21', 300).closet
  const d3 = awardEventTasks(closet, ['sesi', 'target', 'ulangan'], '2026-12-22', 400)
  expect(d3.points).toBe(9)
  expect(d3.unlockedSet).toBeNull()
  expect(d3.closet.owned.santa).toBeUndefined()
  closet = d3.closet

  // Hari 4 cap ke-10 membuka set otomatis dan langsung masuk lemari.
  const d4a = awardEventTasks(closet, ['sesi'], '2026-12-23', 500)
  expect(d4a.gained).toBe(1)
  expect(d4a.points).toBe(10)
  expect(d4a.unlockedSet).toBe('santa')
  expect(d4a.closet.owned.santa).toEqual({ at: 500, price: 0, from: 'achievement' })

  // Setelah 10/10, tugas harian tetap tercatat agar 3 centang terisi, tanpa duplikasi atau poin 11/10.
  const d4b = awardEventTasks(d4a.closet, ['target', 'ulangan'], '2026-12-23', 600)
  expect(d4b.gained).toBe(0)
  expect(d4b.points).toBe(10)
  expect(d4b.unlockedSet).toBeNull()
  expect(d4b.closet.owned.santa?.at).toBe(500)
  const prog = eventProgress(d4b.closet, '2026-12-23')
  expect(prog?.todayDone).toBe(3)
  expect(prog?.todayTotal).toBe(3)
  expect(prog?.unlocked).toBe(true)

  // Klaim dengan tanggal di luar rentang tidak ikut dihitung.
  const dirty = {
    ...emptyCloset(CLOSET_VERSION),
    claims: {
      [eventClaimKey(SANTA_EVENT, 'sesi', '2026-12-19')]: 1 as const,
      [eventClaimKey(SANTA_EVENT, 'sesi', '2027-01-01')]: 1 as const,
      'ev:santa2026:bogus:2026-12-29': 1 as const,
      [eventClaimKey(SANTA_EVENT, 'sesi', '2026-12-20')]: 1 as const,
    },
  }
  expect(eventPoints(normalizeCloset(dirty), SANTA_EVENT)).toBe(1)

  // Oshogatsu butuh 12 cap: 11 belum membuka, ke-12 membuka set.
  let osh = emptyCloset(CLOSET_VERSION)
  const oshDays = ['2027-01-01', '2027-01-02', '2027-01-03', '2027-01-04']
  for (const day of oshDays.slice(0, 3)) {
    osh = awardEventTasks(osh, ['sesi', 'target', 'ulangan'], day, 100).closet
  }
  const o11 = awardEventTasks(osh, ['sesi', 'target'], '2027-01-04', 200)
  expect(o11.points).toBe(11)
  expect(o11.unlockedSet).toBeNull()
  const o12 = awardEventTasks(o11.closet, ['ulangan'], '2027-01-04', 300)
  expect(o12.points).toBe(12)
  expect(o12.unlockedSet).toBe('oshogatsu')
  // Cap Santa tidak terbawa ke Oshogatsu.
  expect(eventPoints(d4b.closet, OSHOGATSU_EVENT)).toBe(0)
})

test('event santa: gabung lintas perangkat, tamu ke akun, dan migrate membuka set di 10 cap', () => {
  const keys = [
    eventClaimKey(SANTA_EVENT, 'sesi', '2026-12-20'),
    eventClaimKey(SANTA_EVENT, 'target', '2026-12-20'),
    eventClaimKey(SANTA_EVENT, 'ulangan', '2026-12-20'),
    eventClaimKey(SANTA_EVENT, 'sesi', '2026-12-21'),
    eventClaimKey(SANTA_EVENT, 'target', '2026-12-21'),
    eventClaimKey(SANTA_EVENT, 'ulangan', '2026-12-21'),
    eventClaimKey(SANTA_EVENT, 'sesi', '2026-12-22'),
    eventClaimKey(SANTA_EVENT, 'target', '2026-12-22'),
    eventClaimKey(SANTA_EVENT, 'ulangan', '2026-12-22'),
    eventClaimKey(SANTA_EVENT, 'sesi', '2026-12-23'),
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
  expect(eventPoints(mergedCloset, SANTA_EVENT)).toBe(10)
  expect(mergedCloset.owned.santa).toEqual({ at: 777, price: 0, from: 'achievement' })

  // mergeAccountState otomatis memberi set saat gabungan dua perangkat menembus 10 poin.
  const stateA = { ...initialState(), user: { ...newUser(1), closet: deviceA } }
  const stateB = { ...initialState(), user: { ...newUser(1), closet: deviceB } }
  const synced = mergeAccountState(stateA, stateB, { preferMine: true, now: 888 })
  expect(synced.user?.closet?.owned.santa).toEqual({ at: 888, price: 0, from: 'achievement' })

  // migrate() juga merekonsiliasi set bila klaim sudah 10 tetapi owned belum terisi.
  const ungranted = {
    ...initialState(),
    user: {
      ...newUser(1),
      closet: { ...emptyCloset(CLOSET_VERSION), claims: mergedCloset.claims },
    },
  }
  const migrated = migrate(ungranted, 999)
  expect(migrated.user?.closet?.owned.santa).toEqual({ at: 999, price: 0, from: 'achievement' })
})

const DAYS = ['01', '02', '03', '04']
/** Kartu cap penuh: tiga cap sehari selama empat hari. */
const fullCard = (closet: Closet, year: number, month = '01') => {
  let last = awardEventTasks(closet, [], `${year}-${month}-01`, 0)
  for (const day of DAYS) {
    const date = `${year}-${month}-${day}`
    last = awardEventTasks(last.closet, EVENT_TASKS, date, Date.parse(`${date}T12:00:00`))
  }
  return last
}

test('event berulang sendiri tiap tahun, tanggal 1 sampai 25, dan diam di bulan yang belum dibuat', () => {
  expect(activeEvent('2027-02-01')?.id).toBe('setsubun-2027')
  expect(activeEvent('2027-02-26')).toBeNull()
  expect(activeEvent('2028-01-25')?.id).toBe('oshogatsu-2028')
  // Perdana 20 sampai 31 Desember, tahun berikutnya 1 sampai 25 dengan 12 cap.
  expect(activeEvent('2027-12-01')).toMatchObject({ id: 'santa-2027', end: '2027-12-25' })
  expect(eventOf('santa', 2027)?.target).toBe(12)
  expect(activeEvent('2027-12-26')).toBeNull()
  // Event tidak pernah berlaku mundur ke tahun sebelum dibuat.
  expect(activeEvent('2026-01-05')).toBeNull()
  expect(eventOf('oshogatsu', 2026)).toBeUndefined()
  expect(eventOf('tidak-ada', 2027)).toBeUndefined()

  const built = new Set(EVENT_PLANS.map((plan) => plan.month))
  for (let month = 1; month <= 12; month++) {
    const day = `2030-${String(month).padStart(2, '0')}-10`
    expect(activeEvent(day) !== null).toBe(built.has(month))
  }
  // Tombol darurat menutup event apa pun.
  expect(activeEvent('2027-02-10', true)).toBeNull()
  expect(eventProgress(undefined, '2027-02-10', true)).toBeNull()
  const paused = awardEventTasks(emptyCloset(CLOSET_VERSION), ['sesi'], '2027-02-10', 1, true)
  expect(paused).toMatchObject({ eventId: null, gained: 0 })
})

test('kostumnya sudah punya dari tahun lalu: kartu penuh memberi 50 koban, sekali saja', () => {
  const first = fullCard(emptyCloset(CLOSET_VERSION), 2027)
  expect(first).toMatchObject({ unlockedSet: 'oshogatsu', koban: 0 })
  expect(first.closet.earned).toBe(0)
  expect(eventProgress(first.closet, '2027-01-10')).toMatchObject({ reward: 'set', unlocked: true })

  // Tahun berikutnya kartunya mulai kosong lagi.
  expect(eventProgress(first.closet, '2028-01-01')).toMatchObject({
    reward: 'koban',
    unlocked: false,
    points: 0,
  })
  const second = fullCard(first.closet, 2028)
  expect(second).toMatchObject({ unlockedSet: null, koban: EVENT_REPEAT_KOBAN, points: 12 })
  expect(second.closet.earned).toBe(50)
  expect(second.closet.owned.oshogatsu).toEqual(first.closet.owned.oshogatsu)
  expect(eventProgress(second.closet, '2028-01-05')?.unlocked).toBe(true)

  // Klaim ulang, sinkron, dan buka ulang aplikasi tidak menambah koban lagi.
  const again = awardEventTasks(second.closet, EVENT_TASKS, '2028-01-05', 9)
  expect(again.koban).toBe(0)
  expect(grantEarnedEventSets(again.closet, 10).earned).toBe(50)
  expect(grantEarnedEventSets(mergeClosets(second.closet, again.closet), 11).earned).toBe(50)
})

test('setengah cap di dua perangkat tetap memberi 50 koban sekali sesudah digabung', () => {
  const owned = fullCard(emptyCloset(CLOSET_VERSION), 2027).closet
  const phone = awardEventTasks(
    awardEventTasks(owned, EVENT_TASKS, '2028-01-01', 1).closet,
    EVENT_TASKS,
    '2028-01-02',
    2,
  ).closet
  const laptop = awardEventTasks(
    awardEventTasks(owned, EVENT_TASKS, '2028-01-03', 3).closet,
    EVENT_TASKS,
    '2028-01-04',
    4,
  ).closet
  const merged = grantEarnedEventSets(mergeClosets(phone, laptop), 5)
  expect(merged.earned).toBe(50)
  const backOnPhone = grantEarnedEventSets(mergeClosets(phone, merged), 6)
  expect(backOnPhone.earned).toBe(50)
})

/** Santa perdana jalan sebelum komik ada; komiknya menyusul sebelum Desember 2027. */
const WITHOUT_COMIC: string[] = ['santa']

test('tiap bulan yang sudah dibuat lengkap: kostum, teks dua bahasa, dan komik', async ({
  page,
}) => {
  const months = EVENT_PLANS.map((plan) => plan.month)
  expect(new Set(months).size).toBe(months.length)
  await page.goto('/')
  const read = () =>
    page.evaluate(async () => {
      const load = (p: string) => import(/* @vite-ignore */ p)
      const { EVENT_PLANS, eventOf } = await load('/src/domain/seasonalEvent.ts')
      const { localeService } = await load('/src/services/local/localeService.ts')
      const { eventCopy } = await load('/src/components/app/eventCopy.ts')
      const { EVENT_STORIES } = await load('/src/components/app/eventStories.ts')
      const { t } = await load('/src/strings/index.ts')
      return {
        locale: localeService.locale as string,
        themes: EVENT_PLANS.map((plan: { theme: string; since: number; rewardSet: string }) => {
          const copy = eventCopy(eventOf(plan.theme, plan.since + 1))
          return {
            theme: plan.theme,
            until: copy.until,
            words: [copy.titleJp, copy.stampTitle, copy.returnsNote, copy.wardrobeStripTitle],
            set: [t.sets[plan.rewardSet]?.name, t.sets[plan.rewardSet]?.line],
            panels: EVENT_STORIES[plan.theme]?.().length ?? 0,
            lines: copy.comic ?? [],
          }
        }) as {
          theme: string
          until: string
          words: string[]
          set: string[]
          panels: number
          lines: string[]
        }[],
      }
    })

  for (const locale of ['id', 'en'] as const) {
    await page.evaluate((lang) => localStorage.setItem('atum:lang', lang), locale)
    await page.reload()
    const { locale: active, themes } = await read()
    expect(active).toBe(locale)
    for (const entry of themes) {
      expect(entry.until, entry.theme).toMatch(/ 25\b/)
      for (const word of [...entry.words, ...entry.set]) expect(word, entry.theme).toBeTruthy()
      if (WITHOUT_COMIC.includes(entry.theme)) continue
      expect(entry.panels, entry.theme).toBe(4)
      expect(entry.lines, entry.theme).toHaveLength(entry.panels)
      for (const line of entry.lines) expect(line.trim(), entry.theme).not.toBe('')
    }
  }
  for (const plan of EVENT_PLANS)
    expect(catalogEntry(plan.rewardSet)).toMatchObject({ tier: 'eksklusif', available: true })
})

test.describe('event bulanan: alur progressService dan Lemari', () => {
  test.use({ timezoneId: 'UTC', viewport: { width: 375, height: 660 } })

  test('kredit sesi baru, kana, target, ulangan; replay, verifikasi, dan penempatan tidak dihitung', async ({
    page,
  }) => {
    const day1 = Date.parse('2026-12-21T10:00:00Z')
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
    expect(res1.afterVerify['ev:santa2026:sesi:2026-12-21']).toBeUndefined()
    expect(res1.afterPass['ev:santa2026:sesi:2026-12-21']).toBe(1)

    // Hari 2: replay Paw tidak memberi `sesi`; sesi baru + target harian + ulangan >= 5 memberi poin.
    const day2 = Date.parse('2026-12-22T10:00:00Z')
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
    expect(res2.afterReplay['ev:santa2026:sesi:2026-12-22']).toBeUndefined()
    expect(res2.afterNew['ev:santa2026:sesi:2026-12-22']).toBe(1)
    expect(res2.afterNew['ev:santa2026:target:2026-12-22']).toBe(1)
    expect(res2.outNew?.event?.gained).toBe(1)
    expect(res2.afterRev4['ev:santa2026:ulangan:2026-12-22']).toBeUndefined()
    expect(res2.afterRev5['ev:santa2026:ulangan:2026-12-22']).toBe(1)

    // Hari 3: applyPlacement tidak memberi poin event.
    const day3 = Date.parse('2026-12-23T10:00:00Z')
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
    expect(Object.keys(claimsAfterPlacement).filter((k) => k.startsWith('ev:santa2026:'))).toEqual(
      [],
    )
  })

  test('setelah event: Toko tanpa set event, Tab Event kosong bagi non-pemilik, tetap ada bagi pemilik', async ({
    page,
  }) => {
    const after = Date.parse('2027-01-26T10:00:00Z')
    await page.clock.setFixedTime(after)
    const withoutSet = accountState('new', after)
    await seedAccount(page, withoutSet)
    await page.goto('/lemari?tab=toko')
    await expect(page.getByRole('heading', { name: 'Lemari', exact: true })).toBeVisible()
    await expect(page.getByRole('radio', { name: 'Toko', exact: true })).toBeChecked()
    await expect(page.getByText('Boneka Salju')).toHaveCount(0)
    await expect(page.getByText('Santa Kereta Salju')).toHaveCount(0)
    await page.goto('/lemari?tab=event')
    await expect(page.getByRole('radio', { name: 'Event', exact: true })).toBeChecked()
    await expect(page.locator('[data-wardrobe-event-strip]')).toContainText('Belum ada event aktif')
    await expect(page.locator('[data-wardrobe-event-grid]')).toHaveCount(0)
    await expect(
      page.getByText('Kostum event yang kamu dapat bakal tersimpan di sini.'),
    ).toBeVisible()
    await page.goto('/lemari')
    await expect(page.getByRole('button', { name: 'Lepas kostum', exact: true })).toBeVisible()
    await expect(page.getByText('Boneka Salju')).toHaveCount(0)
    await page.goto('about:blank')

    const withSet = accountState('new', after)
    withSet.user!.closet!.owned.santa = {
      at: after - 2 * 86_400_000,
      price: 0,
      from: 'achievement',
    }
    withSet.user!.closet!.owned.oshogatsu = {
      at: after - 86_400_000,
      price: 0,
      from: 'achievement',
    }
    withSet.user!.closet!.wear = 'oshogatsu'
    // Pakai halaman baru di konteks yang sama agar penulisan tertunda store lama tidak menimpa localStorage saat reload.
    const ownerPage = await page.context().newPage()
    await ownerPage.clock.setFixedTime(after)
    await ownerPage.addInitScript((d) => {
      sessionStorage.setItem('account-seeded', '1')
      localStorage.setItem('atum:v1', JSON.stringify(d))
    }, withSet)
    await ownerPage.goto('/lemari')
    await expect(ownerPage.getByText('Boneka Salju', { exact: true })).toBeVisible()
    await expect(ownerPage.getByText('Santa Kereta Salju', { exact: true })).toBeVisible()
    await expect(ownerPage.getByText('Hadiah event', { exact: true }).first()).toBeVisible()
    await expect(ownerPage.locator('[data-costume="oshogatsu"]').first()).toBeVisible()
    // Tab Event menyimpan kedua set milik sendiri walau event sudah lewat.
    await ownerPage.goto('/lemari?tab=event')
    const grid = ownerPage.locator('[data-wardrobe-event-grid]')
    await expect(grid).toContainText('Santa Kereta Salju')
    await expect(grid).toContainText('Boneka Salju')
    // Di luar masa event, tombol bar atas dan banner event tidak tampil.
    await expect(ownerPage.locator('[data-tour="event"]')).toHaveCount(0)
    await expect(ownerPage.locator('[data-event-banner]')).toHaveCount(0)
    await ownerPage.goto('/belajar')
    await expect(ownerPage.locator('[data-tour="event"]')).toHaveCount(0)
    await expect(ownerPage.locator('[data-event-banner]')).toHaveCount(0)
    await ownerPage.close()
  })

  test('antarmuka aktif: tombol bar atas, kartu Belajar, ringkas 3/3, rail desktop, Huruf pemula, Toko, Streak, dan ringkasan', async ({
    page,
  }) => {
    const active = Date.parse('2026-12-21T10:00:00Z')
    await page.emulateMedia({ reducedMotion: 'reduce' })
    await page.clock.setFixedTime(active)

    // Pengguna yang sudah membuka Paw (bisa akses /belajar).
    const state = accountState('new', active)
    await seedAccount(page, state)
    await page.setViewportSize({ width: 375, height: 660 })
    await page.goto('/belajar')

    const eventBtn = page.locator('[data-tour="event"]')
    await expect(eventBtn).toBeVisible()
    await expect(eventBtn).toHaveAttribute('data-event-new', 'true')

    // Bar atas tetap 64 px dan tanpa overflow horizontal pada 375 px dan 320 px.
    for (const width of [375, 320]) {
      await page.setViewportSize({ width, height: 660 })
      const metrics = await page.evaluate(() => ({
        headerH: document.querySelector('header')?.getBoundingClientRect().height ?? 0,
        sw: document.documentElement.scrollWidth,
        cw: document.documentElement.clientWidth,
      }))
      expect(metrics.headerH, `header height at ${width}`).toBe(64)
      expect(metrics.sw, `horizontal overflow at ${width}`).toBeLessThanOrEqual(metrics.cw)
    }

    await page.setViewportSize({ width: 375, height: 660 })
    const homeBanner = page.locator('[data-event-banner="home"]')
    await expect(homeBanner).toBeVisible()
    await expect(homeBanner).toContainText('0/10')
    await expect(homeBanner).toContainText('Sesi baru')
    await expect(homeBanner).not.toHaveAttribute('data-collapsed', 'true')

    // Ketuk ikon bar atas membuka halaman penuh /event dan menghapus titik merah (persisten setelah reload).
    await eventBtn.click()
    await expect(page).toHaveURL(/\/event$/)
    const eventPage = page.locator('[data-event-page="active"]')
    await expect(eventPage).toBeVisible()
    await expect(eventPage).toContainText('Sampai 31 Des')
    await expect(eventPage).toContainText('Santa Kereta Salju')
    await expect(eventPage).toContainText('Set ini balik lagi tiap Desember.')
    await expect(eventPage.locator('[data-event-stamps] > span')).toHaveCount(10)
    await expect(eventPage.locator('li').first()).toContainText('belum selesai')
    await expect(eventPage.getByRole('button', { name: 'Ulangan', exact: true })).toBeVisible()

    // Halaman /event tanpa overflow horizontal pada 375 px dan 320 px.
    for (const width of [375, 320]) {
      await page.setViewportSize({ width, height: 660 })
      const metrics = await page.evaluate(() => ({
        sw: document.documentElement.scrollWidth,
        cw: document.documentElement.clientWidth,
      }))
      expect(metrics.sw, `/event horizontal overflow at ${width}`).toBeLessThanOrEqual(metrics.cw)
    }

    // Desktop (>= 1280 px) menyembunyikan kartu event duplikat di rail saat berada di /event.
    await page.setViewportSize({ width: 1280, height: 800 })
    await expect(page.locator('aside [data-event-banner="rail"]')).toHaveCount(0)

    await page.setViewportSize({ width: 375, height: 660 })
    await page.getByRole('button', { name: 'Kembali', exact: true }).click()
    await expect(page).toHaveURL(/\/belajar$/)
    await expect(page.locator('[data-tour="event"]')).not.toHaveAttribute('data-event-new', 'true')
    await page.reload()
    await expect(page.locator('[data-tour="event"]')).not.toHaveAttribute('data-event-new', 'true')

    // Tablet (1024-1279 px) menyembunyikan rail, jadi varian atas Belajar tetap tampil di 1100 px.
    await page.setViewportSize({ width: 1100, height: 800 })
    await expect(page.locator('[data-event-banner="home"]')).toBeVisible()
    await expect(page.locator('aside [data-event-banner="rail"]')).toBeHidden()

    // Desktop (>= 1280 px) menampilkan varian rail dan menyembunyikan varian atas Belajar.
    await page.setViewportSize({ width: 1280, height: 800 })
    await expect(page.locator('[data-event-banner="home"]')).toBeHidden()
    await expect(page.locator('aside [data-event-banner="rail"]')).toBeVisible()

    // Toko tidak lagi memuat banner event; Tab Event Lemari punya strip progres, petak hadiah, dan pratinjau di panggung.
    await page.setViewportSize({ width: 375, height: 660 })
    await page.goto('/lemari?tab=toko')
    await expect(page.getByRole('radio', { name: 'Toko', exact: true })).toBeChecked()
    await expect(page.locator('[data-event-banner]')).toHaveCount(0)
    await expect(page.getByText('Santa Kereta Salju')).toHaveCount(0)
    await page.getByRole('radio', { name: 'Event', exact: true }).click()
    await expect(page).toHaveURL(/\/lemari\?tab=event$/)
    const strip = page.locator('[data-wardrobe-event-strip]')
    await expect(strip).toContainText('Event Desember')
    await expect(strip).toContainText('0/10')
    const eventGrid = page.locator('[data-wardrobe-event-grid]')
    await expect(eventGrid).toContainText('Santa Kereta Salju')
    await expect(eventGrid).toContainText('0/10 cap')
    await eventGrid.getByRole('button').first().click()
    await expect(page.locator('footer')).toContainText('0/10 cap, sampai 31 Des')
    await expect(page.locator('[data-costume="santa"]').first()).toBeVisible()
    const tabMetrics = await page.evaluate(() => ({
      sw: document.documentElement.scrollWidth,
      cw: document.documentElement.clientWidth,
    }))
    expect(tabMetrics.sw).toBeLessThanOrEqual(tabMetrics.cw)
    await strip.click()
    await expect(page).toHaveURL(/\/event$/)
    await expect(page.locator('[data-event-page="active"]')).toBeVisible()
    await page.evaluate(() => window.history.replaceState(null, ''))
    await page.getByRole('button', { name: 'Kembali', exact: true }).click()
    await expect(page).toHaveURL(/\/lemari\?tab=event$/)

    // Aksi Ulangan di /event selalu membuka bagian Ulangan walau preferensi terakhir Ujian,
    // tanpa menimpa preferensi tab normal.
    await page.evaluate(() => {
      const prefs = JSON.parse(localStorage.getItem('atum:prefs') || '{}')
      prefs.reviewSegment = 'ujian'
      localStorage.setItem('atum:prefs', JSON.stringify(prefs))
    })
    await page.goto('/event')
    await page
      .locator('[data-event-page="active"]')
      .getByRole('button', { name: 'Ulangan', exact: true })
      .click()
    await expect(page).toHaveURL(/\/ulangan\?bagian=ulangan$/)
    await expect(page.getByRole('radio', { name: 'Ulangan', exact: true })).toBeChecked()
    await page.goto('/ulangan')
    await expect(page.getByRole('radio', { name: 'Ujian', exact: true })).toBeChecked()

    // StreakSheet menampilkan baris event yang menutup lembar dan menavigasi ke /event.
    await page.goto('/belajar')
    await page.locator('header [data-reward-target="streak"]').click()
    const streakBanner = page.locator('[data-event-banner="streak"]')
    await expect(streakBanner).toBeVisible()
    await streakBanner.click()
    await expect(page).toHaveURL(/\/event$/)
    await expect(page.locator('[data-event-page="active"]')).toBeVisible()

    // Saat 3/3 tugas hari ini selesai, kartu Belajar meringkas sendiri menjadi satu baris.
    const doneToday = accountState('new', active)
    doneToday.user!.closet!.claims['ev:santa2026:sesi:2026-12-21'] = 1
    doneToday.user!.closet!.claims['ev:santa2026:target:2026-12-21'] = 1
    doneToday.user!.closet!.claims['ev:santa2026:ulangan:2026-12-21'] = 1
    await page.evaluate((d) => localStorage.setItem('atum:v1', JSON.stringify(d)), doneToday)
    await page.goto('/belajar')
    await page.reload()
    await expect(page.locator('[data-event-banner="home"]')).toHaveAttribute(
      'data-collapsed',
      'true',
    )
    await expect(page.locator('[data-event-banner="home"]')).toContainText(
      'Misi hari ini beres (3/3)',
    )

    // Pemula yang belum membuka Paw tetap melihat kartu event di /kana.
    const beginner = accountState('new', active)
    beginner.progress.kana = kanaProgress()
    await page.evaluate((d) => localStorage.setItem('atum:v1', JSON.stringify(d)), beginner)
    await page.goto('/kana')
    await page.reload()
    await expect(page.locator('[data-event-banner="home"]')).toBeVisible()

    // Set yang sudah terbuka menampilkan tombol Pakai sekarang di halaman /event.
    const unlocked = accountState('new', active)
    unlocked.user!.closet!.owned.santa = { at: active, price: 0, from: 'achievement' }
    await page.evaluate((d) => localStorage.setItem('atum:v1', JSON.stringify(d)), unlocked)
    await page.goto('/belajar')
    await page.reload()
    await page.locator('[data-event-banner="home"]').click()
    await expect(page).toHaveURL(/\/event$/)
    await page.getByRole('button', { name: 'Pakai sekarang', exact: true }).click()
    const worn = await page.evaluate(
      () => JSON.parse(localStorage.getItem('atum:v1')!).user.closet.wear,
    )
    expect(worn).toBe('santa')

    // Ringkasan sesi menampilkan baris progres event saat ada poin, dan CostumeReward saat terbuka.
    await page.goto('/_ringkasan?mode=empty&step=rewards&event=gain')
    await expect(page.locator('[data-event-summary]')).toContainText('+2 cap event (5/10)')

    await page.goto('/_ringkasan?mode=empty&step=rewards&event=unlock')
    await expect(page.locator('[data-event-summary]')).toContainText(
      'Set Santa Kereta Salju terbuka!',
    )
    await expect(page.getByRole('heading', { name: 'Set baru!', exact: true })).toBeVisible()
    await expect(page.getByRole('button', { name: 'Pakai sekarang', exact: true })).toBeVisible()

    // completeMarksLesson memberi poin sesi saat pertama kali selesai di masa event, tidak saat diulang atau di luar event.
    const marksIn = await page.evaluate(async (ts) => {
      const load = (p: string) => import(/* @vite-ignore */ p)
      const { progressService } = await load('/src/services/local/progressService.ts')
      const { store } = await load('/src/services/local/store.ts')
      const { kanaProgress: kp } = await load('/src/domain/kanaGate.ts')
      const cur = store.getState()
      store.replace({
        ...cur,
        progress: { ...cur.progress, kana: kp() },
        user: { ...cur.user!, closet: { ...cur.user!.closet!, claims: {}, owned: {} } },
      })
      progressService.completeMarksLesson()
      const first = { ...(store.getState().user?.closet?.claims ?? {}) }
      progressService.completeMarksLesson()
      const replay = { ...(store.getState().user?.closet?.claims ?? {}) }
      return { first, replay, ts }
    }, active)
    expect(marksIn.first['ev:santa2026:sesi:2026-12-21']).toBe(1)
    expect(marksIn.replay).toEqual(marksIn.first)

    // Di luar masa event: replay Paw dan ulangan belum jatuh tempo tidak mencentang misi harian,
    // sedangkan completeMarksLesson mencatat misi harian (tanpa poin event musiman).
    const outside = Date.parse('2027-01-26T10:00:00Z')
    await page.clock.setFixedTime(outside)
    const { pawItemIds } = await import('../../src/domain/pawMap')
    const notDueIds = pawItemIds(['paw-01']).slice(0, 6)
    const outsideCheck = await page.evaluate(
      async ({ ts, ids }) => {
        const load = (p: string) => import(/* @vite-ignore */ p)
        const { finishPawStep, progressService } = await load(
          '/src/services/local/progressService.ts',
        )
        const { store } = await load('/src/services/local/store.ts')
        const { kanaProgress: kp } = await load('/src/domain/kanaGate.ts')
        const cur = store.getState()
        const futureDue = ts + 86_400_000 * 5
        const notDueItems: Record<
          string,
          { lvl: number; due: number; ok: number; ng: number; last: number }
        > = {}
        for (const id of ids) {
          notDueItems[id] = { lvl: 2, due: futureDue, ok: 2, ng: 0, last: ts - 1000 }
        }
        store.replace({
          ...cur,
          progress: {
            ...cur.progress,
            kana: kp(),
            lessons: {
              ...cur.progress.lessons,
              'paw-01:one': {
                completedAt: ts - 86_400_000,
                bestAccuracy: 1,
                timesCompleted: 1,
                sessionsDone: 1,
                xpEarned: 10,
              },
            },
          },
          srs: { ...cur.srs, items: { ...cur.srs.items, ...notDueItems } },
          user: {
            ...cur.user!,
            history: {},
            closet: { ...cur.user!.closet!, claims: {}, owned: {} },
          },
        })
        const step = { key: 'one', exercises: [{ key: 'e1', kind: 'choose', words: [] }] }
        const ok = {
          answers: [{ questionId: 'e1', itemIds: [], correct: true }],
          accuracy: 1,
          perfect: true,
        }
        finishPawStep('paw-01', step, { index: 0, total: 1 }, [], ok, true)
        await progressService.completeReview({
          answers: ids.map((itemId) => ({ itemId, correct: true })),
          durationMs: 1000,
        })
        const afterIneligible = { ...(store.getState().user?.closet?.claims ?? {}) }
        progressService.completeMarksLesson()
        const afterMarks = { ...(store.getState().user?.closet?.claims ?? {}) }
        return { afterIneligible, afterMarks }
      },
      { ts: outside, ids: notDueIds },
    )
    expect(outsideCheck.afterIneligible['harian:sesi:2027-01-26']).toBeUndefined()
    expect(outsideCheck.afterIneligible['harian:ulangan:2027-01-26']).toBeUndefined()
    expect(
      Object.keys(outsideCheck.afterMarks).filter((k) => k.startsWith('ev:santa2026:')),
    ).toEqual([])
    expect(outsideCheck.afterMarks['harian:sesi:2027-01-26']).toBe(1)

    await page.goto('/event')
    const dailyPage = page.locator('[data-event-page="daily"]')
    await expect(dailyPage).toBeVisible()
    await expect(dailyPage).toContainText('Misi harian')
    await expect(dailyPage).toContainText(/\d+\/15 koban hari ini/)
    await expect(dailyPage.locator('li').nth(0)).toContainText('selesai')
    await expect(dailyPage.locator('li').nth(2)).toContainText('belum selesai')
  })

  test('misi gerbang Kana: lulus grup mengisi sesi dan target, latihan ulang Kana mengisi ulangan, tombol ke /kana', async ({
    page,
  }) => {
    const day = Date.parse('2026-12-21T10:00:00Z')
    await page.emulateMedia({ reducedMotion: 'reduce' })
    await page.clock.setFixedTime(day)
    const state = accountState('new', day)
    state.user!.onboarding!.dailyGoal = 1
    state.progress.kana = kanaProgress()
    await seedAccount(page, state)

    await page.goto('/event')
    const eventPage = page.locator('[data-event-page="active"]')
    await expect(eventPage).toBeVisible()
    await expect(eventPage.locator('li').nth(2)).toContainText('Latihan Kana 5 soal tanpa salah')
    await eventPage.getByRole('button', { name: 'Latihan', exact: true }).click()
    await expect(page).toHaveURL(/\/kana$/)

    const res = await page.evaluate(async () => {
      const load = (p: string) => import(/* @vite-ignore */ p)
      const { progressService } = await load('/src/services/local/progressService.ts')
      const { store } = await load('/src/services/local/store.ts')
      const { KANA_GROUPS, kanaProgress, kanaQuestions } = await load('/src/domain/kanaGate.ts')
      const claims = () => ({ ...(store.getState().user?.closet?.claims ?? {}) })
      const groups = [KANA_GROUPS[0]!, KANA_GROUPS[1]!]
      const pass = kanaQuestions([groups[0]], kanaProgress(store.getState().progress.kana))
      progressService.recordKanaAttempt(
        [groups[0].id],
        pass.map((q: { answer: string }) => q.answer),
        { questions: pass },
      )
      const afterPass = claims()
      const lessons = store.getState().user?.history?.[new Date().toISOString().slice(0, 10)]
      // Latihan ulang grup yang sudah lulus (tanpa grup baru) dengan minimal 5 soal.
      const again = kanaQuestions([groups[0]], kanaProgress(store.getState().progress.kana))
      const practice = again.length >= 5 ? again : [...again, ...again].slice(0, 5)
      progressService.recordKanaAttempt(
        [groups[0].id],
        practice.map((q: { answer: string }) => q.answer),
        { questions: practice },
      )
      const afterPractice = claims()
      return { afterPass, afterPractice, lessons, practiceCount: practice.length }
    })
    expect(res.practiceCount).toBeGreaterThanOrEqual(5)
    expect(res.afterPass['ev:santa2026:sesi:2026-12-21']).toBe(1)
    expect(res.afterPass['ev:santa2026:target:2026-12-21']).toBe(1)
    expect(res.afterPass['ev:santa2026:ulangan:2026-12-21']).toBeUndefined()
    expect(res.lessons?.lessons).toBe(1)
    expect(res.afterPractice['ev:santa2026:ulangan:2026-12-21']).toBe(1)

    await page.goto('/event')
    await expect(page.locator('[data-event-page="active"]')).toContainText('3/3')
  })

  test('latihan Kana sebelum Paw: hanya sesi sempurna mengisi ulangan, dan koban ulangan jatuh tempo tetap dibayar', async ({
    page,
  }) => {
    const day = Date.parse('2026-12-22T10:00:00Z')
    await page.clock.setFixedTime(day)
    const state = accountState('new', day)
    state.progress.kana = kanaProgress()
    const { pawItemIds } = await import('../../src/domain/pawMap')
    const dueIds = pawItemIds(['paw-01']).slice(0, 5)
    for (const id of dueIds) {
      state.srs.items[id] = { ...newSrsItem(day - 86_400_000), due: day - 60_000, ok: 1 }
    }
    state.progress.lessons['paw-01:one'] = {
      completedAt: day - 86_400_000,
      sessionsDone: 1,
      timesCompleted: 1,
      bestAccuracy: 1,
      xpEarned: 10,
    }
    await seedAccount(page, state)
    await page.goto('/kana')

    const res = await page.evaluate(
      async ({ dueIds }) => {
        const load = (p: string) => import(/* @vite-ignore */ p)
        const { progressService } = await load('/src/services/local/progressService.ts')
        const { store } = await load('/src/services/local/store.ts')
        const claims = () => ({ ...(store.getState().user?.closet?.claims ?? {}) })
        const answers = Array.from({ length: 6 }, () => ({ itemIds: [], correct: true }))
        await progressService.completeKanaSession({ newItemIds: [], answers, perfect: false })
        const afterImperfect = claims()
        await progressService.completeKanaSession({ newItemIds: [], answers, perfect: true })
        const afterPerfect = claims()
        const before = store.getState().user?.closet?.today?.n ?? 0
        await progressService.completeReview({
          answers: dueIds.map((itemId: string) => ({ itemId, correct: true })),
          durationMs: 1000,
        })
        const afterReview = claims()
        const after = store.getState().user?.closet?.today?.n ?? 0
        return { afterImperfect, afterPerfect, afterReview, gained: after - before }
      },
      { dueIds },
    )
    expect(res.afterImperfect['ev:santa2026:ulangan:2026-12-22']).toBeUndefined()
    expect(res.afterImperfect['harian:ulangan:2026-12-22']).toBeUndefined()
    expect(res.afterPerfect['ev:santa2026:ulangan:2026-12-22']).toBe(1)
    expect(res.afterPerfect['harian:ulangan:2026-12-22']).toBe(1)
    expect(res.afterPerfect['ulangan:2026-12-22']).toBeUndefined()
    expect(res.afterReview['ulangan:2026-12-22']).toBe(1)
    expect(res.gained).toBeGreaterThan(0)
  })

  test('kostum sudah punya: halaman event menulis hadiah 50 koban dan kartunya mulai kosong', async ({
    page,
  }) => {
    const now = Date.parse('2028-02-03T10:00:00Z')
    await page.clock.setFixedTime(now)
    const state = accountState('new', now)
    state.user!.closet = {
      ...emptyCloset(CLOSET_VERSION),
      owned: { oni: { at: Date.parse('2027-02-10'), price: 0, from: 'achievement' } },
    }
    await seedAccount(page, state)
    await page.addInitScript(() => localStorage.setItem('atum:event-story', 'setsubun-2028'))
    await page.goto('/event')
    await expect(page.getByText('0/12 cap, paling banyak 3 sehari')).toBeVisible()
    await expect(page.getByLabel('Hadiah 50 koban')).toBeVisible()
    await expect(
      page.getByText('Setnya udah kamu punya, jadi hadiah tahun ini 50 koban.'),
    ).toBeVisible()
    await expect(page.locator('[data-event-until]')).toHaveText('Sampai 25 Feb')
  })

  test('event Oshogatsu aktif: 12 cap, sampai 25 Jan, dan strip Lemari', async ({ page }) => {
    const day = Date.parse('2027-01-02T10:00:00Z')
    await page.emulateMedia({ reducedMotion: 'reduce' })
    await page.clock.setFixedTime(day)
    await seedAccount(page, accountState('new', day))
    await page.goto('/event')
    const eventPage = page.locator('[data-event-page="active"]')
    await expect(eventPage).toContainText('Sampai 25 Jan')
    await expect(eventPage).toContainText('Boneka Salju')
    await expect(eventPage.locator('[data-event-stamps] > span')).toHaveCount(12)
    const metrics = await page.evaluate(() => ({
      sw: document.documentElement.scrollWidth,
      cw: document.documentElement.clientWidth,
    }))
    expect(metrics.sw).toBeLessThanOrEqual(metrics.cw)
    await page.goto('/lemari?tab=event')
    await expect(page.locator('[data-wardrobe-event-strip]')).toContainText('Event Tahun Baru')
    await expect(page.locator('[data-wardrobe-event-strip]')).toContainText('0/12')
    await expect(page.locator('[data-wardrobe-event-grid]')).toContainText('Boneka Salju')
    await expect(page.locator('[data-wardrobe-event-grid]')).not.toContainText('Santa Kereta Salju')
  })

  test('dist/sw.js precache memuat rute malas Wardrobe, EventPage, dan EventBannerInner', () => {
    if (!existsSync('dist/sw.js')) return
    const swBuilt = readFileSync('dist/sw.js', 'utf8')
    const match = /const PRECACHE = (\[[^\n]*\])/.exec(swBuilt)
    expect(match).not.toBeNull()
    const precache = JSON.parse(match![1]!) as string[]
    expect(precache.some((entry) => /^\/assets\/Wardrobe-[^/]+\.js$/.test(entry))).toBe(true)
    expect(precache.some((entry) => /^\/assets\/Wardrobe-[^/]+\.css$/.test(entry))).toBe(true)
    expect(precache.some((entry) => /^\/assets\/EventPage-[^/]+\.js$/.test(entry))).toBe(true)
    expect(precache.some((entry) => /^\/assets\/EventPage-[^/]+\.css$/.test(entry))).toBe(true)
    expect(precache.some((entry) => /^\/assets\/EventBannerInner-[^/]+\.js$/.test(entry))).toBe(
      true,
    )
    expect(precache.some((entry) => /^\/assets\/EventBannerInner-[^/]+\.css$/.test(entry))).toBe(
      true,
    )
  })
})

test('bonus Pass: cap mengejar kostum yang kelewat, satu cap per tugas per hari', () => {
  const start = emptyCloset(CLOSET_VERSION)
  const at = (date: string) => Date.parse(`${date}T12:00:00`)

  // Yang kelewat: terbaru di depan, tanpa bulan yang sedang jalan dan tanpa kostum yang sudah dimiliki.
  expect(missedEvents(start, '2026-12-25')).toEqual([])
  expect(missedEvents(start, '2027-03-10').map(({ event }) => event.id)).toEqual([
    'setsubun-2027',
    'oshogatsu-2027',
    'santa-2026',
  ])
  expect(missedEvents(start, '2028-01-10').map(({ event }) => event.id)[0]).toBe('santa-2027')

  // Kartu bulan ini belum penuh: cap tidak ke mana-mana selain ke kartu itu.
  expect(awardCatchUp(start, start, ['sesi'], '2027-03-10', at('2027-03-10'), '')).toBeNull()

  // Cap lama ikut dihitung, pilihan pengguna didahulukan, dan tugas yang sama tidak dobel.
  const half = {
    ...start,
    claims: Object.fromEntries(
      ['01', '02', '03'].flatMap((day) =>
        ['sesi', 'target', 'ulangan'].map((task) => [`ev:setsubun2027:${task}:2027-02-${day}`, 1]),
      ),
    ) as Record<string, 1>,
  }
  const day = '2027-03-28'
  const first = awardCatchUp(half, half, ['sesi'], day, at(day), '')!
  expect(first).toMatchObject({ eventId: 'setsubun-2027', gained: 1, points: 10, target: 12 })
  expect(awardCatchUp(first.closet, first.closet, ['sesi'], day, at(day), '')).toBeNull()
  expect(awardCatchUp(half, half, ['sesi'], day, at(day), 'santa')?.eventId).toBe('santa-2026')
  const full = awardCatchUp(first.closet, first.closet, ['target', 'ulangan'], day, at(day), '')!
  expect(full).toMatchObject({ points: 12, unlockedSet: 'oni' })
  expect(full.closet.owned.oni).toBeTruthy()

  // Dua perangkat yang masing-masing belum penuh: kostumnya terbuka setelah digabung.
  const merged = grantEarnedEventSets({ ...half, claims: full.closet.claims }, at(day))
  expect(merged.owned.oni).toBeTruthy()

  // Hari kartu bulan ini penuh: tugas yang capnya sudah masuk ke sana tidak dihitung lagi.
  const marchDay = '2027-03-10'
  const march = {
    ...start,
    claims: Object.fromEntries(
      ['07', '08', '09', '10'].flatMap((date) =>
        ['sesi', 'target', 'ulangan'].map((task) => [
          `ev:hinamatsuri2027:${task}:2027-03-${date}`,
          1,
        ]),
      ),
    ) as Record<string, 1>,
  }
  expect(awardCatchUp(march, march, ['sesi'], marchDay, at(marchDay), '')).toBeNull()
  const next = '2027-03-11'
  expect(awardCatchUp(march, march, ['sesi'], next, at(next), '')).toMatchObject({ gained: 1 })
})
