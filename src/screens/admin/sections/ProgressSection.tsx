import { useState } from 'react'
import { AdminErrorBanner } from '../components/AdminErrorBanner'
import { AdminSegmented } from '../components/AdminSegmented'
import { cx } from '@/lib/cx'
import {
  adminDashboardService,
  type DroppedPawRow,
  type HardestItemRow,
} from '@/services/adminDashboard'
import { useDashboardDays } from '../adminContext'
import styles from '../AdminSection.module.css'
import { DataTable, type DataColumn } from '../components/DataTable'
import { KpiGrid } from '../components/KpiCard'
import { MetricChart } from '../components/MetricChart'
import { fmtNum, fmtPct } from '../format'
import { useAdminQuery } from '../useAdminQuery'

type ProgressTableMode = 'dropped' | 'hardest'

const KIND_LABEL: Record<HardestItemRow['kind'], string> = {
  item: 'Pola & soal',
  kata: 'Kosakata',
  kanji: 'Kanji',
}

const DROPPED_COLUMNS: DataColumn<DroppedPawRow>[] = [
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
    key: 'stoppedUsers',
    label: 'Berhenti',
    align: 'right',
    sortable: true,
    sortValue: (row) => row.stoppedUsers,
    render: (row) => fmtNum(row.stoppedUsers),
  },
  {
    key: 'completedUsers',
    label: 'Selesai',
    align: 'right',
    sortable: true,
    sortValue: (row) => row.completedUsers,
    render: (row) => fmtNum(row.completedUsers),
  },
  {
    key: 'dropPct',
    label: 'Rasio berhenti',
    align: 'right',
    sortable: true,
    sortValue: (row) => row.dropPct,
    render: (row) => fmtPct(row.dropPct),
  },
]

const HARDEST_COLUMNS: DataColumn<HardestItemRow>[] = [
  {
    key: 'itemId',
    label: 'Butir',
    sortable: true,
    sortValue: (row) => row.itemId,
    render: (row) => row.itemId,
  },
  {
    key: 'kind',
    label: 'Jenis',
    sortable: true,
    sortValue: (row) => KIND_LABEL[row.kind],
    render: (row) => <span className={styles.badge}>{KIND_LABEL[row.kind]}</span>,
  },
  {
    key: 'totalAnswers',
    label: 'Jawab (kumulatif)',
    align: 'right',
    sortable: true,
    sortValue: (row) => row.totalAnswers,
    render: (row) => fmtNum(row.totalAnswers),
  },
  {
    key: 'wrongAnswers',
    label: 'Salah (kumulatif)',
    align: 'right',
    sortable: true,
    sortValue: (row) => row.wrongAnswers,
    render: (row) => fmtNum(row.wrongAnswers),
  },
  {
    key: 'wrongPct',
    label: 'Tingkat salah',
    align: 'right',
    sortable: true,
    sortValue: (row) => row.wrongPct,
    render: (row) => (
      <span className={cx(styles.badge, row.wrongPct >= 30 && styles.badgeDanger)}>
        {fmtPct(row.wrongPct)}
      </span>
    ),
  },
  {
    key: 'reports',
    label: 'Laporan',
    align: 'right',
    sortable: true,
    sortValue: (row) => row.reports,
    render: (row) => fmtNum(row.reports),
  },
]

export function ProgressSection() {
  const days = useDashboardDays()
  const [tableMode, setTableMode] = useState<ProgressTableMode>('dropped')
  const { data, loading, error, errorCode, errorMessage, reload } = useAdminQuery(
    `progress:${days}`,
    () => adminDashboardService.getProgress(days),
  )

  if (error && !data) {
    return (
      <AdminErrorBanner
        title="Gagal memuat data progres."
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
        Memuat data progres...
      </div>
    )
  }

  const topDropped = data.droppedPaws[0]
  const modeToggle = (
    <AdminSegmented<ProgressTableMode>
      label="Jenis tabel progres"
      value={tableMode}
      options={[
        { value: 'dropped', label: 'Paw ditinggalkan' },
        { value: 'hardest', label: 'Soal tersulit' },
      ]}
      onChange={setTableMode}
      className={styles.modeSeg}
    />
  )

  return (
    <>
      {error && (
        <AdminErrorBanner
          title="Gagal memperbarui data progres. Menampilkan data sebelumnya."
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
              label: 'Aktif belajar',
              value: fmtNum(data.learnersInRange),
              icon: 'flame',
              featured: true,
            },
            {
              label: 'Pengguna N5',
              value: fmtNum(data.n5Learners),
              sub: 'Fukuoka · Hiroshima',
              icon: 'map',
              tone: 'info',
            },
            {
              label: 'Drop-off tertinggi',
              value: topDropped ? `Paw ${topDropped.pawNum}` : '-',
              sub: topDropped
                ? `${fmtNum(topDropped.stoppedUsers)} berhenti · ${topDropped.cityName}`
                : 'Belum ada data',
              icon: 'flag',
              tone: 'warn',
            },
            {
              label: 'Pengguna N4 · N3',
              value: `${fmtNum(data.n4Learners)} · ${fmtNum(data.n3Learners)}`,
              sub: 'Okayama, Kobe · Osaka, Kyoto, Nagoya',
              icon: 'star',
              tone: 'success',
              wide: true,
            },
          ]}
        />

        <MetricChart
          title="Sebaran per level dan kota"
          layout="horizontal"
          data={data.byCity.map((row) => ({
            key: row.cityId,
            label: row.level === 'Kana' ? 'Kana' : `${row.level} · ${row.cityName}`,
            value: row.users,
            tone:
              row.level === 'N4'
                ? 'success'
                : row.level === 'N3' || row.level === 'N2'
                  ? 'warn'
                  : 'primary',
          }))}
        />
      </div>

      {tableMode === 'dropped' ? (
        <DataTable
          key="dropped"
          title="Paw paling sering ditinggalkan"
          headerExtra={modeToggle}
          columns={DROPPED_COLUMNS}
          rows={data.droppedPaws}
          rowKey={(row) => row.pawId}
          defaultSortKey="stoppedUsers"
          defaultSortDir="desc"
          searchPlaceholder="Cari Paw, kota, atau level..."
          emptyText="Belum ada data Paw berhenti."
        />
      ) : (
        <DataTable
          key="hardest"
          title={`Butir tersulit (kumulatif SRS · aktif ${days} hari)`}
          headerExtra={modeToggle}
          columns={HARDEST_COLUMNS}
          rows={data.hardestItems}
          rowKey={(row) => `${row.kind}:${row.itemId}`}
          defaultSortKey="wrongPct"
          defaultSortDir="desc"
          searchPlaceholder="Cari butir atau jenis..."
          emptyText="Belum ada butir dengan minimal 5 percobaan."
        />
      )}
    </>
  )
}
