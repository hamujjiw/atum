import { KANA_GROUPS, KANA_STAGE_VERSION, type KanaProgress } from '@/domain/kanaGate'

import { CLOSET_VERSION, emptyCloset } from '@/domain/closet'
import type { SetId } from '@/domain/costume'
import { allUnits } from '@/domain/courseView'
import { addDays, HOUR, lastDays, localDate } from '@/domain/dates'
import { kanaOrder } from '@/domain/kanaSession'
import {
  allMapPaws,
  fukuokaPaws,
  hiroshimaPaws,
  mapPaws,
  markPawsCompleted,
  okayamaPaws,
  PAW_MAP_CITY,
  pawCityOf,
  pawIndexOf,
} from '@/domain/pawMap'
import { pawTeaching } from '@/domain/pawSteps'
import type { LessonProgress, ProgressDoc } from '@/domain/progressModel'
import type { SrsItem } from '@/domain/srs'
import { course, itemList, kanaTable } from '@/services/local/contentService'
import { CITY_IDS, cityOfStage, FIRST_CITY, FIRST_UNIT, HIDDEN_CITIES } from '@/domain/city'
import { newUser } from '@/services/local/defaults'
import { initialState } from '@/services/local/store'
import type { MascotId } from '@/domain/mascot'
import type { AppState, Provider, UserDoc } from '@/services/types'
import hiroshimaMap from '../../content/migrations/hiroshima-v11.json' with { type: 'json' }

export const PRESETS = [
  'baru',
  'kana',
  'tibaFukuoka',
  'siapPaw',
  'pawSelesai',
  'tamu',
  'aktif',
  'ulanganKosong',
  'siapUjian',
  'mulaiKanji',
  'mulaiTahap3',
  'mulaiTahap8',
  'siapTiket',
  'mulaiHiroshima',
  'tamatHiroshima',
  'mulaiOkayama',
  'tamatOkayama',
  'mulaiKobe',
  'siapSurat',
  'kafeCerita',
  'ujiStatus',
] as const
export type Preset = (typeof PRESETS)[number]

const DAY = 24 * HOUR
const HIRAGANA = kanaOrder(kanaTable, 'hira').map((cell) => cell.id)
const KATAKANA = kanaOrder(kanaTable, 'kata').map((cell) => cell.id)

const unitItems = (unitId: string) =>
  allUnits(course).find((unit) => unit.id === unitId)?.items ?? []
const U1_ITEMS = unitItems('f-u1')
const U2_ITEMS = unitItems('f-u2')
const HIROSHIMA_FIRST = allUnits(course).find((unit) => unit.id === 'h-u1')!
// Seluruh Kota 1: preset di bawah ini mewakili pengguna yang sudah melewati tingkat pemula.
const STAGE_1_UNITS = course.stages
  .filter((stage) => cityOfStage(course, stage) === FIRST_CITY)
  .flatMap((stage) => stage.units.map((unit) => unit.id))
const ALL_UNIT_ITEMS = STAGE_1_UNITS.flatMap(unitItems)

function srsItem(level: number, due: number, now: number): SrsItem {
  return { lvl: level, due, ok: level + 2, ng: 1, last: now - DAY }
}

function learnItems(
  items: Record<string, SrsItem>,
  ids: string[],
  now: number,
  level: (index: number) => number,
) {
  ids.forEach((id, index) => {
    items[id] = srsItem(level(index), now + (2 + (index % 9)) * DAY, now)
  })
}

function doneLessons(unitIds: string[], now: number): Record<string, LessonProgress> {
  const lessons: Record<string, LessonProgress> = {}
  for (const unit of allUnits(course)) {
    if (!unitIds.includes(unit.id)) continue
    for (const lesson of unit.lessons) {
      lessons[lesson.id] = {
        completedAt: now - 5 * DAY,
        bestAccuracy: 0.9,
        timesCompleted: 1,
        sessionsDone: lesson.sessions,
      }
    }
  }
  return lessons
}

