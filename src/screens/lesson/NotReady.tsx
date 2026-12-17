import { useNavigate } from 'react-router'
import { Button, Cat, Icon, Skeleton } from '@/components/ui'
import { t } from '@/strings'
import styles from './Lesson.module.css'

export function NotReady({
  message = t.lesson.notAvailable,
  action,
  secondary,
}: {
  message?: string
  action?: { label: string; onClick: () => void }
  secondary?: { label: string; onClick: () => void }
}) {
  const navigate = useNavigate()
  return (
    <main className={styles.state}>
      <Cat mood="sleep" size={150} label="" />
      <h1 className={styles.title}>{message}</h1>
      <Button onClick={action?.onClick ?? (() => navigate('/belajar'))}>
        {action?.label ?? t.summary.backToMap}
      </Button>
      {secondary && (
        <Button variant="ghost" onClick={secondary.onClick}>
          {secondary.label}
        </Button>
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
