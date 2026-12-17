import { useEffect } from 'react'
import { RouterProvider } from 'react-router/dom'
import { ResetNotice } from '@/components/app/ResetNotice'
import { installClientErrorReporting } from '@/services/supabase/errorReport'
import { AppErrorBoundary } from './RouteError'
import { router } from './router'

export function App() {
  useEffect(() => {
    installClientErrorReporting()
  }, [])

  return (
    <AppErrorBoundary>
      <RouterProvider router={router} />
      <ResetNotice />
    </AppErrorBoundary>
  )
}
