import { useState } from 'react'
import { RANK_DAY_CAP } from '@/domain/rankLimits'
import { cx } from '@/lib/cx'
import { adminDashboardService, type RankPlayer } from '@/services/adminDashboard'
import styles from '../AdminSection.module.css'
import form from '../AdminForm.module.css'
import { AdminErrorBanner } from '../components/AdminErrorBanner'
import { DataTable, type DataColumn } from '../components/DataTable'
import { KpiGrid } from '../components/KpiCard'
import { fmtNum } from '../format'
import { useAdminQuery } from '../useAdminQuery'

export function RankSection() {
  const { data, loading, error, errorCode, errorMessage, reload } = useAdminQuery('rank', () =>
    adminDashboardService.getRank(),
  )
  const [confirming, setConfirming] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)
  const [failed, setFailed] = useState(false)

  if (error && !data)
    return (
      <AdminErrorBanner
        title="Gagal memuat peringkat."
        errorCode={errorCode}
        errorMessage={errorMessage}
        retrying={loading}
        onRetry={reload}
      />
    )
  if (!data)
    return (
      <div className={styles.state} role="status">
        Memuat peringkat...
      </div>
    )

  const toggle = async (row: RankPlayer) => {
    if (confirming !== row.ref) return setConfirming(row.ref)
    setBusy(true)
    try {
      await adminDashboardService.hideRankPlayer(row.ref, !row.hidden)
      setFailed(false)
      reload()
    } catch {
      setFailed(true)
    } finally {
      setConfirming(null)
      setBusy(false)
    }
  }

  const columns: DataColumn<RankPlayer>[] = [
    {
      key: 'name',
      label: 'Nama',
      sortable: true,
      sortValue: (row) => row.name.toLowerCase(),
      searchText: (row) => `${row.name} ${row.cat ?? ''}`,
      render: (row) => (row.cat ? `${row.name} & ${row.cat}` : row.name),
    },
    { key: 'level', label: 'Tingkat', render: (row) => row.level },
    { key: 'group', label: 'Grup', align: 'right', render: (row) => row.group ?? '-' },
    {
      key: 'xp',
      label: 'XP minggu ini',
      align: 'right',
      sortable: true,
      sortValue: (row) => row.xp,
      render: (row) => fmtNum(row.xp),
    },
    {
      key: 'peak',
      label: 'XP tertinggi sehari',
      align: 'right',
      sortable: true,
      sortValue: (row) => row.peak,
      render: (row) => (
        <span className={cx(styles.badge, row.peak > RANK_DAY_CAP && styles.badgeDanger)}>
          {fmtNum(row.peak)}
        </span>
      ),
    },
    {
      key: 'action',
      label: 'Tampil',
      align: 'right',
      render: (row) => (
        <button
          type="button"
          className={form.secondary}
          disabled={busy}
          aria-label={`${row.hidden ? 'Tampilkan' : 'Sembunyikan'} ${row.name}`}
          onClick={() => void toggle(row)}
        >
          {confirming === row.ref ? 'Yakin?' : row.hidden ? 'Tampilkan' : 'Sembunyikan'}
        </button>
      ),
    },
  ]

  return (
    <>
      <KpiGrid
        items={[
          { label: 'Ikut Peringkat', value: fmtNum(data.players), featured: true },
          { label: 'Grup minggu ini', value: fmtNum(data.groups), icon: 'crown', tone: 'accent' },
          { label: 'Disembunyikan', value: fmtNum(data.hidden), icon: 'lock', tone: 'danger' },
        ]}
      />
      {failed && (
        <p className={form.note} role="alert">
          Gagal menyimpan. Coba lagi.
        </p>
      )}
      <DataTable
        title="Peserta minggu ini"
        columns={columns}
        rows={data.rows}
        rowKey={(row) => row.ref}
        searchPlaceholder="Cari nama..."
        emptyText="Belum ada yang ikut minggu ini."
        defaultSortKey="xp"
      />
    </>
  )
}
