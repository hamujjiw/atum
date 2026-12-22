import { lazy, Suspense, useState } from 'react'
import {
  ANNOUNCEMENT_AUDIENCES,
  ANNOUNCEMENT_BODY_MAX,
  ANNOUNCEMENT_CTA_MAX,
  ANNOUNCEMENT_KINDS,
  ANNOUNCEMENT_OPTIONS_MAX,
  ANNOUNCEMENT_TITLE_MAX,
  PLAN_INTRO_PATH,
  sentenceCount,
  type Announcement,
  type AnnouncementAudience,
  type AnnouncementKind,
} from '@/domain/announcement'
import {
  adminDashboardService,
  type AnnouncementDraft,
  type AnnouncementRow,
  type PlanNote,
} from '@/services/adminDashboard'
import { announcementTexts } from '@/strings/announcement'
import styles from '../AdminSection.module.css'
import form from './AnnouncementSection.module.css'
import { AdminErrorBanner } from '../components/AdminErrorBanner'
import { DataTable, type DataColumn } from '../components/DataTable'
import { fmtNum, fmtShortDay, fmtWib } from '../format'
import { useAdminQuery } from '../useAdminQuery'

const AnnouncementModal = lazy(() =>
  import('@/components/app/AnnouncementModal').then((module) => ({
    default: module.AnnouncementModal,
  })),
)

const KINDS = announcementTexts.id.kinds
const AUDIENCES: Record<AnnouncementAudience, string> = {
  semua: 'Semua akun',
  kana: 'Masih Kana',
  'lewat-paw-25': 'Lewat Paw 25',
  akun: 'Akun tertentu',
}
const STATUS: Record<AnnouncementRow['status'], string> = {
  mati: 'Dimatikan',
  nanti: 'Belum mulai',
  tayang: 'Tayang',
  selesai: 'Selesai',
}
/** Halaman tujuan tombol; alamat luar juga ditolak server. */
const PAGES: { path: string; label: string }[] = [
  { path: '/belajar', label: 'Belajar' },
  { path: '/kana', label: 'Huruf' },
  { path: '/ulangan', label: 'Ulangan' },
  { path: '/kata', label: 'Kata' },
  { path: '/event', label: 'Event' },
  { path: '/lemari?tab=toko', label: 'Toko' },
  { path: '/feed-atum', label: 'Feed Atum' },
  { path: '/profil', label: 'Profil' },
]
/** Judul dan isi untuk Riwayat dan versi aplikasi lama; versi baru menampilkan empat halamannya sendiri. */
const planIntroFields = () => {
  const { id, en } = announcementTexts
  return {
    kind: 'info' as const,
    titleId: 'Nanti ada paket berbayar',
    titleEn: 'Paid plans are coming',
    bodyId: id.plan.further.free,
    bodyEn: en.plan.further.free,
    ctaId: id.plan.interested,
    ctaEn: en.plan.interested,
  }
}

interface Fields {
  kind: AnnouncementKind
  audience: AnnouncementAudience
  titleId: string
  titleEn: string
  bodyId: string
  bodyEn: string
  ctaPath: string
  ctaId: string
  ctaEn: string
  options: { id: string; en: string }[]
  emails: string
  start: string
  end: string
}

/** Tanggal WIB (YYYY-MM-DD). */
const wibDate = (time: string | number) =>
  new Date(new Date(time).getTime() + 7 * 3600_000).toISOString().slice(0, 10)
const wibToday = (shiftDays = 0) => wibDate(Date.now() + shiftDays * 86_400_000)
const wibStart = (date: string, shiftDays = 0) =>
  new Date(new Date(`${date}T00:00:00+07:00`).getTime() + shiftDays * 86_400_000).toISOString()

/** `endsAt` tersimpan sebagai awal hari sesudahnya; yang ditampilkan menit terakhir tayangnya (23.59). */
const lastMoment = (endsAt: string) => new Date(new Date(endsAt).getTime() - 1).toISOString()

const blank = (): Fields => ({
  kind: 'info',
  audience: 'semua',
  titleId: '',
  titleEn: '',
  bodyId: '',
  bodyEn: '',
  ctaPath: '',
  ctaId: '',
  ctaEn: '',
  options: [
    { id: '', en: '' },
    { id: '', en: '' },
  ],
  emails: '',
  start: wibToday(),
  end: wibToday(6),
})

