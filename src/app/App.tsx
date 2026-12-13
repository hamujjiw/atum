import { useEffect } from 'react'
import { RouterProvider } from 'react-router/dom'
import { ResetNotice } from '@/components/app/ResetNotice'
import { installClientErrorReporting } from '@/services/supabase/errorReport'
import { router } from './router'

export function App() {
  useEffect(() => {
    installClientErrorReporting()
  }, [])

  return (
    <>
      <RouterProvider router={router} />
      <ResetNotice />
    </>
  )
}
