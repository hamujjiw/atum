import { useNavigate } from 'react-router'
import { Button, Cat } from '@/components/ui'
import { useStats } from '@/hooks/useStats'
import { t } from '@/strings/id'
import styles from './Lesson.module.css'

export function NotReady({ message = t.lesson.notAvailable }: { message?: string }) {
  const navigate = useNavigate()
  const { cat } = useStats()
  return (
    <main className={styles.state}>
      <Cat stage={cat.stage} mood="sleep" size={150} label="" />
      <h1 className={styles.title}>{message}</h1>
      <Button onClick={() => navigate('/belajar')}>{t.summary.backToMap}</Button>
    </main>
  )
}

export function Loading() {
  return <main className={styles.state} aria-busy="true" aria-label={t.common.loading} />
}
