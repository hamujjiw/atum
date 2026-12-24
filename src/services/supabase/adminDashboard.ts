import type { Session } from '@supabase/supabase-js'
import { dashboardBasename } from '@/domain/adminDashboardHost'
import { PLAN_NOTE_PREFIX } from '@/domain/announcement'
import type { PlanKind } from '@/domain/plans'
import type {
  AccessOverview,
  PurchaseOverview,
  PurchaseRow,
  RankOverview,
  AdminAuthResult,
  AdminDashboardService,
  AdminSessionState,
  AnnouncementDraft,
  AnnouncementRow,
  BuildInfo,
  BukuPawData,
  DashboardTheme,
  DaysRange,
  HealthData,
  LatsolData,
  LoginsData,
  OverviewData,
  PollData,
  ProgressData,
  SaweriaData,
  TableQuery,
} from '../adminDashboardTypes'
import type { SupabaseClient } from './client'
import type { Json } from './database'

const THEME_KEY = 'atum:admin-theme'

export function maskEmailLocal(email: string | null | undefined): string {
  if (!email) return '(tanpa email)'
  const at = email.indexOf('@')
  if (at <= 0) return '(tanpa email)'
  const local = email.slice(0, at)
  const domain = email.slice(at + 1)
  const prefix = local.length <= 2 ? local.slice(0, 1) : local.slice(0, 2)
  return `${prefix}***@${domain}`
}

