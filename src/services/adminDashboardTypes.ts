import type { AnnouncementAudience, AnnouncementKind, Bilingual } from '@/domain/announcement'
import type { PlanKind, PurchaseStatus } from '@/domain/plans'
export type DaysRange = 7 | 30 | 90
export type SortDir = 'asc' | 'desc'
export type DashboardTheme = 'light' | 'dark'

export const DAYS_OPTIONS: readonly DaysRange[] = [7, 30, 90]

export function parseDaysRange(raw: string | null | undefined): DaysRange {
  if (raw === '7') return 7
  if (raw === '90') return 90
  return 30
}

export interface TableQuery {
  days: DaysRange
  search?: string
  sort?: string
  dir?: SortDir
  page?: number
  pageSize?: number
}

export type AdminSessionState =
  | { status: 'loading' }
  | { status: 'signedOut' }
  | { status: 'forbidden'; maskedEmail: string }
  | { status: 'admin'; maskedEmail: string }

export interface RetentionStat {
  eligible: number
  returned: number
}

export interface OverviewDailyPoint {
  day: string
  signups: number
  active: number
}

export interface OverviewCohortRow {
  week: string
  accounts: number
  d1Eligible: number
  d1Returned: number
  d7Eligible: number
  d7Returned: number
  d30Eligible: number
  d30Returned: number
}

export interface OverviewData {
  generated: string
  days: DaysRange
  totalAccounts: number
  newSignups: number
  dau: number
  wau: number
  mau: number
  retention: {
    d1: RetentionStat
    d7: RetentionStat
    d30: RetentionStat
  }
  dailySeries: OverviewDailyPoint[]
  cohorts: OverviewCohortRow[]
}

export interface DailyCountPoint {
  day: string
  count: number
}

export interface LoginRow {
  loggedAt: string
  maskedEmail: string
  provider: 'google' | 'email' | 'other'
  accountState: 'baru' | 'kembali'
}

export interface LoginsData {
  generated: string
  days: DaysRange
  totalLogins: number
  uniqueAccounts: number
  googlePct: number
  dailySeries: DailyCountPoint[]
  totalRows: number
  page: number
  pageSize: number
  rows: LoginRow[]
}

export interface CitySpreadRow {
  cityId: string
  cityName: string
  level: string
  users: number
}

export interface DroppedPawRow {
  pawId: string
  pawNum: number
  cityName: string
  level: string
  stoppedUsers: number
  completedUsers: number
  dropPct: number
}

export interface HardestItemRow {
  itemId: string
  kind: 'item' | 'kata' | 'kanji'
  totalAnswers: number
  wrongAnswers: number
  wrongPct: number
  reports: number
}

export interface ProgressData {
  generated: string
  days: DaysRange
  learnersInRange: number
  n5Learners: number
  n4Learners: number
  n3Learners: number
  byCity: CitySpreadRow[]
  droppedPaws: DroppedPawRow[]
  hardestItems: HardestItemRow[]
}

export interface LatsolRow {
  level: 'N5' | 'N4' | 'N3' | 'N2'
  type: 'kosakata' | 'tatabahasa' | 'membaca' | 'mendengar'
  attempts: number
  uniqueAccounts: number
  avgScorePct: number
  lowScoreCount: number
}

export interface LatsolData {
  generated: string
  days: DaysRange
  totalAttempts: number
  uniqueAccounts: number
  avgScorePct: number
  byLevelType: LatsolRow[]
}

export interface SaweriaMonthPoint {
  month: string
  totalGross: number
  totalNet: number
  txCount: number
}

export interface SaweriaRow {
  donatedAt: string
  supporterLabel: string
  amountRaw: number
  amountNet: number
  currency: string
  message: string
  source: 'webhook' | 'csv' | 'manual'
}

export interface SaweriaData {
  generated: string
  days: DaysRange
  totalGross: number
  totalNet: number
  txCount: number
  avgAmount: number
  monthlySeries: SaweriaMonthPoint[]
  totalRows: number
  page: number
  pageSize: number
  rows: SaweriaRow[]
}

export interface BukuPawDownloadRow {
  pawId: string
  pawNum: number
  cityName: string
  level: string
  downloads: number
  uniqueAccounts: number
  lastDownloadedAt: string
}

export interface BukuPawData {
  generated: string
  days: DaysRange
  totalDownloads: number
  uniqueAccounts: number
  topPawId: string | null
  topPawCount: number
  byPaw: BukuPawDownloadRow[]
}

export interface PollCountRow {
  question: 'feature' | 'price' | 'chat'
  option: string
  level: string
  count: number
}

export interface PollTextRow {
  createdAt: string
  level: string
  locale: string
  kind: 'lainnya' | 'pesan'
  text: string
}

export interface PollData {
  generated: string
  slug: string
  startsAt: string | null
  endsAt: string | null
  total: number
  byLevel: Record<string, number>
  counts: PollCountRow[]
  texts: PollTextRow[]
}

export interface AnnouncementRow {
  id: string
  kind: AnnouncementKind
  titleId: string
  audience: AnnouncementAudience
  startsAt: string
  endsAt: string
  active: boolean
  createdAt: string
  options: Bilingual[] | null
  status: 'mati' | 'nanti' | 'tayang' | 'selesai'
  targets: number
  seen: number
  taps: number
  answers: Record<string, number>
  /** Paket yang bakal dipilih; hanya polling tanggal mulai paket. */
  plans?: Record<string, number> | null
}

