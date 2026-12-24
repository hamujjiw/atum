import { useState } from 'react'
import { localDate } from '@/domain/dates'
import {
  activeEvent,
  EVENT_PLANS,
  EVENT_TASKS,
  eventOf,
  type EventTheme,
} from '@/domain/eventCalendar'
import { adminDashboardService } from '@/services/adminDashboard'
import styles from '../AdminSection.module.css'
import form from '../AdminForm.module.css'
import { AdminErrorBanner } from '../components/AdminErrorBanner'
import { DataTable, type DataColumn } from '../components/DataTable'
import { fmtShortDay } from '../format'
import { useAdminQuery } from '../useAdminQuery'

const THEMES: Record<EventTheme, { title: string; reward: string }> = {
  oshogatsu: { title: 'お正月', reward: 'Boneka Salju' },
  setsubun: { title: '節分', reward: 'Oni Mungil' },
  hinamatsuri: { title: 'ひな祭り', reward: 'Boneka Hina' },
  hanami: { title: 'お花見', reward: 'Dango Tiga Warna' },
  tango: { title: 'こいのぼり', reward: 'Penunggang Koi' },
  hotaru: { title: 'ほたる', reward: 'Lampion Kunang' },
  tanabata: { title: '七夕', reward: 'Bintang Jatuh' },
  natsu: { title: 'かき氷', reward: 'Es Serut' },
  santa: { title: 'そりサンタ', reward: 'Santa Kereta Salju' },
}

const MONTHS = [
  'Januari',
  'Februari',
  'Maret',
  'April',
  'Mei',
  'Juni',
  'Juli',
  'Agustus',
  'September',
  'Oktober',
  'November',
  'Desember',
]

interface MonthRow {
  key: string
  month: string
  theme: EventTheme | null
  start: string
  end: string
  target: number
}

/** Dua belas bulan mulai bulan ini, termasuk bulan yang eventnya belum dibuat. */
function yearAhead(today: string): MonthRow[] {
  const first = Number(today.slice(0, 4)) * 12 + Number(today.slice(5, 7)) - 1
  return Array.from({ length: 12 }, (_, i) => {
    const year = Math.floor((first + i) / 12)
    const month = (first + i) % 12
    const plan = EVENT_PLANS.find((entry) => entry.month === month + 1)
    const event = plan && eventOf(plan.theme, year)
    return {
      key: `${year}-${month}`,
      month: `${MONTHS[month]} ${year}`,
      theme: event?.theme ?? null,
      start: event?.start ?? '',
      end: event?.end ?? '',
      target: event?.target ?? 0,
    }
  })
}

const COLUMNS: DataColumn<MonthRow>[] = [
  { key: 'month', label: 'Bulan', render: (row) => row.month },
  {
    key: 'theme',
    label: 'Event',
    render: (row) =>
      row.theme ? <span lang="ja">{THEMES[row.theme].title}</span> : 'Belum dibuat',
  },
  {
    key: 'reward',
    label: 'Kostum',
    render: (row) => (row.theme ? THEMES[row.theme].reward : '-'),
  },
  {
    key: 'dates',
    label: 'Tanggal',
    render: (row) => (row.theme ? `${fmtShortDay(row.start)} sampai ${fmtShortDay(row.end)}` : '-'),
  },
  {
    key: 'target',
    label: 'Cap',
    align: 'right',
    render: (row) => (row.theme ? row.target : '-'),
  },
]

export function EventSection() {
  const { data, loading, error, errorCode, errorMessage, reload } = useAdminQuery('event', () =>
    adminDashboardService.getEventPaused(),
  )
  const [confirming, setConfirming] = useState(false)
  const [status, setStatus] = useState<'idle' | 'saving' | 'failed'>('idle')
  const today = localDate()
  const event = activeEvent(today)

  const toggle = async () => {
    if (!confirming) return setConfirming(true)
    setStatus('saving')
    try {
      await adminDashboardService.setEventPaused(!data)
      setStatus('idle')
      reload()
    } catch {
      setStatus('failed')
    } finally {
      setConfirming(false)
    }
  }

  return (
    <>
      {error && data === null ? (
        <AdminErrorBanner
          title="Gagal memuat saklar event."
          errorCode={errorCode}
          errorMessage={errorMessage}
          retrying={loading}
          onRetry={reload}
        />
      ) : data === null ? (
        <div className={styles.state} role="status">
          Memuat event...
        </div>
      ) : (
        <section className={form.panel} aria-label="Saklar event">
          <h2 className={form.heading}>{data ? 'Event dimatikan' : 'Event jalan otomatis'}</h2>
          <p className={form.note} role="status">
            {status === 'failed'
              ? 'Gagal menyimpan. Coba lagi.'
              : confirming
                ? data
                  ? 'Nyalakan lagi event untuk semua akun?'
                  : 'Matikan event untuk semua akun? Cap dan kostum yang sudah didapat tetap ada.'
                : data
                  ? 'Banner dan misi event disembunyikan dari semua akun.'
                  : event
                    ? `Sekarang: ${THEMES[event.theme].reward}, sampai ${fmtShortDay(event.end)}, paling banyak ${EVENT_TASKS.length} cap sehari.`
                    : 'Belum ada event hari ini. Event berikutnya mulai sendiri sesuai jadwal.'}
          </p>
          <div className={form.actions}>
            <button
              type="button"
              className={data ? form.primary : form.secondary}
              disabled={status === 'saving'}
              onClick={() => void toggle()}
            >
              {confirming
                ? data
                  ? 'Ya, nyalakan'
                  : 'Ya, matikan'
                : data
                  ? 'Nyalakan event'
                  : 'Matikan event'}
            </button>
            {confirming && (
              <button type="button" className={form.secondary} onClick={() => setConfirming(false)}>
                Batal
              </button>
            )}
          </div>
        </section>
      )}
      <DataTable
        title="Jadwal 12 bulan"
        columns={COLUMNS}
        rows={yearAhead(today)}
        rowKey={(row) => row.key}
        emptyText="Belum ada jadwal."
      />
    </>
  )
}
