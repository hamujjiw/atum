import { useEffect, useState } from 'react'
import { Navigate, useNavigate, useSearchParams } from 'react-router'
import { Button, Cat } from '@/components/ui'
import { afterSignInPath } from '@/domain/returnPath'
import { useAppState } from '@/hooks/useAppState'
import { authService, type AuthError } from '@/services'
import { t } from '@/strings'
import styles from './Login.module.css'

/** Halaman kembali dari Google atau dari tautan konfirmasi email: menyambungkan akun, lalu lanjut. */
export function AuthCallback() {
  const navigate = useNavigate()
  const [params] = useSearchParams()
  const [failed, setFailed] = useState<AuthError | null>(null)
  const [signedIn, setSignedIn] = useState(false)
  const { user } = useAppState()

  useEffect(() => {
    let active = true
    void authService.completeSignIn().then((result) => {
      if (!active) return
      if (result.status === 'ok') setSignedIn(true)
      else setFailed(result.status === 'error' ? result.error : 'unknown')
    })
    return () => {
      active = false
    }
  }, [])

  // Akun baru belum punya onboarding; halaman awal yang memilih tujuannya.
  if (signedIn)
    return <Navigate to={afterSignInPath(params.get('dari'), !!user?.onboarding)} replace />

  if (failed) {
    return (
      <main className={styles.callback}>
        <Cat mood="sad" size={140} label="" />
        <h1 className={styles.title}>{t.authCallback.failedTitle}</h1>
        <p className={styles.muted} role="alert">
          {t.login.failed[failed]}
        </p>
        <Button onClick={() => navigate('/masuk?mode=masuk', { replace: true })}>
          {t.authCallback.retry}
        </Button>
      </main>
    )
  }

  return (
    <main className={styles.callback} aria-busy="true">
      <Cat mood="happy" size={140} label="" />
      <p className={styles.connecting}>
        {t.authCallback.connecting}
        <span className={styles.ellipsis} aria-hidden="true">
          <span />
          <span />
          <span />
        </span>
      </p>
    </main>
  )
}
