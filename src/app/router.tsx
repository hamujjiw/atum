import { createBrowserRouter, createMemoryRouter, Navigate, type RouteObject } from 'react-router'
import { AppShell } from './AppShell'

const routes: RouteObject[] = [
  {
    element: <AppShell />,
    children: [
      // Sementara: beranda diarahkan ke galeri sampai S01 dan S04 dibuat (langkah 8 dan 9).
      { index: true, element: <Navigate to="/_komponen" replace /> },
      {
        // Galeri komponen untuk pengembangan. Nanti hanya tampil di mode demo (langkah 11).
        path: '_komponen',
        lazy: async () => ({
          Component: (await import('@/screens/dev/ComponentGallery')).ComponentGallery,
        }),
      },
    ],
  },
]

// Pratinjau artifact (npm run build:artifact) berjalan di bingkai tanpa alamat URL sendiri.
const createRouter =
  import.meta.env.VITE_MEMORY_ROUTER === '1' ? createMemoryRouter : createBrowserRouter

export const router = createRouter(routes)
