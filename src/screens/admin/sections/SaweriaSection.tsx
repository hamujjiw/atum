import { useState } from 'react'
import { cx } from '@/lib/cx'
import {
  adminDashboardService,
  type DaysRange,
  type SaweriaRow,
  type SortDir,
} from '@/services/adminDashboard'
import { useDashboardDays } from '../adminContext'
import styles from '../AdminSection.module.css'
import { AdminErrorBanner } from '../components/AdminErrorBanner'
import { DataTable, type DataColumn } from '../components/DataTable'
import { KpiGrid } from '../components/KpiCard'
import { MetricChart } from '../components/MetricChart'
import { fmtNum, fmtRupiah, fmtShortMonth, fmtWib } from '../format'
import { useAdminQuery } from '../useAdminQuery'

const SAWERIA_COLUMNS: DataColumn<SaweriaRow>[] = [
  {
    key: 'donated_at',
    label: 'Waktu',
    sortable: true,
    render: (row) => fmtWib(row.donatedAt),
  },
  {
    key: 'supporter_label',
    label: 'Pendukung',
    sortable: true,
    render: (row) => row.supporterLabel || 'Anonim',
  },
  {
    key: 'amount_raw',
    label: 'Nominal',
    align: 'right',
    sortable: true,
    render: (row) => fmtRupiah(row.amountRaw),
  },
  {
    key: 'message',
    label: 'Pesan',
    render: (row) => row.message || '-',
  },
  {
    key: 'source',
    label: 'Sumber',
    render: (row) => (
      <span
        className={cx(
          styles.badge,
          row.source === 'webhook' && styles.badgeWarn,
          row.source === 'manual' && styles.badgePrimary,
        )}
      >
        {row.source === 'webhook' ? 'Webhook' : row.source === 'manual' ? 'Manual' : 'CSV'}
      </span>
    ),
  },
]

function fmtRupiahCompact(value: number): string {
  if (value >= 1_000_000) return `Rp${(value / 1_000_000).toFixed(1)}jt`
  if (value >= 1_000) return `Rp${Math.round(value / 1_000)}rb`
  return `Rp${value}`
}

export function SaweriaSection() {
  const days = useDashboardDays()
  const [search, setSearch] = useState('')
  const [sortKey, setSortKey] = useState('donated_at')
  const [sortDir, setSortDir] = useState<SortDir>('desc')
  const [pageState, setPageState] = useState<{ days: DaysRange; page: number }>({ days, page: 1 })
  const page = pageState.days === days ? pageState.page : 1

  const queryKey = `saweria:${days}:${search}:${sortKey}:${sortDir}:${page}`
  const { data, loading, error, errorCode, errorMessage, reload } = useAdminQuery(queryKey, () =>
    adminDashboardService.getSaweria({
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
        title="Gagal memuat data Saweria."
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
        Memuat data Saweria...
      </div>
    )
  }

  return (
    <>
      {error && (
        <AdminErrorBanner
          title="Gagal memperbarui data Saweria. Menampilkan data sebelumnya."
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
              label: 'Total dukungan',
              value: fmtRupiah(data.totalGross),
              sub: `Bersih ${fmtRupiah(data.totalNet)}`,
              icon: 'heart',
              featured: true,
              compact: true,
            },
            {
              label: 'Jumlah dukungan',
              value: fmtNum(data.txCount),
              icon: 'star',
              tone: 'streak',
            },
            {
              label: 'Rata-rata',
              value: fmtRupiah(data.avgAmount),
              icon: 'wallet',
              tone: 'warn',
              compact: true,
            },
          ]}
        />

        <MetricChart
          title="Dukungan per bulan"
          caption="12 bulan terakhir"
          tone="warn"
          valueFormatter={fmtRupiahCompact}
          data={data.monthlySeries.map((point) => ({
            key: point.month,
            label: fmtShortMonth(point.month),
            value: point.totalGross,
            tooltip: `${fmtShortMonth(point.month)}: ${fmtRupiah(point.totalGross)} (${fmtNum(point.txCount)} transaksi)`,
          }))}
        />
      </div>

      <DataTable
        title="Dukungan terbaru"
        columns={SAWERIA_COLUMNS}
        rows={data.rows}
        rowKey={(row, idx) => `${row.donatedAt}-${row.supporterLabel}-${idx}`}
        searchPlaceholder="Cari pendukung atau pesan..."
        emptyText="Belum ada dukungan tercatat pada rentang ini."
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
