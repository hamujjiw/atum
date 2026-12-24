import { useEffect, useState } from 'react'
import { Navigate, useNavigate } from 'react-router'
import page from '@/components/app/Page.module.css'
import { Button, Icon, IconButton } from '@/components/ui'
import type { Purchase } from '@/domain/plans'
import { useAppState } from '@/hooks/useAppState'
import { purchaseService } from '@/services/purchaseService'
import { t } from '@/strings'
import { planTexts } from '@/strings/plans'
import { refundMail } from './refundMail'
import styles from './Purchase.module.css'

const copy = planTexts.history
const POLL_MS = 3000
/** Statusnya berganti sendiri selama semenit, lalu tagihan yang belum lunas ditanyakan ke penyedia. */
const POLLS = 20

/** Bukti pembelian akun ini, dengan jalan meminta uang kembali selama masih dalam batasnya. */
export function PurchaseHistory() {
  const navigate = useNavigate()
  const { auth } = useAppState()
  const linked = auth.status === 'linked'
  const [now] = useState(() => Date.now())
  const [round, setRound] = useState(0)
  const [list, setList] = useState<Purchase[] | 'failed' | null>(null)
  useEffect(() => {
    if (!linked) return
    let stopped = false
    const load = async () => {
      const rows = await purchaseService.list().catch(() => 'failed' as const)
      if (stopped) return false
      setList(rows)
      return rows !== 'failed' && rows.some(({ status }) => status === 'pending')
    }
    void (async () => {
      let waiting = await load()
      if (await purchaseService.recover()) waiting = await load()
      if (!waiting) return
      for (let turn = 0; waiting && turn < POLLS && !stopped; turn += 1) {
        await new Promise((resolve) => window.setTimeout(resolve, POLL_MS))
        if (!stopped) waiting = await load()
      }
      if (stopped) return
      // Kabar yang baru masuk ikut membuka paketnya di perangkat ini.
      if (!waiting) await purchaseService.refreshAccess().catch(() => undefined)
      else {
        await purchaseService.recover()
        await load()
      }
    })()
    return () => {
      stopped = true
    }
  }, [linked, round])

  if (!linked) return <Navigate to="/beli" replace />
  return (
    <div className={styles.screen} data-list>
      <header className={page.topBar}>
        <IconButton
          icon="chevronLeft"
          label={t.common.back}
          onClick={() => navigate('/beli', { replace: true })}
        />
        <h1 className={page.topTitle}>{copy.title}</h1>
        <span aria-hidden="true" />
      </header>
      <main className={styles.main} aria-busy={list === null}>
        {list === 'failed' && (
          <div className={styles.empty}>
            <p>{copy.failed}</p>
            <Button variant="secondary" onClick={() => setRound(round + 1)}>
              {copy.retry}
            </Button>
          </div>
        )}
        {Array.isArray(list) && list.length === 0 && (
          <div className={styles.empty}>
            <p>{copy.empty}</p>
          </div>
        )}
        {Array.isArray(list) && list.length > 0 && (
          <ul className={styles.list}>
            {list.map((entry) => {
              const processing =
                entry.status === 'pending' && purchaseService.isProcessing(entry.invoice)
              const refundUntil = entry.refundUntil ? Date.parse(entry.refundUntil) : 0
              return (
                <li key={entry.invoice}>
                  <div className={styles.meta}>
                    <span>{planTexts.date(Date.parse(entry.paidAt ?? entry.createdAt))}</span>
                    <span
                      className={styles.badge}
                      data-status={processing ? 'processing' : entry.status}
                      role="status"
                    >
                      {processing ? copy.processing : copy.status[entry.status]}
                    </span>
                  </div>
                  <div className={styles.item}>
                    <span className={styles.tile} data-tahap={entry.months ? 6 : undefined}>
                      <Icon name={entry.months ? 'sakura' : 'maneki'} size={28} />
                    </span>
                    <span className={styles.name}>
                      <strong>
                        {entry.months ? planTexts.passMonths(entry.months) : planTexts.manekiTitle}
                      </strong>
                      <strong>{planTexts.price(entry.price)}</strong>
                      <small>{entry.invoice}</small>
                    </span>
                  </div>
                  {entry.url && !processing && (
                    <Button block onClick={() => purchaseService.open(entry.url!)}>
                      {copy.pay}
                    </Button>
                  )}
                  {entry.status === 'attention' && (
                    <a className={styles.row} href={refundMail(entry.invoice)}>
                      <strong>{copy.contact}</strong>
                      <Icon name="chevronRight" size={20} />
                    </a>
                  )}
                  {refundUntil > now && (
                    <a className={styles.row} href={refundMail(entry.invoice)}>
                      <strong>{copy.refund}</strong> <span>{copy.refundUntil(refundUntil)}</span>
                      <Icon name="chevronRight" size={20} />
                    </a>
                  )}
                </li>
              )
            })}
          </ul>
        )}
      </main>
    </div>
  )
}
