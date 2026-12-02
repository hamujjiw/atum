import { Analytics } from '@vercel/analytics/react'
import { RouterProvider } from 'react-router/dom'
import { ResetNotice } from '@/components/app/ResetNotice'
import { router } from './router'

// Analitik Vercel hanya di situs produksi yang di-host Vercel, bukan saat pengembangan, di pratinjau artifact,
// atau di Cloudflare Pages (yang tidak punya endpoint /_vercel/insights).
const analytics =
  import.meta.env.PROD &&
  import.meta.env.MODE === 'production' &&
  typeof location !== 'undefined' &&
  location.hostname.endsWith('.vercel.app')

export function App() {
  return (
    <>
      <RouterProvider router={router} />
      <ResetNotice />
      {analytics && <Analytics />}
    </>
  )
}
