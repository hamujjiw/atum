import { useState } from 'react'
import { useNavigate, type NavigateOptions } from 'react-router'
import { useAdmin } from '@/hooks/useAdmin'
import { useAppState } from '@/hooks/useAppState'
import { LoginPrompt } from '@/screens/login/LoginPrompt'

/**
 * Menjaga tombol belajar dan latihan untuk tamu yang sudah memakai 1 pelajaran gratis pertama.
 * Bila terkunci, membuka LoginPrompt langsung di atas tab aktif tanpa pindah rute lebih dulu.
 */
export function useGuestGate() {
  const { auth, progress } = useAppState()
  const admin = useAdmin()
  const navigate = useNavigate()
  const blocked = !admin && auth.status === 'guest' && progress.guestLessonUsed
  const [pending, setPending] = useState<{ to: string; options?: NavigateOptions } | null>(null)

  const go = (to: string, options?: NavigateOptions) => {
    if (blocked) {
      setPending({ to, options })
      return
    }
    navigate(to, options)
  }

  const prompt = (
    <LoginPrompt
      open={pending !== null}
      required
      returnTo={pending?.to}
      onClose={() => setPending(null)}
      onLinked={() => {
        const next = pending
        setPending(null)
        if (next) navigate(next.to, next.options)
      }}
    />
  )

  return { blocked, go, prompt }
}
