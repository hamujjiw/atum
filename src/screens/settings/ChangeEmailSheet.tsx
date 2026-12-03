import { useState } from 'react'
import page from '@/components/app/Page.module.css'
import { BottomSheet, Button } from '@/components/ui'
import { authService } from '@/services'
import { t } from '@/strings'
import styles from './ChangeEmailSheet.module.css'

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

interface ChangeEmailSheetProps {
  open: boolean
  currentEmail: string
  onClose: () => void
}

/** Lembar ganti email khusus akun email; memanggil `authService.requestEmailChange`. */
export function ChangeEmailSheet({ open, currentEmail, onClose }: ChangeEmailSheetProps) {
  const [email, setEmail] = useState('')
  const [status, setStatus] = useState<'idle' | 'sending' | 'sent' | 'error'>('idle')
  const [errorText, setErrorText] = useState('')
  const sending = status === 'sending'

  const handleClose = () => {
    setEmail('')
    setStatus('idle')
    setErrorText('')
    onClose()
  }

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault()
    if (sending) return
    const next = email.trim().toLowerCase()
    if (!EMAIL_RE.test(next)) {
      setStatus('error')
      setErrorText(t.settings.changeEmailInvalid)
      return
    }
    if (next === currentEmail.trim().toLowerCase()) {
      setStatus('error')
      setErrorText(t.settings.changeEmailSame)
      return
    }
    setStatus('sending')
    setErrorText('')
    const result = authService.requestEmailChange
      ? await authService.requestEmailChange(next)
      : ({ status: 'error', error: 'unknown' } as const)
    if (result.status === 'ok' || result.status === 'confirmEmail') {
      setStatus('sent')
      setEmail('')
    } else {
      setStatus('error')
      setErrorText(t.login.failed[result.error])
    }
  }

  return (
    <BottomSheet open={open} onClose={handleClose} title={t.settings.changeEmailTitle}>
      <form className={styles.form} onSubmit={handleSubmit} noValidate>
        <label className={styles.field}>
          <span className={styles.label}>{t.settings.changeEmailLabel}</span>
          <input
            type="email"
            className={styles.input}
            value={email}
            autoComplete="email"
            placeholder={t.settings.changeEmailPlaceholder}
            onChange={(event) => {
              setEmail(event.target.value)
              if (status !== 'idle') {
                setStatus('idle')
                setErrorText('')
              }
            }}
          />
        </label>
        {status === 'sent' && (
          <p className={styles.sent} role="status">
            {t.settings.changeEmailSent}
          </p>
        )}
        {status === 'error' && errorText && (
          <p className={styles.error} role="alert">
            {errorText}
          </p>
        )}
        <Button type="submit" block disabled={!email.trim() || sending}>
          {sending ? t.settings.changeEmailSending : t.settings.changeEmailSend}
        </Button>
        {status === 'sent' && (
          <Button type="button" variant="ghost" block onClick={handleClose}>
            {t.common.close}
          </Button>
        )}
      </form>
      <p className={page.small}>{currentEmail}</p>
    </BottomSheet>
  )
}
