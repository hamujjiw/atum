import type { ReactNode } from 'react'
import { Navigate, Outlet } from 'react-router'
import { useDemoTools } from '@/hooks/useAdmin'
import { useAppState } from '@/hooks/useAppState'

export function RootRedirect() {
  const { auth, user } = useAppState()
  if (auth.status === 'signedOut' || !user) return <Navigate to="/mulai" replace />
  if (!user.onboarding) return <Navigate to={user.mascot ? '/onboarding' : '/kenalan'} replace />
  return <Navigate to="/belajar" replace />
}

export function RequireUser() {
  const { auth, user } = useAppState()
  if (auth.status === 'signedOut' || !user) return <Navigate to="/mulai" replace />
  if (!user.onboarding) return <Navigate to="/onboarding" replace />
  return <Outlet />
}

export function RequireGuestOrUser() {
  const { auth, user } = useAppState()
  if (auth.status === 'signedOut' || !user) return <Navigate to="/mulai" replace />
  return <Outlet />
}

export function RequireSignedOut() {
  const { user } = useAppState()
  if (user?.onboarding) return <Navigate to="/belajar" replace />
  return <Outlet />
}

/** Halaman demo (gerak kucing) hanya untuk mode demo dan admin. */
export function RequireDemoTools({ children }: { children: ReactNode }) {
  return useDemoTools() ? children : <Navigate to="/" replace />
}
