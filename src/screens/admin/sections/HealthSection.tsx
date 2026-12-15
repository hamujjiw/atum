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
  const { data, loading, error } = useAdminQuery(queryKey, () =>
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
      <div className={cx(styles.state, styles.error)} role="alert">
        Gagal memuat status kesehatan.
      </div>
    )
  }

  if (!data) {
    return (
      <div className={styles.state} role="status">
        Memuat status kesehatan...
      </div>
    )
  }

  const deployTitle = data.buildInfo
    ? `v${data.buildInfo.version} · ${data.buildInfo.commit}`
    : `v${__APP_VERSION__}`
  const deploySub = data.buildInfo?.builtAt ? fmtWib(data.buildInfo.builtAt) : 'Info build lokal'

  return (
    <>
      {error && (
        <div className={cx(styles.state, styles.error)} role="alert">
          Gagal memperbarui status kesehatan. Menampilkan data sebelumnya.
        </div>
      )}
      <KpiGrid
        items={[
          {
            label: 'Status layanan',
            value: 'Sehat',
            sub: `Respon DB ${fmtNum(data.dbLatencyMs)} ms`,
            icon: 'check',
            tone: 'success',
          },
          {
            label: 'Deploy terakhir',
            value: deployTitle,
            sub: deploySub,
            icon: 'bolt',
            tone: 'primary',
            compact: true,
          },
          {
            label: 'Error tercatat',
            value: fmtNum(data.errorCount),
            sub: `${days} hari terakhir`,
            icon: 'alert',
            tone: data.errorCount > 0 ? 'danger' : 'success',
          },
          {
            label: 'Laporan soal',
            value: fmtNum(data.reportCount),
            sub: `${days} hari terakhir`,
            icon: 'flag',
            tone: 'warn',
          },
        ]}
      />

      <MetricChart
        title="Error klien per hari"
        caption={`${days} hari terakhir`}
        tone="danger"
        data={data.dailySeries.map((point) => ({
          key: point.day,
          label: fmtShortDay(point.day),
          value: point.count,
        }))}
      />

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
