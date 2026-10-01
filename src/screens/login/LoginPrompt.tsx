import { useState } from 'react'
import { useNavigate } from 'react-router'
import { Button, Cat, Icon, Modal } from '@/components/ui'
import { useStats } from '@/hooks/useStats'
import { authService } from '@/services'
import { t } from '@/strings/id'
import styles from './Login.module.css'

interface LoginPromptProps {
  open: boolean
  required?: boolean
  returnTo?: string
  onLater?: () => void
  onClose?: () => void
  onLinked?: () => void
}

export function LoginPrompt({
  open,
  required = false,
  returnTo = '/belajar',
  onLater,
  onClose,
  onLinked,
}: LoginPromptProps) {
  const navigate = useNavigate()
  const { cat } = useStats()
  const [loading, setLoading] = useState(false)
  const toLogin = () => navigate(`/masuk?mode=daftar&dari=${encodeURIComponent(returnTo)}`)

  return (
    <Modal
      open={open}
      onClose={required ? onClose : undefined}
      showClose={required}
      title={t.loginPrompt.title}
      illustration={<Cat stage={cat.stage} mood="happy" size={120} label="" />}
      actions={
        <>
          <Button
            block
            variant="secondary"
            loading={loading}
            icon={
              <span className={styles.googleMark} aria-hidden="true">
                G
              </span>
            }
            onClick={async () => {
              if (required) return toLogin()
              setLoading(true)
              const result = await authService.signInWithGoogle(returnTo)
              // Dengan akun server, halaman sedang pindah ke Google.
              if (authService.cloud && result.status === 'ok') return
              setLoading(false)
              if (result.status === 'ok') onLinked?.()
              else toLogin()
            }}
          >
            {t.loginPrompt.google}
          </Button>
          <Button block variant="secondary" icon={<Icon name="mail" size={22} />} onClick={toLogin}>
            {t.loginPrompt.email}
          </Button>
          {required ? (
            <Button block variant="ghost" onClick={onClose}>
              {t.loginPrompt.backHome}
            </Button>
          ) : (
            <Button block variant="ghost" onClick={onLater}>
              {t.loginPrompt.later}
            </Button>
          )}
        </>
      }
    >
      <p>{required ? t.loginPrompt.required : t.loginPrompt.body}</p>
    </Modal>
  )
}
