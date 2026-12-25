import type { Session, User } from '@supabase/supabase-js'
import { CLOSET_VERSION, mergeClosets, normalizeCloset } from '@/domain/closet'
import { grantEarnedEventSets } from '@/domain/seasonalEvent'
import { isSet } from '@/domain/costume'
import { kanaPassed, mergeKanaProgress } from '@/domain/kanaGate'
import { DEFAULT_MASCOT, isMascot } from '@/domain/mascot'
import { emptyProgress, RESET_BEFORE_VERSION, type ProgressDoc } from '@/domain/progressModel'
import { clampDisplayName } from '@/domain/stateSafety'
import { countersOf, mergeAccountState, type Counters } from '@/domain/syncMerge'
import { markAdminCheckSettled, resetAdminCheck } from '../local/adminCheck'
import { newUser } from '../local/defaults'
import { localeService } from '../local/localeService'
import { completeKanaPreparation } from '../local/progressService'
import { initialState, migrate, store } from '../local/store'
import { accessStore } from '../accessStore'
import { announcementInbox } from '../announcementInbox'
import { eventSwitch } from '../eventSwitch'
import type { AppState, Provider, SrsDoc, UserDoc } from '../types'
import type { SupabaseClient } from './client'
import { reportSyncError } from './errorReport'
import type { Database, Json } from './database'

/** Penanda di perangkat: akun yang tersambung dan apakah ada perubahan yang belum terkirim. */
const META_KEY = 'atum:sync'
/**
 * Jeda kirim sesudah perubahan. Tiap sinkron menarik lalu mengirim (dua permintaan yang tercatat di log Supabase),
 * jadi perubahan kecil ditampung dulu; selesai kegiatan, belanja, lencana, dan pengaturan tetap
 * dikirim cepat. Progres selalu tersimpan di perangkat lebih dulu dan dikirim saat aplikasi ditutup atau dibuka lagi.
 */
const PUSH_DELAY_MS = 1500
const QUIET_PUSH_DELAY_MS = 30_000
/** Jeda minimum antara dua tarikan ulang saat aplikasi kembali dibuka (progres dari perangkat lain). */
const REFRESH_GAP_MS = 120_000
/** Masih ada perubahan yang belum terkirim: tarikan saat aplikasi dibuka lagi tidak menunggu jeda panjang. */
const PENDING_REFRESH_GAP_MS = 10_000
/** Kiriman gagal saat online dicoba lagi 5, 10, 20, lalu 40 detik kemudian; sesudahnya menunggu dibuka lagi. */
const RETRY_BASE_MS = 5000
const MAX_RETRIES = 4

/** Hasil satu sinkron: terkirim (atau sudah sama), gagal jaringan, atau dilewati karena akun berganti. */
type SyncResult = 'sent' | 'failed' | 'skipped'

interface Meta {
  uid: string
  dirty: boolean
  /** Penghitung akun saat sinkron terakhir yang berhasil, untuk menjumlah XP dari dua perangkat. */
  base?: Counters
}

const UNSAFE_CLOSET_KEYS = new Set(['__proto__', 'constructor', 'prototype'])

interface UnknownCloset {
  owned: Record<string, Record<string, unknown>>
  wear?: string
}

/**
 * Menyimpan entri `owned`/`wear` yang belum dikenal katalog build ini (mis. set dari rilis lebih baru)
 * agar sinkron dari tab lama tidak menghapus pembelian yang sudah dibayar. Hanya berlaku untuk lemari
 * versi sekarang ke atas; migrasi lemari lama (`migrated < CLOSET_VERSION`) tetap berjalan seperti biasa.
 */
function extractUnknownCloset(raw: unknown, allowAnyWear: boolean): UnknownCloset | undefined {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return undefined
  const doc = raw as Record<string, unknown>
  if (typeof doc.migrated !== 'number' || doc.migrated < CLOSET_VERSION) return undefined
  const owned: Record<string, Record<string, unknown>> = {}
  if (doc.owned && typeof doc.owned === 'object' && !Array.isArray(doc.owned)) {
    for (const [id, value] of Object.entries(doc.owned as Record<string, unknown>)) {
      if (
        !isSet(id) &&
        !UNSAFE_CLOSET_KEYS.has(id) &&
        value &&
        typeof value === 'object' &&
        !Array.isArray(value)
      ) {
        owned[id] = value as Record<string, unknown>
      }
    }
  }
  const wear =
    typeof doc.wear === 'string' &&
    !isSet(doc.wear) &&
    !UNSAFE_CLOSET_KEYS.has(doc.wear) &&
    (Object.hasOwn(owned, doc.wear) || allowAnyWear)
      ? doc.wear
      : undefined
  return Object.keys(owned).length > 0 || wear ? { owned, ...(wear ? { wear } : {}) } : undefined
}

interface Remote {
  user: UserDoc
  progress: ProgressDoc
  srs: SrsDoc
  /** Entri kostum dari katalog yang lebih baru yang dibuang `normalizeCloset` agar tidak terhapus saat push balik. */
  unknownCloset?: UnknownCloset
  /** Isi kolom yang dikirim aplikasi, apa adanya dari server, untuk tahu apakah perlu dikirim ulang. */
  sent: string
}

