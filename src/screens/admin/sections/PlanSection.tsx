import { useState } from 'react'
import { PASS_OPTIONS, PLAN_KINDS, type PlanKind } from '@/domain/plans'
import { adminDashboardService, type AccessOverview } from '@/services/adminDashboard'
import styles from '../AdminSection.module.css'
import form from '../AdminForm.module.css'
import { AdminErrorBanner } from '../components/AdminErrorBanner'
import { KpiGrid } from '../components/KpiCard'
import { fmtNum } from '../format'
import { useAdminQuery } from '../useAdminQuery'
import { PurchasePanel } from './PurchasePanel'

const KINDS: Record<PlanKind, string> = {
  pass: 'atum Pass',
  maneki: 'Maneki',
}

/** Alasan penolakan dari server (`_access_grant`, `_access_account`). */
const REASONS: Record<string, string> = {
  'no matching account': 'Email ini belum terdaftar di atum.',
  'already lifetime': 'Akun ini sudah punya paket selamanya.',
  'slots full': 'Slot Maneki sudah habis.',
}
const reasonOf = (error: unknown) =>
  REASONS[(error as { message?: string } | null)?.message ?? ''] ?? 'Gagal menyimpan. Coba lagi.'

const fmtDate = (iso: string) =>
  new Date(iso).toLocaleDateString('id-ID', { timeZone: 'Asia/Jakarta', dateStyle: 'medium' })

/** Tanggal WIB (YYYY-MM-DD) dari waktu tersimpan, untuk kolom tanggal. */
const wibDate = (iso: string | null) =>
  iso ? new Date(new Date(iso).getTime() + 7 * 3600_000).toISOString().slice(0, 10) : ''

function SettingsForm({ data, onSaved }: { data: AccessOverview; onSaved: () => void }) {
  const [date, setDate] = useState(() => wibDate(data.lockAt))
  const [shop, setShop] = useState(data.shop)
  const [confirming, setConfirming] = useState(false)
  const [status, setStatus] = useState<'idle' | 'saving' | 'failed'>('idle')
  const changed = date !== wibDate(data.lockAt) || shop !== data.shop

  const save = async () => {
    setStatus('saving')
    try {
      await adminDashboardService.setAccess(
        date ? new Date(`${date}T00:00:00+07:00`).toISOString() : null,
        shop,
      )
      setStatus('idle')
      setConfirming(false)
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
        if (confirming) void save()
        else setConfirming(true)
      }}
    >
      <div className={form.pair}>
        <label className={form.field}>
          <span>Tanggal kunci (WIB, kosong berarti mati)</span>
          <input
            type="date"
            value={date}
            onChange={(event) => {
              setDate(event.target.value)
              setConfirming(false)
            }}
          />
        </label>
        <label className={form.field}>
          <span>Halaman beli</span>
          <select
            value={shop ? 'tampil' : 'admin'}
            onChange={(event) => {
              setShop(event.target.value === 'tampil')
              setConfirming(false)
            }}
          >
            <option value="admin">Belum dijual (hanya admin bisa mencoba)</option>
            <option value="tampil">Dibuka</option>
          </select>
        </label>
      </div>
      <p className={form.note} role="status">
        {status === 'failed'
          ? 'Gagal menyimpan. Coba lagi.'
          : confirming
            ? date
              ? `Mulai ${date}, akun baru dan tamu gratis sampai Paw 24. Akun yang dibuat sebelumnya sampai Paw 48.`
              : 'Kunci mati, semua Paw terbuka.'
            : data.lockAt
              ? `Tersimpan: kunci mulai ${fmtDate(data.lockAt)}.`
              : 'Tersimpan: kunci mati.'}
      </p>
      <div className={form.actions}>
        <button type="submit" className={form.primary} disabled={!changed || status === 'saving'}>
          {confirming ? 'Ya, simpan' : 'Simpan'}
        </button>
      </div>
    </form>
  )
}

