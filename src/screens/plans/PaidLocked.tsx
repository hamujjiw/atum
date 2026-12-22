import { useLocation, useNavigate } from 'react-router'
import { MedallionCat } from '@/components/app/MedallionCat'
import { PassPrices } from '@/components/app/PlanCards'
import { Button } from '@/components/ui'
import { PASS_OPTIONS } from '@/domain/plans'
import { useAccess } from '@/hooks/useAccess'
import { useAppState } from '@/hooks/useAppState'
import { t } from '@/strings'
import { planTexts as copy } from '@/strings/plans'
import styles from './Plans.module.css'

const longest = PASS_OPTIONS[PASS_OPTIONS.length - 1]!

/** Pengganti layar materi yang butuh paket. Tombol paket hanya ada kalau halaman belinya sudah dibuka. */
export default function PaidLocked() {
  const navigate = useNavigate()
  const { pathname, search } = useLocation()
  const { auth } = useAppState()
  const shop = useAccess()?.shop === true
  return (
    <main className={styles.locked}>
      <MedallionCat size="large" />
      <h1 className={styles.lockedTitle}>{copy.lockedTitle}</h1>
      <p className={styles.lockedBody}>{copy.lockedBody}</p>
      {shop && (
        <PassPrices
          prices={PASS_OPTIONS.map((option) => [
            copy.months(option.months),
            copy.price(option.price),
          ])}
          perMonth={copy.perMonth(copy.price(longest.price / longest.months))}
        />
      )}
      <div className={styles.actions}>
        {shop && (
          <Button block onClick={() => navigate('/beli')}>
            {copy.see}
          </Button>
        )}
        {auth.status === 'guest' && (
          <Button
            block
            variant="secondary"
            onClick={() => navigate(`/masuk?dari=${encodeURIComponent(pathname + search)}`)}
          >
            {copy.signIn}
          </Button>
        )}
        <Button block variant={shop ? 'ghost' : 'primary'} onClick={() => navigate('/belajar')}>
          {t.summary.backToMap}
        </Button>
      </div>
    </main>
  )
}