function linkedUser(now: number, name: string, provider: Provider, xp: number): UserDoc {
  const today = localDate(now)
  const user: UserDoc = {
    ...newUser(now - 24 * DAY),
    settings: { ...newUser(now).settings, arrivals: [...CITY_IDS], tourSeen: true },
    displayName: name,
    provider,
    email: provider === 'email' ? `${name.toLowerCase()}@contoh.com` : null,
    onboarding: {
      reason: 'kerja',
      dailyGoal: 2,
      kana: 'none',
      startUnit: FIRST_UNIT,
      completedAt: now - 24 * DAY,
    },
  }
  const xpByDay = [35, 20, 45, 30, 0, 40, 15]
  user.history = Object.fromEntries(
    lastDays(today, 7).map((day, index) => [
      day,
      { xp: xpByDay[index] ?? 0, lessons: index === 6 ? 1 : xpByDay[index] ? 2 : 0, reviews: 10 },
    ]),
  )
  user.stats = {
    ...user.stats,
    xpTotal: xp,
    lessonsCompleted: Math.round(xp / 12),
    streakCurrent: 6,
    streakLongest: 9,
    lastGoalDate: addDays(today, -1),
  }
  return user
}

/**
 * Peta Paw membaca bukti per langkah Paw, bukan pelajaran unit lama: pelajar aktif sudah menyelesaikan jari 1
 * Paw pertama Hiroshima dan sedang di jari 2 (setara h-u1-l1 selesai dan h-u1-l2 berjalan).
 */
function midPaw(state: AppState, now: number): AppState {
  const paw = hiroshimaPaws[0]!
  const [one, two] = paw.steps
  state.progress.lessons[`${paw.id}:${one!.key}`] = {
    completedAt: now - DAY,
    bestAccuracy: 0.85,
    timesCompleted: 1,
    sessionsDone: 1,
  }
  state.progress.lessons[`${paw.id}:${two!.key}`] = {
    completedAt: null,
    bestAccuracy: 0.8,
    timesCompleted: 0,
    sessionsDone: 1,
  }
  return state
}

function activeLearner(
  now: number,
  dueNow: boolean,
  name = 'Qiyala',
  provider: Provider = 'google',
): AppState {
  const user = linkedUser(now, name, provider, 300)
  user.badges = {
    'langkah-pertama': now - 24 * DAY,
    'unit-pertama': now - 20 * DAY,
  }

  const units: ProgressDoc['units'] = {
    ...Object.fromEntries(
      STAGE_1_UNITS.map((id) => [id, { status: 'completed' as const, testScore: 0.9 }]),
    ),
    [HIROSHIMA_FIRST.id]: { status: 'inProgress' },
  }
  const lessons = doneLessons(STAGE_1_UNITS, now)
  lessons['h-u1-l1'] = {
    completedAt: now - DAY,
    bestAccuracy: 0.85,
    timesCompleted: 1,
    sessionsDone: HIROSHIMA_FIRST.lessons[0]!.sessions,
  }
  lessons['h-u1-l2'] = { completedAt: null, bestAccuracy: 0.8, timesCompleted: 0, sessionsDone: 1 }

  const items: Record<string, SrsItem> = {}
  learnItems(items, HIRAGANA, now, (index) =>
    index < 15 ? 6 : index < 46 ? 4 : index < 71 ? 3 : 2,
  )
  learnItems(items, KATAKANA.slice(0, 30), now, (index) => (index < 10 ? 3 : 2))
  learnItems(items, U1_ITEMS, now, () => 4)
  learnItems(items, U2_ITEMS, now, (index) => (index % 2 ? 3 : 2))
  learnItems(items, hiroshimaMap.newLessons['h-u1-l1'], now, () => 1)

  if (dueNow) {
    const due = [
      'vocab:hon',
      'vocab:pen',
      'vocab:kasa',
      'vocab:gakusei',
      'vocab:sensei',
      'vocab:kaishain',
      'vocab:tokei',
      'vocab:koko',
      'pattern:wa-desu',
      'kana:hira:nu',
      'kana:hira:me',
      'kana:kata:shi',
    ]
    due.forEach((id, index) => {
      const item = items[id]
      if (item) items[id] = { ...item, due: now - (index + 1) * HOUR }
    })
  }

  return {
    auth: { status: 'linked', provider },
    user,
    progress: { lessons, units, placement: null, guestLessonUsed: false },
    srs: { items },
    demo: { homeStatus: 'normal' },
  }
}

