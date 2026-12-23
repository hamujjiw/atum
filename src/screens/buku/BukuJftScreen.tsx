import { useState } from 'react'
import { useNavigate } from 'react-router'
import { bukuJftUrl, type BukuJftChapter } from '@/domain/bukuJft'
import manifest from '@/domain/bukuJftManifest.json'
import { markBukuPawDownloaded, readDownloadedBukuPaws, watermarkText } from '@/domain/bukuPaw'
import { usePaidLock } from '@/hooks/useAccess'
import { useAppState } from '@/hooks/useAppState'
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

// Kelompok situasi, sama dengan pembagian di docs/Rancangan_JFT_atum.md bagian 5.
const GROUPS = [
  { key: 'work', from: 0, to: 5, tahap: 1 },
  { key: 'errands', from: 5, to: 12, tahap: 2 },
  { key: 'daily', from: 12, to: 16, tahap: 3 },
] as const

/**
 * Rak Buku JFT (16 bab, PDF di public/buku-jft/): bahan belajar menurut situasi untuk JFT-Basic. Audionya terbuka
 * tanpa akun, mengunduh perlu akun seperti Buku Paw. Bab 1 gratis, bab lain mengikuti kunci paket.
 */
export function BukuJftScreen() {
  const navigate = useNavigate()
  const { auth, user } = useAppState()
  const { canOpenPath } = usePaidLock()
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
    <>
      {error && (
        <p className={styles.error} role="alert">
          {t.bukuPaw.downloadError}
        </p>
      )}
      {GROUPS.map(({ key, from, to, tahap }) => (
        <section
          key={key}
          className={shelf.group}
          data-tahap={tahap}
          aria-label={t.bukuJft.groups[key]}
        >
          <h2 className={shelf.groupTitle}>{t.bukuJft.groups[key]}</h2>
          <ul className={shelf.shelf}>
            {chapters.slice(from, to).map(({ id, number, title }, index, { length }) => (
              <BookCover
                key={id}
                tahap={(number - 1) % 9}
                number={t.bukuJft.chapter(number)}
                title={title[locale]}
                wide={index === length - 1 && index % 2 === 0}
                cat={CATS[number - 1]!}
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
        </section>
      ))}
    </>
  )
}
