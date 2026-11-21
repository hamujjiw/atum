import { t } from '@/strings'
import atum from '@/assets/cat/rig/atum-remaja.svg'
import styles from './Maintenance.module.css'

export default function Maintenance() {
  return (
    <main className={styles.page}>
      <img className={styles.mascot} src={atum} alt="Atum" />
      <h1>{t.maintenance.title}</h1>
      <p>{t.maintenance.body}</p>
    </main>
  )
}
