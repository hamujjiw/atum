import { useState } from 'react'
import { cx } from '@/lib/cx'
import {
  adminDashboardService,
  type DaysRange,
  type LoginRow,
  type SortDir,
} from '@/services/adminDashboard'
import { useDashboardDays } from '../adminContext'
import styles from '../AdminSection.module.css'
import { DataTable, type DataColumn } from '../components/DataTable'
import { KpiGrid } from '../components/KpiCard'
import { MetricChart } from '../components/MetricChart'
import { fmtNum, fmtPct, fmtShortDay, fmtWib } from '../format'
import { useAdminQuery } from '../useAdminQuery'

const PROVIDER_LABEL: Record<LoginRow['provider'], string> = {
  google: 'Google',
  email: 'Email',
  other: 'Lainnya',
}

const LOGIN_COLUMNS: DataColumn<LoginRow>[] = [
  {
    key: 'logged_in_at',
    label: 'Waktu',
    sortable: true,
    render: (row) => fmtWib(row.loggedAt),
  },
  {
    key: 'masked_email',
    label: 'Email',
    sortable: true,
    render: (row) => row.maskedEmail,
  },
  {
    key: 'provider',
    label: 'Metode',
    sortable: true,
    render: (row) => (
      <span className={cx(styles.badge, row.provider === 'google' && styles.badgePrimary)}>
        {PROVIDER_LABEL[row.provider]}
      </span>
    ),
  },
  {
    key: 'account_state',
    label: 'Status',
    sortable: true,
    render: (row) => (
      <span className={cx(styles.badge, row.accountState === 'baru' && styles.badgeSuccess)}>
        {row.accountState === 'baru' ? 'Akun baru' : 'Kembali'}
      </span>
    ),
  },
]

export function LoginSection() {
  const days = useDashboardDays()
  const [search, setSearch] = useState('')
  const [sortKey, setSortKey] = useState('logged_in_at')
  const [sortDir, setSortDir] = useState<SortDir>('desc')
  const [pageState, setPageState] = useState<{ days: DaysRange; page: number }>({ days, page: 1 })
  const page = pageState.days === days ? pageState.page : 1

  const queryKey = `logins:${days}:${search}:${sortKey}:${sortDir}:${page}`
  const { data, loading, error } = useAdminQuery(queryKey, () =>
    adminDashboardService.getLogins({
      days,
      search,
      sort: sortKey,
      dir: sortDir,
      page,
      pageSize: 20,
    }),
  )

  if (error && !data) {
    return (
      <div className={cx(styles.state, styles.error)} role="alert">
        Gagal memuat data login.
      </div>
    )
  }

  if (!data) {
    return (
      <div className={styles.state} role="status">
        Memuat data login...
      </div>
    )
  }

  return (
    <>
      {error && (
        <div className={cx(styles.state, styles.error)} role="alert">
          Gagal memperbarui data login. Menampilkan data sebelumnya.
        </div>
      )}
      <KpiGrid
        items={[
          {
            label: 'Total login',
            value: fmtNum(data.totalLogins),
            sub: `${days} hari terakhir`,
            icon: 'user',
            featured: true,
          },
          {
            label: 'Akun unik',
            value: fmtNum(data.uniqueAccounts),
            sub: `${days} hari terakhir`,
            icon: 'seal',
            tone: 'info',
          },
          {
            label: 'Login Google',
            value: fmtPct(data.googlePct),
            sub: 'Sisanya email',
            icon: 'bolt',
            tone: 'success',
          },
        ]}
      />

      <MetricChart
        title="Login per hari"
        caption={`${days} hari terakhir`}
        data={data.dailySeries.map((point) => ({
          key: point.day,
          label: fmtShortDay(point.day),
          value: point.count,
        }))}
      />

      <DataTable
        title="Login terbaru"
        columns={LOGIN_COLUMNS}
        rows={data.rows}
        rowKey={(row, idx) => `${row.loggedAt}-${row.maskedEmail}-${idx}`}
        searchPlaceholder="Cari email atau metode..."
        emptyText="Belum ada catatan login pada rentang ini."
        server={{
          totalRows: data.totalRows,
          page: data.page,
          search,
          sortKey,
          sortDir,
          loading,
          onSearch: (next) => {
            setSearch(next)
            setPageState({ days, page: 1 })
          },
          onSort: (key, dir) => {
            setSortKey(key)
            setSortDir(dir)
            setPageState({ days, page: 1 })
          },
          onPage: (next) => setPageState({ days, page: next }),
        }}
      />
    </>
  )
}
