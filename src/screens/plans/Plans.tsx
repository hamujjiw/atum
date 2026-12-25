import { useEffect, useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router'
import { MedallionCat } from '@/components/app/MedallionCat'
import page from '@/components/app/Page.module.css'
import { PlanPerks } from '@/components/app/PlanCards'
import { Button, Icon, IconButton, ProgressBar } from '@/components/ui'
import { activePlan } from '@/domain/access'
import { N2_RELEASED } from '@/domain/city'
import { MANEKI_PRICE, MANEKI_SLOTS, PASS_OPTIONS } from '@/domain/plans'
import { useAccess } from '@/hooks/useAccess'
import { useAppState } from '@/hooks/useAppState'
import { useLiveRefresh } from '@/hooks/useLiveRefresh'
import { accessStore } from '@/services/accessStore'
import { purchaseService } from '@/services/purchaseService'
import { t } from '@/strings'
import { planTexts as copy } from '@/strings/plans'
import { useShopOpen } from './useShopOpen'
import styles from './Plans.module.css'

const longest = PASS_OPTIONS[PASS_OPTIONS.length - 1]!

/** Dari yang paling lama masa aktifnya; Maneki paling atas dan terpilih sejak awal. */
const CHOICES = [
  {
    id: 'maneki',
    name: copy.manekiTitle,
    note: copy.manekiNote,
    was: null,
    price: copy.price(MANEKI_PRICE),
  },
  ...[...PASS_OPTIONS].reverse().map((option) => ({
    id: `pass-${option.months}`,
    name: copy.passMonths(option.months),
    note: option.months === 1 ? copy.snack : null,
    was: option === longest ? copy.price(PASS_OPTIONS[0].price * option.months) : null,
    price: copy.price(option.price),
  })),
]

const slotText = (taken: number) =>
  taken >= MANEKI_SLOTS
    ? copy.slotsFull
    : taken === 0
      ? copy.slotsAll(MANEKI_SLOTS)
      : copy.slotsLeft(MANEKI_SLOTS - taken, MANEKI_SLOTS)

/** Jeda pembaruan sisa slot Maneki selama halaman beli terbuka. */
const SLOT_REFRESH_MS = 30_000

/** Halaman paket `/beli`: harga dan isi paket. Publik supaya bisa dibaca tanpa akun. */
export function Plans() {
  const navigate = useNavigate()
  const { key } = useLocation()
  const { auth } = useAppState()
  const access = useAccess()
  const open = useShopOpen()
  const [now] = useState(() => Date.now())
  const visitor = auth.status !== 'linked'
  useEffect(() => {
    if (visitor) void accessStore.askAsGuest()
  }, [visitor])
  // Pembayaran yang selesai di tempat lain langsung terlihat di sini.
  useEffect(() => {
    if (open) void purchaseService.recover()
  }, [open])
  // Sisa slot tetap segar selama halaman ini terlihat. Penentunya tetap server saat tagihan dibuat.
  useLiveRefresh(open, SLOT_REFRESH_MS, () => {
    void (visitor ? accessStore.askAsGuest(true) : purchaseService.refreshAccess()).catch(
      () => undefined,
    )
  })
  const plan = activePlan(access, now)
  const selling = access?.shop === true
  // Sebelum dijual belum ada slot yang terpakai, jadi garisnya tetap bisa tampil tanpa jawaban server.
  const taken = Math.min(access?.manekiTaken ?? (selling ? NaN : 0), MANEKI_SLOTS)
  const full = taken === MANEKI_SLOTS
  const [picked, setChoice] = useState('maneki')
  const choice = full && picked === 'maneki' ? `pass-${longest.months}` : picked
  const maneki = choice === 'maneki'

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
            <span>{selling ? copy.free : copy.stillFree}</span>
          </p>
        </div>

        {plan && (
          <p className={styles.active} role="status">
            <Icon name="check" size={20} />
            {plan.endsAt === null ? copy.activeForever : copy.activeUntil(plan.endsAt)}
          </p>
        )}

        <section className={styles.includes} aria-live="polite">
          <h2 className={styles.label}>
            {copy.includes(maneki ? copy.manekiTitle : copy.passTitle)}
          </h2>
          {maneki ? (
            <PlanPerks
              items={copy.perks}
              icons={['unlock', N2_RELEASED ? 'book' : 'calendar', 'maneki']}
              gold
            />
          ) : (
            <PlanPerks
              items={copy.passPerks}
              icons={['unlock', N2_RELEASED ? 'book' : 'calendar', 'check']}
            />
          )}
        </section>

        <fieldset className={styles.choices}>
          <legend className={styles.label}>{copy.choose}</legend>
          {CHOICES.map(({ id, name, note, was, price }) => (
            <label key={id} className={styles.choice} data-gold={id === 'maneki' || undefined}>
              <input
                type="radio"
                name="paket"
                value={id}
                checked={choice === id}
                disabled={full && id === 'maneki'}
                onChange={() => setChoice(id)}
              />
              <span className={styles.dot} aria-hidden="true">
                <Icon name="check" size={14} strokeWidth={3.4} />
              </span>
              <span className={styles.choiceName}>
                {name}
                {note && <small>{note}</small>}
              </span>
              <strong>
                {was && <s>{was}</s>}
                {price}
              </strong>
              {id === 'maneki' && !Number.isNaN(taken) && (
                <span className={styles.slots}>
                  <ProgressBar
                    className={styles.slotBar}
                    value={taken / MANEKI_SLOTS}
                    segments={5}
                    tone="gold"
                    label={copy.manekiTitle}
                    valueText={slotText(taken)}
                  />
                  <small>{slotText(taken)}</small>
                </span>
              )}
            </label>
          ))}
        </fieldset>

        <div className={styles.buy}>
          {open ? (
            // Paket selamanya tidak perlu membeli lagi.
            plan?.endsAt !== null && (
              <Button block onClick={() => navigate(`/beli/bayar?paket=${choice}`)}>
                {copy.next}
              </Button>
            )
          ) : (
            <p className={styles.notYet}>
              <Icon name="info" size={22} />
              <span>
                <strong>{copy.notYet}</strong>
                {copy.notYetBody}
              </span>
            </p>
          )}
          <nav className={styles.links}>
            <Link to="/tentang/syarat" className={styles.termsLink}>
              {copy.termsTitle}
            </Link>
            {open && auth.status === 'linked' && (
              <Link to="/beli/riwayat" className={styles.termsLink}>
                {copy.history.title}
              </Link>
            )}
          </nav>
        </div>
      </main>
    </div>
  )
}
