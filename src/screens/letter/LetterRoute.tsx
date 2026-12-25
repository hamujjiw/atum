import { useEffect } from 'react'
import { Navigate, useLocation, useNavigate, useParams } from 'react-router'
import { BootSplash } from '@/app/BootSplash'
import { unlockedLetters } from '@/domain/letters'
import { useOwnedProgress } from '@/hooks/useAccess'
import { useAdmin } from '@/hooks/useAdmin'
import { useAdminPending } from '@/hooks/useAdminPending'
import { useAsync } from '@/hooks/useAsync'
import { contentService, progressService } from '@/services'
import { course } from '@/services/local/contentService'
import { t } from '@/strings'
import { LoadFailed, Loading } from '../lesson/NotReady'
import { LetterFlow } from './LetterFlow'
import styles from './Letter.module.css'

/** Baca surat (`/surat/:id`): hanya surat yang sudah terbuka, atau semua surat untuk admin. */
export function LetterRoute() {
  const { id = '' } = useParams()
  const navigate = useNavigate()
  const location = useLocation()
  const progress = useOwnedProgress()
  const admin = useAdmin()
  const letters = useAsync(() => contentService.getLetters(), [])
  const letter = letters.data?.find((candidate) => candidate.id === id)
  const open =
    letter !== undefined && (admin || unlockedLetters(course, progress, [letter]).length > 0)
  const waiting = useAdminPending(letter !== undefined && !open)

  useEffect(() => {
    if (open) void progressService.openLetter(id)
  }, [open, id])

  const toProfile = (location.state as { from?: string } | null)?.from === 'profil'
  const back = toProfile ? '/profil' : '/belajar'
  if (letters.status === 'loading') return <Loading />
  if (letters.status === 'failed') return <LoadFailed onRetry={letters.retry} back={back} />
  if (waiting) return <BootSplash overlay />
  if (!letter || !open) return <Navigate to="/belajar" replace />
  return (
    <div className={styles.overlay}>
      <LetterFlow
        key={letter.id}
        letter={letter}
        finishLabel={toProfile ? t.letters.toProfile : t.letters.toMap}
        onClose={() => navigate(back)}
        onFinish={(rewards) => navigate(back, { state: { rewards } })}
      />
    </div>
  )
}