type Rows = ReturnType<typeof rowsOf>

type TableRow<Name extends keyof Database['public']['Tables']> =
  Database['public']['Tables'][Name]['Row']

/** Isi akun apa adanya dari server: jawaban `sync_pull`, atau tiga tabel yang dibaca satu per satu. */
interface Snapshot {
  admin: boolean
  profile: TableRow<'profiles'> | null
  progress: TableRow<'progress'> | null
  srs: TableRow<'srs'> | null
}

/** Fungsi sinkron belum ada di server (migrasinya belum dijalankan): PostgREST tidak menemukannya. */
const missingFunction = (error: { code?: string } | null) => error?.code === 'PGRST202'

/** JSON dengan kunci berurutan: kolom jsonb di server tidak menyimpan urutan kunci. */
function stable(value: unknown): string {
  if (Array.isArray(value)) return `[${value.map(stable).join(',')}]`
  if (value && typeof value === 'object')
    return `{${Object.keys(value)
      .filter((key) => (value as Record<string, unknown>)[key] !== undefined)
      .sort()
      .map((key) => `${JSON.stringify(key)}:${stable((value as Record<string, unknown>)[key])}`)
      .join(',')}}`
  return JSON.stringify(value ?? null)
}

/** Kolom yang dibandingkan: semua yang dikirim kecuali waktu dibuat (formatnya berubah di server). */
function sentOf(rows: { profile: object; progress: object; srs: object }) {
  const { created_at: _created, ...profile } = rows.profile as Record<string, unknown>
  void _created
  return stable({ profile, progress: rows.progress, srs: rows.srs })
}

function pick<T extends object>(row: T | null, keys: readonly string[]) {
  if (!row) return null
  return Object.fromEntries(keys.map((key) => [key, (row as Record<string, unknown>)[key]]))
}

let memoryMeta: Meta | null = null
let usingMemoryMeta = false

function readMeta(): Meta | null {
  if (usingMemoryMeta) return memoryMeta
  try {
    const raw = window.localStorage.getItem(META_KEY)
    if (!raw) return null
    const parsed: unknown = JSON.parse(raw)
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) return null
    const candidate = parsed as Partial<Meta>
    if (typeof candidate.uid !== 'string' || typeof candidate.dirty !== 'boolean') return null
    return candidate as Meta
  } catch {
    return memoryMeta
  }
}

/** Abaikan tulisan housekeeping otomatis saat boot agar tidak dianggap edit preferensi pengguna. */
function withoutBootHousekeeping(state: AppState): unknown {
  if (!state.user) return state
  const { feedbackAsk: _fa, ...settings } = state.user.settings
  void _fa
  const closet = state.user.closet
    ? (() => {
        const { shopNudged: _sn, ...rest } = state.user.closet
        void _sn
        return rest
      })()
    : state.user.closet
  return { ...state, user: { ...state.user, settings, closet } }
}

function writeMeta(meta: Meta | null) {
  memoryMeta = meta
  try {
    if (meta) window.localStorage.setItem(META_KEY, JSON.stringify(meta))
    else window.localStorage.removeItem(META_KEY)
    usingMemoryMeta = false
  } catch {
    // Penyimpanan penuh atau diblokir: simpan di memori selama halaman terbuka.
    usingMemoryMeta = true
  }
}

const baseOf = (meta: Meta | null, uid: string) => (meta?.uid === uid ? meta.base : undefined)

/** Tanda tampilan di lemari (kartu pemberitahuan dibaca, ikon Toko memantul atau dibuka) bukan isi lemari. */
const CLOSET_FLAGS = new Set(['seen', 'shopNudged', 'shopSeen'])

/** Isi lemari berubah (barang, pakaian, koban, klaim), bukan hanya tanda tampilannya. */
function closetChanged(a: UserDoc['closet'], b: UserDoc['closet']): boolean {
  if (a === b) return false
  if (!a || !b) return true
  const keys = new Set([...Object.keys(a), ...Object.keys(b)])
  for (const key of keys) {
    if (CLOSET_FLAGS.has(key)) continue
    if (a[key as keyof typeof a] !== b[key as keyof typeof b]) return true
  }
  return false
}

/** Selesai kegiatan (XP, lencana), belanja atau ganti kostum, pengaturan, dan onboarding dikirim tanpa menunggu lama. */
function importantChange(before: AppState, after: AppState): boolean {
  const a = before.user
  const b = after.user
  if (!a || !b) return a !== b
  return (
    a.stats !== b.stats ||
    a.badges !== b.badges ||
    closetChanged(a.closet, b.closet) ||
    a.settings !== b.settings ||
    a.onboarding !== b.onboarding ||
    a.displayName !== b.displayName ||
    a.mascot !== b.mascot
  )
}

function markDirty(uid: string) {
  const meta = readMeta()
  writeMeta({ uid, dirty: true, ...(meta?.uid === uid && meta.base ? { base: meta.base } : {}) })
}

/**
 * Mencatat penghitung akun yang sudah ada di perangkat ini (nilai dasar): sesudah digabung, penghitung akun yang
 * ditarik; sesudah terkirim, penghitung yang dikirim. Selisih perangkat dengan nilai ini adalah tambahan yang
 * belum terkirim.
 */
