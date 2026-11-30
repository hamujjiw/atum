import type { Session, User } from '@supabase/supabase-js'
import { mergeClosets, normalizeCloset } from '@/domain/closet'
import { kanaPassed, mergeKanaProgress } from '@/domain/kanaGate'
import { DEFAULT_MASCOT, isMascot } from '@/domain/mascot'
import { emptyProgress, RESET_BEFORE_VERSION, type ProgressDoc } from '@/domain/progressModel'
import { newUser } from '../local/defaults'
import { completeKanaPreparation } from '../local/progressService'
import { initialState, migrate, store } from '../local/store'
import type { AppState, Provider, SrsDoc, UserDoc } from '../types'
import type { SupabaseClient } from './client'
import type { Json } from './database'

/** Penanda di perangkat: akun yang tersambung dan apakah ada perubahan yang belum terkirim. */
const META_KEY = 'atum:sync'
const PUSH_DELAY_MS = 1500

interface Meta {
  uid: string
  dirty: boolean
}

interface Remote {
  user: UserDoc
  progress: ProgressDoc
  srs: SrsDoc
}

function readMeta(): Meta | null {
  try {
    const raw = window.localStorage.getItem(META_KEY)
    return raw ? (JSON.parse(raw) as Meta) : null
  } catch {
    return null
  }
}

