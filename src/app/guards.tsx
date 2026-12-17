import { useState, type ReactNode } from 'react'
import { Navigate, Outlet, useLocation, useNavigate } from 'react-router'
import { useAdmin, useDemoTools, useHomeLearningOpen } from '@/hooks/useAdmin'
import { useAdminPending } from '@/hooks/useAdminPending'
import { seasonOverride } from '@/domain/japanSeason'
import { useAppState } from '@/hooks/useAppState'
import { kanaPassed, KANA_STAGE_PATH } from '@/domain/kanaGate'
import { LoginPrompt } from '@/screens/login/LoginPrompt'
import { BootSplash } from './BootSplash'

export function RequireKana({ children }: { children?: ReactNode }) {
  const { progress } = useAppState()
  const admin = useAdmin()
  if (!admin && !kanaPassed(progress.kana))
    return <Navigate to="/kana" replace state={{ kanaLocked: true }} />
  return children ?? <Outlet />
}

export function KanaLearningEntry({ children }: { children: ReactNode }) {
  const { progress } = useAppState()
  const admin = useAdmin()
  const blocked = !admin && (!kanaPassed(progress.kana) || !progress.kana?.choseStart)
  if (useAdminPending(blocked)) return <BootSplash overlay />
  if (!admin && !kanaPassed(progress.kana)) return <Navigate to="/kana" replace />
  if (!admin && !progress.kana?.choseStart) return <Navigate to={KANA_STAGE_PATH} replace />
  return <RequireKana>{children}</RequireKana>
}

/**
 * Belajar di rumah dan Buku Paw dikunci dulu (keputusan pemilik 5 Desember 2026, calon isi premium): hanya admin
 * dan build demo (pengembangan, tes, pratinjau) yang bisa membuka.
 */
export function RequireHomeLearning({ children }: { children: ReactNode }) {
  return useHomeLearningOpen() ? children : <Navigate to="/ulangan" replace />
}

export function RootRedirect() {
  const { auth, user } = useAppState()
  if (auth.status === 'signedOut' || !user) return <Navigate to="/mulai" replace />
  if (!user.onboarding) return <Navigate to={user.mascot ? '/onboarding' : '/kenalan'} replace />
  return <Navigate to="/belajar" replace />
}

export function RequireUser() {
  const { auth, user } = useAppState()
  if (auth.status === 'signedOut' || !user) return <Navigate to="/mulai" replace />
  if (!user.onboarding) return <Navigate to={user.mascot ? '/onboarding' : '/kenalan'} replace />
  return <Outlet />
}

export function RequireGuestOrUser() {
  const { auth, user } = useAppState()
  if (auth.status === 'signedOut' || !user) return <Navigate to="/mulai" replace />
  return <Outlet />
}

export function RequireSignedOut() {
  const { auth, user } = useAppState()
  const admin = useAdmin()
  const { search } = useLocation()
  if (auth.status !== 'signedOut' && user?.onboarding && !(admin && seasonOverride(search)))
    return <Navigate to="/belajar" replace />
  return <Outlet />
}

/** Halaman demo (gerak kucing) hanya untuk mode demo dan admin. */
export function RequireDemoTools({ children }: { children: ReactNode }) {
  return useDemoTools() ? children : <Navigate to="/" replace />
}

/**
 * Tamu non-akun hanya boleh memainkan 1 sesi pelajaran pertama di mana pun (Kana, Paw, Kata, Ulangan, dll.).
 * Status dibekukan per navigasi supaya sesi pertama tetap boleh menampilkan layar ringkasan sebelum terkunci.
 */
function GuestQuotaGate() {
  const { auth, progress } = useAppState()
  const admin = useAdmin()
  const location = useLocation()
  const navigate = useNavigate()
  const [blocked] = useState(() => !admin && auth.status === 'guest' && progress.guestLessonUsed)
  if (!blocked || admin || auth.status !== 'guest' || !progress.guestLessonUsed) return <Outlet />
  const fallback = kanaPassed(progress.kana) ? '/belajar' : '/kana'
  const returnTo = `${location.pathname}${location.search}`
  return (
    <LoginPrompt
      open
      required
      returnTo={returnTo}
      onClose={() => navigate(fallback, { replace: true })}
      onLinked={() => navigate(returnTo, { replace: true })}
    />
  )
}

export function RequireGuestQuota() {
  const location = useLocation()
  return <GuestQuotaGate key={location.key} />
}

/** Halaman khusus admin (tabel public.admins). */
export function RequireAdmin({ children }: { children: ReactNode }) {
  return useAdmin() ? children : <Navigate to="/" replace />
}
