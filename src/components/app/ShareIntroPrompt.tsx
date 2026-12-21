import { lazy, Suspense, useEffect, useState } from 'react'
import { useLocation } from 'react-router'
import { Button, Cat, Icon, Modal } from '@/components/ui'
import { useAppState } from '@/hooks/useAppState'
import { PROMPT_ROUTES, useQuietPrompt } from '@/hooks/useQuietPrompt'
import { useRewardPresentationActive } from '@/hooks/useRewardPresentation'
import { useSplashDone } from '@/hooks/useSplashDone'
import { prefService } from '@/services'
import { t } from '@/strings'

const ShareProgressSheet = lazy(() =>
  import('./ShareProgressSheet').then((module) => ({ default: module.ShareProgressSheet })),
)

/**
 * Pengumuman sekali per perangkat saat fitur kartu Bagikan tersedia, hanya muncul di saat tenang
 * setelah pengguna menyelesaikan onboarding, tur, dan minimal satu pelajaran/XP.
 */
export function ShareIntroPrompt() {
  const { pathname, key } = useLocation()
  const { auth, user } = useAppState()
  const rewardActive = useRewardPresentationActive()
  const splashDone = useSplashDone()
  const eligible =
    auth.status !== 'signedOut' &&
    splashDone &&
    Boolean(user?.onboarding) &&
    Boolean(user?.settings.tourSeen) &&
    ((user?.stats.lessonsCompleted ?? 0) > 0 || (user?.stats.xpTotal ?? 0) > 0)

  if (!PROMPT_ROUTES.has(pathname) || rewardActive || !eligible) return null
  return <ShareIntroInvitation key={key} />
}

function ShareIntroInvitation() {
  const [open, setOpen] = useState(false)
  const [sheetOpen, setSheetOpen] = useState(false)

  useQuietPrompt(
    !open && !sheetOpen,
    () => !prefService.get('shareIntroSeen'),
    () => setOpen(true),
    [],
  )

  // Tandai terlihat setelah popup benar-benar tampil, bukan saat dijadwalkan: kalau pengguna pindah layar atau ada
  // popup lain pada detik yang sama, pengumumannya tidak hilang tanpa pernah terlihat.
  useEffect(() => {
    if (open) prefService.set('shareIntroSeen', true)
  }, [open])

  const close = () => {
    prefService.set('shareIntroSeen', true)
    setOpen(false)
  }

  return (
    <>
      <Modal
        open={open}
        onClose={close}
        showClose={false}
        title={t.share.introTitle}
        illustration={<Cat mood="cheer" size={112} label="" />}
        actions={
          <>
            <Button
              block
              icon={<Icon name="share" size={17} />}
              onClick={() => {
                prefService.set('shareIntroSeen', true)
                setOpen(false)
                setSheetOpen(true)
              }}
            >
              {t.share.introAction}
            </Button>
            <Button block variant="ghost" onClick={close}>
              {t.share.introLater}
            </Button>
          </>
        }
      >
        {t.share.introBody}
      </Modal>
      {sheetOpen && (
        <Suspense fallback={null}>
          <ShareProgressSheet
            variant="profile"
            open={sheetOpen}
            onClose={() => setSheetOpen(false)}
          />
        </Suspense>
      )}
    </>
  )
}
