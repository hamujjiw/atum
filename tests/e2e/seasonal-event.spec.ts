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
    await expect(page.getByRole('heading', { name: 'Lemari', exact: true })).toBeVisible()
    await expect(page.getByRole('radio', { name: 'Toko', exact: true })).toBeChecked()
    await expect(page.getByText('Boneka Salju')).toHaveCount(0)
    await page.goto('/lemari')
    await expect(page.getByRole('button', { name: 'Lepas kostum', exact: true })).toBeVisible()
    await expect(page.getByText('Boneka Salju')).toHaveCount(0)
    await page.goto('about:blank')

    const withSet = accountState('new', after)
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
    await expect(ownerPage.getByText('Hadiah event', { exact: true })).toBeVisible()
    await expect(ownerPage.locator('[data-costume="oshogatsu"]').first()).toBeVisible()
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
    const active = Date.parse('2026-12-29T10:00:00Z')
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
    await expect(eventPage).toContainText('Sampai 11 Jan')
    await expect(eventPage).toContainText('Boneka Salju')
    await expect(eventPage).toContainText('Set ini balik lagi tiap Tahun Baru.')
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

    // Toko menampilkan kartu event (tanpa aria-pressed) yang menavigasi ke halaman /event,
    // dan Kembali tetap balik ke Toko walau window.history.state kosong (seperti di MemoryRouter pratinjau).
    await page.setViewportSize({ width: 375, height: 660 })
    await page.goto('/lemari?tab=toko')
    const shopBanner = page.locator('[data-event-banner="shop"]')
    await expect(shopBanner).toBeVisible()
    await expect(shopBanner).not.toHaveAttribute('aria-pressed')
    await shopBanner.click()
    await expect(page).toHaveURL(/\/event$/)
    await expect(page.locator('[data-event-page="active"]')).toBeVisible()
    await page.evaluate(() => window.history.replaceState(null, ''))
    await page.getByRole('button', { name: 'Kembali', exact: true }).click()
    await expect(page).toHaveURL(/\/lemari\?tab=toko$/)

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
    doneToday.user!.closet!.claims['ev:oshogatsu2027:sesi:2026-12-29'] = 1
    doneToday.user!.closet!.claims['ev:oshogatsu2027:target:2026-12-29'] = 1
    doneToday.user!.closet!.claims['ev:oshogatsu2027:ulangan:2026-12-29'] = 1
    await page.evaluate((d) => localStorage.setItem('atum:v1', JSON.stringify(d)), doneToday)
    await page.goto('/belajar')
    await page.reload()
    await expect(page.locator('[data-event-banner="home"]')).toHaveAttribute(
      'data-collapsed',
      'true',
    )
    await expect(page.locator('[data-event-banner="home"]')).toContainText(
      'Misi hari ini selesai (3/3)',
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
    unlocked.user!.closet!.owned.oshogatsu = { at: active, price: 0, from: 'achievement' }
    await page.evaluate((d) => localStorage.setItem('atum:v1', JSON.stringify(d)), unlocked)
    await page.goto('/belajar')
    await page.reload()
    await page.locator('[data-event-banner="home"]').click()
    await expect(page).toHaveURL(/\/event$/)
    await page.getByRole('button', { name: 'Pakai sekarang', exact: true }).click()
    const worn = await page.evaluate(
      () => JSON.parse(localStorage.getItem('atum:v1')!).user.closet.wear,
    )
    expect(worn).toBe('oshogatsu')

    // Ringkasan sesi menampilkan baris progres event saat ada poin, dan CostumeReward saat terbuka.
    await page.goto('/_ringkasan?mode=empty&step=rewards&event=gain')
    await expect(page.locator('[data-event-summary]')).toContainText('+2 poin event · 5/10')

    await page.goto('/_ringkasan?mode=empty&step=rewards&event=unlock')
    await expect(page.locator('[data-event-summary]')).toContainText('Set Boneka Salju terbuka!')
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
    expect(marksIn.first['ev:oshogatsu2027:sesi:2026-12-29']).toBe(1)
    expect(marksIn.replay).toEqual(marksIn.first)

    // Di luar masa event: replay Paw dan ulangan belum jatuh tempo tidak mencentang misi harian,
    // sedangkan completeMarksLesson mencatat misi harian (tanpa poin event musiman).
    const outside = Date.parse('2027-01-12T10:00:00Z')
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
    expect(outsideCheck.afterIneligible['harian:sesi:2027-01-12']).toBeUndefined()
    expect(outsideCheck.afterIneligible['ulangan:2027-01-12']).toBeUndefined()
    expect(
      Object.keys(outsideCheck.afterMarks).filter((k) => k.startsWith('ev:oshogatsu2027:')),
    ).toEqual([])
    expect(outsideCheck.afterMarks['harian:sesi:2027-01-12']).toBe(1)

    await page.goto('/event')
    const dailyPage = page.locator('[data-event-page="daily"]')
    await expect(dailyPage).toBeVisible()
    await expect(dailyPage).toContainText('Misi harian')
    await expect(dailyPage).toContainText('dari 15 koban hari ini')
    await expect(dailyPage.locator('li').nth(0)).toContainText('selesai')
    await expect(dailyPage.locator('li').nth(2)).toContainText('belum selesai')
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