function writeMeta(meta: Meta | null) {
  try {
    if (meta) window.localStorage.setItem(META_KEY, JSON.stringify(meta))
    else window.localStorage.removeItem(META_KEY)
  } catch {
    // Penyimpanan diblokir: sinkron tetap jalan selama halaman terbuka.
  }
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
  return {
    provider,
    email: user.email ?? null,
    name: typeof candidate === 'string' && candidate.trim() ? candidate.trim() : null,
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

export function createSync(supabase: SupabaseClient) {
  let connectedUid: string | null = null
  let connecting: Promise<void> | null = null
  let timer: number | undefined
  let applying = false
  // Versi migrasi lemari di baris akun yang terakhir ditarik; `normalizeCloset` sudah menaikkan lemari versi 2.
  let pulledClosetVersion = 0

  async function pull(uid: string): Promise<Remote | null> {
    const [profile, progress, srs] = await Promise.all([
      supabase.from('profiles').select('*').eq('id', uid).maybeSingle(),
      supabase.from('progress').select('*').eq('user_id', uid).maybeSingle(),
      supabase.from('srs').select('*').eq('user_id', uid).maybeSingle(),
    ])
    const error = profile.error ?? progress.error ?? srs.error
    if (error) throw error
    if (!profile.data) return null
    const row = profile.data
    pulledClosetVersion = Number((row.closet as { migrated?: number } | null)?.migrated ?? 0) || 0
    const base = newUser(Date.parse(row.created_at))
    const onboarding = fromJson<UserDoc['onboarding']>(row.onboarding)
    const settings = { ...base.settings, ...fromJson<Partial<UserDoc['settings']>>(row.settings) }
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
        closet: normalizeCloset(row.closet),
        settings,
        stats: {
          ...base.stats,
          ...fromJson<Partial<UserDoc['stats']>>(row.stats),
        },
        history: fromJson<UserDoc['history']>(row.history) ?? {},
        badges: fromJson<UserDoc['badges']>(row.badges) ?? {},
      },
      progress: progress.data
        ? {
            lessons: fromJson<ProgressDoc['lessons']>(progress.data.lessons) ?? {},
            units: fromJson<ProgressDoc['units']>(progress.data.units) ?? {},
            ...placementFromRow(progress.data.placement),
            guestLessonUsed: Boolean(progress.data.guest_lesson_used),
            lastAccuracy: progress.data.last_accuracy ?? undefined,
          }
        : emptyProgress(),
      srs: {
        items: fromJson<SrsDoc['items']>(srs.data?.items ?? {}) ?? {},
        words: fromJson<NonNullable<SrsDoc['words']>>(srs.data?.words ?? {}) ?? {},
        kanji: fromJson<NonNullable<SrsDoc['kanji']>>(srs.data?.kanji ?? {}) ?? {},
      },
    }
  }

  /** Akun admin dibaca dari tabel admins; pengguna biasa hanya bisa melihat barisnya sendiri. */
  async function isAdmin(uid: string): Promise<boolean> {
    const { data, error } = await supabase
      .from('admins')
      .select('user_id')
      .eq('user_id', uid)
      .maybeSingle()
    if (error) throw error
    return data !== null
  }

  async function push(uid: string, state: AppState) {
    const { user, progress, srs } = state
    if (!user) return
    const results = await Promise.all([
      supabase.from('profiles').upsert({
        id: uid,
        display_name: user.displayName,
        provider: user.provider,
        content_version: user.contentVersion,
        mascot: user.mascot ?? DEFAULT_MASCOT,
        costume: null,
        closet: json(user.closet ?? {}),
        onboarding: json(user.onboarding),
        settings: json(user.settings),
        stats: json(user.stats),
        history: json(user.history),
        badges: json(user.badges),
        created_at: new Date(user.createdAt).toISOString(),
      }),
      supabase.from('progress').upsert({
        user_id: uid,
        lessons: json(progress.lessons),
        units: json(progress.units),
        placement: json(
          progress.kana ? { ...progress.placement, kana: progress.kana } : progress.placement,
        ),
        guest_lesson_used: progress.guestLessonUsed,
        last_accuracy: progress.lastAccuracy ?? null,
      }),
      supabase.from('srs').upsert({
        user_id: uid,
        items: json(srs.items),
        words: json(srs.words ?? {}),
        kanji: json(srs.kanji ?? {}),
      }),
    ])
    const failed = results.find((result) => result.error)
    if (failed?.error) throw failed.error
  }

  /** Mengirim perubahan yang belum terkirim. Kalau gagal (misalnya offline), dicoba lagi nanti. */
  async function flush() {
    window.clearTimeout(timer)
    const uid = connectedUid
    const meta = readMeta()
    const state = store.getState()
    if (!uid || meta?.uid !== uid || !meta.dirty || state.auth.uid !== uid) return
    try {
      await push(uid, state)
      if (store.getState() === state) writeMeta({ uid, dirty: false })
    } catch {
      // Tetap ditandai belum terkirim.
    }
  }

  function apply(next: AppState, restored = false) {
    applying = true
    store.replace(next, { restored })
    applying = false
  }

  store.subscribe(() => {
    if (applying || !connectedUid || store.getState().auth.uid !== connectedUid) return
    writeMeta({ uid: connectedUid, dirty: true })
    window.clearTimeout(timer)
    timer = window.setTimeout(() => void flush(), PUSH_DELAY_MS)
  })
  window.addEventListener('online', () => void flush())
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'hidden') void flush()
  })

  /**
   * Menyambungkan perangkat ke akun. Perubahan yang belum terkirim di perangkat ini didahulukan; kalau
   * tidak ada, progres di akun dipakai. Akun yang masih kosong mengambil progres di perangkat (misalnya
   * progres tamu), jadi tidak ada yang hilang saat baru membuat akun.
   */
  async function run(session: Session, name?: string) {
    const uid = session.user.id
    const info = account(session.user, name)
    const local = store.getState()
    const meta = readMeta()
    // Tab ini masih tersambung ke akun ini tapi datanya sudah diganti (preset demo): itu bukan progres tamu.
    const demo = local.demo.admin === true || (local.auth.uid !== uid && connectedUid === uid)
    const unsent = local.auth.uid === uid && meta?.uid === uid && meta.dirty
    let remote: Remote | null = null
    const admin = retried(() => isAdmin(uid)).catch(
      () => local.auth.uid === uid && local.auth.admin === true,
    )
    if (!unsent) {
      try {
        remote = await retried(() => pull(uid))
      } catch (error) {
        // Offline tapi perangkat ini memang milik akun ini: lanjut dengan data di perangkat.
        if (local.auth.uid !== uid) throw error
        connectedUid = uid
        return
      }
    }
    const auth = { status: 'linked', provider: info.provider, uid, admin: await admin } as const
    // Perangkat lama (aplikasi sebelum rilis N5) bisa mengirim data versi lama ke akun setelah perangkat ini sudah
    // memakai versi sekarang. Data akun itu tidak boleh me-reset progres versi sekarang di perangkat ini: progres
    // lokal dipertahankan dan dikirim balik.
    if (
      remote &&
      (remote.user.contentVersion ?? 1) < RESET_BEFORE_VERSION &&
      local.auth.uid === uid &&
      (local.user?.contentVersion ?? 1) >= RESET_BEFORE_VERSION
    )
      remote = null
    if (remote && !isBlank(remote)) {
      const merged = migrate({
        ...initialState(),
        demo: { homeStatus: local.demo.homeStatus },
        ...remote,
        auth,
        user: {
          ...remote.user,
          provider: remote.user.provider ?? info.provider,
          email: info.email,
          displayName: remote.user.displayName ?? info.name,
        },
      })
      // Tamu yang masuk ke akun lama membawa lemarinya: saldo terbesar dan klaim digabung (Ekonomi Koban 5.2).
      const guestCloset =
        local.auth.status === 'guest' && !demo ? migrate(local).user?.closet : undefined
      const accountCloset = merged.user?.closet
      const mixed = guestCloset && accountCloset ? mergeClosets(accountCloset, guestCloset) : null
      const closetChanged =
        mixed !== null && JSON.stringify(mixed) !== JSON.stringify(accountCloset)
      let next =
        mixed && closetChanged && merged.user
          ? { ...merged, user: { ...merged.user, closet: mixed } }
          : merged
      const guestKana = local.auth.status === 'guest' && !demo ? local.progress.kana : undefined
      const kana = mergeKanaProgress(next.progress.kana, guestKana)
      const kanaChanged = JSON.stringify(kana) !== JSON.stringify(next.progress.kana)
      if (kanaChanged) {
        next.progress = { ...next.progress, kana }
        if (kanaPassed(kana)) next = completeKanaPreparation(next, Date.now())
      }
      // Downloaded achievements are history, not milestones just earned on this device.
      apply(next, true)
      connectedUid = uid
      // Progres akun dari kurikulum lama baru saja di-reset, kostumnya baru dipindah ke lemari, atau penampilan
      // kucingnya memakai pilihan lama: kirim balik supaya akun ikut berganti.
      const sanitizedChanged =
        next.user?.onboarding?.startUnit !== remote.user.onboarding?.startUnit ||
        next.progress.placement?.result !== remote.progress.placement?.result ||
        next.user?.settings.city !== remote.user.settings?.city ||
        next.user?.closet?.wear !== remote.user.closet?.wear
      const reset =
        next.user?.contentVersion !== remote.user.contentVersion ||
        (next.user?.closet?.migrated ?? 0) !== pulledClosetVersion ||
        next.user?.settings.look !== remote.user.settings?.look ||
        sanitizedChanged ||
        closetChanged ||
        kanaChanged
      writeMeta({ uid, dirty: reset })
      if (reset) await flush()
      return
    }
    // Data demo tidak pernah dikirim ke akun: akun kosong mulai dari awal.
    const own = demo
      ? { ...initialState(), demo: { homeStatus: 'normal' as const } }
      : migrate(local)
    const user = own.user ?? newUser(Date.now())
    apply(
      migrate({
        ...own,
        auth,
        user: {
          ...user,
          provider: info.provider,
          email: info.email,
          displayName: user.displayName ?? info.name,
        },
      }),
    )
    connectedUid = uid
    writeMeta({ uid, dirty: true })
    await flush()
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
      connecting ??= run(session, name).finally(() => {
        connecting = null
      })
      return connecting
    },
    flush,
    disconnect() {
      window.clearTimeout(timer)
      connectedUid = null
      writeMeta(null)
    },
  }
}
