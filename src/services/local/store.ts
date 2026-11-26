import type { Course } from '@/domain/content'
import { normalizeLook, sameLook } from '@/domain/catLook'
import { migrateChatCounter } from '@/domain/chat'
import {
  CLOSET_VERSION,
  emptyCloset,
  grantKanaMasterySet,
  legacyCloset,
  migrateKoban,
  migrateSetCloset,
  type Closet,
} from '@/domain/closet'
import { kanaOrder } from '@/domain/kanaSession'
import { kanaPassed } from '@/domain/kanaGate'
import type { KanaTable } from '@/domain/content'
import kanaJson from '../../../content/kana.json' with { type: 'json' }
import { DEFAULT_MASCOT, isMascot, type MascotId } from '@/domain/mascot'
import { FIRST_UNIT } from '@/domain/city'
import { pawEvidence } from '@/domain/paw01'
import { pawTeaching } from '@/domain/pawSteps'
import { CURRICULUM_VERSION, emptyProgress, RESET_BEFORE_VERSION } from '@/domain/progressModel'
import { newSrsItem } from '@/domain/srs'
import { sanitizeAppState } from '@/domain/stateSafety'
import type { AppState } from '../types'
import fukuokaMap from '../../../content/migrations/fukuoka-v10.json' with { type: 'json' }
import hiroshimaMap from '../../../content/migrations/hiroshima-v11.json' with { type: 'json' }
import courseJson from '../../../content/stages.json' with { type: 'json' }

const KEY = 'atum:v1'
const ALL_KANA_IDS = [
  ...kanaOrder(kanaJson as unknown as KanaTable, 'hira'),
  ...kanaOrder(kanaJson as unknown as KanaTable, 'kata'),
].map((cell) => cell.id)

export function initialState(): AppState {
  return {
    auth: { status: 'signedOut', provider: null },
    user: null,
    progress: emptyProgress(),
    srs: { items: {} },
    demo: { homeStatus: 'normal' },
  }
}

/** Maskot yang sudah diganti: Pungkuk kini Ace. Maskot lain yang tidak dikenal kembali ke Atum. */
const RENAMED_MASCOTS: Record<string, MascotId> = { pungkuk: 'ace' }

/**
 * Progres dari versi kurikulum lama dimulai ulang: unit, pelajaran, tes awal, hafalan SRS, dan kostum dihapus,
 * dan onboarding dikosongkan supaya pengguna mengisinya lagi lalu mengulang tes penempatan. XP, streak, kucing,
 * lencana, dan riwayat tetap.
 */
function resetCurriculum(state: AppState): AppState {
  const user = state.user
  if (!user || (user.contentVersion ?? 1) >= RESET_BEFORE_VERSION) return state
  return {
    ...state,
    user: {
      ...user,
      contentVersion: CURRICULUM_VERSION,
      onboarding: null,
    },
    progress: {
      ...emptyProgress(),
      kana: state.progress.kana,
      guestLessonUsed: state.progress.guestLessonUsed,
    },
    srs: { items: {}, words: {}, kanji: {} },
  }
}

/**
 * Versi 8: tiap kota satu tingkat. Isi Kota 1 lama (`u1` sampai `u16`) kini Kota 2 Hiroshima dan rancangan
 * Hiroshima lama kini Kota 3 Okayama. Yang sudah belajar di isi lama mendapat tiket Hiroshima supaya langsung lanjut
 * di sana, dan yang dulu sudah punya tiket Hiroshima (menamatkan Kota 1 lama) ikut mendapat tiket Okayama.
 */
function shiftCities(state: AppState): AppState {
  const user = state.user
  if (!user || (user.contentVersion ?? 1) >= 8) return state
  const { progress } = state
  const units = { ...progress.units }
  const oldTicket = units['tiket-hiroshima']
  const started =
    Boolean(progress.placement?.result) ||
    Object.keys(progress.lessons).some((id) => /^u\d+-/.test(id)) ||
    Object.keys(units).some((id) => /^(u\d+|tahap-[1-8]-ujian)$/.test(id))
  if (oldTicket?.status === 'completed') units['tiket-okayama'] = oldTicket
  if (started) units['tiket-hiroshima'] = { status: 'completed' }
  return {
    ...state,
    user: { ...user, contentVersion: 8 },
    progress: { ...progress, units },
  }
}

