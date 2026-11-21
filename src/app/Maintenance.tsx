import { t } from '@/strings'
import styles from './Maintenance.module.css'

export default function Maintenance() {
  return (
    <main className={styles.page}>
      <h1>{t.maintenance.title}</h1>
      <p>{t.maintenance.body}</p>
    </main>
  )
}