const emailList = (value: string) => value.split(/[\s,;]+/).filter((part) => part.includes('@'))

/** Hal pertama yang masih kurang, atau null kalau siap diterbitkan. */
function problem(f: Fields): string | null {
  if (!f.titleId.trim() || !f.titleEn.trim()) return 'Judul Indonesia dan Inggris wajib diisi.'
  if (!f.bodyId.trim() || !f.bodyEn.trim()) return 'Isi Indonesia dan Inggris wajib diisi.'
  if (sentenceCount(f.bodyId) > 2 || sentenceCount(f.bodyEn) > 2)
    return 'Isi paling banyak 2 kalimat.'
  if (f.kind === 'polling' && f.options.some((o) => !o.id.trim() || !o.en.trim()))
    return 'Semua pilihan polling wajib diisi di dua bahasa.'
  if (f.kind !== 'polling' && f.ctaPath && (!f.ctaId.trim() || !f.ctaEn.trim()))
    return 'Tulisan tombol wajib diisi di dua bahasa.'
  if (f.audience === 'akun' && emailList(f.emails).length === 0) return 'Isi email akun tujuannya.'
  if (!f.start || !f.end || f.end < f.start) return 'Tanggal selesai harus sesudah tanggal mulai.'
  return null
}

function draftOf(f: Fields): AnnouncementDraft {
  const polling = f.kind === 'polling'
  const cta = !polling && f.ctaPath !== ''
  return {
    kind: f.kind,
    audience: f.audience,
    titleId: f.titleId.trim(),
    titleEn: f.titleEn.trim(),
    bodyId: f.bodyId.trim(),
    bodyEn: f.bodyEn.trim(),
    ctaPath: cta ? f.ctaPath : null,
    ctaId: cta ? f.ctaId.trim() : null,
    ctaEn: cta ? f.ctaEn.trim() : null,
    options: polling ? f.options.map((o) => ({ id: o.id.trim(), en: o.en.trim() })) : null,
    startsAt: wibStart(f.start),
    // Tanggal akhir ikut dihitung: tersimpan sebagai awal hari sesudahnya.
    endsAt: wibStart(f.end, 1),
  }
}

/** Kolom yang masih kosong diisi contoh, supaya pratinjaunya sudah berbentuk sejak awal. */
function previewOf(draft: AnnouncementDraft): Announcement {
  return {
    id: 'pratinjau',
    kind: draft.kind,
    title: { id: draft.titleId || 'Judul pengumuman', en: draft.titleEn || 'Announcement title' },
    body: {
      id: draft.bodyId || 'Isi pengumuman tampil di sini.',
      en: draft.bodyEn || 'The message shows up here.',
    },
    cta: draft.ctaPath
      ? { label: { id: draft.ctaId || 'Tombol', en: draft.ctaEn || 'Button' }, path: draft.ctaPath }
      : null,
    options:
      draft.options?.map((option, index) => ({
        id: option.id || `Pilihan ${index + 1}`,
        en: option.en || `Option ${index + 1}`,
      })) ?? null,
  }
}

function LivePreview({ draft }: { draft: AnnouncementDraft }) {
  const [locale, setLocale] = useState<'id' | 'en'>('id')
  const [round, setRound] = useState(0)
  // Tombol penutup hanya mengulang pratinjau dari halaman pertama.
  const restart = () => setRound((current) => current + 1)
  return (
    <aside className={form.preview} aria-label="Pratinjau">
      <div className={form.actions} role="group" aria-label="Bahasa pratinjau">
        {(['id', 'en'] as const).map((lang) => (
          <button
            key={lang}
            type="button"
            className={locale === lang ? form.primary : form.secondary}
            aria-pressed={locale === lang}
            onClick={() => setLocale(lang)}
          >
            {lang === 'id' ? 'Indonesia' : 'Inggris'}
          </button>
        ))}
      </div>
      <div className={form.phone}>
        <Suspense fallback={null}>
          <AnnouncementModal
            key={`${draft.ctaPath}:${round}`}
            announcement={previewOf(draft)}
            locale={locale}
            open
            inline
            onClose={restart}
            onCta={restart}
            onAnswer={restart}
          />
        </Suspense>
      </div>
    </aside>
  )
}

