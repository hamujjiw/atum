import { DATE_POLL_TITLE, PLAN_INTRO_TITLE } from '@/domain/announcement'
import type { PlanKind } from '@/domain/plans'
import type {
  AccessOverview,
  PurchaseRow,
  AdminDashboardService,
  AdminSessionState,
  AnnouncementDraft,
  AnnouncementRow,
  BukuPawData,
  DaysRange,
  HealthData,
  HealthErrorRow,
  LatsolData,
  LoginRow,
  LoginsData,
  OverviewData,
  PollData,
  ProgressData,
  RankOverview,
  SaweriaData,
  SaweriaRow,
  TableQuery,
} from '../adminDashboardTypes'
import {
  maskEmailLocal,
  readStoredDashboardTheme,
  writeStoredDashboardTheme,
} from '../supabase/adminDashboard'

const BASE_UTC = Date.UTC(2026, 11, 12, 10, 0, 0)
const DAY_MS = 24 * 60 * 60 * 1000
const MOCK_ROLE_KEY = 'atum:admin-mock-role'
const MOCK_FAIL_KEY = 'atum:admin-mock-fail'

function shouldFailMock(section: string): boolean {
  try {
    const raw = window.sessionStorage.getItem(MOCK_FAIL_KEY)
    return raw === 'all' || raw === section
  } catch {
    return false
  }
}

function dayIso(offsetDays: number): string {
  return new Date(BASE_UTC - offsetDays * DAY_MS).toISOString().slice(0, 10)
}

function isoHoursAgo(hours: number): string {
  return new Date(BASE_UTC - hours * 3600 * 1000).toISOString()
}

function readMockRole(): AdminSessionState {
  try {
    const mode = window.sessionStorage.getItem(MOCK_ROLE_KEY)
    if (mode === 'signedOut') return { status: 'signedOut' }
    if (mode === 'forbidden') return { status: 'forbidden', maskedEmail: 'ta***@example.com' }
  } catch {
    // Abaikan kalau sessionStorage diblokir.
  }
  return { status: 'admin', maskedEmail: 'ha***@atum.pet' }
}

function writeMockRole(role: 'admin' | 'signedOut' | 'forbidden') {
  try {
    window.sessionStorage.setItem(MOCK_ROLE_KEY, role)
  } catch {
    // Abaikan.
  }
}

const MOCK_LOGINS: LoginRow[] = Array.from({ length: 28 }, (_, i) => {
  const names = ['ha', 'ri', 'na', 'bu', 'de', 'yu', 'an', 'fa', 'ke', 'sa']
  const domains = ['gmail.com', 'yahoo.com', 'icloud.com', 'outlook.com']
  const provider = i % 3 === 0 ? 'email' : 'google'
  return {
    loggedAt: isoHoursAgo(i * 5 + 1),
    maskedEmail: `${names[i % names.length]}***@${domains[i % domains.length]}`,
    provider,
    accountState: i % 4 === 0 ? 'baru' : 'kembali',
  }
})

const MOCK_SAWERIA: SaweriaRow[] = Array.from({ length: 24 }, (_, i) => {
  const amounts = [10000, 15000, 25000, 50000, 20000, 100000]
  const amountRaw = amounts[i % amounts.length]!
  const names = ['Rina', 'Budi', 'KucingLover', 'Dina', 'Anonim', 'Taka', 'Nadia', 'Arif']
  const msgs = [
    'Semangat kembangin atum!',
    'Buat jajan ikan atum dan Mochi',
    'Terima kasih materinya jelas banget',
    'Ditunggu fitur berikutnya',
    '',
    'Bantu kopi buat tim',
  ]
  return {
    donatedAt: isoHoursAgo(i * 18 + 3),
    supporterLabel: names[i % names.length]!,
    amountRaw,
    amountNet: Math.round(amountRaw * 0.95),
    currency: 'IDR',
    message: msgs[i % msgs.length]!,
    source: i < 18 ? 'webhook' : 'csv',
  }
})

