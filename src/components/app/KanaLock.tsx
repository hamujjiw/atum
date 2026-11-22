import { useState, type ReactNode } from 'react'
import { useLocation, useNavigate } from 'react-router'
import { BottomSheet, Button } from '@/components/ui'
import { KANA_STAGE_PATH } from '@/domain/kanaGate'
import { KanaLockContext } from '@/hooks/useKanaLock'
import { t } from '@/strings'
import { TabHost } from './TabHost'

export function KanaLockProvider({ children }: { children: ReactNode }) {
  const location = useLocation()
  const navigate = useNavigate()
  const [open, setOpen] = useState(location.state?.kanaLocked === true)
  const go = (path: string) => {
    setOpen(false)
    navigate(path)
  }

  return (
    <KanaLockContext value={() => setOpen(true)}>
      {children}
      <BottomSheet
        open={open}
        onClose={() => setOpen(false)}
        title={t.kanaGate.title}
        footer={
          <>
            <Button block onClick={() => go('/kana')}>
              {t.kanaGate.learn}
            </Button>
            <Button block variant="secondary" onClick={() => go(`${KANA_STAGE_PATH}/tes`)}>
              {t.kanaGate.test}
            </Button>
          </>
        }
      >
        <TabHost tab="huruf" lines={[t.kanaGate.lockedDetail]} />
      </BottomSheet>
    </KanaLockContext>
  )
}
