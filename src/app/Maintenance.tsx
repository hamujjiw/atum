import { useEffect, useRef, useState } from 'react'
import { t } from '@/strings'
import { CatRig } from '@/components/ui/CatRig'
import styles from './Maintenance.module.css'

export default function Maintenance() {
  const [happy, setHappy] = useState(false)
  const timer = useRef(0)
  useEffect(() => () => window.clearTimeout(timer.current), [])

  return (
    <main className={styles.page}>
      <button
        type="button"
        className={styles.mascot}
        aria-label={t.hosts.tap('Atum')}
        onClick={() => {
          setHappy(true)
          window.clearTimeout(timer.current)
          timer.current = window.setTimeout(() => setHappy(false), 1200)
        }}
      >
        <CatRig
          mascot="atum"
          mood={happy ? 'happy' : 'idle'}
          alt=""
          face={false}
          still={false}
          wear={null}
        />
      </button>
      <h1>{t.maintenance.title}</h1>
      <p>{t.maintenance.body}</p>
    </main>
  )
}