function AnnouncementForm({ onCreated }: { onCreated: () => void }) {
  const [f, setFields] = useState(blank)
  const [confirming, setConfirming] = useState(false)
  const [status, setStatus] = useState<'idle' | 'saving' | 'failed' | 'done'>('idle')
  const [matched, setMatched] = useState(0)
  const set = (patch: Partial<Fields>) => {
    setFields((current) => ({ ...current, ...patch }))
    setConfirming(false)
    setStatus('idle')
  }
  const missing = problem(f)
  const draft = draftOf(f)
  const plan = f.ctaPath === PLAN_INTRO_PATH

  const publish = async () => {
    setStatus('saving')
    try {
      const emails = f.audience === 'akun' ? emailList(f.emails) : []
      setMatched(await adminDashboardService.createAnnouncement(draft, emails))
      setFields(blank())
      setConfirming(false)
      setStatus('done')
      onCreated()
    } catch {
      setStatus('failed')
    }
  }

  const input = (
    label: string,
    key: 'titleId' | 'titleEn' | 'bodyId' | 'bodyEn' | 'ctaId' | 'ctaEn',
    max: number,
  ) => (
    <label className={form.field}>
      <span>
        {label} ({f[key].length}/{max})
      </span>
      {key.startsWith('body') ? (
        <textarea
          rows={3}
          maxLength={max}
          value={f[key]}
          onChange={(event) => set({ [key]: event.target.value })}
        />
      ) : (
        <input
          maxLength={max}
          value={f[key]}
          onChange={(event) => set({ [key]: event.target.value })}
        />
      )}
    </label>
  )

  return (
    <div className={form.split}>
      <form
        className={form.form}
        onSubmit={(event) => {
          event.preventDefault()
          if (missing) return
          if (confirming) void publish()
          else setConfirming(true)
        }}
      >
        <label className={form.field}>
          <span>Popup</span>
          <select
            value={plan ? 'paket' : 'sendiri'}
            onChange={(event) =>
              set({
                ...blank(),
                audience: f.audience,
                emails: f.emails,
                start: f.start,
                end: f.end,
                ...(event.target.value === 'paket'
                  ? { ctaPath: PLAN_INTRO_PATH, ...planIntroFields() }
                  : {}),
              })
            }
          >
            <option value="sendiri">Tulis sendiri</option>
            <option value="paket">Pengenalan paket (5 halaman, teksnya sudah jadi)</option>
          </select>
        </label>
        {!plan && (
          <>
            <label className={form.field}>
              <span>Jenis</span>
              <select
                value={f.kind}
                onChange={(event) => {
                  const kind = event.target.value as AnnouncementKind
                  set({ kind, ...(kind === 'terima-kasih' ? { audience: 'akun' } : {}) })
                }}
              >
                {ANNOUNCEMENT_KINDS.map((kind) => (
                  <option key={kind} value={kind}>
                    {KINDS[kind]}
                  </option>
                ))}
              </select>
            </label>
            <div className={form.pair}>
              {input('Judul Indonesia', 'titleId', ANNOUNCEMENT_TITLE_MAX)}
              {input('Judul Inggris', 'titleEn', ANNOUNCEMENT_TITLE_MAX)}
              {input('Isi Indonesia', 'bodyId', ANNOUNCEMENT_BODY_MAX)}
              {input('Isi Inggris', 'bodyEn', ANNOUNCEMENT_BODY_MAX)}
            </div>
            {f.kind === 'polling' ? (
              <>
                <div className={form.pair}>
                  {f.options.flatMap((option, index) =>
                    (['id', 'en'] as const).map((lang) => (
                      <label key={`${index}:${lang}`} className={form.field}>
                        <span>
                          Pilihan {index + 1} {lang === 'id' ? 'Indonesia' : 'Inggris'}
                        </span>
                        <input
                          maxLength={ANNOUNCEMENT_CTA_MAX}
                          value={option[lang]}
                          onChange={(event) =>
                            set({
                              options: f.options.map((o, i) =>
                                i === index ? { ...o, [lang]: event.target.value } : o,
                              ),
                            })
                          }
                        />
                      </label>
                    )),
                  )}
                </div>
                <div className={form.actions}>
                  <button
                    type="button"
                    className={form.secondary}
                    disabled={f.options.length >= ANNOUNCEMENT_OPTIONS_MAX}
                    onClick={() => set({ options: [...f.options, { id: '', en: '' }] })}
                  >
                    Tambah pilihan
                  </button>
                  <button
                    type="button"
                    className={form.secondary}
                    disabled={f.options.length <= 2}
                    onClick={() => set({ options: f.options.slice(0, -1) })}
                  >
                    Hapus pilihan terakhir
                  </button>
                </div>
              </>
            ) : (
              <div className={form.pair}>
                <label className={form.field}>
                  <span>Tombol menuju</span>
                  <select
                    value={f.ctaPath}
                    onChange={(event) => set({ ctaPath: event.target.value })}
                  >
                    <option value="">Tanpa tombol</option>
                    {PAGES.map((page) => (
                      <option key={page.path} value={page.path}>
                        {page.label}
                      </option>
                    ))}
                  </select>
                </label>
                {f.ctaPath && input('Tombol Indonesia', 'ctaId', ANNOUNCEMENT_CTA_MAX)}
                {f.ctaPath && input('Tombol Inggris', 'ctaEn', ANNOUNCEMENT_CTA_MAX)}
              </div>
            )}
          </>
        )}
        <div className={form.pair}>
          <label className={form.field}>
            <span>Untuk siapa</span>
            <select
              value={f.audience}
              onChange={(event) => set({ audience: event.target.value as AnnouncementAudience })}
            >
              {ANNOUNCEMENT_AUDIENCES.map((audience) => (
                <option key={audience} value={audience}>
                  {AUDIENCES[audience]}
                </option>
              ))}
            </select>
          </label>
          {f.audience === 'akun' && (
            <label className={form.field}>
              <span>Email akun (pisahkan dengan koma, tidak disimpan)</span>
              <textarea
                rows={2}
                value={f.emails}
                onChange={(event) => set({ emails: event.target.value })}
              />
            </label>
          )}
          <label className={form.field}>
            <span>Mulai (WIB)</span>
            <input
              type="date"
              value={f.start}
              onChange={(event) => set({ start: event.target.value })}
            />
          </label>
          <label className={form.field}>
            <span>Selesai (WIB, ikut dihitung)</span>
            <input
              type="date"
              value={f.end}
              onChange={(event) => set({ end: event.target.value })}
            />
          </label>
        </div>
        <p className={form.note} role="status">
          {status === 'failed'
            ? 'Gagal menerbitkan. Cek lagi isinya, atau email akunnya belum terdaftar.'
            : status === 'done'
              ? `Pengumuman tersimpan${matched > 0 ? ` untuk ${fmtNum(matched)} akun` : ''}.`
              : (missing ??
                (confirming
                  ? `Terbitkan ke ${AUDIENCES[f.audience].toLowerCase()} mulai ${f.start}?`
                  : 'Siap diterbitkan.'))}
        </p>
        <div className={form.actions}>
          <button
            type="submit"
            className={form.primary}
            disabled={missing !== null || status === 'saving'}
          >
            {confirming ? 'Ya, terbitkan' : 'Terbitkan'}
          </button>
        </div>
      </form>
      <LivePreview draft={draft} />
    </div>
  )
}