/** Isian bebas dari popup paket, tanpa ID atau email akun. */
export interface PlanNote {
  id: string
  createdAt: string
  locale: string
  note: string
}

/** Pengaturan kunci dan jumlah paket aktif; tanpa ID atau email akun. */
export interface RankPlayer {
  /** Pegangan acak, bukan ID akun. */
  ref: string
  name: string
  cat: string | null
  level: string
  hidden: boolean
  group: number | null
  xp: number
  /** XP mentah tertinggi dalam sehari. */
  peak: number
}

export interface RankOverview {
  week: string
  players: number
  hidden: number
  groups: number
  /** Paling banyak 200, yang disembunyikan dulu lalu XP tertinggi. */
  rows: RankPlayer[]
}

export interface PurchaseRow {
  invoice: string
  kind: PlanKind
  months: number | null
  price: number
  status: PurchaseStatus
  /** Alasan paket tidak bisa diaktifkan (`_purchase_paid`). */
  problem: string | null
  createdAt: string
  paidAt: string | null
  refundedAt: string | null
  /** Akunnya sudah pernah meminta uang kembali tanpa alasan. */
  refundedBefore: boolean
}

export interface PurchaseOverview {
  paid: number
  revenue: number
  attention: number
  rows: PurchaseRow[]
}

export interface AccessOverview {
  lockAt: string | null
  shop: boolean
  slots: number
  maneki: number
  pass: number
}

export interface AnnouncementDraft {
  kind: AnnouncementKind
  titleId: string
  titleEn: string
  bodyId: string
  bodyEn: string
  ctaId: string | null
  ctaEn: string | null
  ctaPath: string | null
  options: Bilingual[] | null
  audience: AnnouncementAudience
  startsAt: string
  endsAt: string
}

export interface HealthErrorRow {
  createdAt: string
  kind: 'error' | 'unhandledrejection' | 'preload' | 'sync'
  message: string
  route: string
  appVersion: string
}

export interface BuildInfo {
  version: string
  commit: string
  branch: string
  builtAt: string
}

export interface HealthData {
  generated: string
  days: DaysRange
  dbTime: string
  errorCount: number
  reportCount: number
  dailySeries: DailyCountPoint[]
  totalRows: number
  page: number
  pageSize: number
  rows: HealthErrorRow[]
  buildInfo: BuildInfo | null
  dbLatencyMs: number
}

export interface AdminAuthResult {
  ok: boolean
  error?: string
}

export interface AdminDashboardService {
  readonly cloud: boolean
  getSession(): Promise<AdminSessionState>
  onSessionChange(listener: (state: AdminSessionState) => void): () => void
  signInWithGoogle(): Promise<AdminAuthResult>
  signInWithEmail(email: string, password: string, captchaToken?: string): Promise<AdminAuthResult>
  signOut(): Promise<void>
  readTheme(): DashboardTheme
  writeTheme(theme: DashboardTheme): void
  getOverview(days: DaysRange): Promise<OverviewData>
  getLogins(query: TableQuery): Promise<LoginsData>
  getProgress(days: DaysRange): Promise<ProgressData>
  getLatsol(days: DaysRange): Promise<LatsolData>
  getSaweria(query: TableQuery): Promise<SaweriaData>
  getBukuPaw(days: DaysRange): Promise<BukuPawData>
  getHealth(query: TableQuery): Promise<HealthData>
  getPoll(slug: string): Promise<PollData>
  /** Mengatur jendela buka polling (null menutupnya). */
  setPollWindow(slug: string, startsAt: string | null, endsAt: string | null): Promise<void>
  getAnnouncements(): Promise<AnnouncementRow[]>
  /** 500 isian terbaru. */
  getPlanNotes(): Promise<PlanNote[]>
  /** Mengembalikan jumlah akun yang cocok dengan `emails` (0 untuk tujuan selain `akun`). */
  createAnnouncement(draft: AnnouncementDraft, emails: string[]): Promise<number>
  setAnnouncementActive(id: string, active: boolean): Promise<void>
  /** Tombol darurat event bulanan sedang menyala. */
  getEventPaused(): Promise<boolean>
  setEventPaused(paused: boolean): Promise<void>
  getAccess(): Promise<AccessOverview>
  setAccess(lockAt: string | null, shop: boolean): Promise<void>
  /** Mengembalikan waktu berakhir, atau null untuk paket selamanya. */
  grantAccess(email: string, kind: PlanKind, months: number | null): Promise<string | null>
  /** Mengembalikan jumlah hak akses yang dicabut. */
  revokeAccess(email: string, kind: PlanKind): Promise<number>
  /** Pembelian terbaru, atau satu pembelian menurut nomornya. */
  getPurchases(invoice?: string): Promise<PurchaseOverview>
  /** Mencatat dananya sudah dikembalikan dan mencabut paketnya. */
  refundPurchase(invoice: string): Promise<void>
  /** Menanyakan tagihan yang belum lunas ke DOKU; kalau sudah dibayar paketnya langsung aktif. */
  checkPurchase(invoice: string): Promise<PurchaseRow['status'] | null>
  getRank(): Promise<RankOverview>
  hideRankPlayer(ref: string, hidden: boolean): Promise<void>
}
