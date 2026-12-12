import { useEffect, useMemo, useState } from 'react'
import { createBrowserRouter, Navigate, Outlet, useSearchParams } from 'react-router'
import { RouterProvider } from 'react-router/dom'
import { dashboardBasename } from '@/domain/adminDashboardHost'
import {
  adminDashboardService,
  parseDaysRange,
  type AdminSessionState,
  type DashboardTheme,
  type DaysRange,
} from '@/services/adminDashboard'
import { useDashboardDays, type DashboardOutletContext } from './adminContext'
import { AdminGate } from './components/AdminGate'
import { AdminLayout } from './components/AdminLayout'
import { BukuPawSection } from './sections/BukuPawSection'
import { LatsolSection } from './sections/LatsolSection'
import { LoginSection } from './sections/LoginSection'
import { OverviewSection } from './sections/OverviewSection'
import { ProgressSection } from './sections/ProgressSection'
import { SaweriaSection } from './sections/SaweriaSection'
import styles from './AdminSection.module.css'

function PlaceholderSection({ name }: { name: string }) {
  const days = useDashboardDays()
  return (
    <div className={styles.state}>
      Bagian {name} siap dipasang ({days} hari terakhir).
    </div>
  )
}

function DashboardShellRoute() {
  const [searchParams, setSearchParams] = useSearchParams()
  const [session, setSession] = useState<AdminSessionState>({ status: 'loading' })
  const [theme, setTheme] = useState<DashboardTheme>(() => adminDashboardService.readTheme())
  const days = parseDaysRange(searchParams.get('hari'))

  useEffect(() => {
    document.title = 'Dashboard atum'
    adminDashboardService.writeTheme(theme)
  }, [theme])

  useEffect(() => {
    let active = true
    void adminDashboardService.getSession().then((state) => {
      if (active) setSession(state)
    })
    const unsubscribe = adminDashboardService.onSessionChange((state) => {
      if (active) setSession(state)
    })
    return () => {
      active = false
      unsubscribe()
    }
  }, [])

  function handleDaysChange(next: DaysRange) {
    const params = new URLSearchParams(searchParams)
    params.set('hari', String(next))
    setSearchParams(params, { replace: true })
  }

  if (session.status !== 'admin') {
    return <AdminGate session={session} />
  }

  return (
    <AdminLayout
      maskedEmail={session.maskedEmail}
      days={days}
      onDaysChange={handleDaysChange}
      theme={theme}
      onThemeChange={setTheme}
      onSignOut={() => void adminDashboardService.signOut()}
    >
      <Outlet context={{ days } satisfies DashboardOutletContext} />
    </AdminLayout>
  )
}

export default function AdminDashboardApp() {
  const router = useMemo(
    () =>
      createBrowserRouter(
        [
          {
            element: <DashboardShellRoute />,
            children: [
              { index: true, element: <OverviewSection /> },
              { path: 'login', element: <LoginSection /> },
              { path: 'progres', element: <ProgressSection /> },
              { path: 'latsol', element: <LatsolSection /> },
              { path: 'saweria', element: <SaweriaSection /> },
              { path: 'buku-paw', element: <BukuPawSection /> },
              { path: 'kesehatan', element: <PlaceholderSection name="Kesehatan" /> },
              { path: '*', element: <Navigate to="/" replace /> },
            ],
          },
        ],
        { basename: dashboardBasename() },
      ),
    [],
  )

  return <RouterProvider router={router} />
}