const NOTE_COLUMNS: DataColumn<PlanNote>[] = [
  {
    key: 'note',
    label: 'Isian',
    searchText: (row) => row.note,
    render: (row) => <span className={form.freeText}>{row.note}</span>,
  },
  { key: 'locale', label: 'Bahasa', render: (row) => row.locale.toUpperCase() },
  {
    key: 'createdAt',
    label: 'Waktu',
    sortable: true,
    sortValue: (row) => row.createdAt,
    render: (row) => fmtWib(row.createdAt),
  },
]

export function AnnouncementSection() {
  const { data, loading, error, errorCode, errorMessage, reload } = useAdminQuery(
    'announcements',
    () => adminDashboardService.getAnnouncements(),
  )
  const notes = useAdminQuery('plan-notes', () => adminDashboardService.getPlanNotes())
  const [failed, setFailed] = useState(false)

  const toggle = async (row: AnnouncementRow) => {
    setFailed(false)
    try {
      await adminDashboardService.setAnnouncementActive(row.id, !row.active)
      reload()
    } catch {
      setFailed(true)
    }
  }

  const columns: DataColumn<AnnouncementRow>[] = [
    {
      key: 'title',
      label: 'Judul',
      searchText: (row) => row.titleId,
      render: (row) => row.titleId,
    },
    {
      key: 'status',
      label: 'Status',
      render: (row) =>
        row.status === 'tayang'
          ? `Tayang sampai ${fmtShortDay(wibDate(lastMoment(row.endsAt)))}`
          : STATUS[row.status],
    },
    { key: 'kind', label: 'Jenis', render: (row) => KINDS[row.kind] },
    {
      key: 'audience',
      label: 'Untuk',
      render: (row) =>
        row.audience === 'akun' ? `${fmtNum(row.targets)} akun` : AUDIENCES[row.audience],
    },
    {
      key: 'createdAt',
      label: 'Mulai',
      sortable: true,
      sortValue: (row) => row.startsAt,
      render: (row) => fmtWib(row.startsAt),
    },
    { key: 'endsAt', label: 'Selesai', render: (row) => fmtWib(lastMoment(row.endsAt)) },
    { key: 'seen', label: 'Dilihat', align: 'right', render: (row) => fmtNum(row.seen) },
    {
      key: 'taps',
      label: 'Hasil',
      render: (row) =>
        row.options
          ? row.options
              .map((option, index) => `${option.id}: ${fmtNum(row.answers[String(index)] ?? 0)}`)
              .join(', ')
          : `${fmtNum(row.taps)} ketuk tombol${
              row.seen > 0 ? ` (${Math.round((row.taps / row.seen) * 100)}%)` : ''
            }`,
    },
    {
      key: 'active',
      label: 'Aksi',
      render: (row) =>
        row.status === 'selesai' ? (
          '-'
        ) : (
          <button type="button" className={form.secondary} onClick={() => void toggle(row)}>
            {row.active ? 'Matikan' : 'Nyalakan'}
          </button>
        ),
    },
  ]

  return (
    <>
      {failed && (
        <p role="alert" className={form.note}>
          Gagal mengubah status.
        </p>
      )}
      {error && !data ? (
        <AdminErrorBanner
          title="Gagal memuat pengumuman."
          errorCode={errorCode}
          errorMessage={errorMessage}
          retrying={loading}
          onRetry={reload}
        />
      ) : !data ? (
        <div className={styles.state} role="status">
          Memuat pengumuman...
        </div>
      ) : (
        <DataTable
          title="Riwayat"
          headerExtra={
            <button
              type="button"
              className={form.secondary}
              disabled={loading || notes.loading}
              onClick={() => {
                reload()
                notes.reload()
              }}
            >
              Muat ulang
            </button>
          }
          columns={columns}
          rows={data}
          rowKey={(row) => row.id}
          defaultSortKey="createdAt"
          searchPlaceholder="Cari judul..."
          emptyText="Belum ada pengumuman."
        />
      )}
      {notes.error && !notes.data ? (
        <AdminErrorBanner
          title="Gagal memuat isian bebas."
          errorCode={notes.errorCode}
          errorMessage={notes.errorMessage}
          retrying={notes.loading}
          onRetry={notes.reload}
        />
      ) : (
        notes.data && (
          <DataTable
            title="Isian bebas popup paket"
            columns={NOTE_COLUMNS}
            rows={notes.data}
            rowKey={(row) => row.id}
            defaultSortKey="createdAt"
            searchPlaceholder="Cari isian..."
            emptyText="Belum ada yang mengisi."
          />
        )
      )}
      <section className={form.panel} aria-label="Buat pengumuman">
        <h2 className={form.heading}>Buat pengumuman</h2>
        <AnnouncementForm onCreated={reload} />
      </section>
    </>
  )
}