const MOCK_ERRORS: HealthErrorRow[] = Array.from({ length: 23 }, (_, i) => {
  const kinds: HealthErrorRow['kind'][] = ['error', 'unhandledrejection', 'preload', 'sync']
  const routes = ['/belajar', '/ujian/latsol/n5/mendengar', '/buku-paw', '/ngobrol', '/ulangan']
  const msgs = [
    'Failed to fetch voice chunk 155',
    'AbortError: audio decode interrupted',
    'Vite preload error after deploy',
    'Network timeout saat sinkron progres',
  ]
  return {
    createdAt: isoHoursAgo(i * 11 + 2),
    kind: kinds[i % kinds.length]!,
    message: msgs[i % msgs.length]!,
    route: routes[i % routes.length]!,
    appVersion: '1.2.0',
  }
})

function paginateAndSort<T>(
  items: T[],
  query: TableQuery,
  match: (item: T, q: string) => boolean,
  compare: (a: T, b: T, sort: string) => number,
  defaultSort: string,
) {
  const q = (query.search ?? '').trim().toLowerCase()
  const filtered = q ? items.filter((item) => match(item, q)) : items
  const sort = query.sort || defaultSort
  const dir = query.dir === 'asc' ? 1 : -1
  const sorted = [...filtered].sort((a, b) => compare(a, b, sort) * dir)
  const pageSize = Math.min(20, Math.max(1, query.pageSize ?? 20))
  const page = Math.max(1, query.page ?? 1)
  const start = (page - 1) * pageSize
  return {
    totalRows: sorted.length,
    page,
    pageSize,
    rows: sorted.slice(start, start + pageSize),
  }
}