function guestAfterFirstSession(now: number): AppState {
  const today = localDate(now)
  const user: UserDoc = {
    ...newUser(now - HOUR),
    settings: { ...newUser(now).settings, arrivals: [FIRST_CITY] },
    onboarding: {
      reason: 'budaya',
      dailyGoal: 2,
      kana: 'none',
      startUnit: FIRST_UNIT,
      completedAt: now - HOUR,
    },
    history: { [today]: { xp: 15, lessons: 1, reviews: 0 } },
    badges: { 'langkah-pertama': now - 10 * 60 * 1000 },
  }
  user.stats = { ...user.stats, xpTotal: 15, lessonsCompleted: 1 }
  const items: Record<string, SrsItem> = {}
  for (const id of U1_ITEMS.slice(0, 2)) {
    items[id] = { lvl: 1, due: now + 3 * HOUR, ok: 0, ng: 0, last: now - HOUR }
  }
  return {
    auth: { status: 'guest', provider: null },
    user,
    progress: {
      lessons: {
        'f-u1-l1': { completedAt: null, bestAccuracy: 1, timesCompleted: 0, sessionsDone: 1 },
      },
      units: { 'f-u1': { status: 'inProgress' } },
      placement: null,
      guestLessonUsed: true,
    },
    srs: { items },
    demo: { homeStatus: 'normal' },
  }
}

function readyForExam(now: number): AppState {
  const user = linkedUser(now, 'Qiyala', 'google', 360)
  user.badges = {
    'langkah-pertama': now - 24 * DAY,
    'unit-pertama': now - 20 * DAY,
    'penakluk-kana': now - 2 * DAY,
  }
  const unitIds = STAGE_1_UNITS
  const units: ProgressDoc['units'] = Object.fromEntries(
    unitIds.map((id) => [id, { status: 'completed' as const, testScore: 0.9 }]),
  )
  const items: Record<string, SrsItem> = {}
  learnItems(items, [...HIRAGANA, ...KATAKANA], now, (index) => (index % 3) + 3)
  learnItems(items, ALL_UNIT_ITEMS, now, (index) => (index % 3) + 2)
  return {
    auth: { status: 'linked', provider: 'google' },
    user,
    progress: {
      lessons: doneLessons(unitIds, now),
      units,
      placement: null,
      guestLessonUsed: false,
    },
    srs: { items },
    demo: { homeStatus: 'normal' },
  }
}

/** Fukuoka dan ujiannya selesai, siap mulai Hiroshima dengan kanji pertama. */
function startingKanji(now: number): AppState {
  const state = readyForExam(now)
  if (!state.user) return state
  state.user.badges = { ...state.user.badges, 'siap-ke-jepang': now - DAY }
  for (const stage of course.stages)
    if (stage.exam && cityOfStage(course, stage) === FIRST_CITY)
      state.progress.units[stage.exam.id] = { status: 'completed', testScore: 0.9 }
  return state
}

