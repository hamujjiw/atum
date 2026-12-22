import { useEffect, useState } from 'react'
import { Navigate, useLocation, useNavigate } from 'react-router'
import { BootSplash } from '@/app/BootSplash'
import page from '@/components/app/Page.module.css'
import { Button, Card, IconButton } from '@/components/ui'
import { activePlan } from '@/domain/access'
import { MANEKI_PRICE, MANEKI_SLOTS, PASS_OPTIONS } from '@/domain/plans'
import { useAccess } from '@/hooks/useAccess'
import { useAdmin } from '@/hooks/useAdmin'
import { useAdminPending } from '@/hooks/useAdminPending'
import { useAppState } from '@/hooks/useAppState'
import { accessStore } from '@/services/accessStore'
import { t } from '@/strings'
import { planTexts as copy } from '@/strings/plans'
import styles from './Plans.module.css'

/** Halaman beli `/beli`: hanya admin yang bisa membukanya sampai dinyalakan di Dashboard admin. */
export function Plans() {
  const { auth } = useAppState()
  const admin = useAdmin()
  const access = useAccess()
  const open = admin || access?.shop === true
  // Pengaturan untuk tamu tidak ikut sinkron, jadi ditunggu dulu sebelum halamannya ditutup.
  const [asking, setAsking] = useState(auth.status === 'guest')
  useEffect(() => {
    if (asking) void accessStore.askAsGuest().then(() => setAsking(false))
  }, [asking])
  const pending = useAdminPending(!open)
  if (!open) return pending || asking ? <BootSplash overlay /> : <Navigate to="/" replace />
  return <PlanList />
}

function PlanList() {
  const navigate = useNavigate()
  const { key } = useLocation()
  const access = useAccess()
  const [now] = useState(() => Date.now())
  const plan = activePlan(access, now)
  return (
    <div className={styles.screen}>
      <header className={page.topBar}>
        <IconButton
          icon="close"
          label={t.common.close}
          onClick={() => (key === 'default' ? navigate('/belajar') : navigate(-1))}
        />
        <h1 className={page.topTitle}>{copy.title}</h1>
        <span aria-hidden="true" />
      </header>
      <main className={styles.main}>
        <p className={styles.lead}>{copy.lead}</p>
        {plan && (
          <p className={styles.active} role="status">
            {plan.endsAt === null ? copy.activeForever : copy.activeUntil(plan.endsAt)}
          </p>
        )}
        <Card as="section" className={styles.card} aria-labelledby="plan-pass">
          <h2 id="plan-pass" className={styles.cardTitle}>
            {copy.passTitle}
          </h2>
          <dl className={styles.prices}>
            {PASS_OPTIONS.map((option) => (
              <div key={option.months}>
                <dt>{copy.months(option.months)}</dt>
                <dd>{copy.price(option.price)}</dd>
              </div>
            ))}
          </dl>
          <p className={styles.note}>{copy.passNote}</p>
        </Card>
        <Card as="section" className={styles.card} aria-labelledby="plan-maneki">
          <h2 id="plan-maneki" className={styles.cardTitle}>
            {copy.manekiTitle}
          </h2>
          <dl className={styles.prices}>
            <div>
              <dt>{copy.forever}</dt>
              <dd>{copy.price(MANEKI_PRICE)}</dd>
            </div>
          </dl>
          <p className={styles.note}>{copy.manekiNote(MANEKI_SLOTS)}</p>
        </Card>
        <Button block disabled>
          {copy.soon}
        </Button>
      </main>
    </div>
  )
}
