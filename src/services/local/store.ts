import type { Course } from '@/domain/content'
import { clearDownloadedBukuPaws } from '@/domain/bukuPaw'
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
import { migrateN524Paw, type V13MigrationTable } from '@/domain/migrateV13'
import { pawEvidence } from '@/domain/paw01'
import v13MigrationJson from '../../../content/migrations/n5-24paw-v13.json' with { type: 'json' }
import { pawTeaching } from '@/domain/pawSteps'
import { emptyProgress, RESET_BEFORE_VERSION } from '@/domain/progressModel'
import { newSrsItem } from '@/domain/srs'
import { sanitizeAppState } from '@/domain/stateSafety'
import { recordFeedMilestones } from '@/domain/feedAtum'
import type { AppState, Settings } from '../types'
import { newUser } from './defaults'
import courseJson from '../../../content/stages.json' with { type: 'json' }

const KEY = 'atum:v1'
const ALLOW_PERSISTED_ADMIN = Boolean(import.meta.env?.DEV || import.meta.env?.VITE_E2E === '1')

/** Menghapus penanda admin dari salinan state tanpa mengubah objek asal (untuk baca/tulis localStorage produksi). */
export function stripAdminFlags(input: AppState): AppState {
  const rawAuth = input.auth
  const rawDemo = input.demo
  const hasAuthAdmin = Boolean(
    rawAuth && typeof rawAuth === 'object' && Object.hasOwn(rawAuth, 'admin'),
  )
  const hasDemoAdmin = Boolean(
    rawDemo && typeof rawDemo === 'object' && Object.hasOwn(rawDemo, 'admin'),
  )
  if (!hasAuthAdmin && !hasDemoAdmin) return input
  let auth = rawAuth
  if (hasAuthAdmin) {
    const { admin: _authAdmin, ...restAuth } = rawAuth
    void _authAdmin
    auth = restAuth
  }
  let demo = rawDemo
  if (hasDemoAdmin) {
    const { admin: demoAdmin, ...restDemo } = rawDemo
    // Pertahankan penanda non-hak-istimewa `preset` untuk preset lama (sebelum pembaruan) agar reload produksi
    // tidak menggabungkan data contoh ke akun admin asli saat tersambung kembali.
    demo = demoAdmin === true ? { ...restDemo, preset: true } : restDemo
  }
  return { ...input, auth, demo }
}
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
 * Rilis N5 (versi 12): semua data dari versi kurikulum sebelumnya dimulai dari nol, lokal maupun dari akun.
 * Progres, hafalan, XP, streak, riwayat, koban, kostum, lencana, sambutan kota, dan onboarding dikosongkan
 * (pengguna mengisi onboarding dan tahap kana lagi). Yang tetap: akun dan nama tampilan, kucing dan namanya,
 * serta pengaturan tampilan dan suara. `resetNotice` menandai pemberitahuan sekali sesudah reset.
 */
export function resetCurriculum(state: AppState, now = Date.now()): AppState {
  const user = state.user
  if (!user || (user.contentVersion ?? 1) >= RESET_BEFORE_VERSION) return state
  const fresh = newUser(user.createdAt ?? now)
  const old = user.settings ?? fresh.settings
  const kept = Object.fromEntries(
    KEPT_SETTINGS.filter((key) => old[key] !== undefined).map((key) => [key, old[key]]),
  )
  const mascot = isMascot(user.mascot) ? user.mascot : undefined
  return {
    ...state,
    user: {
      ...fresh,
      displayName: user.displayName ?? null,
      provider: user.provider ?? null,
      email: user.email ?? null,
      ...(mascot && { mascot }),
      settings: {
        ...fresh.settings,
        ...kept,
        ...(mascot && { adopted: true }),
        resetNotice: now,
      },
      stats: { ...fresh.stats, timezone: user.stats?.timezone ?? fresh.stats.timezone },
    },
    progress: emptyProgress(),
    srs: { items: {}, words: {}, kanji: {} },
  }
}

