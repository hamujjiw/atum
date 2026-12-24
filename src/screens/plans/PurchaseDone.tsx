import { useEffect, useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router'
import { MedallionCat } from '@/components/app/MedallionCat'
import { Button } from '@/components/ui'
import type { PurchaseStatus } from '@/domain/plans'
import { useAppState } from '@/hooks/useAppState'
import { purchaseService } from '@/services/purchaseService'
import { planTexts } from '@/strings/plans'
import { refundMail } from './refundMail'
import styles from './Purchase.module.css'

const copy = planTexts.done
const POLL_MS = 3000
/** Sesudah semenit kabarnya ditanyakan langsung ke penyedia; lebih awal dari itu statusnya belum tersedia. */
const POLLS = 20

const TEXT = {
  waiting: [copy.waiting, copy.waitingBody],
  late: [copy.late, copy.lateBody],
  paid: [copy.paid, copy.paidBody],
  attention: [copy.attention, copy.attentionBody],
  refunded: [copy.refunded, copy.refundedBody],
  elsewhere: [copy.elsewhere, copy.elsewhereBody],
} as const

/** Halaman kembali dari penyedia pembayaran: menunggu kabar masuk, lalu membuka paketnya. */
export function PurchaseDone() {
  const navigate = useNavigate()
  const [params] = useSearchParams()
  const invoice = params.get('nomor') ?? ''
  const { auth } = useAppState()
  const linked = auth.status === 'linked'
  const [round, setRound] = useState(0)
  const [state, setState] = useState<'waiting' | 'late' | Exclude<PurchaseStatus, 'pending'>>(
    'waiting',
  )

  useEffect(() => {
    if (!linked) return
    let stopped = false
    const wait = (ms: number) => new Promise((resolve) => window.setTimeout(resolve, ms))
    const settled = async () => {
      const list = await purchaseService.list().catch(() => null)
      const status = list?.find((entry) => entry.invoice === invoice)?.status
      if (stopped || !status || status === 'pending') return false
      purchaseService.setProcessing(invoice, false)
      if (status === 'paid') await purchaseService.refreshAccess().catch(() => undefined)
      if (!stopped) setState(status)
      return true
    }
    void (async () => {
      purchaseService.setProcessing(invoice, true)
      if (round > 0) await purchaseService.check(invoice).catch(() => null)
      for (let turn = 0; turn < (round > 0 ? 1 : POLLS) && !stopped; turn += 1) {
        if (await settled()) return
        if (round === 0) await wait(POLL_MS)
      }
      if (stopped) return
      if (round === 0) await purchaseService.check(invoice).catch(() => null)
      if ((await settled()) || stopped) return
      purchaseService.setProcessing(invoice, false)
      setState('late')
    })()
    return () => {
      stopped = true
    }
  }, [linked, invoice, round])

  // Aplikasi yang dipasang di iPhone membuka halaman bayar di jendela lain yang belum masuk akun.
  const shown = linked ? state : 'elsewhere'
  const [title, body] = TEXT[shown]
  return (
    <main className={styles.done} aria-live="polite" aria-busy={shown === 'waiting'}>
      <MedallionCat size="large" />
      <h1 className={styles.doneTitle}>{title}</h1>
      <p className={styles.doneBody}>{body}</p>
      {invoice && shown !== 'paid' && shown !== 'elsewhere' && (
        <p className={styles.invoice}>{invoice}</p>
      )}
      {shown !== 'elsewhere' && (
        <div className={styles.actions}>
          {shown === 'attention' && (
            <Button block onClick={() => window.location.assign(refundMail(invoice))}>
              {copy.write}
            </Button>
          )}
          {(shown === 'late' || shown === 'waiting') && (
            <Button
              block
              loading={shown === 'waiting'}
              onClick={() => {
                setState('waiting')
                setRound(round + 1)
              }}
            >
              {copy.check}
            </Button>
          )}
          <Button
            block
            variant={shown === 'paid' || shown === 'refunded' ? 'primary' : 'ghost'}
            onClick={() => navigate('/belajar', { replace: true })}
          >
            {copy.start}
          </Button>
        </div>
      )}
    </main>
  )
}
