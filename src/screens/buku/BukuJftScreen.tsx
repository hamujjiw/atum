import { useState } from 'react'
import { useNavigate } from 'react-router'
import page from '@/components/app/Page.module.css'
import { PreviewNote } from '@/components/app/PreviewNote'
import { Button, Icon, IconButton } from '@/components/ui'
import { BUKU_JFT_PARTS, bukuJftUrl, type BukuJftChapter } from '@/domain/bukuJft'
import manifest from '@/domain/bukuJftManifest.json'
import { markBukuPawDownloaded, readDownloadedBukuPaws, watermarkText } from '@/domain/bukuPaw'
import { usePaidLock } from '@/hooks/useAccess'
import { useAppState } from '@/hooks/useAppState'
import { cx } from '@/lib/cx'
import { downloadBukuPdf } from '@/services/local/bukuPawPdf'
import { localeService } from '@/services/local/localeService'
import { t } from '@/strings'
import styles from './BukuPaw.module.css'

const chapters = manifest as BukuJftChapter[]

/**
 * Daftar Buku JFT (16 bab, PDF di public/buku-jft/): bahan belajar menurut situasi untuk JFT-Basic. Mengunduh perlu
 * akun seperti Buku Paw; audionya terbuka tanpa akun. Bab 1 gratis, bab lain mengikuti kunci paket.
 */
export function BukuJftScreen() {
  const navigate = useNavigate()
  const { auth, user } = useAppState()
  const { preview, canOpenPath } = usePaidLock()
  const signedIn = auth.status === 'linked'
  const locale = localeService.locale
  const [downloaded, setDownloaded] = useState(readDownloadedBukuPaws)
  const [busyId, setBusyId] = useState<string | null>(null)
  const [error, setError] = useState(false)

  const download = async (id: string) => {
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

  const row = ({ id, number, title }: BukuJftChapter) => {
    const path = `/dengar/${id}`
    const open = canOpenPath(path)
    const isBusy = busyId === id
    const isDone = downloaded.has(id)
    return (
      <li key={id} className={styles.row}>
        <div className={styles.rowInfo}>
          <span className={styles.pawName}>{t.bukuJft.chapter(number, title[locale])}</span>
          {isDone && open && (
            <span className={styles.doneBadge}>
              <Icon name="check" size={14} strokeWidth={2.8} />
              {t.bukuPaw.downloaded}
            </span>
          )}
        </div>
        <div className={cx(styles.rowAction, styles.rowButtons)}>
          {!open ? (
            <IconButton
              icon="lock"
              label={t.bukuJft.openLocked(number)}
              onClick={() => navigate(path)}
            />
          ) : (
            <>
              <IconButton
                icon="headphones"
                label={`${t.bukuPaw.listenLink}, ${title[locale]}`}
                onClick={() => navigate(path)}
              />
              {signedIn && (
                <Button
                  variant="ghost"
                  className={styles.pdfBtn}
                  loading={isBusy}
                  disabled={busyId !== null && !isBusy}
                  icon={<Icon name="download" size={16} />}
                  aria-label={`${isBusy ? t.bukuPaw.downloading : isDone ? t.bukuPaw.redownload : t.bukuPaw.download}, ${title[locale]}`}
                  onClick={() => void download(id)}
                >
                  {isBusy ? '…' : 'PDF'}
                </Button>
              )}
            </>
          )}
        </div>
      </li>
    )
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

      <main className={cx(styles.main, styles.wide)}>
        <p className={styles.body}>{t.bukuJft.lead}</p>
        {preview && <PreviewNote text={t.bukuJft.preview} />}

        {!signedIn && (
          <section className={styles.guestCard} aria-label={t.bukuJft.guestTitle}>
            <div className={styles.guestHead}>
              <Icon name="lock" size={18} />
              <h2 className={styles.guestTitle}>{t.bukuJft.guestTitle}</h2>
            </div>
            <Button
              block
              onClick={() =>
                navigate(
                  user?.onboarding ? `/masuk?dari=${encodeURIComponent('/buku-jft')}` : '/masuk',
                )
              }
            >
              {t.bukuPaw.guestCta}
            </Button>
          </section>
        )}

        {error && (
          <p className={styles.error} role="alert">
            {t.bukuPaw.downloadError}
          </p>
        )}

        <div className={styles.parts}>
          {BUKU_JFT_PARTS.map(({ key, tahap, from, to }) => (
            <section key={key} className={styles.stage} data-tahap={tahap}>
              <div className={styles.stageHead}>
                <span className={styles.stageDot} aria-hidden="true" />
                <h2 className={styles.stageTitle}>{t.bukuJft.parts[key]}</h2>
              </div>
              <ul className={styles.list}>{chapters.slice(from - 1, to).map(row)}</ul>
            </section>
          ))}
        </div>
      </main>
    </div>
  )
}