/** Tahap 1 sampai `last` beserta ujiannya selesai, siap mulai tahap berikutnya. */
function stagesDone(now: number, last: number, xp: number): AppState {
  const state = startingKanji(now)
  if (!state.user) return state
  const stages = course.stages.slice(0, course.stages.findIndex((stage) => stage.id === last) + 1)
  const unitIds = stages.flatMap((stage) => stage.units.map((unit) => unit.id))
  const examBadges = stages.flatMap((stage) => (stage.exam ? [[stage.exam.badge, now - DAY]] : []))
  state.user = {
    ...state.user,
    stats: { ...state.user.stats, xpTotal: xp, lessonsCompleted: unitIds.length * 12 },
    badges: { ...state.user.badges, ...Object.fromEntries(examBadges) },
  }
  for (const id of unitIds) state.progress.units[id] = { status: 'completed', testScore: 0.9 }
  for (const stage of stages) {
    if (stage.exam) state.progress.units[stage.exam.id] = { status: 'completed', testScore: 0.9 }
  }
  state.progress.lessons = doneLessons(unitIds, now)
  learnItems(state.srs.items, unitIds.flatMap(unitItems), now, (index) => (index % 3) + 2)
  return state
}

const KOTA1_STAGES = course.stages.filter((stage) => cityOfStage(course, stage) === FIRST_CITY)
const KOTA1_LAST = KOTA1_STAGES.at(-1)?.id ?? 1
// Tahap terakhir sebelum Kobe: semua kota sebelumnya selesai, jadi peta Kobe terbuka tanpa tes tiket.
/** Paw kota yang sudah rilis (bukan `HIDDEN_CITIES`): preset pengguna biasa tidak menyentuh Paw kota tersembunyi. */
const releasedPaws = allMapPaws.filter((paw) => !HIDDEN_CITIES.includes(pawCityOf(paw.id) ?? ''))
/** Paw yang sudah rilis sampai Okayama (Paw 1–60), untuk preset yang berdiri tepat sebelum Kobe. */
const pawsBeforeKobe = [...fukuokaPaws, ...hiroshimaPaws, ...okayamaPaws]

const BEFORE_KOBE =
  course.stages[course.stages.findIndex((stage) => cityOfStage(course, stage) === 'kobe') - 1]
    ?.id ?? KOTA1_LAST

/** Belum pernah mengunjungi `city`, jadi capnya baru didapat saat peta kota itu dibuka. */
function arriving(state: AppState, city: string): AppState {
  if (!state.user) return state
  const arrivals = (state.user.settings.arrivals ?? []).filter((id) => id !== city)
  return { ...state, user: { ...state.user, settings: { ...state.user.settings, arrivals } } }
}

const BATCH1_DEMO_SETS: SetId[] = [
  'yatai',
  'tsuyu',
  'kissaten',
  'matcha',
  'momiji',
  'hanabi',
  'kaligrafer-kana',
]
const N5_KANJI_IDS = itemList
  .filter((item) => item.type === 'kanji' && item.jlpt === 'N5')
  .map((item) => item.id)
const N4_OKAYAMA_KANJI_IDS = itemList
  .filter(
    (item) =>
      item.type === 'kanji' &&
      item.jlpt === 'N4' &&
      item.paw !== undefined &&
      item.paw >= 37 &&
      item.paw <= 60,
  )
  .map((item) => item.id)

/** Fukuoka selesai (18 Paw + unit lama + tiket Hiroshima), siap mulai Paw 19 di peta Hiroshima. */
function startingHiroshima(now: number): AppState {
  const state = stagesDone(now, KOTA1_LAST, 1300)
  state.progress.lessons = markPawsCompleted(
    state.progress.lessons,
    fukuokaPaws.map((paw) => paw.id),
    now - DAY,
  )
  state.progress.units['paw-fukuoka-ujian'] = { status: 'completed', testScore: 0.92 }
  state.progress.units['tiket-hiroshima'] = { status: 'completed', testScore: 0.9 }
  if (state.user) {
    state.user = {
      ...state.user,
      settings: { ...state.user.settings, city: 'hiroshima' },
    }
  }
  return arriving(state, 'hiroshima')
}

const KOTA2_LAST =
  course.stages.filter((stage) => cityOfStage(course, stage) === 'hiroshima').at(-1)?.id ??
  KOTA1_LAST

