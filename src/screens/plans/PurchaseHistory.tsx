import { useEffect, useState } from 'react'
import { Navigate, useNavigate } from 'react-router'
import page from '@/components/app/Page.module.css'
import { Button, IconButton } from '@/components/ui'
import type { Purchase } from '@/domain/plans'
import { useAppState } from '@/hooks/useAppState'
import { purchaseService } from '@/services/purchaseService'
import { t } from '@/strings'
import { planTexts } from '@/strings/plans'
import { refundMail } from './refundMail'
import styles from './Purchase.module.css'

const copy = planTexts.history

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
    purchaseService.list().then(
      (rows) => !stopped && setList(rows),
      () => !stopped && setList('failed'),
    )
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
            {list.map((entry) => (
              <li key={entry.invoice}>
                <div className={styles.line}>
                  <strong>
                    {entry.months ? planTexts.passMonths(entry.months) : planTexts.manekiTitle}
                  </strong>
                  <strong>{planTexts.price(entry.price)}</strong>
                </div>
                <div className={styles.line}>
                  <span>{planTexts.date(Date.parse(entry.paidAt ?? entry.createdAt))}</span>
                  <span data-status={entry.status}>{copy.status[entry.status]}</span>
                </div>
                <span className={styles.number}>{entry.invoice}</span>
                {entry.url && (
                  <button
                    type="button"
                    className={styles.link}
                    onClick={() => purchaseService.open(entry.url!)}
                  >
                    {copy.pay}
                  </button>
                )}
                {entry.status === 'attention' && (
                  <a className={styles.link} href={refundMail(entry.invoice)}>
                    {copy.contact}
                  </a>
                )}
                {entry.refundUntil && Date.parse(entry.refundUntil) > now && (
                  <a className={styles.link} href={refundMail(entry.invoice)}>
                    {copy.refund(Date.parse(entry.refundUntil))}
                  </a>
                )}
              </li>
            ))}
          </ul>
        )}
      </main>
    </div>
  )
}
