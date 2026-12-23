import { Outlet, useLocation, useNavigate } from 'react-router'
import page from '@/components/app/Page.module.css'
import { Segmented } from '@/components/app/Segmented'
import { IconButton } from '@/components/ui'
import { cx } from '@/lib/cx'
import { t } from '@/strings'
import shelf from './BookShelf.module.css'
import styles from './BukuPaw.module.css'

const TRACKS = [
  { value: '/buku-paw', label: 'JLPT' },
  { value: '/buku-jft', label: 'JFT' },
]

/** Satu halaman Buku Paw dengan dua rak: JLPT (/buku-paw) dan JFT (/buku-jft). */
export function BooksLayout() {
  const navigate = useNavigate()
  const { pathname, state } = useLocation()
  // Dibuka dari dalam aplikasi: Kembali cukup mundur satu langkah supaya riwayat browser tidak berputar.
  const inApp = Boolean((state as { fromHome?: boolean } | null)?.fromHome)
  return (
    <div className={styles.screen}>
      <header className={page.topBar}>
        <IconButton
          icon="chevronLeft"
          label={t.bukuPaw.back}
          onClick={() => (inApp ? navigate(-1) : navigate('/', { replace: true }))}
        />
        <h1 className={page.topTitle}>{t.bukuPaw.title}</h1>
        <span aria-hidden="true" />
      </header>
      <main className={cx(styles.main, shelf.wide)}>
        <div className={shelf.track}>
          <Segmented
            label={t.bukuPaw.trackLabel}
            value={pathname}
            options={TRACKS}
            onChange={(to) => navigate(to, { replace: true, state })}
          />
        </div>
        <Outlet />
      </main>
    </div>
  )
}