/**
 * Showcase lengkap Hiroshima: 48 Paw selesai, 100/100 Kanji N5 di Rak Kanji, semua surat Tegami
 * Hiroshima terbuka (surat-h3..h9), dan seluruh 7 set kostum Batch 1 dimiliki di Lemari.
 */
function hiroshimaShowcase(now: number): AppState {
  const state = stagesDone(now, KOTA2_LAST, 4800)
  state.progress.lessons = markPawsCompleted(
    state.progress.lessons,
    [...fukuokaPaws, ...hiroshimaPaws].map((paw) => paw.id),
    now - DAY,
  )
  state.progress.units['paw-fukuoka-ujian'] = { status: 'completed', testScore: 0.95 }
  state.progress.units['paw-hiroshima-ujian'] = { status: 'completed', testScore: 0.95 }
  state.progress.units['tiket-hiroshima'] = { status: 'completed', testScore: 0.95 }
  // Buka 100/100 kanji N5 di SRS agar Rak Kanji menampilkan capaian penuh Fukuoka + Hiroshima.
  learnItems(state.srs.items, N5_KANJI_IDS, now, (index) => (index % 3) + 3)
  // Semua surat Tegami Hiroshima (tahap 3..9) terbuka dan siap dibaca/dicoba.
  for (const paw of hiroshimaPaws) {
    state.progress.units[paw.id] = { status: 'completed', testScore: 0.95 }
  }
  if (state.user) {
    state.user = {
      ...state.user,
      badges: {
        ...state.user.badges,
        'penakluk-kana': now - 20 * DAY,
        'warga-hiroshima': now - DAY,
      },
      settings: { ...state.user.settings, city: 'hiroshima', arrivals: ['fukuoka', 'hiroshima'] },
    }
  }
  const withSets = withCloset(withMascot(state, 'mochi'), BATCH1_DEMO_SETS, now)
  if (withSets.user?.closet) {
    withSets.user.closet.wear = 'momiji'
    withSets.user.closet.owned['kaligrafer-kana'] = { at: now, price: 0, from: 'achievement' }
  }
  return withSets
}

const KOTA3_LAST =
  course.stages.filter((stage) => cityOfStage(course, stage) === 'okayama').at(-1)?.id ?? KOTA2_LAST

/** Fukuoka & Hiroshima selesai (48 Paw + tiket Okayama), siap mulai Paw 49 di peta Okayama. */
function startingOkayama(now: number): AppState {
  const state = stagesDone(now, KOTA2_LAST, 5200)
  state.progress.lessons = markPawsCompleted(
    state.progress.lessons,
    [...fukuokaPaws, ...hiroshimaPaws].map((paw) => paw.id),
    now - DAY,
  )
  state.progress.units['paw-fukuoka-ujian'] = { status: 'completed', testScore: 0.94 }
  state.progress.units['paw-hiroshima-ujian'] = { status: 'completed', testScore: 0.94 }
  state.progress.units['tiket-hiroshima'] = { status: 'completed', testScore: 0.92 }
  state.progress.units['tiket-okayama'] = { status: 'completed', testScore: 0.9 }
  learnItems(state.srs.items, N5_KANJI_IDS, now, (index) => (index % 3) + 3)
  if (state.user) {
    state.user = {
      ...state.user,
      settings: { ...state.user.settings, city: 'okayama' },
    }
  }
  return arriving(state, 'okayama')
}

/**
 * Showcase lengkap Okayama: 60 Paw selesai (Fukuoka 1–18, Hiroshima 19–36, Okayama 37–60),
 * 196 Kanji (100 N5 + 96 N4 Okayama) di Rak Kanji, semua surat Tegami Okayama (surat-o1..o8) terbuka,
 * dan siap melangkah ke Kobe.
 */
