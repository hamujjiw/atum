import { useEffect, useState } from 'react'
import { Link } from 'react-router'
import { DATE_POLL_PLANS, DATE_POLL_TITLE, PLAN_INTRO_TITLE } from '@/domain/announcement'
import {
  adminDashboardService,
  type AnnouncementRow,
  type PlanNote,
} from '@/services/adminDashboard'
import styles from '../AdminSection.module.css'
import form from '../AdminForm.module.css'
import live from './LiveSection.module.css'
import { AdminErrorBanner } from '../components/AdminErrorBanner'
import { KpiGrid, type KpiItem } from '../components/KpiCard'
import { fmtNum, fmtRatioPct, fmtShortDay, fmtWib, lastMoment, wibDate } from '../format'
import { useAdminQuery } from '../useAdminQuery'

const REFRESH_MS = 60_000
const NOTES_STEP = 6
/** Popup yang punya isian bebas. */
const NOTE_TITLES: string[] = [PLAN_INTRO_TITLE.id, DATE_POLL_TITLE.id]

interface Share {
  label: string
  count: number
}

const withRest = (shares: Share[], seen: number): Share[] => {
  const answered = shares.reduce((sum, share) => sum + share.count, 0)
  return [...shares, { label: 'Tidak menjawab', count: Math.max(0, seen - answered) }]
}

/** Polling tanggal mulai paket: paket yang bakal dipilih. */
const planShares = (row: AnnouncementRow) =>
  withRest(
    DATE_POLL_PLANS.map((label, index) => ({ label, count: row.plans?.[String(index)] ?? 0 })),
    row.seen,
  )

/** Pilihan pembaca dari hasil yang tersimpan; sisanya menutup popup tanpa memilih. */
function sharesOf(row: AnnouncementRow): Share[] {
  if (row.options) {
    const shares = row.options.map((option, index) => ({
      label: option.id,
      count: row.answers[String(index)] ?? 0,
    }))
    return withRest(shares, row.seen)
  }
  const plan = row.titleId === PLAN_INTRO_TITLE.id
  return [
    { label: plan ? 'Tertarik' : 'Ketuk tombol', count: row.taps },
    { label: plan ? 'Nanti dulu' : 'Tutup saja', count: Math.max(0, row.seen - row.taps) },
  ]
}

function daysLeft(endsAt: string): string {
  const days = Math.ceil((new Date(endsAt).getTime() - Date.now()) / 86_400_000)
  return days > 1 ? `${fmtNum(days)} hari lagi` : 'Hari terakhir'
}

function Notes({ notes }: { notes: PlanNote[] }) {
  const [shown, setShown] = useState(NOTES_STEP)
  return (
    <section className={form.panel} aria-label="Isian bebas">
      <h2 className={form.heading}>Isian bebas</h2>
      {notes.length === 0 ? (
        <p className={form.note}>Belum ada yang mengisi.</p>
      ) : (
        <ul className={live.notes}>
          {notes.slice(0, shown).map((note) => (
            <li key={note.id} className={live.noteCard}>
              <p className={live.noteText}>{note.note}</p>
              <span className={live.noteMeta}>
                <time dateTime={note.createdAt}>{fmtWib(note.createdAt)}</time>
                <span className={styles.badge}>{note.locale.toUpperCase()}</span>
              </span>
            </li>
          ))}
        </ul>
      )}
      {notes.length > shown && (
        <button
          type="button"
          className={form.secondary}
          onClick={() => setShown((current) => current + NOTES_STEP)}
        >
          Tampilkan lagi ({fmtNum(notes.length - shown)})
        </button>
      )}
    </section>
  )
}

/** Pilihan terakhir selalu sisa yang tidak menjawab. */
function Answers({ title, shares, total }: { title: string; shares: Share[]; total: number }) {
  return (
    <section className={form.panel} aria-label={title}>
      <h2 className={form.heading}>{title}</h2>
      <ul className={live.shares}>
        {shares.map((share, index) => (
          <li key={share.label}>
            <span className={live.shareLabel}>
              <span>{share.label}</span>
              <span>
                {fmtNum(share.count)} ({fmtRatioPct(share.count, total)})
              </span>
            </span>
            <span className={live.track} aria-hidden="true">
              <span
                data-rest={index === shares.length - 1 || undefined}
                style={{ width: `${total > 0 ? (share.count / total) * 100 : 0}%` }}
              />
            </span>
          </li>
        ))}
      </ul>
    </section>
  )
}

