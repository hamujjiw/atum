import { useState } from 'react'
import { useLocation, useNavigate } from 'react-router'
import { PLAN_INTRO_PATH, type Announcement } from '@/domain/announcement'
import { PROMPT_ROUTES, useQuietPrompt } from '@/hooks/useQuietPrompt'
import { useRewardPresentationActive } from '@/hooks/useRewardPresentation'
import { useSplashDone } from '@/hooks/useSplashDone'
import { reportService } from '@/services'
import { announcementService } from '@/services/announcementService'
import { announcementLocale, announcementTexts } from '@/strings/announcement'
import { AnnouncementModal } from './AnnouncementModal'
import { useToast } from './Toast'

/** Popup pengumuman admin: hanya di tab utama pada saat tenang, tidak pernah di tengah pelajaran. */
export default function AnnouncementPrompt({
  uid,
  announcement,
}: {
  uid: string
  announcement: Announcement
}) {
  const { pathname, key } = useLocation()
  const navigate = useNavigate()
  const [toast, showToast] = useToast()
  const rewardActive = useRewardPresentationActive()
  const splashDone = useSplashDone()
  const [open, setOpen] = useState(false)
  const [finished, setFinished] = useState(false)
  const quiet = PROMPT_ROUTES.has(pathname) && !rewardActive && splashDone

  useQuietPrompt(
    quiet && !open && !finished,
    () => announcementService.ready(uid, announcement.id, announcement.kind === 'penting'),
    () => setOpen(true),
    [key, announcement.id],
  )

  const finish = (cta: boolean, answer: number | null) => {
    if (finished) return
    announcementService.done(uid, { id: announcement.id, cta, answer })
    setFinished(true)
    setOpen(false)
  }

  return (
    <>
      {toast}
      <AnnouncementModal
        announcement={announcement}
        locale={announcementLocale}
        open={open}
        onClose={() => finish(false, null)}
        onCta={() => {
          finish(true, null)
          if (announcement.cta?.path === PLAN_INTRO_PATH)
            showToast(announcementTexts[announcementLocale].plan.noted)
          else if (announcement.cta) navigate(announcement.cta.path)
        }}
        onNote={(note) => {
          // Awalan memisahkannya dari saran lain di Dashboard admin.
          void reportService.feedback(`[Paket] ${note}`).then((result) => {
            if (result !== 'ok') showToast(announcementTexts[announcementLocale].plan.noteFailed)
          })
        }}
        onAnswer={(index) => {
          finish(true, index)
          showToast(announcementTexts[announcementLocale].thanks)
        }}
      />
    </>
  )
}