function okayamaShowcase(now: number): AppState {
  const state = stagesDone(now, KOTA3_LAST, 9200)
  state.progress.lessons = markPawsCompleted(
    state.progress.lessons,
    pawsBeforeKobe.map((paw) => paw.id),
    now - DAY,
  )
  state.progress.units['paw-fukuoka-ujian'] = { status: 'completed', testScore: 0.95 }
  state.progress.units['paw-hiroshima-ujian'] = { status: 'completed', testScore: 0.95 }
  state.progress.units['paw-okayama-ujian'] = { status: 'completed', testScore: 0.95 }
  state.progress.units['tiket-hiroshima'] = { status: 'completed', testScore: 0.95 }
  state.progress.units['tiket-okayama'] = { status: 'completed', testScore: 0.95 }
  learnItems(
    state.srs.items,
    [...N5_KANJI_IDS, ...N4_OKAYAMA_KANJI_IDS],
    now,
    (index) => (index % 3) + 3,
  )
  for (const paw of [...hiroshimaPaws, ...okayamaPaws]) {
    state.progress.units[paw.id] = { status: 'completed', testScore: 0.95 }
  }
  if (state.user) {
    state.user = {
      ...state.user,
      badges: {
        ...state.user.badges,
        'penakluk-kana': now - 30 * DAY,
        'warga-hiroshima': now - 14 * DAY,
      },
      settings: {
        ...state.user.settings,
        city: 'okayama',
        arrivals: ['fukuoka', 'hiroshima', 'okayama'],
      },
    }
  }
  const withSets = withCloset(withMascot(state, 'atum'), BATCH1_DEMO_SETS, now)
  if (withSets.user?.closet) {
    withSets.user.closet.wear = 'momiji'
    withSets.user.closet.owned['kaligrafer-kana'] = { at: now, price: 0, from: 'achievement' }
  }
  return withSets
}

/** Kota 1 selesai kecuali tahap terakhirnya, jadi tes tiket ke Hiroshima yang membukanya. */
function ticketReady(now: number): AppState {
  const state = stagesDone(now, KOTA1_STAGES.at(-2)?.id ?? KOTA1_LAST, 1100)
  const last = KOTA1_STAGES.at(-1)
  for (const unit of last?.units ?? []) {
    delete state.progress.units[unit.id]
    for (const lesson of unit.lessons) delete state.progress.lessons[lesson.id]
  }
  if (last?.exam) delete state.progress.units[last.exam.id]
  return arriving(state, 'hiroshima')
}

const withMascot = (state: AppState, mascot: MascotId): AppState =>
  state.user ? { ...state, user: { ...state.user, mascot } } : state

/** Preset yang sudah punya beberapa kostum, supaya Lemari dan Toko bisa langsung dicoba (saldo awal = XP total). */
const withCloset = (state: AppState, owned: SetId[], now: number): AppState => {
  if (!state.user) return state
  const closet = { ...emptyCloset(CLOSET_VERSION), legacy: state.user.stats.xpTotal }
  for (const id of owned) closet.owned[id] = { at: now, price: 150, from: 'shop' }
  return { ...state, user: { ...state.user, closet: { ...closet, seen: 1 } } }
}

/** Pengguna demo yang sudah punya XP memulai dengan saldo sebesar XP-nya, seperti pengguna lama yang dimigrasi. */
const withLegacyBalance = (state: AppState): AppState => {
  const closet = state.user?.closet
  if (!state.user || !closet || closet.legacy > 0 || closet.migrated < CLOSET_VERSION) return state
  return {
    ...state,
    user: { ...state.user, closet: { ...closet, legacy: state.user.stats.xpTotal } },
  }
}

export function presetState(preset: Preset, now = Date.now()): AppState {
  const base = withLegacyBalance(presetBase(preset, now))
  const state = preset === 'kana' ? base : withKanaEvidence(base)
  if (!state.user) return state
  return {
    ...state,
    user: { ...state.user, settings: { ...state.user.settings, tourSeen: true } },
  }
}

