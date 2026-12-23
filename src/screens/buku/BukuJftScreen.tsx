import { useState } from 'react'
import { useNavigate } from 'react-router'
import page from '@/components/app/Page.module.css'
import { IconButton } from '@/components/ui'
import { bukuJftUrl, type BukuJftChapter } from '@/domain/bukuJft'
import manifest from '@/domain/bukuJftManifest.json'
import { markBukuPawDownloaded, readDownloadedBukuPaws, watermarkText } from '@/domain/bukuPaw'
import { usePaidLock } from '@/hooks/useAccess'
import { useAppState } from '@/hooks/useAppState'
import { cx } from '@/lib/cx'
import { downloadBukuPdf } from '@/services/local/bukuPawPdf'
import { localeService } from '@/services/local/localeService'
import { t } from '@/strings'
import { BookCover, type CoverCat } from './BookShelf'
import shelf from './BookShelf.module.css'
import styles from './BukuPaw.module.css'

const chapters = manifest as BukuJftChapter[]

const CATS: readonly CoverCat[] = [
  'ace-happy',
  'miko-talk',
  'mochi-idle',
  'atum-wave',
  'miko-cheer',
  'ace-wave',
  'atum-happy',
  'mochi-happy',
  'atum-cheer',
  'miko-idle',
  'mochi-talk',
  'ace-idle',
  'miko-happy',
  'mochi-cheer',
  'ace-cheer',
  'atum-talk',
]

/**
 * Rak Buku JFT (16 bab, PDF di public/buku-jft/): bahan belajar menurut situasi untuk JFT-Basic. Audionya terbuka
 * tanpa akun, mengunduh perlu akun seperti Buku Paw. Bab 1 gratis, bab lain mengikuti kunci paket.
 */
export function BukuJftScreen() {
  const navigate = useNavigate()
  const { auth, user } = useAppState()
  const { preview, canOpenPath } = usePaidLock()
  const locale = localeService.locale
  const [downloaded, setDownloaded] = useState(readDownloadedBukuPaws)
  const [busyId, setBusyId] = useState<string | null>(null)
  const [error, setError] = useState(false)

  const download = async (id: string) => {
    if (auth.status !== 'linked') {
      navigate(user?.onboarding ? `/masuk?dari=${encodeURIComponent('/buku-jft')}` : '/masuk')
      return
    }
    if (busyId) return
    setBusyId(id)
    setError(false)
    try {
      await downloadBukuPdf(bukuJftUrl(id), watermarkText(user?.displayName, user?.email))
      setDownloaded(markBukuPawDownloaded(id))
    } catch {
      setError(true)
    } finally {
      setBusyId(null)
    }
  }

  return (
    <div className={styles.screen}>
      <header className={page.topBar}>
        <IconButton
          icon="chevronLeft"
          label={t.bukuPaw.back}
          onClick={() => navigate('/ulangan', { replace: true })}
        />
        <h1 className={page.topTitle}>{t.bukuJft.title}</h1>
        <span aria-hidden="true" />
      </header>

      <main className={cx(styles.main, shelf.wide)}>
        <p className={shelf.intro}>
          {preview ? `${t.bukuJft.lead}\n${t.bukuJft.preview}` : t.bukuJft.lead}
        </p>
        {error && (
          <p className={styles.error} role="alert">
            {t.bukuPaw.downloadError}
          </p>
        )}
        <ul className={shelf.shelf}>
          {chapters.map(({ id, number, title }, index) => (
            <BookCover
              key={id}
              tahap={index % 9}
              number={t.bukuJft.chapter(number)}
              title={title[locale]}
              cat={CATS[index]!}
              lock={
                canOpenPath(`/dengar/${id}`)
                  ? undefined
                  : {
                      label: `${t.bukuJft.open}, ${title[locale]}`,
                      onOpen: () => navigate(`/dengar/${id}`),
                    }
              }
              busy={busyId === id}
              disabled={busyId !== null}
              downloaded={downloaded.has(id)}
              onListen={() => navigate(`/dengar/${id}`)}
              onDownload={() => void download(id)}
            />
          ))}
        </ul>
      </main>
    </div>
  )
}