function LiveAnnouncement({
  row,
  notes,
  busy,
  onRefresh,
  onStop,
}: {
  row: AnnouncementRow
  /** Null kalau popupnya tidak punya isian bebas. */
  notes: PlanNote[] | null
  busy: boolean
  onRefresh: () => void
  onStop: () => void
}) {
  const [confirming, setConfirming] = useState(false)
  const shares = sharesOf(row)
  const until = fmtShortDay(wibDate(lastMoment(row.endsAt)))
  const items: KpiItem[] = [
    {
      label: 'Selesai baca',
      value: fmtNum(row.seen),
      sub: 'Satu akun dihitung sekali',
      featured: true,
    },
    ...(row.options
      ? []
      : shares.map((share, index) => ({
          label: share.label,
          value: fmtNum(share.count),
          sub: `${fmtRatioPct(share.count, row.seen)} dari pembaca`,
          icon: index === 0 ? ('heart' as const) : ('clock' as const),
          tone: index === 0 ? ('success' as const) : ('accent' as const),
        }))),
    ...(notes
      ? [
          {
            label: 'Isian bebas',
            value: fmtNum(notes.length),
            icon: 'chat' as const,
            tone: 'info' as const,
          },
        ]
      : []),
    {
      label: 'Tayang sampai',
      value: until,
      sub: daysLeft(row.endsAt),
      icon: 'flag',
      tone: 'warn',
      wide: !notes,
    },
  ]

  return (
    <section className={live.group} aria-label={row.titleId}>
      <div className={form.panel}>
        <div className={live.head}>
          <div className={live.title}>
            <span className={live.onAir}>Sedang tayang</span>
            <h2 className={form.heading}>{row.titleId}</h2>
            <p className={form.note}>Angkanya diperbarui sendiri tiap menit.</p>
          </div>
          <div className={form.actions}>
            <button type="button" className={form.secondary} disabled={busy} onClick={onRefresh}>
              Muat ulang
            </button>
            <button
              type="button"
              className={form.secondary}
              onClick={() => (confirming ? onStop() : setConfirming(true))}
            >
              {confirming ? 'Ya, matikan' : 'Matikan'}
            </button>
          </div>
        </div>
      </div>
      <div className={notes || row.options ? styles.bento : undefined}>
        <KpiGrid items={items} />
        {notes && !row.options && <Notes notes={notes} />}
        {row.options && (
          <div className={live.answers}>
            <Answers title="Jawaban" shares={shares} total={row.seen} />
            {row.plans && (
              <Answers title="Paket yang dipilih" shares={planShares(row)} total={row.seen} />
            )}
          </div>
        )}
      </div>
      {notes && row.options && <Notes notes={notes} />}
    </section>
  )
}

/** Hasil pengumuman yang sedang tayang; membuat dan riwayatnya ada di halaman Pengumuman. */
export function LiveSection() {
  const list = useAdminQuery('announcements', () => adminDashboardService.getAnnouncements())
  const notes = useAdminQuery('plan-notes', () => adminDashboardService.getPlanNotes())
  const [failed, setFailed] = useState(false)
  const { reload: reloadList } = list
  const { reload: reloadNotes } = notes

  useEffect(() => {
    const timer = window.setInterval(() => {
      if (document.visibilityState !== 'visible') return
      reloadList()
      reloadNotes()
    }, REFRESH_MS)
    return () => window.clearInterval(timer)
  }, [reloadList, reloadNotes])

  const refresh = () => {
    reloadList()
    reloadNotes()
  }
  const stop = async (id: string) => {
    setFailed(false)
    try {
      await adminDashboardService.setAnnouncementActive(id, false)
      reloadList()
    } catch {
      setFailed(true)
    }
  }

  if (!list.data)
    return list.error ? (
      <AdminErrorBanner
        title="Gagal memuat pengumuman."
        errorCode={list.errorCode}
        errorMessage={list.errorMessage}
        retrying={list.loading}
        onRetry={list.reload}
      />
    ) : (
      <div className={styles.state} role="status">
        Memuat pengumuman...
      </div>
    )

  const rows = list.data.filter((row) => row.status === 'tayang')
  return (
    <>
      {(list.error || notes.error) && (
        <AdminErrorBanner
          title={list.error ? 'Gagal memperbarui angka.' : 'Gagal memuat isian bebas.'}
          errorCode={list.errorCode ?? notes.errorCode}
          errorMessage={list.errorMessage ?? notes.errorMessage}
          retrying={list.loading || notes.loading}
          onRetry={refresh}
        />
      )}
      {failed && (
        <p role="alert" className={form.note}>
          Gagal mematikan pengumuman.
        </p>
      )}
      {rows.map((row) => (
        <LiveAnnouncement
          key={row.id}
          row={row}
          notes={
            NOTE_TITLES.includes(row.titleId)
              ? (notes.data?.filter((note) => new Date(note.createdAt) >= new Date(row.startsAt)) ??
                null)
              : null
          }
          busy={list.loading || notes.loading}
          onRefresh={refresh}
          onStop={() => void stop(row.id)}
        />
      ))}
      {rows.length === 0 && (
        <section className={form.panel} aria-label="Belum ada yang tayang">
          <h2 className={form.heading}>Belum ada yang tayang</h2>
          <div className={form.actions}>
            <Link to="/pengumuman" className={form.primary}>
              Buat pengumuman
            </Link>
          </div>
        </section>
      )}
    </>
  )
}
