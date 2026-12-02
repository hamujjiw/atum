import { RouterProvider } from 'react-router/dom'
import { ResetNotice } from '@/components/app/ResetNotice'
import { router } from './router'

export function App() {
  return (
    <>
      <RouterProvider router={router} />
      <ResetNotice />
    </>
  )
}
