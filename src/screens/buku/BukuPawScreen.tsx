import { FeedNote } from '@/components/app/FeedNote'
import { FeedSoon } from '@/components/app/FeedSoon'
import { useState } from 'react'
import { useNavigate, useOutletContext } from 'react-router'
import { Icon } from '@/components/ui'
import {
  bukuPawUrl,
  markBukuPawDownloaded,
  readDownloadedBukuPaws,
  watermarkText,
} from '@/domain/bukuPaw'
import { UPCOMING_LEVELS } from '@/domain/city'
import { pawCityOf } from '@/domain/pawMap'
import { usePaidLock } from '@/hooks/useAccess'
import { useAppState } from '@/hooks/useAppState'
import { downloadBukuPdf } from '@/services/local/bukuPawPdf'
import { reportService } from '@/services'
import { localeService } from '@/services/local/localeService'
import { t } from '@/strings'
import { BookCover, type CoverCat } from './BookShelf'
import shelf from './BookShelf.module.css'
import styles from './BukuPaw.module.css'
import type { BookShelfState } from './useBookShelf'

// Sebelas kucing bergiliran, jadi dua Paw setahap tidak pernah kembar.
const PAW_CATS: readonly CoverCat[] = [
  'atum-happy',
  'miko-wave',
  'ace-cheer',
  'mochi-talk',
  'miko-idle',
  'ace-happy',
  'atum-cheer',
  'mochi-wave',
  'ace-talk',
  'atum-wave',
  'mochi-happy',
]

/**
 * Daftar Buku Paw PDF per tahap dengan warna tahap (Keputusan bagian 9 "Premium dan Buku Paw"):
 * mengunduh perlu akun (tamu diminta masuk saat mengetuk PDF) dan dikunci per level JLPT yang
 * sudah terbuka (level berikutnya tetap tampil sebagai etalase), lalu per Paw menurut kunci paket.
 * PDF dasar disimpan statis di public/buku/ dan watermark ditempel di browser lewat dynamic import('pdf-lib') saat diunduh.
 */
export function BukuPawScreen() {
  const navigate = useNavigate()
  const { auth, user } = useAppState()
  const { canOpen } = usePaidLock()
  const signedIn = auth.status === 'linked'
  const { levelOf, isLevelLocked, activeLevel, activeLevelLocked, groups } =
    useOutletContext<BookShelfState>()
  const [downloaded, setDownloaded] = useState<Set<string>>(() => readDownloadedBukuPaws())
  const [busyId, setBusyId] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [feedBanner, setFeedBanner] = useState<'idle' | 'open' | 'dismissed'>('idle')

  const locale = localeService.locale

  const handleDownload = async (pawId: string) => {
    const pawLevel = levelOf(pawCityOf(pawId) ?? '')
    if (!signedIn) {
      navigate(user?.onboarding ? `/masuk?dari=${encodeURIComponent('/buku-paw')}` : '/masuk')
      return
    }
    if (busyId || isLevelLocked(pawLevel) || !canOpen(pawId)) return
    setBusyId(pawId)
    setError(null)
    try {
      const label = watermarkText(user?.displayName, user?.email)
      await downloadBukuPdf(bukuPawUrl(pawId), label)
      setDownloaded(markBukuPawDownloaded(pawId))
      setFeedBanner((current) => (current === 'idle' ? 'open' : current))
      void reportService.recordBukuPawDownload(pawId)
    } catch {
      setError(t.bukuPaw.downloadError)
    } finally {
      setBusyId(null)
    }
  }

  return (
    <>
      {activeLevelLocked && activeLevel && (
        <section className={styles.lockedCard} aria-label={t.bukuPaw.levelLockedTitle(activeLevel)}>
          <Icon name="lock" size={18} className={styles.lockedIcon} />
          <div className={styles.lockedText}>
            <h2 className={styles.lockedTitle}>{t.bukuPaw.levelLockedTitle(activeLevel)}</h2>
            <p className={styles.lockedBody}>{t.bukuPaw.levelLockedBody(activeLevel)}</p>
          </div>
        </section>
      )}

      {error && (
        <p className={styles.error} role="alert">
          {error}
        </p>
      )}

      {feedBanner === 'open' && (
        <FeedNote
          source="buku-paw"
          text={t.bukuPaw.downloadFeed}
          onDismiss={() => setFeedBanner('dismissed')}
        />
      )}

      {groups.map((group) => (
        <section
          key={group.key}
          className={shelf.group}
          data-tahap={group.tahapColor}
          aria-label={t.bukuPaw.stageGroup(group.stage)}
        >
          <h2 className={shelf.groupTitle}>{t.bukuPaw.stageGroup(group.stage)}</h2>
          <ul className={shelf.shelf}>
            {group.paws.map((paw, index, { length }) => (
              <BookCover
                key={paw.pawId}
                tahap={group.tahapColor}
                number={`Paw ${paw.number}`}
                title={paw.title[locale]}
                wide={index === length - 1 && index % 2 === 0}
                cat={PAW_CATS[paw.number % PAW_CATS.length]!}
                lock={
                  activeLevelLocked
                    ? { label: t.bukuPaw.levelLockedAction(paw.number, activeLevel) }
                    : canOpen(paw.pawId)
                      ? undefined
                      : {
                          label: t.bukuPaw.paidAction(paw.number),
                          onOpen: () => navigate(`/pelajaran/${paw.pawId}`),
                        }
                }
                soon={!paw.ready}
                busy={busyId === paw.pawId}
                disabled={busyId !== null}
                downloaded={downloaded.has(paw.pawId)}
                onListen={() => navigate(`/dengar/${paw.pawId}`)}
                onDownload={() => void handleDownload(paw.pawId)}
              />
            ))}
          </ul>
        </section>
      ))}
      {UPCOMING_LEVELS.length > 0 && <FeedSoon variant="banner" text={t.bukuPaw.moreSoon} />}
    </>
  )
}
