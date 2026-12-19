import { cx } from '@/lib/cx'
import { adminDashboardService, type LatsolRow } from '@/services/adminDashboard'
import { useDashboardDays } from '../adminContext'
import styles from '../AdminSection.module.css'
import { AdminErrorBanner } from '../components/AdminErrorBanner'
import { DataTable, type DataColumn } from '../components/DataTable'
import { KpiGrid } from '../components/KpiCard'
import { MetricChart } from '../components/MetricChart'
import { fmtNum, fmtPct } from '../format'
import { useAdminQuery } from '../useAdminQuery'

const TYPE_LABEL: Record<LatsolRow['type'], string> = {
  kosakata: 'Kosakata',
  tatabahasa: 'Tata bahasa',
  membaca: 'Membaca',
  mendengar: 'Mendengar',
}

const SHORT_TYPE: Record<LatsolRow['type'], string> = {
  kosakata: 'Kosa',
  tatabahasa: 'Tata',
  membaca: 'Baca',
  mendengar: 'Dengar',
}

const LATSOL_COLUMNS: DataColumn<LatsolRow>[] = [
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
    key: 'type',
    label: 'Jenis',
    sortable: true,
    sortValue: (row) => TYPE_LABEL[row.type],
    render: (row) => TYPE_LABEL[row.type],
  },
  {
    key: 'attempts',
    label: 'Percobaan',
    align: 'right',
    sortable: true,
    sortValue: (row) => row.attempts,
    render: (row) => fmtNum(row.attempts),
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
    key: 'avgScorePct',
    label: 'Rata-rata skor',
    align: 'right',
    sortable: true,
    sortValue: (row) => row.avgScorePct,
    render: (row) => (row.attempts > 0 ? fmtPct(row.avgScorePct) : '-'),
  },
  {
    key: 'lowScoreCount',
    label: 'Skor < 60%',
    align: 'right',
    sortable: true,
    sortValue: (row) => row.lowScoreCount,
    render: (row) => fmtNum(row.lowScoreCount),
  },
]

export function LatsolSection() {
  const days = useDashboardDays()
  const { data, loading, error, errorCode, errorMessage, reload } = useAdminQuery(
    `latsol:${days}`,
    () => adminDashboardService.getLatsol(days),
  )

  if (error && !data) {
    return (
      <AdminErrorBanner
        title="Gagal memuat data latsol."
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
        Memuat data latsol...
      </div>
    )
  }

  return (
    <>
      {error && (
        <AdminErrorBanner
          title="Gagal memperbarui data latsol. Menampilkan data sebelumnya."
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
              label: 'Total percobaan',
              value: fmtNum(data.totalAttempts),
              icon: 'trophy',
              featured: true,
            },
            {
              label: 'Rata-rata skor',
              value: data.totalAttempts > 0 ? fmtPct(data.avgScorePct) : '-',
              icon: 'star',
              tone: 'success',
            },
            {
              label: 'Akun peserta',
              value: fmtNum(data.uniqueAccounts),
              icon: 'user',
              tone: 'info',
            },
          ]}
        />

        <MetricChart
          title="Skor per level dan jenis"
          valueFormatter={(val) => `${val}%`}
          maxValue={100}
          data={data.byLevelType.map((row) => ({
            key: `${row.level}-${row.type}`,
            label: `${row.level} ${SHORT_TYPE[row.type]}`,
            value: Math.round(row.avgScorePct),
            tooltip: `${row.level} ${TYPE_LABEL[row.type]}: ${fmtPct(row.avgScorePct)} (${fmtNum(row.attempts)} percobaan)`,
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
        title="Rincian latsol per level dan jenis"
        columns={LATSOL_COLUMNS}
        rows={data.byLevelType}
        rowKey={(row) => `${row.level}-${row.type}`}
        defaultSortKey="attempts"
        defaultSortDir="desc"
        searchPlaceholder="Cari level atau jenis..."
        emptyText="Belum ada percobaan latsol pada rentang ini."
      />
    </>
  )
}
