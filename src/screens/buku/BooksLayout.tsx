import { Outlet, useLocation, useNavigate } from 'react-router'
import { CitySignPicker } from '@/components/app/CitySignPicker'
import page from '@/components/app/Page.module.css'
import { Segmented } from '@/components/app/Segmented'
import { Button, Icon, IconButton } from '@/components/ui'
import type { PawMapCity } from '@/domain/pawMap'
import { usePaidLock } from '@/hooks/useAccess'
import { useHomeLearningOpen } from '@/hooks/useAdmin'
import { cx } from '@/lib/cx'
import { t } from '@/strings'
import shelf from './BookShelf.module.css'
import styles from './BukuPaw.module.css'
import { useBookShelf } from './useBookShelf'

const JFT = 'JFT'

/** Satu halaman Buku Paw: level JLPT (/buku-paw) dan JFT (/buku-jft) dipilih dari satu baris. */
export function BooksLayout() {
  const navigate = useNavigate()
  const { pathname, state } = useLocation()
  const books = useBookShelf()
  const homeOpen = useHomeLearningOpen()
  const { preview } = usePaidLock()
  const jft = pathname === '/buku-jft'
  // Dibuka dari dalam aplikasi: Kembali cukup mundur satu langkah supaya riwayat browser tidak berputar.
  const inApp = Boolean((state as { fromHome?: boolean } | null)?.fromHome)
  const pick = (value: string) => {
    if (value !== JFT) books.selectLevel(value)
    const to = value === JFT ? '/buku-jft' : '/buku-paw'
    if (to !== pathname) navigate(to, { replace: true, state })
  }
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
        <div className={shelf.controls}>
          <Segmented
            label={t.bukuPaw.trackLabel}
            value={jft ? JFT : books.activeLevel}
            options={[
              ...books.levels.map((level) => ({
                value: level,
                label: level,
                ...(books.isLevelLocked(level) && {
                  previewDescription: t.bukuPaw.levelLockedBadge(level),
                }),
              })),
              { value: JFT, label: JFT },
            ]}
            onChange={pick}
          />
          {jft ? (
            <p className={shelf.intro}>
              {preview ? `${t.bukuJft.lead}\n${t.bukuJft.preview}` : t.bukuJft.lead}
            </p>
          ) : (
            <>
              <div className={shelf.cities}>
                <CitySignPicker<PawMapCity>
                  label={t.bukuPaw.cityLabel}
                  value={books.activeCity}
                  options={books.levelCities}
                  onChange={books.setCity}
                />
              </div>
              {/* Belajar dari buku, lalu cek hasilnya: Paw yang lolos tercatat di peta (Belajar di rumah). */}
              {homeOpen && (
                <Button
                  variant="secondary"
                  icon={<Icon name="check" size={18} />}
                  onClick={() => navigate('/ujian/rumah')}
                >
                  {t.homeCheck.cardStart}
                </Button>
              )}
            </>
          )}
        </div>
        <Outlet context={books} />
      </main>
    </div>
  )
}
