import { useState } from 'react'
import { cx } from '@/lib/cx'
import { adminDashboardService, type PurchaseRow } from '@/services/adminDashboard'
import styles from '../AdminSection.module.css'
import form from '../AdminForm.module.css'
import { AdminErrorBanner } from '../components/AdminErrorBanner'
import { DataTable, type DataColumn } from '../components/DataTable'
import { KpiGrid } from '../components/KpiCard'
import { fmtNum } from '../format'
import { useAdminQuery } from '../useAdminQuery'

const STATUS: Record<PurchaseRow['status'], string> = {
  pending: 'Belum dibayar',
  paid: 'Lunas',
  attention: 'Harus dikembalikan',
  refunded: 'Dikembalikan',
}

/** Alasan paket tidak bisa diaktifkan (`_purchase_paid`). */
const PROBLEMS: Record<string, string> = {
  'slots full': 'slot habis',
  'already lifetime': 'sudah punya Maneki',
  'wrong amount': 'nominal tidak cocok',
  'no account': 'akun sudah dihapus',
}

const fmtTime = (iso: string) =>
  new Date(iso).toLocaleString('id-ID', {
    timeZone: 'Asia/Jakarta',
    day: 'numeric',
    month: 'short',
    hour: '2-digit',
    minute: '2-digit',
  })

/** Pembelian lewat DOKU: yang harus dikembalikan paling atas, dan pencatatan pengembalian dana. */
export function PurchasePanel({ onChanged }: { onChanged: () => void }) {
  const [draft, setDraft] = useState('')
  const [invoice, setInvoice] = useState('')
  const { data, loading, error, errorCode, errorMessage, reload } = useAdminQuery(
    `purchases:${invoice}`,
    () => adminDashboardService.getPurchases(invoice || undefined),
  )
  const [confirming, setConfirming] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)
  const [failed, setFailed] = useState(false)
  const [checked, setChecked] = useState(false)

  if (error && !data)
    return (
      <AdminErrorBanner
        title="Gagal memuat pembelian."
        errorCode={errorCode}
        errorMessage={errorMessage}
        retrying={loading}
        onRetry={reload}
      />
    )
  if (!data)
    return (
      <div className={styles.state} role="status">
        Memuat pembelian...
      </div>
    )

  const check = async (row: PurchaseRow) => {
    setBusy(true)
    try {
      setChecked((await adminDashboardService.checkPurchase(row.invoice)) === 'pending')
      reload()
      onChanged()
    } catch {
      setFailed(true)
    } finally {
      setBusy(false)
    }
  }
  const refund = async (row: PurchaseRow) => {
    if (confirming !== row.invoice) return setConfirming(row.invoice)
    setBusy(true)
    try {
      await adminDashboardService.refundPurchase(row.invoice)
      setFailed(false)
      reload()
      onChanged()
    } catch {
      setFailed(true)
    } finally {
      setConfirming(null)
      setBusy(false)
    }
  }

  const columns: DataColumn<PurchaseRow>[] = [
    { key: 'invoice', label: 'Nomor', render: (row) => row.invoice },
    {
      key: 'plan',
      label: 'Paket',
      render: (row) => (row.months ? `Pass ${row.months} bulan` : 'Maneki'),
    },
    { key: 'price', label: 'Harga', align: 'right', render: (row) => `Rp${fmtNum(row.price)}` },
    { key: 'at', label: 'Waktu (WIB)', render: (row) => fmtTime(row.paidAt ?? row.createdAt) },
    {
      key: 'status',
      label: 'Status',
      render: (row) => (
        <span className={cx(styles.badge, row.status === 'attention' && styles.badgeDanger)}>
          {STATUS[row.status]}
          {row.problem && `, ${PROBLEMS[row.problem] ?? row.problem}`}
          {row.refundedBefore && row.status === 'paid' && ', pernah minta uang kembali'}
        </span>
      ),
    },
    {
      key: 'action',
      label: 'Tindakan',
      align: 'right',
      render: (row) =>
        row.status === 'paid' || row.status === 'attention' ? (
          <button
            type="button"
            className={form.secondary}
            disabled={busy}
            aria-label={`Catat dana ${row.invoice} sudah dikembalikan`}
            onClick={() => void refund(row)}
          >
            {confirming === row.invoice ? 'Yakin?' : 'Sudah dikembalikan'}
          </button>
        ) : row.status === 'pending' ? (
          <button
            type="button"
            className={form.secondary}
            disabled={busy}
            onClick={() => void check(row)}
          >
            {checked ? 'Belum dibayar, cek lagi' : 'Cek ke DOKU'}
          </button>
        ) : (
          '-'
        ),
    },
  ]

  return (
    <>
      <KpiGrid
        items={[
          { label: 'Uang masuk', value: `Rp${fmtNum(data.revenue)}`, featured: true },
          { label: 'Pembelian lunas', value: fmtNum(data.paid), icon: 'ticket', tone: 'success' },
          {
            label: 'Harus dikembalikan',
            value: fmtNum(data.attention),
            icon: 'info',
            tone: 'danger',
          },
        ]}
      />
      <section className={form.panel} aria-label="Cari pembelian">
        <form
          className={form.form}
          onSubmit={(event) => {
            event.preventDefault()
            setChecked(false)
            setInvoice(draft.trim())
          }}
        >
          <label className={form.field}>
            <span>Nomor pembelian</span>
            <input
              value={draft}
              placeholder="ATM-270101-1A2B3C4D"
              autoComplete="off"
              onChange={(event) => setDraft(event.target.value)}
            />
          </label>
          <p className={form.note} role={failed ? 'alert' : undefined}>
            {failed
              ? 'Gagal menyimpan. Coba lagi.'
              : 'Kembalikan dulu uangnya lewat DOKU atau transfer, baru catat di sini. Paketnya langsung dicabut.'}
          </p>
          <div className={form.actions}>
            <button type="submit" className={form.primary}>
              Cari
            </button>
            {invoice && (
              <button
                type="button"
                className={form.secondary}
                onClick={() => {
                  setDraft('')
                  setInvoice('')
                }}
              >
                Tampilkan semua
              </button>
            )}
          </div>
        </form>
      </section>
      <DataTable
        title="Pembelian terbaru"
        columns={columns}
        rows={data.rows}
        rowKey={(row) => row.invoice}
        emptyText={invoice ? 'Nomor ini tidak ditemukan.' : 'Belum ada pembelian.'}
      />
    </>
  )
}
