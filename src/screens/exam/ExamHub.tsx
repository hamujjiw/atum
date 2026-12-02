import { useNavigate } from 'react-router'
import { Button, Icon } from '@/components/ui'
import { n5PawProgress } from '@/domain/examMode'
import { useAdmin } from '@/hooks/useAdmin'
import { useAppState } from '@/hooks/useAppState'
import { useAsync } from '@/hooks/useAsync'
import { contentService } from '@/services'
import { t } from '@/strings'
import styles from './ExamHub.module.css'

/** Isi segmen Ujian di tab Ulangan (Rancangan Ujian bagian 6). */
export function ExamHub() {
  const navigate = useNavigate()
  const { progress } = useAppState()
  const admin = useAdmin()
  const content = useAsync(() => contentService.getSimulation(), [])
  const paws = n5PawProgress(progress)
  const open = admin || paws.unlocked
  const samples = content.data?.samples.length ?? 0

  return (
    <div className={styles.hub}>
      <section className={styles.card} aria-labelledby="sim-title">
        <div className={styles.row}>
          {!open && (
            <span className={styles.lock}>
              <Icon name="lock" size={22} />
              <span className="sr-only">{t.exam.lockedLabel}</span>
            </span>
          )}
          <div className={styles.grow}>
            <h2 id="sim-title" className={styles.cardTitle}>
              {t.exam.simTitle}
            </h2>
            <p className={styles.meta}>{t.exam.simMeta}</p>
          </div>
        </div>
        {!open ? (
          <>
            <span
              className={styles.bar}
              role="progressbar"
              aria-label={t.exam.simTitle}
              aria-valuemin={0}
              aria-valuemax={paws.total}
              aria-valuenow={paws.done}
            >
              <i style={{ width: `${(paws.done / paws.total) * 100}%` }} />
            </span>
            <p className={styles.meta}>{t.exam.simLocked(paws.done, paws.total)}</p>
          </>
        ) : (
          <>
            <p className={styles.meta}>{admin ? t.exam.simAdmin : t.exam.simSoon}</p>
            <Button block onClick={() => navigate('/ujian/simulasi-n5')}>
              {t.exam.simStart}
            </Button>
          </>
        )}
      </section>

      <section className={styles.card} aria-labelledby="sample-title">
        <div className={styles.row}>
          <Icon name="eye" size={26} className={styles.icon} />
          <div className={styles.grow}>
            <h2 id="sample-title" className={styles.cardTitle}>
              {t.exam.sampleTitle}
            </h2>
            {samples > 0 && <p className={styles.meta}>{t.exam.sampleMeta(samples)}</p>}
          </div>
        </div>
        <Button variant="secondary" block onClick={() => navigate('/ujian/contoh')}>
          {t.exam.sampleStart}
        </Button>
      </section>
    </div>
  )
}
