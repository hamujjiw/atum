import { useNavigate } from 'react-router'
import { Button, Cat, Modal } from '@/components/ui'
import { useStats } from '@/hooks/useStats'
import { authService } from '@/services'
import { t } from '@/strings/id'

export function SignOutModal({ open, onClose }: { open: boolean; onClose: () => void }) {
  const navigate = useNavigate()
  const { cat } = useStats()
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
            onClick={() => {
              authService.signOut()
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
      <p>{t.settings.signOutBody}</p>
    </Modal>
  )
}
