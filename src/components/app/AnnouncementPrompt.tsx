import { useEffect, useState } from 'react'
import { useLocation, useNavigate } from 'react-router'
import {
  DATE_POLL_PATH,
  PLAN_INTRO_PATH,
  PLAN_NOTE_PREFIX,
  type Announcement,
} from '@/domain/announcement'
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
  const [votes, setVotes] = useState<number[] | null>(null)
  const datePoll = announcement.cta?.path === DATE_POLL_PATH
  const quiet = PROMPT_ROUTES.has(pathname) && !rewardActive && splashDone

  useQuietPrompt(
    quiet && !open && !finished,
    () => announcementService.ready(uid, announcement.id),
    () => setOpen(true),
    [key, announcement.id],
  )

  useEffect(() => {
    if (!open || !datePoll) return
    let live = true
    void announcementService
      .votes(announcement.id, announcement.options?.length ?? 0)
      .then((counts) => live && setVotes(counts))
    return () => {
      live = false
    }
  }, [open, datePoll, announcement])

  const finish = (cta: boolean, answer: number | null, plan: number | null = null) => {
    if (finished) return
    announcementService.done(uid, { id: announcement.id, cta, answer, plan })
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
          void reportService.feedback(PLAN_NOTE_PREFIX + note).then((result) => {
            if (result !== 'ok') showToast(announcementTexts[announcementLocale].plan.noteFailed)
          })
        }}
        votes={votes}
        onAnswer={(index, plan) => {
          finish(true, index, plan ?? null)
          showToast(announcementTexts[announcementLocale].thanks)
        }}
      />
    </>
  )
}
