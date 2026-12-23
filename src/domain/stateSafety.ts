import { adminOpen } from './adminAccess'
import { normalizeCloset, type Closet } from './closet'
import { CITY_IDS, FIRST_CITY, FIRST_UNIT, HIDDEN_CITIES } from './city'
import { isSet, type SetId } from './costume'
import { normalizeRestFields, type DailyGoal, type DayHistory } from './goals'
import { kanaProgress, type KanaProgress } from './kanaGate'
import { isPawId, mapPaws, nextIncompletePawId, pawReleased } from './pawMap'
import { BADGE_IDS, emptyProgress, type BadgeId, type ProgressDoc } from './progressModel'
import type { SrsItem } from './srs'
import type { AppState, AuthState, DemoState, SrsDoc, UserDoc } from '@/services/types'

const VALID_BADGES = new Set<string>(BADGE_IDS)
const ALL_CITIES = new Set<string>(CITY_IDS)
const VALID_CITIES = new Set<string>(CITY_IDS.filter((id) => !HIDDEN_CITIES.includes(id)))
const UNSAFE_KEYS = new Set(['__proto__', 'constructor', 'prototype'])
/** Tantangan kilat (`kilat`, `kilat-hira`, `kilat-kata`, `kilat-kanji`) menyimpan skor integer di `bestAccuracy`. */
const isFlashScoreKey = (id: string) => id === 'kilat' || id.startsWith('kilat-')
export const MAX_DISPLAY_NAME = 120
// Pasangkan surrogate valid dulu tanpa lookbehind agar aman di Safari < 16.4, lalu buang surrogate yatim.
const SURROGATE_OR_LONE = /([\uD800-\uDBFF][\uDC00-\uDFFF])|[\uD800-\uDFFF]/g

/** Potong nama panggilan berdasarkan code point Unicode (selaras `char_length` PostgreSQL) tanpa surrogate yatim. */
export function clampDisplayName(value: string): string {
  return Array.from(value.trim().replace(SURROGATE_OR_LONE, (_, pair?: string) => pair ?? ''))
    .slice(0, MAX_DISPLAY_NAME)
    .join('')
}

/**
 * Validasi entri SRS agar tidak pernah crash saat dibaca (NaN, null, non-object, atau tipe salah).
 * Entri yang tidak valid dibuang; entri valid (termasuk id lama yang diistirahatkan dari antrean aktif)
 * dipertahankan agar progres & statistik Profil tetap aman.
 */
function sanitizeSrsRecord(
  record: unknown,
  fallbackNow: number,
): { value: Record<string, SrsItem>; changed: boolean } {
  if (!record || typeof record !== 'object' || Array.isArray(record)) {
    return { value: {}, changed: record !== undefined }
  }
  const source = record as Record<string, unknown>
  let changed = false
  const out: Record<string, SrsItem> = {}
  for (const id of Object.keys(source)) {
    const raw = source[id]
    if (!id || UNSAFE_KEYS.has(id) || !raw || typeof raw !== 'object' || Array.isArray(raw)) {
      changed = true
      continue
    }
    const entry = raw as Partial<SrsItem>
    const lvl =
      typeof entry.lvl === 'number' && Number.isFinite(entry.lvl) ? Math.max(0, entry.lvl) : 0
    const due =
      typeof entry.due === 'number' && Number.isFinite(entry.due) ? entry.due : fallbackNow
    const ok = typeof entry.ok === 'number' && Number.isFinite(entry.ok) ? Math.max(0, entry.ok) : 0
    const ng = typeof entry.ng === 'number' && Number.isFinite(entry.ng) ? Math.max(0, entry.ng) : 0
    const last =
      typeof entry.last === 'number' && Number.isFinite(entry.last) ? entry.last : fallbackNow
    const savedFrom =
      entry.savedFrom === 'letter' || entry.savedFrom === 'latsol' ? entry.savedFrom : undefined
    if (
      lvl !== entry.lvl ||
      due !== entry.due ||
      ok !== entry.ok ||
      ng !== entry.ng ||
      last !== entry.last ||
      savedFrom !== entry.savedFrom
    ) {
      changed = true
    }
    out[id] = savedFrom ? { lvl, due, ok, ng, last, savedFrom } : { lvl, due, ok, ng, last }
  }
  return { value: changed ? out : (source as Record<string, SrsItem>), changed }
}