/** Unit Hiroshima yang dipecah jadi dua paw: pelajaran 3 dan 4 lama pindah ke pelajaran 1 dan 2 paruh kedua. */
const SPLIT_UNITS = ['u3', 'u4', 'u6', 'u8']
/** Tahap Hiroshima baru dan ujian tahap lama (dua unit per tahap, id 2 sampai 8) yang mencakup semua unitnya. */
const EXAM_PARENTS: Record<number, number[]> = {
  2: [2],
  3: [2],
  4: [3],
  5: [3, 4],
  6: [4],
  7: [5],
  8: [6],
  20: [7],
  21: [8],
}

/**
 * Versi 9: Hiroshima jadi 9 tahap dan 18 unit. Tamat unit yang dipecah berarti tamat kedua paruhnya, progres
 * pelajaran 3 dan 4 lama pindah ke paruh kedua, dan ujian tahap baru dianggap lulus kalau ujian lama yang
 * mencakup semua unitnya sudah lulus.
 */
export function splitUnits(state: AppState): AppState {
  const user = state.user
  if (!user || (user.contentVersion ?? 1) >= 9) return state
  const lessons = { ...state.progress.lessons }
  const units = { ...state.progress.units }
  for (const unit of SPLIT_UNITS) {
    for (const [from, to] of [
      [3, 1],
      [4, 2],
    ] as const) {
      const old = lessons[`${unit}-l${from}`]
      delete lessons[`${unit}-l${from}`]
      if (old) lessons[`${unit}b-l${to}`] = old
    }
    const done = units[unit]
    if (done?.status === 'completed') units[`${unit}b`] = { ...done }
  }
  const before = state.progress.units
  for (const [stage, parents] of Object.entries(EXAM_PARENTS)) {
    const passed = parents.map((id) => before[`tahap-${id}-ujian`])
    if (passed.every((exam) => exam?.status === 'completed'))
      units[`tahap-${stage}-ujian`] = { ...passed[passed.length - 1]!, status: 'completed' }
    else delete units[`tahap-${stage}-ujian`]
  }
  return {
    ...state,
    user: { ...user, contentVersion: 9 },
    progress: { ...state.progress, lessons, units },
  }
}

interface CourseUnitLite {
  id: string
  stage: number
  lessons: { id: string; sessions?: number }[]
}
const COURSE_UNITS = (courseJson as unknown as Course).stages.flatMap(
  (stage) => stage.units as unknown as CourseUnitLite[],
)
const VALID_UNIT_IDS: ReadonlySet<string> = new Set(COURSE_UNITS.map((unit) => unit.id))
/** Kunci progres kota sesudah Fukuoka: pelajaran atau unit di Hiroshima dan seterusnya. */
const LATER_CITY_KEY = /^(k[2-9]-|u\d+|cerita-k[2-9]-|cerita-u\d+)/