function GrantForm({ onDone }: { onDone: () => void }) {
  const [email, setEmail] = useState('')
  const [kind, setKind] = useState<PlanKind>('pass')
  const [months, setMonths] = useState<number>(PASS_OPTIONS[0].months)
  const [confirming, setConfirming] = useState<'beri' | 'cabut' | null>(null)
  const [busy, setBusy] = useState(false)
  const [message, setMessage] = useState<string | null>(null)
  const ready = email.trim().includes('@') && !busy
  const change = (update: () => void) => {
    update()
    setConfirming(null)
    setMessage(null)
  }

  const run = async (action: 'beri' | 'cabut') => {
    if (confirming !== action) {
      setConfirming(action)
      setMessage(null)
      return
    }
    setBusy(true)
    try {
      if (action === 'beri') {
        const endsAt = await adminDashboardService.grantAccess(
          email.trim(),
          kind,
          kind === 'pass' ? months : null,
        )
        setMessage(`${KINDS[kind]} aktif ${endsAt ? `sampai ${fmtDate(endsAt)}` : 'selamanya'}.`)
      } else {
        const count = await adminDashboardService.revokeAccess(email.trim(), kind)
        setMessage(count > 0 ? `${KINDS[kind]} dicabut.` : `Akun ini tidak punya ${KINDS[kind]}.`)
      }
      setEmail('')
      onDone()
    } catch (error) {
      setMessage(reasonOf(error))
    } finally {
      setConfirming(null)
      setBusy(false)
    }
  }

  return (
    <form
      className={form.form}
      onSubmit={(event) => {
        event.preventDefault()
        void run('beri')
      }}
    >
      <div className={form.pair}>
        <label className={form.field}>
          <span>Email akun</span>
          <input
            type="email"
            autoComplete="off"
            value={email}
            onChange={(event) => change(() => setEmail(event.target.value))}
          />
        </label>
        <label className={form.field}>
          <span>Paket</span>
          <select
            value={kind}
            onChange={(event) => change(() => setKind(event.target.value as PlanKind))}
          >
            {PLAN_KINDS.map((value) => (
              <option key={value} value={value}>
                {KINDS[value]}
              </option>
            ))}
          </select>
        </label>
        {kind === 'pass' && (
          <label className={form.field}>
            <span>Lama</span>
            <select
              value={months}
              onChange={(event) => change(() => setMonths(Number(event.target.value)))}
            >
              {PASS_OPTIONS.map((option) => (
                <option key={option.months} value={option.months}>
                  {option.months} bulan
                </option>
              ))}
            </select>
          </label>
        )}
      </div>
      <p className={form.note} role="status">
        {message ??
          (confirming === 'beri'
            ? `Beri ${KINDS[kind]}${kind === 'pass' ? ` ${months} bulan` : ''} ke ${email.trim()}?`
            : confirming === 'cabut'
              ? `Cabut semua ${KINDS[kind]} dari ${email.trim()}?`
              : `Pembayaran DOKU aktif otomatis. Pakai ini hanya kalau ada kendala.${kind === 'pass' ? ' Pass baru menyambung Pass yang masih aktif.' : ''}`)}
      </p>
      <div className={form.actions}>
        <button type="submit" className={form.primary} disabled={!ready}>
          {confirming === 'beri' ? 'Ya, beri' : 'Beri akses'}
        </button>
        <button
          type="button"
          className={form.secondary}
          disabled={!ready}
          onClick={() => void run('cabut')}
        >
          {confirming === 'cabut' ? 'Ya, cabut' : 'Cabut akses'}
        </button>
      </div>
    </form>
  )
}

export function PlanSection() {
  const { data, loading, error, errorCode, errorMessage, reload } = useAdminQuery('access', () =>
    adminDashboardService.getAccess(),
  )
  if (error && !data)
    return (
      <AdminErrorBanner
        title="Gagal memuat paket."
        errorCode={errorCode}
        errorMessage={errorMessage}
        retrying={loading}
        onRetry={reload}
      />
    )
  if (!data)
    return (
      <div className={styles.state} role="status">
        Memuat paket...
      </div>
    )
  return (
    <>
      <div className={styles.bento}>
        <KpiGrid
          items={[
            {
              label: 'Slot Maneki terpakai',
              value: `${fmtNum(data.maneki)} dari ${fmtNum(data.slots)}`,
              featured: true,
            },
            { label: 'Pass aktif', value: fmtNum(data.pass), icon: 'ticket', tone: 'success' },
          ]}
        />
        <section className={form.panel} aria-label="Kunci materi">
          <h2 className={form.heading}>Kunci materi</h2>
          <SettingsForm key={`${data.lockAt}:${data.shop}`} data={data} onSaved={reload} />
        </section>
      </div>
      <section className={form.panel} aria-label="Hak akses">
        <h2 className={form.heading}>Hak akses</h2>
        <GrantForm onDone={reload} />
      </section>
      <PurchasePanel onChanged={reload} />
    </>
  )
}
