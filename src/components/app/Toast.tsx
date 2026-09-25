import { useCallback, useEffect, useState } from 'react'
import styles from './App.module.css'

export function useToast() {
  const [message, setMessage] = useState<string | null>(null)
  useEffect(() => {
    if (!message) return
    const timer = window.setTimeout(() => setMessage(null), 2400)
    return () => window.clearTimeout(timer)
  }, [message])
  const show = useCallback((text: string) => setMessage(text), [])
  const node = (
    <div className={styles.toastRegion} role="status" aria-live="polite">
      {message && (
        <div className={styles.toast} key={message}>
          {message}
        </div>
      )}
    </div>
  )
  return [node, show] as const
}
