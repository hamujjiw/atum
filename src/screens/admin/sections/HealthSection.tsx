import { useState } from 'react'
import { cx } from '@/lib/cx'
import {
  adminDashboardService,
  type DaysRange,
  type HealthErrorRow,
  type SortDir,
} from '@/services/adminDashboard'
import { useDashboardDays } from '../adminContext'
import styles from '../AdminSection.module.css'
import { AdminErrorBanner } from '../components/AdminErrorBanner'
import { DataTable, type DataColumn } from '../components/DataTable'
import { KpiGrid } from '../components/KpiCard'
import { MetricChart } from '../components/MetricChart'
import { fmtNum, fmtShortDay, fmtWib } from '../format'
import { useAdminQuery } from '../useAdminQuery'

const KIND_LABEL: Record<HealthErrorRow['kind'], string> = {
  error: 'Runtime',
  unhandledrejection: 'Promise',
  preload: 'Preload',
  sync: 'Sinkron',
}

const ERROR_COLUMNS: DataColumn<HealthErrorRow>[] = [
  {
    key: 'created_at',
    label: 'Waktu',
    sortable: true,
    render: (row) => fmtWib(row.createdAt),
  },
  {
    key: 'kind',
    label: 'Jenis',
    sortable: true,
    render: (row) => (
      <span className={cx(styles.badge, row.kind === 'error' && styles.badgeDanger)}>
        {KIND_LABEL[row.kind]}
      </span>
    ),
  },
  {
    key: 'message',
    label: 'Pesan',
    render: (row) => row.message,
  },
  {
    key: 'route',
    label: 'Rute',
    sortable: true,
    render: (row) => row.route || '-',
  },
  {
    key: 'app_version',
    label: 'Versi',
    sortable: true,
    render: (row) => (row.appVersion ? `v${row.appVersion}` : '-'),
  },
]

export function HealthSection() {
  const days = useDashboardDays()
  const [search, setSearch] = useState('')
  const [sortKey, setSortKey] = useState('created_at')
  const [sortDir, setSortDir] = useState<SortDir>('desc')
  const [pageState, setPageState] = useState<{ days: DaysRange; page: number }>({ days, page: 1 })
  const page = pageState.days === days ? pageState.page : 1

  const queryKey = `health:${days}:${search}:${sortKey}:${sortDir}:${page}`
  const { data, loading, error, errorCode, errorMessage, reload } = useAdminQuery(queryKey, () =>
    adminDashboardService.getHealth({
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
      <AdminErrorBanner
        title="Gagal memuat status kesehatan."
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
        Memuat status kesehatan...
      </div>
    )
  }

  const deployTitle = data.buildInfo ? `v${data.buildInfo.version}` : `v${__APP_VERSION__}`
  const deploySub = data.buildInfo?.builtAt
    ? `${data.buildInfo.commit} · ${fmtWib(data.buildInfo.builtAt)}`
    : 'Info build lokal'

  return (
    <>
      {error && (
        <AdminErrorBanner
          title="Gagal memperbarui status kesehatan. Menampilkan data sebelumnya."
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
              label: 'Status layanan',
              value: 'Sehat',
              sub: `DB ${fmtNum(data.dbLatencyMs)} ms`,
              icon: 'check',
              featured: true,
            },
            {
              label: 'Deploy terakhir',
              value: deployTitle,
              sub: deploySub,
              icon: 'bolt',
              tone: 'primary',
              wide: true,
            },
            {
              label: 'Error tercatat',
              value: fmtNum(data.errorCount),
              icon: 'alert',
              tone: data.errorCount > 0 ? 'danger' : 'success',
            },
            {
              label: 'Laporan soal',
              value: fmtNum(data.reportCount),
              icon: 'flag',
              tone: 'warn',
            },
          ]}
        />

        <MetricChart
          title="Error klien per hari"
          tone="danger"
          data={data.dailySeries.map((point) => ({
            key: point.day,
            label: fmtShortDay(point.day),
            value: point.count,
          }))}
        />
      </div>

      <DataTable
        title="Error terbaru"
        columns={ERROR_COLUMNS}
        rows={data.rows}
        rowKey={(row, idx) => `${row.createdAt}-${row.kind}-${idx}`}
        searchPlaceholder="Cari pesan, rute, atau jenis..."
        emptyText="Tidak ada error tercatat pada rentang ini."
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