function sanitizeSrs(srs: unknown, fallbackNow: number): { value: SrsDoc; changed: boolean } {
  if (!srs || typeof srs !== 'object' || Array.isArray(srs)) {
    return { value: { items: {} }, changed: true }
  }
  const doc = srs as SrsDoc
  const items = sanitizeSrsRecord(doc.items, fallbackNow)
  const words =
    doc.words === undefined
      ? { value: undefined, changed: false }
      : sanitizeSrsRecord(doc.words, fallbackNow)
  const kanji =
    doc.kanji === undefined
      ? { value: undefined, changed: false }
      : sanitizeSrsRecord(doc.kanji, fallbackNow)
  if (!items.changed && !words.changed && !kanji.changed) return { value: doc, changed: false }
  return {
    value: {
      items: items.value,
      ...(words.value !== undefined ? { words: words.value } : {}),
      ...(kanji.value !== undefined ? { kanji: kanji.value } : {}),
    },
    changed: true,
  }
}

function sanitizeBadges(badges: unknown): {
  value: Partial<Record<BadgeId, number>>
  changed: boolean
} {
  if (!badges || typeof badges !== 'object' || Array.isArray(badges)) {
    return { value: {}, changed: true }
  }
  const source = badges as Record<string, unknown>
  let changed = false
  const out: Partial<Record<BadgeId, number>> = {}
  for (const [id, at] of Object.entries(source)) {
    if (!VALID_BADGES.has(id) || typeof at !== 'number' || !Number.isFinite(at)) {
      changed = true
      continue
    }
    out[id as BadgeId] = at
  }
  return { value: changed ? out : (source as Partial<Record<BadgeId, number>>), changed }
}

/**
 * Tentukan unit/Paw awal yang aman bila `startUnit` atau `placement.result` menunjuk id kurikulum
 * lama/tidak dikenal (mis. `k1-u*` atau id unit yang sudah dihapus).
 */
export function resolveSafeStartUnit(
  value: unknown,
  validUnitIds: ReadonlySet<string>,
  progress: ProgressDoc,
  includeHidden = false,
): string {
  if (typeof value === 'string') {
    if (isPawId(value) && (includeHidden || pawReleased(value, false))) return value
    if (validUnitIds.has(value)) return value
  }
  return nextIncompletePawId(progress) ?? mapPaws[0]?.id ?? FIRST_UNIT
}

/**
 * Sanitasi defensif, idempoten, dan non-destruktif untuk state lokal maupun state hasil tarikan
 * Supabase. Menjamin:
 * - Tidak ada crash (TypeError) akibat field null/undefined/tipe lama pada progress, srs, stats,
 *   history, badges, closet, atau settings.
 * - Progres valid pengguna (XP, streak, Koban, kostum valid, unit/pelajaran/Paw selesai, SRS valid)
 *   tetap utuh.
 * - `onboarding.startUnit`, `progress.placement.result`, `settings.city`, `settings.arrivals`, dan
 *   `closet.wear` yang menunjuk id lama/orphan jatuh ke fallback yang aman.
 */
