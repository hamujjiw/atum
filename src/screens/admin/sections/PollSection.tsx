import { useState } from 'react'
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

/** Tanggal WIB (YYYY-MM-DD) dari waktu ISO. */
const wibDate = (iso: string | null, shiftDays = 0) =>
  iso
    ? new Date(new Date(iso).getTime() + 7 * 3600_000 + shiftDays * 86_400_000)
        .toISOString()
        .slice(0, 10)
    : ''
/** Awal hari WIB dari tanggal, digeser beberapa hari. */
const wibStart = (date: string, shiftDays = 0) =>
  new Date(new Date(`${date}T00:00:00+07:00`).getTime() + shiftDays * 86_400_000).toISOString()

function WindowForm({ data, onSaved }: { data: PollData; onSaved: () => void }) {
  const [start, setStart] = useState(wibDate(data.startsAt))
  // Tanggal akhir inklusif: tersimpan sebagai awal hari sesudahnya.
  const [end, setEnd] = useState(wibDate(data.endsAt, -1))
  const [status, setStatus] = useState<'idle' | 'saving' | 'failed'>('idle')
  const save = async (startsAt: string | null, endsAt: string | null) => {
    setStatus('saving')
    try {
      await adminDashboardService.setPollWindow(POLL_SLUG, startsAt, endsAt)
      setStatus('idle')
      onSaved()
    } catch {
      setStatus('failed')
    }
  }
  return (
    <form
      className={form.form}
      onSubmit={(event) => {
        event.preventDefault()
        if (start && end && end >= start) void save(wibStart(start), wibStart(end, 1))
      }}
    >
      <div className={form.pair}>
        <label className={form.field}>
          <span>Mulai (WIB)</span>
          <input
            type="date"
            value={start}
            onChange={(event) => {
              const value = event.target.value
              setStart(value)
              if (value && !end) setEnd(wibDate(wibStart(value, 13)))
            }}
          />
        </label>
        <label className={form.field}>
          <span>Selesai (WIB, ikut dihitung)</span>
          <input type="date" value={end} onChange={(event) => setEnd(event.target.value)} />
        </label>
      </div>
      <div className={form.actions}>
        <button
          type="submit"
          className={form.primary}
          disabled={status === 'saving' || !start || !end || end < start}
        >
          Simpan jadwal
        </button>
        <button
          type="button"
          className={form.secondary}
          disabled={status === 'saving'}
          onClick={() => void save(null, null)}
        >
          Tutup polling
        </button>
      </div>
      {status === 'failed' && <p role="alert">Gagal menyimpan jadwal.</p>}
    </form>
  )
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
        <section className={form.panel} aria-label="Jadwal polling">
          <h2 className={form.heading}>Jadwal</h2>
          <WindowForm key={`${data.startsAt}:${data.endsAt}`} data={data} onSaved={reload} />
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