function remapCity(
  progress: AppState['progress'],
  table: typeof fukuokaMap | typeof hiroshimaMap,
  oldKey: (id: string) => boolean,
  past: boolean,
  now: number,
) {
  const lessons = { ...progress.lessons }
  const units = { ...progress.units }
  const newUnits = COURSE_UNITS.filter((unit) => unit.id in table.new)
  const newLessons = table.newLessons as Record<string, string[]>
  const taught = new Set<string>()
  for (const [id, items] of Object.entries(table.oldLessons)) {
    const unit = id.slice(0, id.lastIndexOf('-l'))
    if (lessons[id]?.completedAt != null || units[unit]?.status === 'completed')
      items.forEach((item) => taught.add(item))
  }
  const completeLesson = (lesson: { id: string; sessions?: number }) => {
    const old = lessons[lesson.id]
    lessons[lesson.id] = {
      completedAt: old?.completedAt ?? now,
      bestAccuracy: old?.bestAccuracy ?? 1,
      timesCompleted: Math.max(old?.timesCompleted ?? 0, 1),
      sessionsDone: Math.max(old?.sessionsDone ?? 0, lesson.sessions ?? 1),
      ...(old ? {} : { fromLegacy: true }),
    }
  }
  const finished = new Set<string>()
  for (const unit of newUnits) {
    // Pelajaran selesai kalau semua butir yang dikenalkannya sudah diajarkan di pelajaran lama yang selesai;
    // pelajaran tanpa butir baru (praktik) ikut selesai kalau semua pelajaran sebelumnya di unit itu selesai.
    let allDone = true
    for (const lesson of unit.lessons) {
      const intro = newLessons[lesson.id] ?? []
      const done = past || (intro.length > 0 ? intro.every((item) => taught.has(item)) : allDone)
      if (done) completeLesson(lesson)
      else allDone = false
    }
    if (allDone) {
      units[unit.id] = { status: 'completed', fromLegacy: true }
      finished.add(unit.id)
    }
  }
  for (const [stage, ids] of Object.entries(table.stages)) {
    const exam = `tahap-${stage}-ujian`
    const passed = units[exam]?.status === 'completed'
    if (past) units[exam] = { status: 'completed', fromLegacy: true }
    else if (passed && !ids.every((id) => finished.has(id))) delete units[exam]
  }
  for (const id of Object.keys(lessons)) if (oldKey(id)) delete lessons[id]
  for (const id of Object.keys(units)) if (oldKey(id)) delete units[id]
  return { ...progress, lessons, units }
}

/** Versi 10: Fukuoka disusun ulang jadi `f-u1` sampai `f-u16`. */
function remapFukuoka(state: AppState, now: number): AppState {
  const user = state.user
  if (!user || (user.contentVersion ?? 1) >= 10) return state
  const { lessons, units } = state.progress
  const past =
    units['tiket-hiroshima']?.status === 'completed' ||
    Object.keys(lessons).some((id) => LATER_CITY_KEY.test(id)) ||
    Object.keys(units).some((id) => LATER_CITY_KEY.test(id))
  const progress = remapCity(
    state.progress,
    fukuokaMap,
    (id) => /^(cerita-)?k1-u\d+/.test(id),
    past,
    now,
  )
  const badges = { ...user.badges }
  if (badges['jago-katakana' as never] !== undefined) {
    badges['penunjuk-jalan'] ??= badges['jago-katakana' as never]
    delete badges['jago-katakana' as never]
  }
  const onboarding = user.onboarding
    ? {
        ...user.onboarding,
        startUnit: user.onboarding.startUnit?.startsWith('k1-')
          ? FIRST_UNIT
          : user.onboarding.startUnit,
      }
    : user.onboarding
  return {
    ...state,
    user: { ...user, contentVersion: 10, badges, onboarding },
    progress,
  }
}

/** Versi 11: Hiroshima disusun ulang jadi `h-u1` sampai `h-u18`. */
function remapHiroshima(state: AppState, now: number): AppState {
  const user = state.user
  if (!user || (user.contentVersion ?? 1) >= 11) return state
  const { lessons, units, placement } = state.progress
  const oldKey = (id: string) =>
    Object.hasOwn(hiroshimaMap.old, id.replace(/^cerita-/, '').replace(/-l\d+$/, ''))
  const laterCity = /^(cerita-)?k[2-9]-/
  // Tiket ke Hiroshima menguji Fukuoka. Tiket ke Okayama menguji Hiroshima.
  const past =
    units['tiket-okayama']?.status === 'completed' ||
    units['tiket-kobe']?.status === 'completed' ||
    Object.keys(lessons).some((id) => laterCity.test(id)) ||
    Object.keys(units).some((id) => laterCity.test(id))
  const progress = remapCity(state.progress, hiroshimaMap, oldKey, past, now)
  const startUnit =
    COURSE_UNITS.find(
      (unit) => unit.id in hiroshimaMap.new && progress.units[unit.id]?.status !== 'completed',
    )?.id ??
    COURSE_UNITS.find((unit) => unit.id.startsWith('k2-'))?.id ??
    'h-u18'
  const onboarding =
    user.onboarding && oldKey(user.onboarding.startUnit)
      ? { ...user.onboarding, startUnit }
      : user.onboarding
  return {
    ...state,
    user: { ...user, contentVersion: 11, onboarding },
    progress: {
      ...progress,
      placement:
        placement && oldKey(placement.result) ? { ...placement, result: startUnit } : placement,
    },
  }
}

