import { POLL_LEVELS, POLL_SLUG } from '@/domain/poll'
import {
  adminDashboardService,
  type PollCountRow,
  type PollData,
  type PollTextRow,
} from '@/services/adminDashboard'
import { pollTextId } from '@/strings/poll'
import styles from '../AdminSection.module.css'
import form from '../AdminForm.module.css'
import { AdminErrorBanner } from '../components/AdminErrorBanner'
import { DataTable, type DataColumn } from '../components/DataTable'
import { KpiGrid } from '../components/KpiCard'
import { fmtNum, fmtWib } from '../format'
import { useAdminQuery } from '../useAdminQuery'

type Question = PollCountRow['question']
interface OptionRow {
  option: string
  label: string
  byLevel: Record<string, number>
  total: number
}

const QUESTIONS: { key: Question; title: string; labels: Record<string, string> }[] = [
  { key: 'feature', title: pollTextId.feature, labels: pollTextId.features },
  { key: 'price', title: pollTextId.price, labels: pollTextId.prices },
  { key: 'chat', title: pollTextId.chat, labels: pollTextId.chats },
]

// Total di kolom kedua: kartu HP menaruh kolom kedua di samping judul tanpa label.
const OPTION_COLUMNS: DataColumn<OptionRow>[] = [
  { key: 'label', label: 'Pilihan', render: (row) => row.label },
  {
    key: 'total',
    label: 'Total',
    align: 'right',
    sortable: true,
    sortValue: (row) => row.total,
    render: (row) => fmtNum(row.total),
  },
  ...POLL_LEVELS.map((level): DataColumn<OptionRow> => ({
    key: level,
    label: level,
    align: 'right',
    sortable: true,
    sortValue: (row) => row.byLevel[level] ?? 0,
    render: (row) => fmtNum(row.byLevel[level] ?? 0),
  })),
]

const TEXT_COLUMNS: DataColumn<PollTextRow>[] = [
  {
    key: 'createdAt',
    label: 'Waktu',
    sortable: true,
    sortValue: (row) => row.createdAt,
    render: (row) => fmtWib(row.createdAt),
  },
  {
    key: 'kind',
    label: 'Jenis',
    sortable: true,
    sortValue: (row) => row.kind,
    render: (row) => (row.kind === 'lainnya' ? 'Fitur lain' : 'Pesan'),
  },
  {
    key: 'level',
    label: 'Level',
    sortable: true,
    sortValue: (row) => row.level,
    render: (row) => row.level,
  },
  { key: 'locale', label: 'Bahasa', render: (row) => row.locale },
  { key: 'text', label: 'Isi', searchText: (row) => row.text, render: (row) => row.text },
]

function optionRows(data: PollData, question: Question, labels: Record<string, string>) {
  return Object.keys(labels).map((option): OptionRow => {
    const byLevel: Record<string, number> = {}
    for (const row of data.counts)
      if (row.question === question && row.option === option)
        byLevel[row.level] = (byLevel[row.level] ?? 0) + row.count
    const total = Object.values(byLevel).reduce((sum, value) => sum + value, 0)
    return { option, label: labels[option] ?? option, byLevel, total }
  })
}

export function PollSection() {
  const { data, loading, error, errorCode, errorMessage, reload } = useAdminQuery(
    `poll:${POLL_SLUG}`,
    () => adminDashboardService.getPoll(POLL_SLUG),
  )

  if (error && !data) {
    return (
      <AdminErrorBanner
        title="Gagal memuat data polling."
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
        Memuat data polling...
      </div>
    )
  }

  // Waktu acuan dari server saat data dibuat, bukan jam saat render.
  const now = new Date(data.generated).getTime()
  const open =
    data.startsAt !== null &&
    data.endsAt !== null &&
    new Date(data.startsAt).getTime() <= now &&
    now < new Date(data.endsAt).getTime()

  return (
    <>
      <div className={styles.bento}>
        <KpiGrid
          items={[
            { label: 'Jawaban', value: fmtNum(data.total), icon: 'user', featured: true },
            ...POLL_LEVELS.map((level) => ({
              label: `Jawaban ${level}`,
              value: fmtNum(data.byLevel[level] ?? 0),
              icon: 'book' as const,
            })),
            {
              label: 'Status',
              value: open ? 'Buka' : 'Tutup',
              sub:
                data.startsAt && data.endsAt
                  ? `${fmtWib(data.startsAt)} sampai ${fmtWib(data.endsAt)}`
                  : 'Belum dijadwalkan',
              icon: 'clock',
              tone: open ? 'success' : 'warn',
            },
          ]}
        />
        <section className={form.panel} aria-label="Status polling">
          <h2 className={form.heading}>Polling ini sudah selesai</h2>
          <p className={form.note}>
            Layarnya sudah dilepas dari aplikasi, hasilnya tetap di sini. Polling baru dibuat di
            halaman Pengumuman.
          </p>
        </section>
      </div>
      {QUESTIONS.map((question) => (
        <DataTable
          key={question.key}
          title={question.title}
          columns={OPTION_COLUMNS}
          rows={optionRows(data, question.key, question.labels)}
          rowKey={(row) => row.option}
          defaultSortKey="total"
          emptyText="Belum ada jawaban."
        />
      ))}
      <DataTable
        title="Isian bebas"
        columns={TEXT_COLUMNS}
        rows={data.texts}
        rowKey={(row, index) => `${row.createdAt}:${index}`}
        defaultSortKey="createdAt"
        searchPlaceholder="Cari isi..."
        emptyText="Belum ada isian bebas."
      />
    </>
  )
}
