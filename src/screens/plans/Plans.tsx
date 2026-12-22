import { useEffect, useState } from 'react'
import { useLocation, useNavigate } from 'react-router'
import { MedallionCat } from '@/components/app/MedallionCat'
import page from '@/components/app/Page.module.css'
import { ManekiPrice, PassPrices, PlanPerks } from '@/components/app/PlanCards'
import { Button, Icon, IconButton } from '@/components/ui'
import { activePlan } from '@/domain/access'
import { CONTACT_EMAIL } from '@/domain/feedback'
import { MANEKI_PRICE, MANEKI_SLOTS, PASS_OPTIONS } from '@/domain/plans'
import { useAccess } from '@/hooks/useAccess'
import { useAppState } from '@/hooks/useAppState'
import { accessStore } from '@/services/accessStore'
import { t } from '@/strings'
import { planTexts as copy } from '@/strings/plans'
import styles from './Plans.module.css'

const longest = PASS_OPTIONS[PASS_OPTIONS.length - 1]!

/** Halaman paket `/beli`: harga, isi paket, dan syarat pembelian. Publik supaya bisa dibaca tanpa akun. */
export function Plans() {
  const navigate = useNavigate()
  const { key } = useLocation()
  const { auth } = useAppState()
  const access = useAccess()
  const [now] = useState(() => Date.now())
  const guest = auth.status === 'guest'
  useEffect(() => {
    if (guest) void accessStore.askAsGuest()
  }, [guest])
  const plan = activePlan(access, now)
  const selling = access?.shop === true

  return (
    <div className={styles.screen}>
      <header className={page.topBar}>
        <IconButton
          icon="close"
          label={t.common.close}
          onClick={() => (key === 'default' ? navigate('/') : navigate(-1))}
        />
        <h1 className={page.topTitle}>{copy.title}</h1>
        <span aria-hidden="true" />
      </header>
      <main className={styles.main}>
        <div className={styles.hero}>
          <MedallionCat size="medium" />
          <p className={styles.heroTitle}>{copy.heroTitle}</p>
          <p className={styles.free}>
            <Icon name="heart" size={16} />
            <span>{copy.free}</span>
          </p>
        </div>

        {plan && (
          <p className={styles.active} role="status">
            <Icon name="check" size={20} />
            {plan.endsAt === null ? copy.activeForever : copy.activeUntil(plan.endsAt)}
          </p>
        )}

        <div className={styles.plans}>
          <section className={styles.plan} aria-labelledby="plan-pass">
            <div>
              <h2 id="plan-pass" className={styles.planTitle}>
                {copy.passTitle}
              </h2>
              <p className={styles.note}>{copy.passLead}</p>
            </div>
            <PassPrices
              prices={PASS_OPTIONS.map((option) => [
                copy.months(option.months),
                copy.price(option.price),
              ])}
              perMonth={copy.perMonth(copy.price(longest.price / longest.months))}
            />
            <p className={styles.note}>{copy.passNote}</p>
          </section>
          <section className={styles.plan} aria-labelledby="plan-maneki">
            <div>
              <h2 id="plan-maneki" className={styles.planTitle}>
                {copy.manekiTitle}
              </h2>
              <p className={styles.note}>{copy.manekiLead}</p>
            </div>
            <ManekiPrice slots={copy.slots(MANEKI_SLOTS)} price={copy.price(MANEKI_PRICE)} />
            <PlanPerks items={copy.perks} icons={['book', 'star', 'hanger']} gold />
          </section>
        </div>

        <div className={styles.buy}>
          <Button block disabled>
            {copy.soon}
          </Button>
          {!selling && <p className={styles.note}>{copy.notYet}</p>}
        </div>

        <section className={styles.terms} aria-labelledby="syarat">
          <h2 id="syarat" className={styles.planTitle}>
            {copy.termsTitle}
          </h2>
          <dl className={styles.termList}>
            {copy.terms.map((term) => (
              <div key={term.title}>
                <dt>{term.title}</dt>
                <dd>{term.body}</dd>
              </div>
            ))}
          </dl>
          <a href={`mailto:${CONTACT_EMAIL}`} className={styles.contact}>
            <Icon name="mail" size={22} />
            <span>
              {copy.contactTitle}
              <strong>{CONTACT_EMAIL}</strong>
            </span>
          </a>
        </section>
      </main>
    </div>
  )
}
