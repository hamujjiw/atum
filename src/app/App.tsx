import { Analytics } from '@vercel/analytics/react'
import { RouterProvider } from 'react-router/dom'
import { router } from './router'

// Analitik hanya di situs produksi Vercel, bukan saat pengembangan atau di pratinjau artifact.
const analytics = import.meta.env.PROD && import.meta.env.MODE === 'production'

export function App() {
  return (
    <>
      <RouterProvider router={router} />
      {analytics && <Analytics />}
    </>
  )
}