/**
 * Akun yang sudah dimigrasi `remapFukuoka` sebelum pelajaran diberi `fromLegacy`: entri pelajaran `f-u*` yang
 * selesai tapi tanpa `xpEarned` (selalu diisi `completeLesson` saat dimainkan) berasal dari migrasi.
 */
function flagLegacyLessons(state: AppState): AppState {
  const lessons = state.progress.lessons
  const stale = Object.entries(lessons).filter(
    ([id, lesson]) =>
      /^f-u\d+-l\d+$/.test(id) &&
      lesson.completedAt != null &&
      lesson.xpEarned === undefined &&
      lesson.fromLegacy === undefined,
  )
  if (stale.length === 0) return state
  const next = { ...lessons }
  for (const [id, lesson] of stale) next[id] = { ...lesson, fromLegacy: true }
  return { ...state, progress: { ...state.progress, lessons: next } }
}

/**
 * Lemari dimigrasi sekali per `CLOSET_VERSION`. Versi 0 dan 1 (kostum set lama, sistem keping) dihitung ulang dari
 * progres dan dikembalikan sebagai koban (Samurai lama jadi set `samurai`); versi 2 (aksesori tiga tempat) diubah
 * jadi lemari satu set (`migrateSetCloset`); versi 3 naik ke 4 (`migrateKoban`). Hasilnya ikut terkirim ke akun lewat sinkron biasa. Hanya struktur kursus yang dipakai, jadi berkas aslinya (bukan terjemahan) sudah cukup.
 */
function migrateCloset(state: AppState, now: number): AppState {
  const user = state.user
  const version = user?.closet?.migrated ?? 0
  if (!user || version >= CLOSET_VERSION) return state
  let closet: Closet
  if (version === 3 && user.closet) closet = user.closet
  else if (version === 2) closet = migrateSetCloset(user.closet)
  else
    closet = legacyCloset(
      courseJson as unknown as Course,
      state.progress,
      user.createdAt,
      now,
    ).closet
  // Versi 4: koban tercatat sendiri; saldo XP dibekukan jadi `legacy`, yang sudah selesai ditandai diklaim.
  closet = migrateKoban(closet, {
    xpTotal: user.stats.xpTotal,
    progress: state.progress,
    badges: user.badges,
  })
  return { ...state, user: { ...user, closet } }
}