function markBase(uid: string, account: AppState, dirty: boolean) {
  const base = countersOf(account)
  writeMeta({ uid, dirty, ...(base ? { base } : {}) })
}

const json = (value: unknown) => value as Json
const fromJson = <T>(value: Json | null) => value as unknown as T

// Use the existing placement JSON so kana can sync without a database migration.
type PlacementRow = Partial<NonNullable<ProgressDoc['placement']>> & Pick<ProgressDoc, 'kana'>

function placementFromRow(value: Json | null): Pick<ProgressDoc, 'placement' | 'kana'> {
  const row = fromJson<PlacementRow | null>(value)
  const placement =
    typeof row?.result === 'string' && typeof row.takenAt === 'number'
      ? { result: row.result, takenAt: row.takenAt }
      : null
  return row?.kana ? { placement, kana: row.kana } : { placement }
}

function account(user: User, name?: string) {
  const meta = user.user_metadata as Record<string, unknown>
  const provider: Provider = user.app_metadata.provider === 'google' ? 'google' : 'email'
  const candidate = name ?? meta.full_name ?? meta.name
  const clamped = typeof candidate === 'string' ? clampDisplayName(candidate) : ''
  return {
    provider,
    email: user.email ?? null,
    name: clamped || null,
  }
}

/** Akun yang baru dibuat di perangkat lain tanpa sempat belajar dianggap kosong. */
function isBlank(remote: Remote) {
  return (
    !remote.user.onboarding &&
    Object.keys(remote.progress.lessons).length === 0 &&
    Object.keys(remote.srs.items).length === 0
  )
}

/** Akun berisi data kurikulum lama (sebelum rilis N5) sementara perangkat milik akun ini sudah versi sekarang. */
function olderCurriculum(remote: Remote, local: AppState, uid = local.auth.uid) {
  return (
    (remote.user.contentVersion ?? 1) < RESET_BEFORE_VERSION &&
    local.auth.uid === uid &&
    (local.user?.contentVersion ?? 1) >= RESET_BEFORE_VERSION
  )
}

/**
 * Token yang baru dibuat kadang ditolak sesaat oleh salah satu server data (PGRST303, jamnya sedikit berbeda),
 * jadi permintaan pertama setelah masuk dicoba lagi sebentar sebelum dianggap gagal.
 */
async function retried<T>(task: () => Promise<T>, attempts = 3): Promise<T> {
  for (let attempt = 1; ; attempt += 1) {
    try {
      return await task()
    } catch (error) {
      if (attempt >= attempts || !navigator.onLine) throw error
      await new Promise((resolve) => window.setTimeout(resolve, 600 * attempt))
    }
  }
}

function rowsOf(uid: string, state: AppState, unknownCloset?: UnknownCloset) {
  const { progress, srs } = state
  const user = state.user!
  const closet =
    unknownCloset && user.closet && user.closet.migrated >= CLOSET_VERSION
      ? {
          ...user.closet,
          owned: { ...unknownCloset.owned, ...user.closet.owned },
          ...(!user.closet.wear && unknownCloset.wear ? { wear: unknownCloset.wear } : {}),
        }
      : (user.closet ?? {})
  return {
    profile: {
      id: uid,
      display_name: user.displayName ? clampDisplayName(user.displayName) : user.displayName,
      provider: user.provider,
      content_version: user.contentVersion,
      mascot: user.mascot ?? DEFAULT_MASCOT,
      costume: null,
      closet: json(closet),
      onboarding: json(user.onboarding),
      settings: json(user.settings),
      stats: json(user.stats),
      history: json(user.history),
      badges: json(user.badges),
    },
    progress: {
      user_id: uid,
      lessons: json(progress.lessons),
      units: json(progress.units),
      placement: json(
        progress.kana ? { ...progress.placement, kana: progress.kana } : progress.placement,
      ),
      guest_lesson_used: progress.guestLessonUsed,
      last_accuracy: progress.lastAccuracy ?? null,
    },
    srs: {
      user_id: uid,
      items: json(srs.items),
      words: json(srs.words ?? {}),
      kanji: json(srs.kanji ?? {}),
    },
  }
}

/** Bahasa perangkat dicatat di akun yang belum punya, supaya perangkat berikutnya langsung memakainya. */
function withLocale(state: AppState): AppState {
  const chosen = localeService.chosen()
  if (!state.user || state.user.settings.locale || !chosen) return state
  return {
    ...state,
    user: { ...state.user, settings: { ...state.user.settings, locale: chosen } },
  }
}

const PROFILE_KEYS = [
  'id',
  'display_name',
  'provider',
  'content_version',
  'mascot',
  'costume',
  'closet',
  'onboarding',
  'settings',
  'stats',
  'history',
  'badges',
] as const
const PROGRESS_KEYS = [
  'user_id',
  'lessons',
  'units',
  'placement',
  'guest_lesson_used',
  'last_accuracy',
] as const
const SRS_KEYS = ['user_id', 'items', 'words', 'kanji'] as const

