import { useNavigate } from 'react-router'
import { Button, Cat, Icon, Skeleton } from '@/components/ui'
import { cx } from '@/lib/cx'
import { t } from '@/strings'
import styles from './Lesson.module.css'

const SPARK_PATH =
  'M12 1.5c1.8 6.2 4.3 8.7 10.5 10.5-6.2 1.8-8.7 4.3-10.5 10.5-1.8-6.2-4.3-8.7-10.5-10.5C7.7 10.2 10.2 7.7 12 1.5z'

const DONE_SPARKS = [
  { size: 12, cls: 'doneSpark1', alt: false },
  { size: 9, cls: 'doneSpark2', alt: true },
  { size: 10, cls: 'doneSpark3', alt: false },
] as const

export function NotReady({
  message = t.lesson.notAvailable,
  action,
  secondary,
  tone = 'soon',
}: {
  message?: string
  action?: { label: string; onClick: () => void }
  secondary?: { label: string; onClick: () => void }
  tone?: 'soon' | 'done'
}) {
  const navigate = useNavigate()
  const done = tone === 'done'
  const primary = action?.onClick ?? (() => navigate('/belajar'))
  const primaryLabel = action?.label ?? t.summary.backToMap
  return (
    <main className={cx(styles.state, done && styles.stateDone)}>
      {done ? (
        <div className={cx(styles.stage, styles.stageGold, styles.doneStage)} aria-hidden="true">
          <span className={styles.stageHalo} />
          <span className={styles.stageDisc} />
          {DONE_SPARKS.map((spark) => (
            <span
              key={spark.cls}
              className={cx(styles.doneSpark, styles[spark.cls], spark.alt && styles.doneSparkAlt)}
            >
              <svg width={spark.size} height={spark.size} viewBox="0 0 24 24" fill="currentColor">
                <path d={SPARK_PATH} />
              </svg>
            </span>
          ))}
          <span className={styles.stageRider}>
            <Cat mood="happy" size="100%" label="" />
          </span>
        </div>
      ) : (
        <Cat mood="sleep" size={150} label="" />
      )}
      <h1 className={styles.title}>{message}</h1>
      {done ? (
        <div className={styles.doneActions}>
          <Button block onClick={primary}>
            {primaryLabel}
          </Button>
          {secondary && (
            <Button variant="ghost" onClick={secondary.onClick}>
              {secondary.label}
            </Button>
          )}
        </div>
      ) : (
        <>
          <Button onClick={primary}>{primaryLabel}</Button>
          {secondary && (
            <Button variant="ghost" onClick={secondary.onClick}>
              {secondary.label}
            </Button>
          )}
        </>
      )}
    </main>
  )
}

export function LoadFailed({
  onRetry,
  back = '/belajar',
  message = t.common.loadFailed,
}: {
  onRetry: () => void
  back?: string
  message?: string
}) {
  const navigate = useNavigate()
  return (
    <NotReady
      message={message}
      action={{ label: t.common.retry, onClick: onRetry }}
      secondary={{ label: t.common.back, onClick: () => navigate(back) }}
    />
  )
}

export function Loading() {
  return (
    <main className={styles.state} aria-busy="true" aria-label={t.common.loading}>
      <span className={styles.loadingSpinner} aria-hidden="true">
        <Icon name="spinner" size={32} />
      </span>
      <p className={styles.loadingText}>{t.common.loading}</p>
    </main>
  )
}

/** Kerangka pelajaran selama isi soal Paw dimuat: bar progres, judul, dan tiga pilihan. */
export function LessonSkeleton() {
  return (
    <main className={styles.skeleton} aria-busy="true" aria-label={t.common.loading}>
      <Skeleton height={8} />
      <div className={styles.skeletonBody}>
        <Skeleton width="60%" height={24} />
        <Skeleton height={56} />
        <Skeleton height={56} />
        <Skeleton height={56} />
      </div>
    </main>
  )
}
