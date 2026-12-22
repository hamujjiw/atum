import { useLocation, useNavigate } from 'react-router'
import { Button, Cat } from '@/components/ui'
import { useAccess } from '@/hooks/useAccess'
import { useAppState } from '@/hooks/useAppState'
import { t } from '@/strings'
import { planTexts as copy } from '@/strings/plans'
import styles from './Plans.module.css'

/** Pengganti layar materi yang butuh paket. Tombol paket hanya ada kalau halaman belinya sudah dibuka. */
export default function PaidLocked() {
  const navigate = useNavigate()
  const { pathname, search } = useLocation()
  const { auth } = useAppState()
  const shop = useAccess()?.shop === true
  return (
    <main className={styles.locked}>
      <Cat mood="idle" size={150} label="" />
      <h1 className={styles.lockedTitle}>{copy.lockedTitle}</h1>
      <p className={styles.lead}>{copy.lockedBody}</p>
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
