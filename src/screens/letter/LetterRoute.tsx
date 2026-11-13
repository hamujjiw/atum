import { useEffect } from 'react'
import { Navigate, useNavigate, useParams } from 'react-router'
import { unlockedLetters } from '@/domain/letters'
import { useAdmin } from '@/hooks/useAdmin'
import { useAppState } from '@/hooks/useAppState'
import { useAsync } from '@/hooks/useAsync'
import { contentService, progressService } from '@/services'
import { course } from '@/services/local/contentService'
import { LetterReader } from './LetterReader'
import styles from './Letter.module.css'

/** Baca surat (`/surat/:id`): hanya surat yang sudah terbuka, atau semua surat untuk admin. */
export function LetterRoute() {
  const { id = '' } = useParams()
  const navigate = useNavigate()
  const { progress } = useAppState()
  const admin = useAdmin()
  const letters = useAsync(() => contentService.getLetters(), [])
  const letter = letters.data?.find((candidate) => candidate.id === id)
  const open =
    letter !== undefined && (admin || unlockedLetters(course, progress, [letter]).length > 0)

  useEffect(() => {
    if (open) void progressService.openLetter(id)
  }, [open, id])

  if (letters.status === 'loading') return null
  if (!letter || !open) return <Navigate to="/belajar" replace />
  const exit = () => navigate('/belajar')
  return (
    <div className={styles.overlay}>
      <LetterReader key={letter.id} letter={letter} onClose={exit} onDoneReading={exit} />
    </div>
  )
}
