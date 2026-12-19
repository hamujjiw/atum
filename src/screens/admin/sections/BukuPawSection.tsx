import { cx } from '@/lib/cx'
import { adminDashboardService, type BukuPawDownloadRow } from '@/services/adminDashboard'
import { useDashboardDays } from '../adminContext'
import styles from '../AdminSection.module.css'
import { AdminErrorBanner } from '../components/AdminErrorBanner'
import { DataTable, type DataColumn } from '../components/DataTable'
import { KpiGrid } from '../components/KpiCard'
import { MetricChart } from '../components/MetricChart'
import { fmtNum, fmtWib } from '../format'
import { useAdminQuery } from '../useAdminQuery'

const BUKU_PAW_COLUMNS: DataColumn<BukuPawDownloadRow>[] = [
  {
    key: 'pawNum',
    label: 'Paw',
    sortable: true,
    sortValue: (row) => row.pawNum,
    searchText: (row) => `${row.pawId} Paw ${row.pawNum}`,
    render: (row) => `Paw ${row.pawNum}`,
  },
  {
    key: 'cityName',
    label: 'Kota',
    sortable: true,
    sortValue: (row) => row.cityName,
    render: (row) => row.cityName,
  },
  {
    key: 'level',
    label: 'Level',
    sortable: true,
    sortValue: (row) => row.level,
    render: (row) => (
      <span
        className={cx(
          styles.badge,
          row.level === 'N5' && styles.badgePrimary,
          row.level === 'N4' && styles.badgeSuccess,
          row.level === 'N3' && styles.badgeWarn,
          row.level === 'N2' && styles.badgeWarn,
        )}
      >
        {row.level}
      </span>
    ),
  },
  {
    key: 'downloads',
    label: 'Unduhan',
    align: 'right',
    sortable: true,
    sortValue: (row) => row.downloads,
    render: (row) => fmtNum(row.downloads),
  },
  {
    key: 'uniqueAccounts',
    label: 'Akun unik',
    align: 'right',
    sortable: true,
    sortValue: (row) => row.uniqueAccounts,
    render: (row) => fmtNum(row.uniqueAccounts),
  },
  {
    key: 'lastDownloadedAt',
    label: 'Terakhir diunduh',
    sortable: true,
    sortValue: (row) => row.lastDownloadedAt,
    render: (row) => fmtWib(row.lastDownloadedAt),
  },
]

function pawLabel(pawId: string | null): string {
  if (!pawId) return '-'
  const num = Number(pawId.replace(/^paw-/, ''))
  return Number.isFinite(num) ? `Paw ${num}` : pawId
}

export function BukuPawSection() {
  const days = useDashboardDays()
  const { data, loading, error, errorCode, errorMessage, reload } = useAdminQuery(
    `bukupaw:${days}`,
    () => adminDashboardService.getBukuPaw(days),
  )

  if (error && !data) {
    return (
      <AdminErrorBanner
        title="Gagal memuat data Buku Paw."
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
        Memuat data Buku Paw...
      </div>
    )
  }

  return (
    <>
      {error && (
        <AdminErrorBanner
          title="Gagal memperbarui data Buku Paw. Menampilkan data sebelumnya."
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
              label: 'Total unduhan',
              value: fmtNum(data.totalDownloads),
              icon: 'download',
              featured: true,
            },
            {
              label: 'Pengunduh unik',
              value: fmtNum(data.uniqueAccounts),
              icon: 'user',
              tone: 'success',
            },
            {
              label: 'Paw terpopuler',
              value: pawLabel(data.topPawId),
              sub: data.topPawCount > 0 ? `${fmtNum(data.topPawCount)} unduhan` : 'Belum ada',
              icon: 'book',
              tone: 'accent',
            },
          ]}
        />

        <MetricChart
          title="Unduhan Buku Paw teratas"
          layout="horizontal"
          data={data.byPaw.slice(0, 12).map((row) => ({
            key: row.pawId,
            label: `Paw ${row.pawNum} · ${row.cityName}`,
            value: row.downloads,
            tone:
              row.level === 'N4'
                ? 'success'
                : row.level === 'N3' || row.level === 'N2'
                  ? 'warn'
                  : 'primary',
          }))}
        />
      </div>

      <DataTable
        title="Unduhan per Paw"
        columns={BUKU_PAW_COLUMNS}
        rows={data.byPaw}
        rowKey={(row) => row.pawId}
        defaultSortKey="downloads"
        defaultSortDir="desc"
        searchPlaceholder="Cari Paw, kota, atau level..."
        emptyText="Belum ada unduhan Buku Paw pada rentang ini."
      />
    </>
  )
}
