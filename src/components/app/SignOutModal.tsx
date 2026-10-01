import { useState } from 'react'
import { useNavigate } from 'react-router'
import { Button, Cat, Modal } from '@/components/ui'
import { useAppState } from '@/hooks/useAppState'
import { useStats } from '@/hooks/useStats'
import { authService } from '@/services'
import { t } from '@/strings/id'

export function SignOutModal({ open, onClose }: { open: boolean; onClose: () => void }) {
  const navigate = useNavigate()
  const { cat } = useStats()
  const { auth } = useAppState()
  const [busy, setBusy] = useState(false)
  return (
    <Modal
      open={open}
      onClose={onClose}
      showClose={false}
      role="alertdialog"
      title={t.settings.signOutTitle}
      illustration={<Cat stage={cat.stage} mood="sad" size={110} label="" />}
      actions={
        <>
          <Button
            block
            variant="danger"
            loading={busy}
            onClick={async () => {
              setBusy(true)
              await authService.signOut()
              navigate('/', { replace: true })
            }}
          >
            {t.settings.signOut}
          </Button>
          <Button block variant="ghost" onClick={onClose}>
            {t.common.back}
          </Button>
        </>
      }
    >
      <p>{auth.uid ? t.settings.signOutBodyCloud : t.settings.signOutBody}</p>
    </Modal>
  )
}

export function DeleteAccountModal({ open, onClose }: { open: boolean; onClose: () => void }) {
  const navigate = useNavigate()
  const { cat } = useStats()
  const [busy, setBusy] = useState(false)
  const [failed, setFailed] = useState(false)
  return (
    <Modal
      open={open}
      onClose={onClose}
      showClose={false}
      role="alertdialog"
      title={t.settings.deleteTitle}
      illustration={<Cat stage={cat.stage} mood="sad" size={110} label="" />}
      actions={
        <>
          <Button
            block
            variant="danger"
            loading={busy}
            onClick={async () => {
              setBusy(true)
              setFailed(false)
              const result = await authService.deleteAccount()
              setBusy(false)
              if (result.status === 'ok') navigate('/', { replace: true })
              else setFailed(true)
            }}
          >
            {t.settings.deleteConfirm}
          </Button>
          <Button block variant="ghost" onClick={onClose}>
            {t.common.back}
          </Button>
        </>
      }
    >
      <p>{t.settings.deleteBody}</p>
      {failed && <p role="alert">{t.settings.deleteFailed}</p>}
    </Modal>
  )
}