export function migrate(input: AppState, now = Date.now()): AppState {
  // Pastikan struktur dasar progress/srs/user tidak null sebelum migrasi versi berjalan (tanpa
  // menghapus lencana/startUnit lama yang masih akan dipetakan oleh remapFukuoka / remapHiroshima).
  const guarded: AppState = {
    ...initialState(),
    ...input,
    progress: {
      ...emptyProgress(),
      ...(input.progress && typeof input.progress === 'object' ? input.progress : {}),
      lessons:
        input.progress?.lessons &&
        typeof input.progress.lessons === 'object' &&
        !Array.isArray(input.progress.lessons)
          ? input.progress.lessons
          : {},
      units:
        input.progress?.units &&
        typeof input.progress.units === 'object' &&
        !Array.isArray(input.progress.units)
          ? input.progress.units
          : {},
    },
    srs: {
      items:
        input.srs?.items && typeof input.srs.items === 'object' && !Array.isArray(input.srs.items)
          ? input.srs.items
          : {},
      ...(input.srs?.words !== undefined ? { words: input.srs.words } : {}),
      ...(input.srs?.kanji !== undefined ? { kanji: input.srs.kanji } : {}),
    },
  }
  const base = migrateCloset(
    remapHiroshima(
      flagLegacyLessons(remapFukuoka(splitUnits(shiftCities(resetCurriculum(guarded))), now)),
      now,
    ),
    now,
  )
  const progress = migrateChatCounter(courseJson as unknown as Course, base.progress)
  let items = base.srs.items
  for (const { id, key, items: taughtItems } of pawTeaching) {
    const completedAt = pawEvidence(progress, key, id)?.completedAt
    if (completedAt == null) continue
    for (const id of taughtItems) {
      if (items[id]) continue
      if (items === base.srs.items) items = { ...items }
      items[id] = newSrsItem(completedAt)
    }
  }
  const state =
    progress === base.progress && items === base.srs.items
      ? base
      : { ...base, progress, srs: { ...base.srs, items } }
  if (!state.user) return sanitizeAppState(state, VALID_UNIT_IDS, now)
  let user = state.user
  const mascot: unknown = user.mascot
  if (mascot !== undefined && !isMascot(mascot)) {
    const renamed = typeof mascot === 'string' ? RENAMED_MASCOTS[mascot] : undefined
    user = { ...user, mascot: renamed ?? DEFAULT_MASCOT }
  }
  // Kolom costume dari kostum set lama tidak dipakai lagi.
  if ('costume' in user) {
    user = { ...user }
    delete (user as { costume?: unknown }).costume
  }
  // Corak, warna, dan mata yang sudah dihapus (tutul, kembang asem, perak, emas, tembaga, telon) dipetakan ke
  // pilihan terdekat, untuk data lokal maupun data akun.
  const look = user.settings?.look
  if (look) {
    const fitted = normalizeLook(look)
    if (!sameLook(look, fitted)) user = { ...user, settings: { ...user.settings, look: fitted } }
  }
  // Lencana yang sudah dihapus tetap tersimpan di data lama, tapi tidak dipakai lagi.
  const badges: Record<string, number | undefined> = { ...user.badges }
  if ('anak-kucing' in badges) {
    delete badges['anak-kucing']
    user = { ...user, badges }
  }
  // Hadiah otomatis set eksklusif Kaligrafer Kana (termasuk retroaktif bagi pengguna yang sudah menguasai seluruh kana).
  const masteredKana =
    Boolean(user.badges['penakluk-kana']) ||
    kanaPassed(state.progress.kana) ||
    ALL_KANA_IDS.every((id) => Boolean(state.srs.items[id]))
  if (masteredKana) {
    const baseCloset = user.closet ?? emptyCloset(CLOSET_VERSION)
    const granted = grantKanaMasterySet(baseCloset, true, user.badges['penakluk-kana'] ?? now)
    if (granted !== user.closet) user = { ...user, closet: granted }
  }
  const migrated = user === state.user ? state : { ...state, user }
  return sanitizeAppState(migrated, VALID_UNIT_IDS, now)
}

function load(): AppState {
  try {
    const raw = window.localStorage.getItem(KEY)
    if (!raw) return initialState()
    return migrate({ ...initialState(), ...(JSON.parse(raw) as AppState) })
  } catch {
    return initialState()
  }
}

let state = load()
const listeners = new Set<() => void>()

function save() {
  try {
    window.localStorage.setItem(KEY, JSON.stringify(state))
  } catch {
    // Penyimpanan penuh atau diblokir: aplikasi tetap jalan, hanya tidak tersimpan.
  }
}

export const store = {
  getState: () => state,
  setState(update: (current: AppState) => AppState) {
    state = update(state)
    save()
    listeners.forEach((listener) => listener())
  },
  replace(next: AppState) {
    state = next
    save()
    listeners.forEach((listener) => listener())
  },
  subscribe(listener: () => void) {
    listeners.add(listener)
    return () => listeners.delete(listener)
  },
}