function withKanaEvidence(state: AppState): AppState {
  if (!state.user?.onboarding) return state
  const kana: KanaProgress = {
    version: KANA_STAGE_VERSION,
    passed: Object.fromEntries(KANA_GROUPS.map(({ id }) => [id, true])),
    choseStart: true,
  }
  return { ...state, progress: { ...state.progress, kana } }
}

function presetBase(preset: Preset, now: number): AppState {
  switch (preset) {
    case 'baru':
      return initialState()
    case 'kana': {
      const user = newUser(now)
      return {
        ...initialState(),
        auth: { status: 'guest', provider: null },
        user: {
          ...user,
          mascot: 'miko',
          onboarding: {
            reason: 'budaya',
            dailyGoal: 2,
            kana: 'none',
            startUnit: FIRST_UNIT,
            completedAt: now,
          },
        },
      }
    }
    case 'siapPaw': {
      const state = presetBase('kana', now)
      const latest = releasedPaws.at(-1)!.id
      for (const { id, key } of pawTeaching)
        if (pawIndexOf(id) < pawIndexOf(latest))
          state.progress.lessons[`${id}:${key}`] = {
            completedAt: now - DAY,
            sessionsDone: 1,
            timesCompleted: 1,
            bestAccuracy: 1,
          }
      return state
    }
    case 'pawSelesai': {
      // Semua Paw lulus dan unit N5 kota sesudahnya selesai: ujian Fukuoka dan ujian tingkat bisa dicoba.
      const state = presetBase('kana', now)
      for (const paw of mapPaws)
        for (const { key } of paw.steps)
          state.progress.lessons[`${paw.id}:${key}`] = {
            completedAt: now - DAY,
            sessionsDone: 1,
            timesCompleted: 1,
            bestAccuracy: 1,
          }
      for (const stage of course.stages)
        if (stage.level === 'N5' && cityOfStage(course, stage) !== PAW_MAP_CITY)
          for (const unit of stage.units) state.progress.units[unit.id] = { status: 'completed' }
      return state
    }
    case 'tibaFukuoka':
      return arriving(presetBase('kana', now), FIRST_CITY)
    case 'tamu':
      return guestAfterFirstSession(now)
    case 'aktif':
      return midPaw(activeLearner(now, true), now)
    case 'ulanganKosong':
      return midPaw(activeLearner(now, false), now)
    case 'siapUjian':
      return withCloset(withMascot(readyForExam(now), 'ace'), ['kondektur'], now)
    case 'mulaiKanji':
      return withMascot(startingKanji(now), 'atum')
    case 'mulaiTahap3':
      return withMascot(stagesDone(now, 3, 720), 'mochi')
    case 'mulaiTahap8':
      return withMascot(stagesDone(now, 8, 2450), 'ace')
    case 'siapTiket':
      return withMascot(ticketReady(now), 'miko')
    case 'mulaiHiroshima':
      return withMascot(startingHiroshima(now), 'mochi')
    case 'tamatHiroshima':
      return hiroshimaShowcase(now)
    case 'mulaiOkayama':
      return withMascot(startingOkayama(now), 'atum')
    case 'tamatOkayama':
      return okayamaShowcase(now)
    case 'mulaiKobe':
      return withMascot(arriving(stagesDone(now, BEFORE_KOBE, 9600), 'kobe'), 'miko')
    case 'siapSurat':
      // Ujian tahap pemicu surat-h3 lulus, tapi suratnya belum dibuka.
      return withMascot(stagesDone(now, 4, 900), 'atum')
    case 'kafeCerita': {
      const state = stagesDone(now, 3, 720)
      state.user!.settings.city = 'fukuoka'
      const prepared = state.progress.lessons['f-u5-l4']
      if (prepared) prepared.cafePrepared = true
      return state
    }
    case 'ujiStatus':
      return { ...activeLearner(now, true), demo: { homeStatus: 'test' } }
  }
}

export function existingAccount(provider: Provider, name: string): AppState {
  return withLegacyBalance(withKanaEvidence(activeLearner(Date.now(), true, name, provider)))
}