/** Implementasi simulasi lokal untuk pengembangan (`npm run dev`) dan tes Playwright tanpa Supabase. */
export function createLocalAdminDashboard(): AdminDashboardService {
  let eventPaused = false
  const sold = (index: number, row: Partial<PurchaseRow>): PurchaseRow => {
    const at = new Date(BASE_UTC - index * 5 * 3600_000).toISOString()
    return {
      invoice: `ATM-270110-0000000${index}`,
      kind: 'pass',
      months: 1,
      price: 19_000,
      status: 'paid',
      problem: null,
      createdAt: at,
      paidAt: at,
      refundedAt: null,
      refundedBefore: false,
      ...row,
    }
  }
  const lifetime = { kind: 'maneki', months: null, price: 49_000 } as const
  let purchases: PurchaseRow[] = [
    sold(1, { ...lifetime, status: 'attention', problem: 'slots full' }),
    sold(2, lifetime),
    sold(3, { months: 12, price: 99_000 }),
    sold(4, { refundedBefore: true }),
  ]
  let access: AccessOverview = {
    lockAt: null,
    shop: false,
    slots: 100,
    maneki: 12,
    pass: 31,
  }
  const player = (name: string, cat: string, level: string, xp: number, peak: number) => ({
    ref: `contoh-${name}`,
    name,
    cat,
    level,
    hidden: false,
    group: 1,
    xp,
    peak,
  })
  let rank: RankOverview = {
    week: '2026-12-07',
    players: 4,
    hidden: 0,
    groups: 1,
    rows: [
      player('Dimas', 'Cimol', 'N4', 1240, 9999),
      player('nasgor', 'Garong', 'Kana', 1115, 320),
      player('Yuki', 'Miko', 'N5', 980, 240),
      player('Senja', 'Oyen', 'N5', 815, 190),
    ],
  }
  let announcements: AnnouncementRow[] = [
    {
      id: 'contoh-paket',
      kind: 'info',
      titleId: PLAN_INTRO_TITLE.id,
      audience: 'semua',
      startsAt: new Date(Date.now() - DAY_MS).toISOString(),
      endsAt: new Date(Date.now() + 6 * DAY_MS).toISOString(),
      active: true,
      createdAt: new Date(Date.now() - DAY_MS).toISOString(),
      options: null,
      status: 'tayang',
      targets: 0,
      seen: 53,
      taps: 17,
      answers: {},
    },
    {
      id: 'contoh-tanggal',
      kind: 'polling',
      titleId: DATE_POLL_TITLE.id,
      audience: 'semua',
      startsAt: new Date(BASE_UTC).toISOString(),
      endsAt: new Date(BASE_UTC + 14 * DAY_MS).toISOString(),
      active: true,
      createdAt: new Date(BASE_UTC + DAY_MS).toISOString(),
      options: [
        { id: '30 Desember', en: 'December 30' },
        { id: '1 Januari', en: 'January 1' },
      ],
      status: 'tayang',
      targets: 0,
      seen: 338,
      taps: 338,
      answers: { '0': 97, '1': 241 },
      plans: { '0': 84, '1': 61, '2': 193 },
    },
    {
      id: 'contoh-1',
      kind: 'polling',
      titleId: 'Tema kaiwa pertama?',
      audience: 'semua',
      startsAt: new Date(BASE_UTC).toISOString(),
      endsAt: new Date(BASE_UTC + 14 * DAY_MS).toISOString(),
      active: true,
      createdAt: new Date(BASE_UTC).toISOString(),
      options: [
        { id: 'Kafe', en: 'Café' },
        { id: 'Stasiun', en: 'Station' },
      ],
      status: 'tayang',
      targets: 0,
      seen: 420,
      taps: 391,
      answers: { '0': 251, '1': 140 },
    },
  ]
  const listeners = new Set<(state: AdminSessionState) => void>()
  const emit = () => {
    const next = readMockRole()
    listeners.forEach((listener) => listener(next))
  }

  return {
    cloud: false,

    async getSession() {
      return readMockRole()
    },

    onSessionChange(listener) {
      listeners.add(listener)
      return () => listeners.delete(listener)
    },

    async signInWithGoogle() {
      writeMockRole('admin')
      emit()
      return { ok: true }
    },

    async signInWithEmail(email: string) {
      if (email.trim().toLowerCase().includes('nonadmin')) {
        writeMockRole('forbidden')
        listeners.forEach((l) => l({ status: 'forbidden', maskedEmail: maskEmailLocal(email) }))
        return { ok: true }
      }
      writeMockRole('admin')
      emit()
      return { ok: true }
    },

    async signOut() {
      writeMockRole('signedOut')
      emit()
    },

    readTheme: readStoredDashboardTheme,
    writeTheme: writeStoredDashboardTheme,

    async getOverview(days: DaysRange): Promise<OverviewData> {
      if (shouldFailMock('overview')) throw new Error('Mock overview failure')
      const dailySeries = Array.from({ length: days }, (_, idx) => {
        const offset = days - 1 - idx
        return {
          day: dayIso(offset),
          signups: 6 + ((idx * 5 + 3) % 14),
          active: 34 + ((idx * 7 + 9) % 28),
        }
      })
      const newSignups = dailySeries.reduce((sum, item) => sum + item.signups, 0)
      return {
        generated: new Date(BASE_UTC).toISOString(),
        days,
        totalAccounts: 642,
        newSignups,
        dau: 58,
        wau: 194,
        mau: 386,
        retention: {
          d1: { eligible: 620, returned: 279 },
          d7: { eligible: 540, returned: 146 },
          d30: { eligible: 380, returned: 68 },
        },
        dailySeries,
        cohorts: [
          {
            week: dayIso(6),
            accounts: 64,
            d1Eligible: 58,
            d1Returned: 28,
            d7Eligible: 12,
            d7Returned: 4,
            d30Eligible: 0,
            d30Returned: 0,
          },
          {
            week: dayIso(13),
            accounts: 71,
            d1Eligible: 71,
            d1Returned: 33,
            d7Eligible: 71,
            d7Returned: 21,
            d30Eligible: 0,
            d30Returned: 0,
          },
          {
            week: dayIso(20),
            accounts: 59,
            d1Eligible: 59,
            d1Returned: 26,
            d7Eligible: 59,
            d7Returned: 16,
            d30Eligible: 0,
            d30Returned: 0,
          },
          {
            week: dayIso(34),
            accounts: 82,
            d1Eligible: 82,
            d1Returned: 37,
            d7Eligible: 82,
            d7Returned: 22,
            d30Eligible: 82,
            d30Returned: 15,
          },
        ],
      }
    },

    async getLogins(query: TableQuery): Promise<LoginsData> {
      const days = query.days
      const dailySeries = Array.from({ length: days }, (_, idx) => ({
        day: dayIso(days - 1 - idx),
        count: 18 + ((idx * 9 + 4) % 34),
      }))
      const pageData = paginateAndSort(
        MOCK_LOGINS,
        query,
        (row, q) =>
          row.maskedEmail.toLowerCase().includes(q) ||
          row.provider.toLowerCase().includes(q) ||
          row.accountState.includes(q),
        (a, b, sort) => {
          if (sort === 'masked_email') return a.maskedEmail.localeCompare(b.maskedEmail)
          if (sort === 'provider') return a.provider.localeCompare(b.provider)
          if (sort === 'account_state') return a.accountState.localeCompare(b.accountState)
          return a.loggedAt.localeCompare(b.loggedAt)
        },
        'logged_in_at',
      )
      return {
        generated: new Date(BASE_UTC).toISOString(),
        days,
        totalLogins: dailySeries.reduce((sum, item) => sum + item.count, 0),
        uniqueAccounts: days === 7 ? 142 : days === 30 ? 318 : 496,
        googlePct: 68.4,
        dailySeries,
        ...pageData,
      }
    },

    async getProgress(days: DaysRange): Promise<ProgressData> {
      if (shouldFailMock('progress')) throw new Error('Mock progress failure')
      const scale = days === 7 ? 0.55 : days === 90 ? 1.35 : 1
      const byCity = [
        { cityId: 'kana', cityName: 'Kana', level: 'Kana', users: Math.round(124 * scale) },
        { cityId: 'fukuoka', cityName: 'Fukuoka', level: 'N5', users: Math.round(188 * scale) },
        { cityId: 'hiroshima', cityName: 'Hiroshima', level: 'N5', users: Math.round(92 * scale) },
        { cityId: 'okayama', cityName: 'Okayama', level: 'N4', users: Math.round(64 * scale) },
        { cityId: 'kobe', cityName: 'Kobe', level: 'N4', users: Math.round(38 * scale) },
        { cityId: 'osaka', cityName: 'Osaka', level: 'N3', users: Math.round(21 * scale) },
        { cityId: 'kyoto', cityName: 'Kyoto', level: 'N3', users: Math.round(12 * scale) },
        { cityId: 'nagoya', cityName: 'Nagoya', level: 'N3', users: Math.round(6 * scale) },
      ]
      return {
        generated: new Date(BASE_UTC).toISOString(),
        days,
        learnersInRange: byCity.reduce((sum, row) => sum + row.users, 0),
        n5Learners: byCity[1]!.users + byCity[2]!.users,
        n4Learners: byCity[3]!.users + byCity[4]!.users,
        n3Learners: byCity[5]!.users + byCity[6]!.users + byCity[7]!.users,
        byCity,
        droppedPaws: [
          {
            pawId: 'paw-03',
            pawNum: 3,
            cityName: 'Fukuoka',
            level: 'N5',
            stoppedUsers: 41,
            completedUsers: 210,
            dropPct: 16.3,
          },
          {
            pawId: 'paw-07',
            pawNum: 7,
            cityName: 'Fukuoka',
            level: 'N5',
            stoppedUsers: 29,
            completedUsers: 142,
            dropPct: 17.0,
          },
          {
            pawId: 'paw-12',
            pawNum: 12,
            cityName: 'Fukuoka',
            level: 'N5',
            stoppedUsers: 22,
            completedUsers: 98,
            dropPct: 18.3,
          },
          {
            pawId: 'paw-21',
            pawNum: 21,
            cityName: 'Fukuoka',
            level: 'N5',
            stoppedUsers: 18,
            completedUsers: 66,
            dropPct: 21.4,
          },
          {
            pawId: 'paw-39',
            pawNum: 39,
            cityName: 'Hiroshima',
            level: 'N5',
            stoppedUsers: 11,
            completedUsers: 44,
            dropPct: 20.0,
          },
          {
            pawId: 'paw-52',
            pawNum: 52,
            cityName: 'Okayama',
            level: 'N4',
            stoppedUsers: 9,
            completedUsers: 36,
            dropPct: 20.0,
          },
        ],
        hardestItems: [
          {
            itemId: 'partikel-ni-de',
            kind: 'item',
            totalAnswers: 412,
            wrongAnswers: 158,
            wrongPct: 38.3,
            reports: 3,
          },
          {
            itemId: 'kanji:曜',
            kind: 'kanji',
            totalAnswers: 284,
            wrongAnswers: 101,
            wrongPct: 35.6,
            reports: 1,
          },
          {
            itemId: 'bentuk-te-godan',
            kind: 'item',
            totalAnswers: 318,
            wrongAnswers: 107,
            wrongPct: 33.6,
            reports: 2,
          },
          {
            itemId: 'kata:にぎやか',
            kind: 'kata',
            totalAnswers: 196,
            wrongAnswers: 61,
            wrongPct: 31.1,
            reports: 0,
          },
          {
            itemId: 'kanji:届',
            kind: 'kanji',
            totalAnswers: 148,
            wrongAnswers: 44,
            wrongPct: 29.7,
            reports: 1,
          },
        ],
      }
    },

    async getLatsol(days: DaysRange): Promise<LatsolData> {
      const mult = days === 7 ? 0.35 : days === 90 ? 2.4 : 1
      const byLevelType: LatsolData['byLevelType'] = [
        {
          level: 'N5',
          type: 'kosakata',
          attempts: Math.round(148 * mult),
          uniqueAccounts: Math.round(74 * mult),
          avgScorePct: 81.4,
          lowScoreCount: Math.round(14 * mult),
        },
        {
          level: 'N5',
          type: 'tatabahasa',
          attempts: Math.round(132 * mult),
          uniqueAccounts: Math.round(68 * mult),
          avgScorePct: 72.8,
          lowScoreCount: Math.round(28 * mult),
        },
        {
          level: 'N5',
          type: 'membaca',
          attempts: Math.round(96 * mult),
          uniqueAccounts: Math.round(52 * mult),
          avgScorePct: 76.2,
          lowScoreCount: Math.round(16 * mult),
        },
        {
          level: 'N5',
          type: 'mendengar',
          attempts: Math.round(84 * mult),
          uniqueAccounts: Math.round(49 * mult),
          avgScorePct: 68.5,
          lowScoreCount: Math.round(24 * mult),
        },
        {
          level: 'N4',
          type: 'kosakata',
          attempts: Math.round(64 * mult),
          uniqueAccounts: Math.round(36 * mult),
          avgScorePct: 74.1,
          lowScoreCount: Math.round(11 * mult),
        },
        {
          level: 'N4',
          type: 'tatabahasa',
          attempts: Math.round(58 * mult),
          uniqueAccounts: Math.round(32 * mult),
          avgScorePct: 64.9,
          lowScoreCount: Math.round(19 * mult),
        },
        {
          level: 'N4',
          type: 'membaca',
          attempts: Math.round(41 * mult),
          uniqueAccounts: Math.round(25 * mult),
          avgScorePct: 69.3,
          lowScoreCount: Math.round(10 * mult),
        },
        {
          level: 'N4',
          type: 'mendengar',
          attempts: Math.round(35 * mult),
          uniqueAccounts: Math.round(22 * mult),
          avgScorePct: 62.4,
          lowScoreCount: Math.round(13 * mult),
        },
        {
          level: 'N3',
          type: 'kosakata',
          attempts: Math.round(22 * mult),
          uniqueAccounts: Math.round(12 * mult),
          avgScorePct: 66.0,
          lowScoreCount: Math.round(6 * mult),
        },
        {
          level: 'N3',
          type: 'tatabahasa',
          attempts: Math.round(19 * mult),
          uniqueAccounts: Math.round(11 * mult),
          avgScorePct: 58.2,
          lowScoreCount: Math.round(9 * mult),
        },
        {
          level: 'N3',
          type: 'membaca',
          attempts: Math.round(14 * mult),
          uniqueAccounts: Math.round(9 * mult),
          avgScorePct: 61.5,
          lowScoreCount: Math.round(5 * mult),
        },
        {
          level: 'N3',
          type: 'mendengar',
          attempts: Math.round(11 * mult),
          uniqueAccounts: Math.round(8 * mult),
          avgScorePct: 56.4,
          lowScoreCount: Math.round(5 * mult),
        },
      ]
      const totalAttempts = byLevelType.reduce((sum, row) => sum + row.attempts, 0)
      const weighted = byLevelType.reduce((sum, row) => sum + row.avgScorePct * row.attempts, 0)
      return {
        generated: new Date(BASE_UTC).toISOString(),
        days,
        totalAttempts,
        uniqueAccounts: Math.round(134 * mult),
        avgScorePct: totalAttempts ? Math.round((weighted / totalAttempts) * 10) / 10 : 0,
        byLevelType,
      }
    },

    async getSaweria(query: TableQuery): Promise<SaweriaData> {
      const pageData = paginateAndSort(
        MOCK_SAWERIA,
        query,
        (row, q) =>
          row.supporterLabel.toLowerCase().includes(q) || row.message.toLowerCase().includes(q),
        (a, b, sort) => {
          if (sort === 'supporter_label') return a.supporterLabel.localeCompare(b.supporterLabel)
          if (sort === 'amount_raw') return a.amountRaw - b.amountRaw
          if (sort === 'amount_net') return a.amountNet - b.amountNet
          return a.donatedAt.localeCompare(b.donatedAt)
        },
        'donated_at',
      )
      const totalGross = MOCK_SAWERIA.reduce((s, r) => s + r.amountRaw, 0)
      const totalNet = MOCK_SAWERIA.reduce((s, r) => s + r.amountNet, 0)
      const monthlySeries = Array.from({ length: 12 }, (_, idx) => {
        const d = new Date(Date.UTC(2026, idx, 1))
        const gross = idx < 7 ? 0 : 185000 + idx * 65000
        return {
          month: d.toISOString().slice(0, 7),
          totalGross: gross,
          totalNet: Math.round(gross * 0.95),
          txCount: idx < 7 ? 0 : 6 + idx,
        }
      })
      return {
        generated: new Date(BASE_UTC).toISOString(),
        days: query.days,
        totalGross,
        totalNet,
        txCount: MOCK_SAWERIA.length,
        avgAmount: Math.round(totalGross / MOCK_SAWERIA.length),
        monthlySeries,
        ...pageData,
      }
    },

    async getBukuPaw(days: DaysRange): Promise<BukuPawData> {
      const mult = days === 7 ? 0.35 : days === 90 ? 2.1 : 1
      const byPaw = Array.from({ length: 12 }, (_, i) => {
        const pawNum = i + 1
        const downloads = Math.max(4, Math.round((86 - i * 6) * mult))
        return {
          pawId: `paw-${String(pawNum).padStart(2, '0')}`,
          pawNum,
          cityName: 'Fukuoka',
          level: 'N5',
          downloads,
          uniqueAccounts: Math.max(3, Math.round(downloads * 0.78)),
          lastDownloadedAt: isoHoursAgo(i * 6 + 2),
        }
      })
      return {
        generated: new Date(BASE_UTC).toISOString(),
        days,
        totalDownloads: byPaw.reduce((s, r) => s + r.downloads, 0),
        uniqueAccounts: Math.round(164 * mult),
        topPawId: byPaw[0]?.pawId ?? null,
        topPawCount: byPaw[0]?.downloads ?? 0,
        byPaw,
      }
    },

    async getPoll(slug: string): Promise<PollData> {
      const levels = ['N5', 'N4', 'N3']
      const options = {
        feature: ['ngobrol', 'pelafalan', 'n2', 'latsol', 'belum-tahu', 'lainnya'],
        price: ['lt25', '25-50', '50-75', 'gt75', 'gratis'],
        chat: ['harian', 'mingguan', 'sesekali', 'tidak'],
      } as const
      const counts = (Object.keys(options) as (keyof typeof options)[]).flatMap((question) =>
        options[question].flatMap((option, i) =>
          levels.map((level, j) => ({
            question,
            option,
            level,
            count: ((i + 2) * (3 - j) * 7) % 23,
          })),
        ),
      )
      return {
        generated: new Date(BASE_UTC).toISOString(),
        slug,
        startsAt: isoHoursAgo(72),
        endsAt: isoHoursAgo(-264),
        total: 128,
        byLevel: { N5: 74, N4: 39, N3: 15 },
        counts,
        texts: [
          {
            createdAt: isoHoursAgo(3),
            level: 'N5',
            locale: 'id',
            kind: 'lainnya',
            text: 'Kuis kanji harian',
          },
          {
            createdAt: isoHoursAgo(9),
            level: 'N4',
            locale: 'en',
            kind: 'pesan',
            text: 'Love the cats!',
          },
        ],
      }
    },

    async setPollWindow() {},

    async getPlanNotes() {
      return [
        {
          id: 'isian-2',
          createdAt: new Date(Date.now() - 3600_000).toISOString(),
          locale: 'id',
          note: 'Semoga ada paket pelajar. Aku masih sekolah, jadi uang jajannya harus dibagi, tapi pengen banget lanjut sampai N3 di sini.',
        },
        {
          id: 'isian-1',
          createdAt: new Date(Date.now() - 7200_000).toISOString(),
          locale: 'en',
          note: 'Happy to support atum!',
        },
      ]
    },

    async getAnnouncements() {
      return announcements
    },

    async createAnnouncement(draft: AnnouncementDraft, emails: string[]) {
      announcements = [
        {
          ...draft,
          id: `contoh-${announcements.length + 1}`,
          active: true,
          createdAt: new Date().toISOString(),
          status: new Date(draft.startsAt).getTime() > Date.now() ? 'nanti' : 'tayang',
          targets: emails.length,
          seen: 0,
          taps: 0,
          answers: {},
        },
        ...announcements,
      ]
      return emails.length
    },

    async getRank() {
      return rank
    },

    async hideRankPlayer(ref: string, hidden: boolean) {
      const rows = rank.rows.map((row) => (row.ref === ref ? { ...row, hidden } : row))
      rank = { ...rank, rows, hidden: rows.filter((row) => row.hidden).length }
    },

    async getEventPaused() {
      return eventPaused
    },

    async setEventPaused(paused: boolean) {
      eventPaused = paused
    },

    async getAccess() {
      return access
    },

    async setAccess(lockAt: string | null, shop: boolean) {
      access = { ...access, lockAt, shop }
    },

    async grantAccess(_email: string, kind: PlanKind, months: number | null) {
      access = { ...access, [kind]: access[kind] + 1 }
      return months ? new Date(BASE_UTC + months * 30 * DAY_MS).toISOString() : null
    },

    async revokeAccess(_email: string, kind: PlanKind) {
      access = { ...access, [kind]: access[kind] - 1 }
      return 1
    },

    async getPurchases(invoice?: string) {
      const wanted = invoice?.trim().toUpperCase()
      const paid = purchases.filter((row) => row.status === 'paid')
      return {
        paid: paid.length,
        revenue: paid.reduce((sum, row) => sum + row.price, 0),
        attention: purchases.filter((row) => row.status === 'attention').length,
        rows: wanted ? purchases.filter((row) => row.invoice === wanted) : purchases,
      }
    },

    async checkPurchase(invoice: string) {
      return purchases.find((row) => row.invoice === invoice)?.status ?? null
    },

    async refundPurchase(invoice: string) {
      purchases = purchases.map((row) =>
        row.invoice === invoice
          ? { ...row, status: 'refunded', refundedAt: new Date(BASE_UTC).toISOString() }
          : row,
      )
    },

    async setAnnouncementActive(id: string, active: boolean) {
      announcements = announcements.map((row) =>
        row.id === id ? { ...row, active, status: active ? 'tayang' : 'mati' } : row,
      )
    },

    async getHealth(query: TableQuery): Promise<HealthData> {
      const days = query.days
      const dailySeries = Array.from({ length: days }, (_, idx) => ({
        day: dayIso(days - 1 - idx),
        count: (idx * 3 + 1) % 5,
      }))
      const pageData = paginateAndSort(
        MOCK_ERRORS,
        query,
        (row, q) =>
          row.message.toLowerCase().includes(q) ||
          row.route.toLowerCase().includes(q) ||
          row.kind.toLowerCase().includes(q) ||
          row.appVersion.toLowerCase().includes(q),
        (a, b, sort) => {
          if (sort === 'kind') return a.kind.localeCompare(b.kind)
          if (sort === 'route') return a.route.localeCompare(b.route)
          if (sort === 'app_version') return a.appVersion.localeCompare(b.appVersion)
          return a.createdAt.localeCompare(b.createdAt)
        },
        'created_at',
      )
      return {
        generated: new Date(BASE_UTC).toISOString(),
        days,
        dbTime: new Date(BASE_UTC).toISOString(),
        errorCount: MOCK_ERRORS.length,
        reportCount: 9,
        dailySeries,
        ...pageData,
        buildInfo: {
          version: __APP_VERSION__,
          commit: '1b6b3d6',
          branch: 'claude/new-session-2823kr',
          builtAt: new Date(BASE_UTC - 2 * 3600 * 1000).toISOString(),
        },
        dbLatencyMs: 24,
      }
    },
  }
}
