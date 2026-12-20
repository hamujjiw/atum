import { adminDashboardService, type OverviewCohortRow } from '@/services/adminDashboard'
import { useDashboardDays } from '../adminContext'
import styles from '../AdminSection.module.css'
import { AdminErrorBanner } from '../components/AdminErrorBanner'
import { DataTable, type DataColumn } from '../components/DataTable'
import { KpiGrid } from '../components/KpiCard'
import { MetricChart } from '../components/MetricChart'
import { fmtNum, fmtRatioPct, fmtShortDay } from '../format'
import { useAdminQuery } from '../useAdminQuery'

const COHORT_COLUMNS: DataColumn<OverviewCohortRow>[] = [
  {
    key: 'week',
    label: 'Minggu',
    sortable: true,
    sortValue: (row) => row.week,
    searchText: (row) => `${row.week} ${fmtShortDay(row.week)}`,
    render: (row) => fmtShortDay(row.week),
  },
  {
    key: 'accounts',
    label: 'Akun baru',
    align: 'right',
    sortable: true,
    sortValue: (row) => row.accounts,
    render: (row) => fmtNum(row.accounts),
  },
  {
    key: 'd1',
    label: 'Retensi D1',
    align: 'right',
    sortable: true,
    sortValue: (row) => (row.d1Eligible ? row.d1Returned / row.d1Eligible : -1),
    render: (row) => fmtRatioPct(row.d1Returned, row.d1Eligible),
  },
  {
    key: 'd7',
    label: 'Retensi D7',
    align: 'right',
    sortable: true,
    sortValue: (row) => (row.d7Eligible ? row.d7Returned / row.d7Eligible : -1),
    render: (row) => fmtRatioPct(row.d7Returned, row.d7Eligible),
  },
  {
    key: 'd30',
    label: 'Retensi D30',
    align: 'right',
    sortable: true,
    sortValue: (row) => (row.d30Eligible ? row.d30Returned / row.d30Eligible : -1),
    render: (row) => fmtRatioPct(row.d30Returned, row.d30Eligible),
  },
]

export function OverviewSection() {
  const days = useDashboardDays()
  const { data, loading, error, errorCode, errorMessage, reload } = useAdminQuery(
    `overview:${days}`,
    () => adminDashboardService.getOverview(days),
  )

  if (error && !data) {
    return (
      <AdminErrorBanner
        title="Gagal memuat data ringkasan."
        errorCode={errorCode}
        errorMessage={errorMessage}
        retrying={loading}
        onRetry={reload}
      />
    )
  }

  if (!data) {
    return (
      <div className={styles.state} role="status">
        Memuat ringkasan...
      </div>
    )
  }

  const { d1, d7, d30 } = data.retention
  // Titik terakhir deret adalah hari ini yang belum selesai, jadi rata-rata hanya memakai hari penuh.
  const today = data.dailySeries.at(-1)
  const fullDays = data.dailySeries.slice(0, -1).slice(-7)
  const avgActive = fullDays.length
    ? Math.round(fullDays.reduce((sum, point) => sum + point.active, 0) / fullDays.length)
    : data.dau

  return (
    <>
      {error && (
        <AdminErrorBanner
          title="Gagal memperbarui data ringkasan. Menampilkan data sebelumnya."
          errorCode={errorCode}
          errorMessage={errorMessage}
          retrying={loading}
          onRetry={reload}
        />
      )}
      <div className={styles.bento}>
        <KpiGrid
          items={[
            {
              label: 'Total pengguna terdaftar',
              value: fmtNum(data.totalAccounts),
              sub: 'Sejak awal',
              icon: 'user',
              featured: true,
            },
            {
              label: 'Aktif hari ini',
              value: fmtNum(today?.active ?? data.dau),
              sub: `WAU ${fmtNum(data.wau)}, MAU ${fmtNum(data.mau)}`,
              icon: 'flame',
              tone: 'streak',
            },
            {
              label: 'Rata-rata aktif',
              value: fmtNum(avgActive),
              sub: fullDays.length
                ? `Per hari, ${fullDays.length} hari terakhir`
                : 'Belum ada hari penuh',
              icon: 'clock',
              tone: 'accent',
            },
            {
              label: 'Pendaftar baru',
              value: fmtNum(data.newSignups),
              icon: 'star',
              tone: 'info',
            },
            {
              label: 'Retensi D1',
              value: fmtRatioPct(d1.returned, d1.eligible),
              sub: `D7 ${fmtRatioPct(d7.returned, d7.eligible)}, D30 ${fmtRatioPct(d30.returned, d30.eligible)}`,
              icon: 'check',
              tone: 'success',
            },
          ]}
        />

        <MetricChart
          title="Aktivitas & pendaftar harian"
          primaryLabel="Aktif harian"
          secondaryLabel="Pendaftar baru"
          data={data.dailySeries.map((point) => ({
            key: point.day,
            label: fmtShortDay(point.day),
            value: point.active,
            secondaryValue: point.signups,
          }))}
        />
      </div>

      <DataTable
        title="Kohort retensi mingguan"
        columns={COHORT_COLUMNS}
        rows={data.cohorts}
        rowKey={(row) => row.week}
        defaultSortKey="week"
        defaultSortDir="desc"
        searchPlaceholder="Cari minggu..."
        emptyText="Belum ada data kohort pada rentang ini."
      />
    </>
  )
}