/** Pengaturan yang ikut tersimpan saat reset: tampilan, suara, dan kucing. */
const KEPT_SETTINGS = [
  'theme',
  'voice',
  'autoAudio',
  'sfx',
  'haptics',
  'music',
  'furigana',
  'romaji',
  'look',
  'catName',
] as const satisfies readonly (keyof Settings)[]

interface CourseUnitLite {
  id: string
  stage: number
  lessons: { id: string; sessions?: number }[]
}
const COURSE_UNITS = (courseJson as unknown as Course).stages.flatMap(
  (stage) => stage.units as unknown as CourseUnitLite[],
)
const VALID_UNIT_IDS: ReadonlySet<string> = new Set(COURSE_UNITS.map((unit) => unit.id))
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

export function backfillPawSrs(state: AppState): AppState {
  let items = state.srs.items
  for (const { id, key, items: taughtItems } of pawTeaching) {
    const completedAt = pawEvidence(state.progress, key, id)?.completedAt
    if (completedAt == null) continue
    for (const id of taughtItems) {
      if (items[id]) continue
      if (items === state.srs.items) items = { ...items }
      items[id] = newSrsItem(completedAt)
    }
  }
  return items === state.srs.items ? state : { ...state, srs: { ...state.srs, items } }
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
  const base = migrateCloset(resetCurriculum(guarded, now), now)
  const upgraded = migrateN524Paw(base, v13MigrationJson as V13MigrationTable)
  const progress = migrateChatCounter(courseJson as unknown as Course, upgraded.progress)
  const state = backfillPawSrs(
    progress === upgraded.progress ? upgraded : { ...upgraded, progress },
  )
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

function load(): { state: AppState; reset: boolean } {
  try {
    const raw = window.localStorage.getItem(KEY)
    if (!raw) return { state: initialState(), reset: false }
    const rawSaved = { ...initialState(), ...(JSON.parse(raw) as AppState) }
    const saved = ALLOW_PERSISTED_ADMIN ? rawSaved : stripAdminFlags(rawSaved)
    const next = migrate(saved)
    return {
      state: next,
      reset: Boolean(next.user?.settings.resetNotice && !saved.user?.settings?.resetNotice),
    }
  } catch {
    return { state: initialState(), reset: false }
  }
}

const loaded = load()
let state = loaded.state
const listeners = new Set<() => void>()

function save() {
  try {
    const persisted = ALLOW_PERSISTED_ADMIN ? state : stripAdminFlags(state)
    window.localStorage.setItem(KEY, JSON.stringify(persisted))
  } catch {
    // Penyimpanan penuh atau diblokir: aplikasi tetap jalan, hanya tidak tersimpan.
  }
}
// Data lama yang baru di-reset langsung disimpan, supaya versi lamanya tidak tersisa di perangkat.
if (loaded.reset) save()

export const store = {
  getState: () => state,
  setState(update: (current: AppState) => AppState) {
    state = recordFeedMilestones(state, update(state), courseJson as unknown as Course, Date.now())
    save()
    listeners.forEach((listener) => listener())
  },
  replace(next: AppState, { restored = false }: { restored?: boolean } = {}) {
    const prevUid = state.auth.status === 'linked' ? state.auth.uid : null
    const nextUid = next.auth.status === 'linked' ? next.auth.uid : null
    if (
      (state.user !== null && next.user === null) ||
      (prevUid !== null && nextUid !== null && prevUid !== nextUid)
    ) {
      clearDownloadedBukuPaws()
    }
    state = restored
      ? next
      : recordFeedMilestones(state, next, courseJson as unknown as Course, Date.now())
    save()
    listeners.forEach((listener) => listener())
  },
  subscribe(listener: () => void) {
    listeners.add(listener)
    return () => listeners.delete(listener)
  },
}