export function readStoredDashboardTheme(): DashboardTheme {
  try {
    const saved = window.localStorage.getItem(THEME_KEY)
    if (saved === 'light' || saved === 'dark') return saved
  } catch {
    // Abaikan kalau penyimpanan diblokir.
  }
  return window.matchMedia?.('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'
}

export function writeStoredDashboardTheme(theme: DashboardTheme): void {
  document.documentElement.dataset.theme = theme
  try {
    window.localStorage.setItem(THEME_KEY, theme)
  } catch {
    // Abaikan kalau penyimpanan diblokir.
  }
}

async function fetchBuildInfo(): Promise<BuildInfo | null> {
  try {
    const response = await fetch('/build-info.json', { cache: 'no-store' })
    if (!response.ok) return null
    const data = (await response.json()) as Partial<BuildInfo>
    if (!data.version) return null
    return {
      version: data.version,
      commit: data.commit ?? '-',
      branch: data.branch ?? '-',
      builtAt: data.builtAt ?? '',
    }
  } catch {
    return null
  }
}

/**
 * Layanan Dashboard Admin berbasis Supabase yang ketat baca saja:
 * - Tidak menjalankan sync progres siswa (`createSync`).
 * - Hanya membaca `public.admins` dan memanggil fungsi RPC `admin_dash_*` (`STABLE SECURITY DEFINER`).
 * - Mutasinya hanya jadwal polling, pengumuman, dan paket, lewat RPC yang memeriksa admin di server.
 */
export function createCloudAdminDashboard(supabase: SupabaseClient): AdminDashboardService {
  async function resolveSession(session: Session | null): Promise<AdminSessionState> {
    if (!session) return { status: 'signedOut' }
    const maskedEmail = maskEmailLocal(session.user.email)
    const { data, error } = await supabase
      .from('admins')
      .select('user_id')
      .eq('user_id', session.user.id)
      .maybeSingle()
    if (error || !data) return { status: 'forbidden', maskedEmail }
    return { status: 'admin', maskedEmail }
  }

  return {
    cloud: true,

    async getSession() {
      const { data } = await supabase.auth.getSession()
      return resolveSession(data.session)
    },

    onSessionChange(listener) {
      let seq = 0
      let disposed = false
      let timer: number | undefined
      const { data } = supabase.auth.onAuthStateChange((_event, session) => {
        const current = ++seq
        if (timer !== undefined) window.clearTimeout(timer)
        timer = window.setTimeout(() => {
          timer = undefined
          void resolveSession(session).then((state) => {
            if (!disposed && current === seq) listener(state)
          })
        }, 0)
      })
      return () => {
        disposed = true
        seq += 1
        if (timer !== undefined) window.clearTimeout(timer)
        data.subscription.unsubscribe()
      }
    },

    async signInWithGoogle(): Promise<AdminAuthResult> {
      const base = dashboardBasename()
      const redirectTo = `${window.location.origin}${base === '/' ? '/' : base}`
      const { error } = await supabase.auth.signInWithOAuth({
        provider: 'google',
        options: { redirectTo, queryParams: { prompt: 'select_account' } },
      })
      return error ? { ok: false, error: 'Gagal membuka login Google.' } : { ok: true }
    },

    async signInWithEmail(
      email: string,
      password: string,
      captchaToken?: string,
    ): Promise<AdminAuthResult> {
      const { error } = await supabase.auth.signInWithPassword({
        email,
        password,
        options: { captchaToken },
      })
      if (error?.code === 'captcha_failed')
        return { ok: false, error: 'Pengecekan bot belum lolos. Coba lagi, atau pakai Google.' }
      if (error) return { ok: false, error: 'Email atau kata sandi tidak cocok.' }
      return { ok: true }
    },

    async signOut() {
      try {
        const { error } = await supabase.auth.signOut()
        if (error) await supabase.auth.signOut({ scope: 'local' })
      } catch {
        await supabase.auth.signOut({ scope: 'local' }).catch(() => undefined)
      }
    },

    readTheme: readStoredDashboardTheme,
    writeTheme: writeStoredDashboardTheme,

    async getOverview(days: DaysRange): Promise<OverviewData> {
      const { data, error } = await supabase.rpc('admin_dash_overview', { p_days: days })
      if (error || !data) throw error ?? new Error('Data ringkasan tidak tersedia')
      return data as unknown as OverviewData
    },

    async getLogins(query: TableQuery): Promise<LoginsData> {
      const { data, error } = await supabase.rpc('admin_dash_logins', {
        p_days: query.days,
        p_search: query.search ?? '',
        p_sort: query.sort ?? 'logged_in_at',
        p_dir: query.dir ?? 'desc',
        p_page: query.page ?? 1,
        p_page_size: Math.min(20, query.pageSize ?? 20),
      })
      if (error || !data) throw error ?? new Error('Data login tidak tersedia')
      return data as unknown as LoginsData
    },

    async getProgress(days: DaysRange): Promise<ProgressData> {
      const { data, error } = await supabase.rpc('admin_dash_progress', { p_days: days })
      if (error || !data) throw error ?? new Error('Data progres tidak tersedia')
      return data as unknown as ProgressData
    },

    async getLatsol(days: DaysRange): Promise<LatsolData> {
      const { data, error } = await supabase.rpc('admin_dash_latsol', { p_days: days })
      if (error || !data) throw error ?? new Error('Data latsol tidak tersedia')
      return data as unknown as LatsolData
    },

    async getSaweria(query: TableQuery): Promise<SaweriaData> {
      const { data, error } = await supabase.rpc('admin_dash_saweria', {
        p_days: query.days,
        p_search: query.search ?? '',
        p_sort: query.sort ?? 'donated_at',
        p_dir: query.dir ?? 'desc',
        p_page: query.page ?? 1,
        p_page_size: Math.min(20, query.pageSize ?? 20),
      })
      if (error || !data) throw error ?? new Error('Data Saweria tidak tersedia')
      return data as unknown as SaweriaData
    },

    async getBukuPaw(days: DaysRange): Promise<BukuPawData> {
      const { data, error } = await supabase.rpc('admin_dash_buku_paw', { p_days: days })
      if (error || !data) throw error ?? new Error('Data Buku Paw tidak tersedia')
      return data as unknown as BukuPawData
    },

    async getPoll(slug: string): Promise<PollData> {
      const { data, error } = await supabase.rpc('admin_dash_poll', { p_slug: slug })
      if (error || !data) throw error ?? new Error('Data polling tidak tersedia')
      return data as unknown as PollData
    },

    async setPollWindow(slug: string, startsAt: string | null, endsAt: string | null) {
      const { error } = await supabase.rpc('admin_set_poll_window', {
        p_slug: slug,
        p_starts_at: startsAt,
        p_ends_at: endsAt,
      })
      if (error) throw error
    },

    async getAnnouncements(): Promise<AnnouncementRow[]> {
      const { data, error } = await supabase.rpc('admin_announcements')
      if (error || !data) throw error ?? new Error('Data pengumuman tidak tersedia')
      return data as unknown as AnnouncementRow[]
    },

    async getPlanNotes() {
      const { data, error } = await supabase
        .from('feedback')
        .select('id, created_at, locale, note')
        .like('note', `${PLAN_NOTE_PREFIX}%`)
        .order('created_at', { ascending: false })
        .limit(500)
      if (error || !data) throw error ?? new Error('Isian bebas tidak tersedia')
      return data.map((row) => ({
        id: row.id,
        createdAt: row.created_at,
        locale: row.locale,
        note: row.note.slice(PLAN_NOTE_PREFIX.length),
      }))
    },

    async createAnnouncement(draft: AnnouncementDraft, emails: string[]) {
      const { data, error } = await supabase.rpc('admin_create_announcement', {
        p: draft as unknown as Json,
        p_emails: emails,
      })
      if (error) throw error
      return data ?? 0
    },

    async setAnnouncementActive(id: string, active: boolean) {
      const { error } = await supabase.rpc('admin_set_announcement_active', {
        p_id: id,
        p_active: active,
      })
      if (error) throw error
    },

    async getRank(): Promise<RankOverview> {
      const { data, error } = await supabase.rpc('admin_rank')
      if (error || !data) throw error ?? new Error('Data peringkat tidak tersedia')
      return data as unknown as RankOverview
    },

    async hideRankPlayer(ref: string, hidden: boolean) {
      const { error } = await supabase.rpc('admin_rank_hide', { p_ref: ref, p_hidden: hidden })
      if (error) throw error
    },

    async getEventPaused(): Promise<boolean> {
      const { data, error } = await supabase.rpc('admin_event_paused')
      if (error || data === null) throw error ?? new Error('Saklar event tidak tersedia')
      return data
    },

    async setEventPaused(paused: boolean) {
      const { error } = await supabase.rpc('admin_event_pause', { p_paused: paused })
      if (error) throw error
    },

    async getAccess(): Promise<AccessOverview> {
      const { data, error } = await supabase.rpc('admin_access')
      if (error || !data) throw error ?? new Error('Data paket tidak tersedia')
      return data as unknown as AccessOverview
    },

    async setAccess(lockAt: string | null, shop: boolean) {
      const { error } = await supabase.rpc('admin_access_set', { p_lock_at: lockAt, p_shop: shop })
      if (error) throw error
    },

    async grantAccess(email: string, kind: PlanKind, months: number | null) {
      const { data, error } = await supabase.rpc('admin_access_grant', {
        p_email: email,
        p_kind: kind,
        p_months: months,
      })
      if (error) throw error
      return data
    },

    async revokeAccess(email: string, kind: PlanKind) {
      const { data, error } = await supabase.rpc('admin_access_revoke', {
        p_email: email,
        p_kind: kind,
      })
      if (error) throw error
      return data ?? 0
    },

    async getPurchases(invoice?: string): Promise<PurchaseOverview> {
      const { data, error } = await supabase.rpc('admin_purchases', { p_invoice: invoice ?? null })
      if (error || !data) throw error ?? new Error('Data pembelian tidak tersedia')
      return data as unknown as PurchaseOverview
    },

    async refundPurchase(invoice: string) {
      const { error } = await supabase.rpc('admin_purchase_refund', { p_invoice: invoice })
      if (error) throw error
    },

    async checkPurchase(invoice: string) {
      const { data, error } = await supabase.functions.invoke<{
        status: PurchaseRow['status'] | null
      }>('bayar', { body: { action: 'check', invoice } })
      if (error) throw error
      return data?.status ?? null
    },

    async getHealth(query: TableQuery): Promise<HealthData> {
      const started = performance.now()
      const [{ data, error }, buildInfo] = await Promise.all([
        supabase.rpc('admin_dash_health', {
          p_days: query.days,
          p_search: query.search ?? '',
          p_sort: query.sort ?? 'created_at',
          p_dir: query.dir ?? 'desc',
          p_page: query.page ?? 1,
          p_page_size: Math.min(20, query.pageSize ?? 20),
        }),
        fetchBuildInfo(),
      ])
      const dbLatencyMs = Math.max(1, Math.round(performance.now() - started))
      if (error || !data) throw error ?? new Error('Data kesehatan tidak tersedia')
      return {
        ...(data as unknown as Omit<HealthData, 'buildInfo' | 'dbLatencyMs'>),
        buildInfo,
        dbLatencyMs,
      }
    },
  }
}
