import { CitySignPicker } from '@/components/app/CitySignPicker'
import pickerStyles from '@/components/app/CollectionPicker.module.css'
import { FeedNote } from '@/components/app/FeedNote'
import { FeedSoon } from '@/components/app/FeedSoon'
import { useMemo, useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router'
import { Segmented } from '@/components/app/Segmented'
import { Button, Icon, IconButton } from '@/components/ui'
import {
  bukuPawGroups,
  markBukuPawDownloaded,
  readDownloadedBukuPaws,
  watermarkText,
} from '@/domain/bukuPaw'
import { citiesOf, isUpcomingLevel } from '@/domain/city'
import { nextIncompletePawId, type PawMapCity } from '@/domain/pawMap'
import { useAdmin, useHomeLearningOpen } from '@/hooks/useAdmin'
import { useAppState } from '@/hooks/useAppState'
import { cx } from '@/lib/cx'
import { downloadBukuPawPdf } from '@/services/local/bukuPawPdf'
import { reportService } from '@/services'
import { course } from '@/services/local/contentService'
import { localeService } from '@/services/local/localeService'
import { t } from '@/strings'
import styles from './BukuPaw.module.css'

/**
 * Daftar Buku Paw PDF per tahap dengan warna tahap (Keputusan bagian 9 "Premium dan Buku Paw"):
 * hanya untuk pengguna yang masuk akun (tamu melihat ajakan masuk). PDF dasar disimpan statis di
 * public/buku/ dan watermark ditempel di browser lewat dynamic import('pdf-lib') saat diunduh.
 */
export function BukuPawScreen() {
  const navigate = useNavigate()
  // Dibuka dari Belajar di rumah: Kembali cukup mundur satu langkah supaya riwayat browser tidak berputar.
  const fromHome = Boolean((useLocation().state as { fromHome?: boolean } | null)?.fromHome)
  const { auth, user, progress } = useAppState()
  const admin = useAdmin()
  const homeOpen = useHomeLearningOpen()
  const signedIn = auth.status === 'linked'
  const canOpenFeed = auth.status !== 'signedOut' && Boolean(user?.onboarding)
  const courseCities = useMemo(() => citiesOf(course), [])
  const levelOf = (id: string) => courseCities.find((entry) => entry.id === id)?.jlptLevel ?? ''
  // Pengguna biasa hanya melihat Buku Paw yang sudah tersedia; admin tetap melihat semua beserta tanda Segera.
  const allGroups = useMemo(
    () =>
      bukuPawGroups(course, admin)
        .filter((group) => !isUpcomingLevel(levelOf(group.cityId)))
        .map((group) => ({
          ...group,
          paws: admin ? group.paws : group.paws.filter((paw) => paw.ready),
        }))
        .filter((group) => group.paws.length > 0),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [admin, courseCities],
  )
  const cities = useMemo(
    () =>
      [...new Map(allGroups.map((group) => [group.cityId, group.cityName])).entries()].map(
        ([value, label]) => ({
          value: value as PawMapCity,
          label,
          kanji: courseCities.find((entry) => entry.id === value)?.kanji ?? label,
        }),
      ),
    [allGroups, courseCities],
  )
  const levels = useMemo(
    () =>
      [...new Set(cities.map(({ value }) => levelOf(value)).filter(Boolean))].sort(
        (a, b) => Number(b.slice(1)) - Number(a.slice(1)),
      ),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [cities],
  )
  // Bawaannya kota yang sedang dibuka atau kota pertama yang masih punya Paw belum lulus.
  const [city, setCity] = useState<PawMapCity>(() => {
    const currentCity = user?.settings.city as PawMapCity | undefined
    if (currentCity && cities.some((entry) => entry.value === currentCity)) return currentCity
    return (
      cities.find(({ value }) => nextIncompletePawId(progress, value))?.value ??
      cities.at(-1)?.value ??
      'fukuoka'
    )
  })
  const activeCity = cities.some((entry) => entry.value === city)
    ? city
    : (cities[0]?.value ?? 'fukuoka')
  const activeLevel = levelOf(activeCity)
  const levelCities = activeLevel
    ? cities.filter((entry) => levelOf(entry.value) === activeLevel)
    : cities
  const selectLevel = (nextLevel: string) => {
    const inLevel = cities.filter((entry) => levelOf(entry.value) === nextLevel)
    const next =
      inLevel.find(({ value }) => nextIncompletePawId(progress, value))?.value ?? inLevel[0]?.value
    if (next) setCity(next)
  }
  const groups = allGroups.filter((group) => group.cityId === activeCity)
  const [downloaded, setDownloaded] = useState<Set<string>>(() => readDownloadedBukuPaws())
  const [busyId, setBusyId] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [feedBanner, setFeedBanner] = useState<'idle' | 'open' | 'dismissed'>('idle')

  const locale = localeService.locale

  const handleDownload = async (pawId: string) => {
    if (!signedIn || busyId) return
    setBusyId(pawId)
    setError(null)
    try {
      const label = watermarkText(user?.displayName, user?.email)
      await downloadBukuPawPdf(pawId, label)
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
    <div className={styles.screen}>
      <header className={styles.top}>
        <IconButton
          icon="chevronLeft"
          label={t.bukuPaw.back}
          onClick={() => (fromHome ? navigate(-1) : navigate('/', { replace: true }))}
        />
        <h1 className={styles.topTitle}>{t.bukuPaw.title}</h1>
      </header>

      <main className={styles.main}>
        {/* Belajar dari buku, lalu cek hasilnya: Paw yang lolos tercatat di peta (Belajar di rumah). */}
        {homeOpen && (
          <Button
            variant="ghost"
            block
            icon={<Icon name="check" size={18} />}
            onClick={() => navigate('/ujian/rumah')}
          >
            {t.homeCheck.cardStart}
          </Button>
        )}

        {!signedIn && (
          <section className={styles.guestCard} aria-label={t.bukuPaw.guestTitle}>
            <div className={styles.guestHead}>
              <Icon name="lock" size={18} />
              <h2 className={styles.guestTitle}>{t.bukuPaw.guestTitle}</h2>
            </div>
            <p className={styles.guestBody}>{t.bukuPaw.guestBody}</p>
            <Button
              block
              onClick={() =>
                navigate(
                  user?.onboarding ? `/masuk?dari=${encodeURIComponent('/buku-paw')}` : '/masuk',
                )
              }
            >
              {t.bukuPaw.guestCta}
            </Button>
          </section>
        )}

        {cities.length > 1 && (
          <div className={pickerStyles.wrap}>
            {levels.length > 1 && activeLevel && (
              <Segmented
                label={t.city.levelPickerTitle}
                value={activeLevel}
                options={levels.map((label) => ({ value: label, label }))}
                onChange={selectLevel}
              />
            )}
            {levelCities.length > 1 && (
              <CitySignPicker<PawMapCity>
                label={t.bukuPaw.cityLabel}
                value={activeCity}
                options={levelCities}
                onChange={setCity}
              />
            )}
          </div>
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
          <section key={group.key} className={styles.stage} data-tahap={group.tahapColor}>
            <div className={styles.stageHead}>
              <span className={styles.stageDot} aria-hidden="true" />
              <h2 className={styles.stageTitle}>{t.bukuPaw.stageGroup(group.stage)}</h2>
            </div>
            <ul className={styles.list}>
              {group.paws.map((paw) => {
                const isDone = downloaded.has(paw.pawId)
                const isBusy = busyId === paw.pawId
                return (
                  <li key={paw.pawId} className={cx(styles.row, !paw.ready && styles.rowSoon)}>
                    <div className={styles.rowInfo}>
                      <span className={styles.pawName}>
                        {t.bukuPaw.pawLabel(paw.number, paw.title[locale])}
                      </span>
                      {paw.ready && (
                        <div className={styles.rowMeta}>
                          {isDone && (
                            <span className={styles.doneBadge}>
                              <Icon name="check" size={14} strokeWidth={2.8} />
                              {t.bukuPaw.downloaded}
                            </span>
                          )}
                          <Link to={`/dengar/${paw.pawId}`} className={styles.listenLink}>
                            <Icon name="headphones" size={14} />
                            {t.bukuPaw.listenLink}
                          </Link>
                        </div>
                      )}
                    </div>
                    <div className={styles.rowAction}>
                      {paw.ready ? (
                        signedIn ? (
                          <Button
                            variant="ghost"
                            className={styles.pdfBtn}
                            loading={isBusy}
                            disabled={busyId !== null && !isBusy}
                            icon={<Icon name="download" size={16} />}
                            aria-label={
                              isBusy
                                ? t.bukuPaw.downloading
                                : isDone
                                  ? `${t.bukuPaw.download}, ${t.bukuPaw.redownload}`
                                  : t.bukuPaw.download
                            }
                            onClick={() => void handleDownload(paw.pawId)}
                          >
                            {isBusy ? '…' : 'PDF'}
                          </Button>
                        ) : null
                      ) : (
                        <span className={styles.soonTag}>{t.bukuPaw.soon}</span>
                      )}
                    </div>
                  </li>
                )
              })}
            </ul>
          </section>
        ))}
        {canOpenFeed ? (
          <FeedSoon text={t.bukuPaw.moreSoon} />
        ) : (
          <p className={styles.body}>{t.bukuPaw.moreSoon}</p>
        )}
      </main>
    </div>
  )
}
