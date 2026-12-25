import { useEffect, useState } from 'react'
import { Link, Navigate, useLocation, useNavigate, useSearchParams } from 'react-router'
import { MedallionCat } from '@/components/app/MedallionCat'
import page from '@/components/app/Page.module.css'
import { Button, Icon, IconButton } from '@/components/ui'
import { activePlan, nextPassStart } from '@/domain/access'
import { addMonths, planChoice } from '@/domain/plans'
import { useAccess } from '@/hooks/useAccess'
import { useAppState } from '@/hooks/useAppState'
import { purchaseService } from '@/services/purchaseService'
import { t } from '@/strings'
import { planTexts } from '@/strings/plans'
import { useShopOpen } from './useShopOpen'
import styles from './Purchase.module.css'

const copy = planTexts.checkout

/** Ringkasan pesanan dan persetujuan syarat sebelum halaman bayar dibuka. */
export function Checkout() {
  const navigate = useNavigate()
  const { pathname, search } = useLocation()
  const [params] = useSearchParams()
  const { auth, user } = useAppState()
  const access = useAccess()
  const shop = useShopOpen()
  const [now] = useState(() => Date.now())
  const [agreed, setAgreed] = useState(false)
  const [paying, setPaying] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const choice = planChoice(params.get('paket'))

  // Kembali dari halaman bayar lewat tombol Kembali memulihkan layar ini apa adanya, termasuk tombol yang berputar.
  useEffect(() => {
    const back = (event: PageTransitionEvent) => {
      if (event.persisted) setPaying(false)
    }
    window.addEventListener('pageshow', back)
    return () => window.removeEventListener('pageshow', back)
  }, [])

  if (!choice || !shop || activePlan(access, now)?.endsAt === null)
    return <Navigate to="/beli" replace />
  if (auth.status !== 'linked')
    return <Navigate to={`/masuk?dari=${encodeURIComponent(pathname + search)}`} replace />

  const price = planTexts.price(choice.price)
  const rows = [
    [copy.plan, choice.months ? planTexts.passMonths(choice.months) : planTexts.manekiTitle],
    [
      copy.active,
      choice.months
        ? copy.until(addMonths(nextPassStart(access, now), choice.months))
        : copy.forever,
    ],
    ...(user?.email ? [[copy.account, user.email]] : []),
  ]
  const [before, terms, after] = copy.agree

  const pay = async () => {
    setPaying(true)
    setError(null)
    const result = await purchaseService.start(choice)
    if ('url' in result) return purchaseService.open(result.url)
    setError(copy.errors[result.error as keyof typeof copy.errors] ?? copy.errors.other)
    setPaying(false)
    // Slot yang baru habis ikut terlihat waktu kembali ke pilihan paket.
    void purchaseService.refreshAccess().catch(() => undefined)
  }

  return (
    <div className={styles.screen}>
      <header className={page.topBar}>
        <IconButton
          icon="chevronLeft"
          label={t.common.back}
          onClick={() => navigate('/beli', { replace: true })}
        />
        <h1 className={page.topTitle}>{copy.title}</h1>
        <span aria-hidden="true" />
      </header>
      <main className={styles.main}>
        <MedallionCat size="medium" />
        <dl className={styles.order}>
          {rows.map(([label, value]) => (
            <div key={label}>
              <dt>{label}</dt>
              <dd>{value}</dd>
            </div>
          ))}
          <div data-total>
            <dt>{copy.total}</dt>
            <dd>{price}</dd>
          </div>
        </dl>
        <div className={styles.agree}>
          <label>
            <input
              type="checkbox"
              checked={agreed}
              onChange={(event) => setAgreed(event.target.checked)}
            />
            <span className={styles.box} aria-hidden="true">
              <Icon name="check" size={16} strokeWidth={3.4} />
            </span>
            <span>
              {before}
              <Link to="/tentang/syarat">{terms}</Link>
              {after}
            </span>
          </label>
        </div>
        {error && (
          <p className={styles.error} role="alert">
            <Icon name="info" size={20} />
            {error}
          </p>
        )}
        <div className={styles.actions}>
          <Button block disabled={!agreed} loading={paying} onClick={() => void pay()}>
            {copy.pay(price)}
          </Button>
          <p className={styles.note}>{copy.note}</p>
        </div>
      </main>
    </div>
  )
}