export function createSync(supabase: SupabaseClient) {
  let connectedUid: string | null = null
  let adminVerifiedUid: string | null = null
  let connecting: Promise<void> | null = null
  let connectingUid: string | null = null
  // Salinan akun yang tergantikan preset demo saat `pull()` awal masih berjalan (belum `connectedUid`).
  let displaced: { uid: string; state: AppState } | null = null
  const takeDisplaced = (uid: string) => {
    const match = displaced?.uid === uid ? displaced.state : null
    displaced = null
    return match
  }
  // Naik setiap kali akun yang disambungkan berganti: sambungan atau sinkron akun lama yang masih berjalan berhenti
  // tanpa menerapkan atau mengirim apa pun (keputusan 3 Desember 2026, ganti akun tanpa keluar).
  let epoch = 0
  // Akun yang baru diputus `handover`: masuk lagi ke akun yang sama dari data demo tetap dikenali sebagai demo.
  let handedOver: string | null = null
  let timer: number | undefined
  let applying = false
  let syncing: Promise<void> | null = null
  let again = false
  let lastSync = 0
  /** Ada perubahan penting yang belum terkirim: kiriman berikutnya tidak menunggu jeda panjang. */
  let urgent = false
  /** Waktu perubahan pertama yang belum terkirim; kiriman tidak mundur lebih dari jeda panjang sejak itu. */
  let pendingSince: number | null = null
  /** Jumlah percobaan ulang beruntun sesudah kiriman gagal. */
  let retries = 0
  /** Server belum punya `sync_pull` dan `sync_push`: selama halaman ini terbuka, tabelnya dipakai langsung. */
  let tablesOnly = false

  /** Pemilik sesi Supabase yang sedang aktif; baris akun lain tidak boleh ditarik atau dikirim dengan token ini. */
  async function sessionUid(): Promise<string | null> {
    const { data } = await supabase.auth.getSession()
    return data.session?.user.id ?? null
  }

  async function ownSession(uid: string) {
    if ((await sessionUid()) !== uid) throw new Error('session-changed')
  }

  /** Seluruh isi akun dalam satu permintaan, atau null kalau servernya belum punya fungsinya. */
  async function fetchSnapshot(uid: string): Promise<Snapshot | null> {
    if (tablesOnly) return null
    const { data, error } = await supabase.rpc('sync_pull', { p_uid: uid })
    if (missingFunction(error)) {
      tablesOnly = true
      return null
    }
    if (error) throw error
    const { announcement, access, eventPaused, ...snapshot } = data as unknown as Snapshot & {
      announcement?: unknown
      access?: unknown
      eventPaused?: unknown
    }
    announcementInbox.put(uid, announcement)
    accessStore.put(uid, access)
    eventSwitch.put(uid, eventPaused)
    return snapshot
  }

  async function fetchTables(uid: string): Promise<Omit<Snapshot, 'admin'>> {
    const [profile, progress, srs] = await Promise.all([
      supabase.from('profiles').select('*').eq('id', uid).maybeSingle(),
      supabase.from('progress').select('*').eq('user_id', uid).maybeSingle(),
      supabase.from('srs').select('*').eq('user_id', uid).maybeSingle(),
    ])
    const error = profile.error ?? progress.error ?? srs.error
    if (error) throw error
    return { profile: profile.data, progress: progress.data, srs: srs.data }
  }

  /** `ready`: isi akun yang sudah ikut datang bersama peran admin, jadi tidak diminta lagi. */
  async function pull(
    uid: string,
    allowAnyWear = false,
    ready: Snapshot | null = null,
  ): Promise<Remote | null> {
    // Dengan token akun lain RLS mengembalikan hasil kosong, yang bisa disangka akun baru.
    await ownSession(uid)
    const {
      profile: row,
      progress,
      srs,
    } = ready ?? (await fetchSnapshot(uid)) ?? (await fetchTables(uid))
    if (!row) return null
    const sent = stable({
      profile: pick(row, PROFILE_KEYS),
      progress: pick(progress, PROGRESS_KEYS),
      srs: pick(srs, SRS_KEYS),
    })
    const parsed = Date.parse(row.created_at)
    const base = newUser(Number.isFinite(parsed) ? parsed : Date.now())
    const onboarding = fromJson<UserDoc['onboarding']>(row.onboarding)
    const settings = { ...base.settings, ...fromJson<Partial<UserDoc['settings']>>(row.settings) }
    const unknownCloset = extractUnknownCloset(row.closet, allowAnyWear)
    return {
      user: {
        ...base,
        displayName: row.display_name,
        provider: row.provider === 'google' || row.provider === 'email' ? row.provider : null,
        contentVersion: row.content_version,
        onboarding,
        // Kolom maskot selalu terisi; sebelum onboarding selesai pengguna dianggap belum mengadopsi, kecuali
        // kucingnya dibawa dari sebelum reset rilis N5 (`adopted`).
        mascot:
          onboarding || settings.adopted
            ? isMascot(row.mascot)
              ? row.mascot
              : DEFAULT_MASCOT
            : undefined,
        // Kolom kosong (`{}`) berarti akun ini belum dimigrasi dari sistem keping: migrate() yang mengisinya.
        closet: normalizeCloset(row.closet, allowAnyWear),
        settings,
        stats: {
          ...base.stats,
          ...fromJson<Partial<UserDoc['stats']>>(row.stats),
        },
        history: fromJson<UserDoc['history']>(row.history) ?? {},
        badges: fromJson<UserDoc['badges']>(row.badges) ?? {},
      },
      progress: progress
        ? {
            lessons: fromJson<ProgressDoc['lessons']>(progress.lessons) ?? {},
            units: fromJson<ProgressDoc['units']>(progress.units) ?? {},
            ...placementFromRow(progress.placement),
            guestLessonUsed: Boolean(progress.guest_lesson_used),
            lastAccuracy: progress.last_accuracy ?? undefined,
          }
        : emptyProgress(),
      srs: {
        items: fromJson<SrsDoc['items']>(srs?.items ?? {}) ?? {},
        words: fromJson<NonNullable<SrsDoc['words']>>(srs?.words ?? {}) ?? {},
        kanji: fromJson<NonNullable<SrsDoc['kanji']>>(srs?.kanji ?? {}) ?? {},
      },
      ...(unknownCloset ? { unknownCloset } : {}),
      sent,
    }
  }

  /**
   * Peran admin dari tabel admins (pengguna biasa hanya bisa melihat barisnya sendiri), beserta isi akunnya kalau
   * server mengirim keduanya sekaligus.
   */
  async function readRole(uid: string): Promise<{ admin: boolean; snapshot: Snapshot | null }> {
    await ownSession(uid)
    const snapshot = await fetchSnapshot(uid)
    if (snapshot) return { admin: snapshot.admin, snapshot }
    const { data, error } = await supabase
      .from('admins')
      .select('user_id')
      .eq('user_id', uid)
      .maybeSingle()
    if (error) throw error
    return { admin: data !== null, snapshot: null }
  }

  async function push(rows: Rows) {
    await ownSession(rows.profile.id)
    if (!tablesOnly) {
      const { error } = await supabase.rpc('sync_push', {
        p_profile: json(rows.profile),
        p_progress: json(rows.progress),
        p_srs: json(rows.srs),
      })
      if (!error) return
      if (!missingFunction(error)) throw error
      tablesOnly = true
    }
    const results = await Promise.all([
      supabase.from('profiles').upsert(rows.profile),
      supabase.from('progress').upsert(rows.progress),
      supabase.from('srs').upsert(rows.srs),
    ])
    const failed = results.find((result) => result.error)
    if (failed?.error) throw failed.error
  }

  /** Progres akun sebagai keadaan aplikasi di perangkat ini (dimigrasi seperti data lokal). */
  function remoteState(
    remote: Remote,
    local: AppState,
    auth: AppState['auth'],
    info: ReturnType<typeof account>,
  ) {
    return migrate({
      ...initialState(),
      demo: { homeStatus: local.demo.homeStatus },
      progress: remote.progress,
      srs: remote.srs,
      auth,
      user: {
        ...remote.user,
        provider: remote.user.provider ?? info.provider,
        email: info.email ?? remote.user.email,
        displayName: remote.user.displayName ?? info.name,
      },
    } as AppState)
  }

  /**
   * Gabung dengan akun lalu kirim: progres akun ditarik dulu dan digabung per entri dengan isi perangkat, jadi
   * perangkat ini tidak pernah menimpa progres yang dibuat di perangkat lain. Data demo tidak ikut: selama data
   * demo dipakai, isi perangkat bukan milik akun (`auth.uid` kosong) dan tidak dikirim maupun ditimpa.
   */
  async function syncOnce(): Promise<SyncResult> {
    window.clearTimeout(timer)
    const uid = connectedUid
    const mine = epoch
    if (!uid || store.getState().auth.uid !== uid) return 'skipped'
    let ready: Snapshot | null = null
    if (adminVerifiedUid !== uid) {
      try {
        const role = await readRole(uid)
        const verifiedAdmin = role.admin
        ready = role.snapshot
        const current = store.getState()
        if (mine !== epoch || connectedUid !== uid || current.auth.uid !== uid) return 'skipped'
        adminVerifiedUid = uid
        if (current.auth.admin !== verifiedAdmin) {
          apply({ ...current, auth: { ...current.auth, admin: verifiedAdmin } })
        }
        markAdminCheckSettled(uid)
      } catch (err) {
        reportSyncError(err)
        return 'failed' // Belum bisa verifikasi peran admin (mis. baru pulih offline): tunda agar kostum admin tidak terhapus.
      }
    }
    let remote: Remote | null
    try {
      remote = await pull(uid, store.getState().auth.admin === true, ready)
    } catch (err) {
      reportSyncError(err)
      return 'failed' // Offline atau gagal jaringan: tetap ditandai belum terkirim.
    }
    const local = store.getState()
    if (mine !== epoch || connectedUid !== uid || local.auth.uid !== uid || !local.user)
      return 'skipped'
    const meta = readMeta()
    const dirty = meta?.uid === uid && meta.dirty
    let next = local
    const usable = remote && !isBlank(remote) && !olderCurriculum(remote, local) ? remote : null
    if (usable) {
      const info = { provider: local.auth.provider ?? 'email', email: local.user.email, name: null }
      const theirs = remoteState(usable, local, local.auth, info)
      const merged = mergeAccountState(local, theirs, {
        preferMine: dirty,
        base: baseOf(meta, uid),
      })
      next = { ...merged, auth: local.auth, demo: local.demo }
      if (stable(next) !== stable(local)) {
        apply(next)
        markBase(uid, theirs, true)
      } else {
        // Isi sama: tetap pakai objek perangkat, supaya selesai kirim tidak dikira ada perubahan baru.
        next = local
      }
    }
    const rows = rowsOf(uid, next, usable?.unknownCloset)
    lastSync = Date.now()
    if (!remote || sentOf(rows) !== remote.sent) {
      try {
        await push(rows)
      } catch (err) {
        reportSyncError(err)
        return 'failed'
      }
    }
    if (mine !== epoch || connectedUid !== uid) return 'skipped'
    const changedSince = store.getState() !== next
    markBase(uid, next, changedSince)
    retries = 0
    // Perubahan selama sinkron ini sudah punya jadwal kirim sendiri; tandanya tetap sampai terkirim.
    if (!changedSince) {
      urgent = false
      pendingSince = null
    }
    return 'sent'
  }

  /**
   * Kiriman gagal saat online dicoba lagi dengan jeda yang memanjang, tanpa menunggu jeda tarik ulang. Saat offline
   * tidak ada percobaan: kembali online (`online`) yang memicu kiriman.
   */
  function scheduleRetry() {
    if (!connectedUid || retries >= MAX_RETRIES || navigator.onLine === false) return
    const delay = RETRY_BASE_MS * 2 ** retries
    retries += 1
    window.clearTimeout(timer)
    timer = window.setTimeout(() => void flush(), delay)
  }

  /** Lupakan jadwal dan tanda kiriman akun yang diputus, supaya tidak terbawa ke akun berikutnya. */
  function resetSchedule() {
    window.clearTimeout(timer)
    urgent = false
    pendingSince = null
    retries = 0
  }

  /** Satu sinkron berjalan sekaligus; permintaan selama berjalan diulang sekali sesudahnya. */
  function flush(): Promise<void> {
    if (syncing) {
      again = true
      return syncing
    }
    syncing = (async () => {
      try {
        if (connecting) await connecting.catch(() => undefined)
        let result: SyncResult
        do {
          again = false
          result = await syncOnce()
        } while (again)
        if (result === 'failed') scheduleRetry()
      } finally {
        syncing = null
      }
    })()
    return syncing
  }

  /**
   * Aplikasi kembali dibuka (tab, PWA dari latar belakang): tarik progres dari perangkat lain. `focus`,
   * `visibilitychange`, dan `pageshow` datang hampir bersamaan, jadi waktunya dicatat sebelum menarik dan pemicu
   * selama sinkron berjalan diabaikan. Perubahan yang belum terkirim cukup menunggu jeda pendek.
   */
  function refresh() {
    if (document.visibilityState !== 'visible' || syncing) return
    const meta = readMeta()
    const pending = !!connectedUid && meta?.uid === connectedUid && meta.dirty
    if (Date.now() - lastSync < (pending ? PENDING_REFRESH_GAP_MS : REFRESH_GAP_MS)) return
    lastSync = Date.now()
    void flush()
  }

  function apply(next: AppState) {
    applying = true
    try {
      store.replace(next)
    } finally {
      applying = false
    }
  }

  /** Salinan akun terakhir di perangkat (sebelum diganti preset demo) digabung dengan akun lalu dikirim. */
  async function saveSnapshot(uid: string, snapshot: AppState) {
    try {
      const remote = await pull(uid, snapshot.auth.admin === true)
      let next = snapshot
      const usable =
        remote && !isBlank(remote) && !olderCurriculum(remote, snapshot) ? remote : null
      if (usable && snapshot.user) {
        const info = {
          provider: snapshot.auth.provider ?? 'email',
          email: snapshot.user.email,
          name: null,
        }
        next = mergeAccountState(snapshot, remoteState(usable, snapshot, snapshot.auth, info), {
          preferMine: true,
          base: baseOf(readMeta(), uid),
        })
      }
      if (next.user) await push(rowsOf(uid, next, usable?.unknownCloset))
      if (readMeta()?.uid === uid) markBase(uid, next, false)
    } catch (err) {
      reportSyncError(err)
      // Tetap ditandai belum terkirim, tapi isinya sudah tidak ada di perangkat.
    }
  }

  let previous = store.getState()
  store.subscribe(() => {
    const before = previous
    previous = store.getState()
    if (applying) return
    if (!connectedUid) {
      if (
        connectingUid &&
        before.auth.uid === connectingUid &&
        previous.auth.uid !== connectingUid &&
        previous.demo.preset === true
      ) {
        displaced = { uid: connectingUid, state: before }
      }
      return
    }
    if (store.getState().auth.uid !== connectedUid) {
      // Data akun diganti (preset demo admin): perubahan yang belum terkirim dikirim dari salinan terakhirnya.
      if (before.auth.uid === connectedUid && readMeta()?.dirty) {
        window.clearTimeout(timer)
        void saveSnapshot(connectedUid, before)
      }
      return
    }
    markDirty(connectedUid)
    window.clearTimeout(timer)
    // Perubahan kecil sesudah perubahan penting tidak memundurkan kiriman yang penting, dan perubahan kecil beruntun
    // tidak memundurkan kiriman lebih dari jeda panjang sejak perubahan pertama yang belum terkirim.
    if (importantChange(before, previous)) urgent = true
    const now = Date.now()
    pendingSince ??= now
    const latest = Math.max(0, pendingSince + QUIET_PUSH_DELAY_MS - now)
    const delay = Math.min(urgent ? PUSH_DELAY_MS : QUIET_PUSH_DELAY_MS, latest)
    timer = window.setTimeout(() => void flush(), delay)
  })
  window.addEventListener('online', () => void flush())
  window.addEventListener('focus', refresh)
  window.addEventListener('pageshow', refresh)
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'hidden') {
      if (readMeta()?.dirty) void flush()
    } else refresh()
  })

  /**
   * Menyambungkan perangkat ke akun. Progres akun selalu ditarik dulu. Kalau isi perangkat ini milik akun yang
   * sama, keduanya digabung per entri (pilihan di perangkat didahulukan kalau ada perubahan yang belum terkirim),
   * lalu gabungannya dikirim kalau berbeda dari akun. Akun yang masih kosong mengambil progres di perangkat
   * (misalnya progres tamu), jadi tidak ada yang hilang saat baru membuat akun.
   */
  async function run(session: Session, mine: number, name?: string) {
    const uid = session.user.id
    const stale = () => mine !== epoch
    const info = account(session.user, name)
    let initialLocal = store.getState()
    displaced = null
    let isAdminUser = false
    let adminVerified = false
    let remote: Remote | null
    try {
      const role = await retried(() => readRole(uid))
      isAdminUser = role.admin
      adminVerified = true
      if (stale()) return
      // Terapkan `auth.admin` segera setelah `readRole` pulang (tanpa menunggu `pull`) agar peta/rute
      // admin tidak menunggu seluruh tarikan data atau kedip ke Fukuoka saat start dingin.
      const current = store.getState()
      if (
        current.auth.status === 'linked' &&
        current.auth.uid === uid &&
        current.auth.admin !== isAdminUser
      ) {
        apply({ ...current, auth: { ...current.auth, admin: isAdminUser } })
        if (current === initialLocal) initialLocal = store.getState()
      }
      markAdminCheckSettled(uid)
      remote = await retried(() => pull(uid, isAdminUser, role.snapshot))
    } catch (error) {
      if (stale()) return
      markAdminCheckSettled(uid)
      const switched = takeDisplaced(uid)
      const meta = readMeta()
      if (switched && store.getState().demo.preset === true && store.getState().auth.uid !== uid) {
        connectedUid = uid
        adminVerifiedUid = adminVerified ? uid : null
        if ((meta?.uid === uid && meta.dirty) || switched !== initialLocal) {
          const snapshot =
            adminVerified && switched.auth.admin !== isAdminUser
              ? { ...switched, auth: { ...switched.auth, admin: isAdminUser } }
              : switched
          void saveSnapshot(uid, snapshot)
        }
        return
      }
      // Offline tapi perangkat ini memang milik akun ini: lanjut dengan data di perangkat (tetap fail-closed di UI).
      if (store.getState().auth.uid !== uid) throw error
      connectedUid = uid
      adminVerifiedUid = adminVerified ? uid : null
      return
    }
    const auth = { status: 'linked', provider: info.provider, uid, admin: isAdminUser } as const
    if (stale()) return
    const switched = takeDisplaced(uid)
    // Baca ulang state lokal sesudah await agar perubahan pengguna selama hidrasi lambat tidak tertimpa.
    const local = store.getState()
    const meta = readMeta()
    // Admin berpindah ke preset demo selagi `pull()` awal masih berjalan: cadangkan progres akun tanpa menimpa demo.
    if (switched && local.demo.preset === true && local.auth.uid !== uid) {
      adminVerifiedUid = uid
      connectedUid = uid
      lastSync = Date.now()
      if ((meta?.uid === uid && meta.dirty) || switched !== initialLocal) {
        await saveSnapshot(
          uid,
          switched.auth.admin === isAdminUser ? switched : { ...switched, auth },
        )
      }
      return
    }
    // Tab ini masih tersambung ke akun ini tapi datanya sudah diganti (preset demo): itu bukan progres tamu.
    // Data akun lain di perangkat ini (masuk akun B tanpa keluar dari A) juga tidak pernah dibawa ke akun ini.
    const foreign = local.auth.status === 'linked' && !!local.auth.uid && local.auth.uid !== uid
    const demo =
      local.demo.admin === true ||
      local.demo.preset === true ||
      foreign ||
      (local.auth.uid !== uid && (connectedUid === uid || handedOver === uid))
    const own = local.auth.uid === uid && !demo
    const editedDuringConnect =
      local !== initialLocal &&
      stable(withoutBootHousekeeping(local)) !== stable(withoutBootHousekeeping(initialLocal))
    const unsent = own && ((meta?.uid === uid && meta.dirty) || editedDuringConnect)
    adminVerifiedUid = uid
    // Perangkat lama (aplikasi sebelum rilis N5) bisa mengirim data versi lama ke akun setelah perangkat ini sudah
    // memakai versi sekarang. Data akun itu tidak boleh me-reset progres versi sekarang di perangkat ini: progres
    // lokal dipertahankan dan dikirim balik.
    const usable =
      remote && !isBlank(remote) && !olderCurriculum(remote, local, uid) ? remote : null
    let next: AppState
    let theirs: AppState | null = null
    if (usable) {
      theirs = remoteState(usable, local, auth, info)
      if (own) {
        const mine = migrate({ ...local, auth })
        const merged = mergeAccountState(mine, theirs, {
          preferMine: unsent,
          base: baseOf(meta, uid),
        })
        next = { ...merged, auth, demo: { homeStatus: local.demo.homeStatus } }
      } else {
        // Tamu yang masuk ke akun lama membawa lemarinya: saldo terbesar dan klaim digabung (Ekonomi Koban 5.2).
        const guestCloset =
          local.auth.status === 'guest' && !demo ? migrate(local).user?.closet : undefined
        const accountCloset = theirs.user?.closet
        const mixed =
          guestCloset && accountCloset
            ? grantEarnedEventSets(mergeClosets(accountCloset, guestCloset), Date.now())
            : null
        next =
          mixed && theirs.user ? { ...theirs, user: { ...theirs.user, closet: mixed } } : theirs
        const guestKana = local.auth.status === 'guest' && !demo ? local.progress.kana : undefined
        const kana = mergeKanaProgress(next.progress.kana, guestKana)
        if (JSON.stringify(kana) !== JSON.stringify(next.progress.kana)) {
          next = { ...next, progress: { ...next.progress, kana } }
          if (kanaPassed(kana)) next = completeKanaPreparation(next, Date.now())
        }
      }
      if (!own) localeService.follow(theirs.user?.settings.locale)
      // Downloaded achievements are history, not milestones just earned on this device.
      apply(withLocale(next))
    } else {
      // Data demo tidak pernah dikirim ke akun: akun kosong mulai dari awal.
      const mine = demo
        ? { ...initialState(), demo: { homeStatus: 'normal' as const } }
        : migrate(local)
      const user = mine.user ?? newUser(Date.now())
      next = migrate({
        ...mine,
        auth,
        user: {
          ...user,
          provider: info.provider,
          email: info.email,
          displayName: user.displayName ?? info.name,
        },
      })
      apply(withLocale(next))
    }
    next = store.getState()
    connectedUid = uid
    lastSync = Date.now()
    if (stale()) return
    // Progres akun dari kurikulum lama di-reset, lemarinya dimigrasi, atau ada progres dari perangkat ini:
    // kirim supaya akun ikut berganti.
    const rows = rowsOf(uid, next, usable?.unknownCloset)
    if (usable && sentOf(rows) === usable.sent) {
      markBase(uid, next, false)
      return
    }
    if (theirs) markBase(uid, theirs, true)
    else writeMeta({ uid, dirty: true })
    try {
      await push(rows)
      if (!stale()) markBase(uid, next, store.getState() !== next)
    } catch {
      // Tetap ditandai belum terkirim; dicoba lagi sebentar kemudian, saat online, atau saat aplikasi dibuka lagi.
      if (!stale()) scheduleRetry()
    }
  }

  return {
    /**
     * `signIn`: pengguna baru saja masuk sendiri. Kalau perangkat sedang memakai data lain (misalnya admin di data
     * demo), akunnya disambungkan ulang walaupun sesinya sama, supaya progres akun kembali.
     */
    connect(session: Session, name?: string, signIn = false): Promise<void> {
      const uid = session.user.id
      if (connectedUid === uid && (!signIn || store.getState().auth.uid === uid))
        return Promise.resolve()
      if (connecting && connectingUid === uid) return connecting
      // Akun lain sedang disambungkan (sesi lama yang dipulihkan saat halaman dibuka): sambungan itu dibatalkan,
      // lalu akun ini disambungkan sesudahnya, tidak menumpang janji milik akun lain.
      epoch += 1
      const mine = epoch
      const before = connecting?.catch(() => undefined) ?? Promise.resolve()
      connectingUid = uid
      const current: Promise<void> = before
        .then(() => run(session, mine, name))
        .finally(() => {
          if (connecting === current) {
            connecting = null
            connectingUid = null
          }
        })
      connecting = current
      return current
    },
    /**
     * Sebelum masuk dengan akun lain tanpa keluar: tunggu sambungan yang berjalan, kirim perubahan akun lama selagi
     * tokennya masih berlaku, lalu putuskan akun lama supaya tidak ada tarikan atau kiriman lagi atas namanya.
     */
    async handover() {
      if (connecting) await connecting.catch(() => undefined)
      if (connectedUid && (await sessionUid()) === connectedUid) await flush()
      resetSchedule()
      epoch += 1
      handedOver = connectedUid
      connectedUid = null
      adminVerifiedUid = null
      displaced = null
      resetAdminCheck()
    },
    flush,
    disconnect() {
      resetSchedule()
      epoch += 1
      connectedUid = null
      adminVerifiedUid = null
      displaced = null
      resetAdminCheck()
      writeMeta(null)
    },
  }
}
