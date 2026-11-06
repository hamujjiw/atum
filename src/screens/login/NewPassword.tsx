import { useId, useState, type FormEvent } from 'react'
import { useNavigate } from 'react-router'
import { Button, Cat, Icon, IconButton } from '@/components/ui'
import { authService, type AuthError } from '@/services'
import { t } from '@/strings'
import styles from './Login.module.css'

/** Halaman dari tautan atur ulang kata sandi: membuat sandi baru, lalu langsung masuk. */
export function NewPassword() {
  const navigate = useNavigate()
  const id = useId()
  const [password, setPassword] = useState('')
  const [show, setShow] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [failed, setFailed] = useState<AuthError | null>(null)
  const [busy, setBusy] = useState(false)

  const submit = async (event: FormEvent) => {
    event.preventDefault()
    if (password.length < 8) {
      setError(t.login.errors.password)
      return
    }
    setError(null)
    setBusy(true)
    setFailed(null)
    const result = await authService.setNewPassword(password)
    setBusy(false)
    if (result.status === 'ok') navigate('/', { replace: true })
    else setFailed(result.status === 'error' ? result.error : 'unknown')
  }

  if (failed === 'linkExpired') {
    return (
      <main className={styles.callback}>
        <Cat stage="remaja" mood="sad" size={140} label="" />
        <h1 className={styles.title}>{t.login.reset.title}</h1>
        <p className={styles.muted} role="alert">
          {t.login.failed.linkExpired}
        </p>
        <Button onClick={() => navigate('/masuk?mode=lupa', { replace: true })}>
          {t.login.reset.expiredAction}
        </Button>
      </main>
    )
  }

  return (
    <main className={styles.callback}>
      <Cat stage="remaja" mood="happy" size={120} label="" />
      <h1 className={styles.title}>{t.login.reset.newTitle}</h1>
      <p className={styles.muted}>{t.login.reset.newBody}</p>
      {failed && (
        <p className={styles.failed} role="alert">
          <Icon name="alert" size={20} />
          {t.login.failed[failed]}
        </p>
      )}
      <form className={styles.form} onSubmit={submit} noValidate>
        <div className={styles.field}>
          <label htmlFor={id} className={styles.label}>
            {t.login.reset.newLabel}
          </label>
          <div className={styles.passwordRow}>
            <input
              id={id}
              className={styles.input}
              type={show ? 'text' : 'password'}
              autoComplete="new-password"
              value={password}
              aria-invalid={Boolean(error)}
              aria-describedby={error ? `${id}-error` : undefined}
              onChange={(event) => setPassword(event.target.value)}
            />
            <IconButton
              icon={show ? 'eyeOff' : 'eye'}
              label={show ? t.login.hidePassword : t.login.showPassword}
              className={styles.eye}
              onClick={() => setShow(!show)}
            />
          </div>
          {error ? (
            <span id={`${id}-error`} className={styles.error} role="alert">
              <Icon name="alert" size={16} />
              {error}
            </span>
          ) : (
            <span className={styles.hint}>{t.login.passwordHint}</span>
          )}
        </div>
        <Button type="submit" block loading={busy}>
          {t.login.reset.save}
        </Button>
      </form>
    </main>
  )
}