export function sanitizeAppState(
  state: AppState,
  validUnitIds: ReadonlySet<string>,
  now = Date.now(),
): AppState {
  // 0. Auth & Demo: pastikan tidak null/non-object (mis. `{"auth":null}` di localStorage).
  const rawAuth = state.auth as Partial<AuthState> | null | undefined
  const authValid =
    rawAuth &&
    typeof rawAuth === 'object' &&
    !Array.isArray(rawAuth) &&
    (rawAuth.status === 'signedOut' || rawAuth.status === 'guest' || rawAuth.status === 'linked')
  const auth: AuthState = authValid
    ? (rawAuth as AuthState)
    : { status: 'signedOut', provider: null }

  const rawDemo = state.demo as Partial<DemoState> | null | undefined
  const demoValid =
    rawDemo &&
    typeof rawDemo === 'object' &&
    !Array.isArray(rawDemo) &&
    (rawDemo.homeStatus === 'normal' || rawDemo.homeStatus === 'test')
  const demo: DemoState = demoValid ? (rawDemo as DemoState) : { homeStatus: 'normal' }
  const isAdmin = adminOpen({ auth, demo })
  // Di produksi `stripAdminFlags` menghapus `auth.admin` sampai verifikasi Supabase selesai; jangan
  // menghapus kota/unit tersembunyi sebelum peran akun `linked` terverifikasi `false`.
  const allowHidden = isAdmin || (auth.status === 'linked' && auth.admin === undefined)

  // 1. Progress: pastikan struktur dasar selalu object valid.
  const rawProgress = state.progress as Partial<ProgressDoc> | null | undefined
  const baseProgress = emptyProgress()
  const lessonsValid =
    rawProgress?.lessons &&
    typeof rawProgress.lessons === 'object' &&
    !Array.isArray(rawProgress.lessons)
      ? rawProgress.lessons
      : baseProgress.lessons
  const unitsValid =
    rawProgress?.units && typeof rawProgress.units === 'object' && !Array.isArray(rawProgress.units)
      ? rawProgress.units
      : baseProgress.units

  let progressChanged =
    !rawProgress ||
    lessonsValid !== rawProgress.lessons ||
    unitsValid !== rawProgress.units ||
    typeof rawProgress.guestLessonUsed !== 'boolean'

  // Sanitasi entri lessons & units agar tidak ada value null/rusak yang meledak saat dibaca.
  let lessons = lessonsValid
  for (const id of Object.keys(lessonsValid)) {
    const entry = lessonsValid[id]
    if (UNSAFE_KEYS.has(id) || !entry || typeof entry !== 'object' || Array.isArray(entry)) {
      if (lessons === lessonsValid) lessons = { ...lessonsValid }
      delete lessons[id]
      progressChanged = true
      continue
    }
    const completedAt =
      typeof entry.completedAt === 'number' && Number.isFinite(entry.completedAt)
        ? entry.completedAt
        : null
    const bestAccuracy =
      typeof entry.bestAccuracy === 'number' && Number.isFinite(entry.bestAccuracy)
        ? isFlashScoreKey(id)
          ? Math.max(0, Math.floor(entry.bestAccuracy))
          : Math.min(1, Math.max(0, entry.bestAccuracy))
        : 0
    const timesCompleted =
      typeof entry.timesCompleted === 'number' && Number.isFinite(entry.timesCompleted)
        ? Math.max(0, Math.floor(entry.timesCompleted))
        : 0
    const sessionsDone =
      typeof entry.sessionsDone === 'number' && Number.isFinite(entry.sessionsDone)
        ? Math.min(10_000, Math.max(0, Math.floor(entry.sessionsDone)))
        : 0
    if (
      completedAt !== entry.completedAt ||
      bestAccuracy !== entry.bestAccuracy ||
      timesCompleted !== entry.timesCompleted ||
      sessionsDone !== entry.sessionsDone
    ) {
      if (lessons === lessonsValid) lessons = { ...lessonsValid }
      lessons[id] = { ...entry, completedAt, bestAccuracy, timesCompleted, sessionsDone }
      progressChanged = true
    }
  }
  let units = unitsValid
  for (const id of Object.keys(unitsValid)) {
    const entry = unitsValid[id]
    if (
      UNSAFE_KEYS.has(id) ||
      !entry ||
      typeof entry !== 'object' ||
      Array.isArray(entry) ||
      (entry.status !== 'completed' && entry.status !== 'inProgress')
    ) {
      if (units === unitsValid) units = { ...unitsValid }
      delete units[id]
      progressChanged = true
      continue
    }
    if (entry.attempts !== undefined && !Array.isArray(entry.attempts)) {
      if (units === unitsValid) units = { ...unitsValid }
      const cleaned = { ...entry }
      delete cleaned.attempts
      units[id] = cleaned
      progressChanged = true
    }
  }

  let kana: KanaProgress | undefined = rawProgress?.kana
  if (rawProgress && rawProgress.kana !== undefined) {
    if (
      !rawProgress.kana ||
      typeof rawProgress.kana !== 'object' ||
      Array.isArray(rawProgress.kana)
    ) {
      kana = undefined
      progressChanged = true
    } else {
      const normalized = kanaProgress(rawProgress.kana)
      if (normalized !== rawProgress.kana) {
        kana = normalized
        progressChanged = true
      }
    }
  }

  let placement = rawProgress?.placement ?? null
  if (placement !== null) {
    if (
      typeof placement !== 'object' ||
      typeof placement.result !== 'string' ||
      typeof placement.takenAt !== 'number' ||
      !Number.isFinite(placement.takenAt)
    ) {
      placement = null
      progressChanged = true
    } else {
      const safeResult = resolveSafeStartUnit(
        placement.result,
        validUnitIds,
        {
          ...baseProgress,
          lessons,
          units,
        },
        allowHidden,
      )
      if (safeResult !== placement.result) {
        placement = { ...placement, result: safeResult }
        progressChanged = true
      }
    }
  }

  let progress: ProgressDoc
  if (progressChanged) {
    progress = {
      ...baseProgress,
      ...rawProgress,
      lessons,
      units,
      placement,
      guestLessonUsed: Boolean(rawProgress?.guestLessonUsed),
    }
    if (kana !== undefined) progress.kana = kana
    else delete progress.kana
  } else {
    progress = rawProgress as ProgressDoc
  }

  // 2. SRS
  const srsRes = sanitizeSrs(state.srs, now)

  // 3. User
  const rawUser = state.user as UserDoc | null | undefined
  let user: UserDoc | null =
    rawUser && typeof rawUser === 'object' && !Array.isArray(rawUser) ? rawUser : null
  if (user) {
    let userChanged = false
    let nextUser: UserDoc = user

    // Stats defensif (jaga XP & streak non-negatif & finite)
    const rawStats = user.stats as Partial<UserDoc['stats']> | undefined
    const xpTotal =
      typeof rawStats?.xpTotal === 'number' && Number.isFinite(rawStats.xpTotal)
        ? Math.max(0, rawStats.xpTotal)
        : 0
    const lessonsCompleted =
      typeof rawStats?.lessonsCompleted === 'number' && Number.isFinite(rawStats.lessonsCompleted)
        ? Math.max(0, rawStats.lessonsCompleted)
        : 0
    const streakCurrent =
      typeof rawStats?.streakCurrent === 'number' && Number.isFinite(rawStats.streakCurrent)
        ? Math.max(0, rawStats.streakCurrent)
        : 0
    const streakLongest =
      typeof rawStats?.streakLongest === 'number' && Number.isFinite(rawStats.streakLongest)
        ? Math.max(streakCurrent, rawStats.streakLongest)
        : streakCurrent
    const lastGoalDate =
      typeof rawStats?.lastGoalDate === 'string' || rawStats?.lastGoalDate === null
        ? rawStats.lastGoalDate
        : null
    const timezone =
      typeof rawStats?.timezone === 'string' && rawStats.timezone
        ? rawStats.timezone
        : Intl.DateTimeFormat().resolvedOptions().timeZone
    const { restBank, restEarn, restDates } = normalizeRestFields(rawStats)
    const sameDates =
      Array.isArray(rawStats?.restDates) &&
      rawStats.restDates.length === restDates.length &&
      rawStats.restDates.every((date, i) => date === restDates[i])
    if (
      !rawStats ||
      xpTotal !== rawStats.xpTotal ||
      lessonsCompleted !== rawStats.lessonsCompleted ||
      streakCurrent !== rawStats.streakCurrent ||
      streakLongest !== rawStats.streakLongest ||
      lastGoalDate !== rawStats.lastGoalDate ||
      timezone !== rawStats.timezone ||
      restBank !== rawStats.restBank ||
      restEarn !== rawStats.restEarn ||
      !sameDates
    ) {
      nextUser = {
        ...nextUser,
        stats: {
          xpTotal,
          lessonsCompleted,
          streakCurrent,
          streakLongest,
          lastGoalDate,
          restBank,
          restEarn,
          restDates,
          timezone,
        },
      }
      userChanged = true
    }

    // History defensif (data korup seperti array kosong di fixture lama diubah jadi {})
    if (
      !nextUser.history ||
      typeof nextUser.history !== 'object' ||
      Array.isArray(nextUser.history)
    ) {
      nextUser = { ...nextUser, history: {} }
      userChanged = true
    } else {
      let history: Record<string, DayHistory> = nextUser.history
      let historyChanged = false
      for (const day of Object.keys(nextUser.history)) {
        const entry = nextUser.history[day]
        if (UNSAFE_KEYS.has(day) || !entry || typeof entry !== 'object' || Array.isArray(entry)) {
          if (history === nextUser.history) history = { ...nextUser.history }
          delete history[day]
          historyChanged = true
          continue
        }
        const xp =
          typeof entry.xp === 'number' && Number.isFinite(entry.xp) ? Math.max(0, entry.xp) : 0
        const lessonsCount =
          typeof entry.lessons === 'number' && Number.isFinite(entry.lessons)
            ? Math.max(0, entry.lessons)
            : 0
        const reviews =
          typeof entry.reviews === 'number' && Number.isFinite(entry.reviews)
            ? Math.max(0, entry.reviews)
            : 0
        const { repeat, ...rest } = entry
        const repeatOk =
          repeat === undefined ||
          (typeof repeat === 'number' && Number.isFinite(repeat) && repeat >= 0)
        if (
          xp !== entry.xp ||
          lessonsCount !== entry.lessons ||
          reviews !== entry.reviews ||
          !repeatOk
        ) {
          if (history === nextUser.history) history = { ...nextUser.history }
          history[day] = {
            ...(repeatOk ? entry : rest),
            xp,
            lessons: lessonsCount,
            reviews,
          }
          historyChanged = true
        }
      }
      if (historyChanged) {
        nextUser = { ...nextUser, history }
        userChanged = true
      }
    }

    // Badges defensif (buang lencana orphan/pensiun yang tak dikenal BADGE_IDS)
    const badgesRes = sanitizeBadges(nextUser.badges)
    if (badgesRes.changed) {
      nextUser = { ...nextUser, badges: badgesRes.value }
      userChanged = true
    }

    // Settings defensif (selectedCity / arrivals orphan jatuh ke kota valid)
    const rawSettings = nextUser.settings
    if (!rawSettings || typeof rawSettings !== 'object' || Array.isArray(rawSettings)) {
      nextUser = {
        ...nextUser,
        settings: { autoAudio: true, sfx: true, music: true, haptics: true, furigana: 'always' },
      }
      userChanged = true
    } else {
      let settingsChanged = false
      let settings = rawSettings
      const allowedCities = allowHidden ? ALL_CITIES : VALID_CITIES
      if (settings.city !== undefined && !allowedCities.has(settings.city)) {
        settings = { ...settings, city: FIRST_CITY }
        settingsChanged = true
      }
      if (settings.arrivals !== undefined) {
        if (!Array.isArray(settings.arrivals)) {
          settings = { ...settings, arrivals: [] }
          settingsChanged = true
        } else {
          const filtered = [
            ...new Set(
              settings.arrivals.filter(
                (id): id is string => typeof id === 'string' && allowedCities.has(id),
              ),
            ),
          ]
          if (
            filtered.length !== settings.arrivals.length ||
            filtered.some((id, index) => id !== settings.arrivals![index])
          ) {
            settings = { ...settings, arrivals: filtered }
            settingsChanged = true
          }
        }
      }
      if (settingsChanged) {
        nextUser = { ...nextUser, settings }
        userChanged = true
      }
    }

    // Onboarding defensif (non-object jadi null, dailyGoal <= 0 jadi 2, startUnit aman)
    if (nextUser.onboarding !== null && nextUser.onboarding !== undefined) {
      const rawOnboarding = nextUser.onboarding as unknown
      if (typeof rawOnboarding !== 'object' || Array.isArray(rawOnboarding)) {
        nextUser = { ...nextUser, onboarding: null }
        userChanged = true
      } else {
        const safeStart = resolveSafeStartUnit(
          nextUser.onboarding.startUnit,
          validUnitIds,
          progress,
          allowHidden,
        )
        const rawGoal = nextUser.onboarding.dailyGoal
        const dailyGoal: DailyGoal =
          typeof rawGoal === 'number' && Number.isFinite(rawGoal) && rawGoal > 0 ? rawGoal : 2
        if (safeStart !== nextUser.onboarding.startUnit || dailyGoal !== rawGoal) {
          nextUser = {
            ...nextUser,
            onboarding: { ...nextUser.onboarding, startUnit: safeStart, dailyGoal },
          }
          userChanged = true
        }
      }
    }

    // Closet defensif (struktur korup dinormalisasi; id set orphan dibuang)
    if (nextUser.closet !== undefined) {
      const rawCloset = nextUser.closet as unknown
      const c =
        rawCloset && typeof rawCloset === 'object' && !Array.isArray(rawCloset)
          ? (rawCloset as Closet)
          : null
      const ownedOk = Boolean(c?.owned && typeof c.owned === 'object' && !Array.isArray(c.owned))
      const claimsOk =
        c?.claims === undefined ||
        (Boolean(c.claims) && typeof c.claims === 'object' && !Array.isArray(c.claims))
      const malformed =
        !c ||
        !ownedOk ||
        !claimsOk ||
        typeof c.earned !== 'number' ||
        !Number.isFinite(c.earned) ||
        c.earned < 0 ||
        typeof c.spent !== 'number' ||
        !Number.isFinite(c.spent) ||
        c.spent < 0 ||
        (c.wear !== undefined && !isSet(c.wear)) ||
        Object.keys(c.owned).some((id) => {
          const entry = c.owned[id as SetId]
          return !isSet(id) || !entry || typeof entry !== 'object' || Array.isArray(entry)
        })
      if (malformed) {
        nextUser = { ...nextUser, closet: normalizeCloset(rawCloset, isAdmin) }
        userChanged = true
      }
    }

    if (userChanged) user = nextUser
  }

  if (
    auth === state.auth &&
    demo === state.demo &&
    progress === state.progress &&
    !srsRes.changed &&
    user === state.user
  )
    return state
  return {
    ...state,
    auth,
    demo,
    user,
    progress,
    srs: srsRes.value,
  }
}
