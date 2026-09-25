import { createBrowserRouter, Navigate } from 'react-router'
import { AppShell } from './AppShell'

export const router = createBrowserRouter([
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
])
