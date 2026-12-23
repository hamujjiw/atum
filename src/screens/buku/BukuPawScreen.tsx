import { CitySignPicker } from '@/components/app/CitySignPicker'
import pickerStyles from '@/components/app/CollectionPicker.module.css'
import { FeedNote } from '@/components/app/FeedNote'
import { FeedSoon } from '@/components/app/FeedSoon'
import page from '@/components/app/Page.module.css'
import { useMemo, useState } from 'react'
import { useLocation, useNavigate } from 'react-router'
import { Segmented } from '@/components/app/Segmented'
import { Button, Icon, IconButton } from '@/components/ui'
import {
  bukuPawGroups,
  bukuPawUrl,
  markBukuPawDownloaded,
  readDownloadedBukuPaws,
  watermarkText,
} from '@/domain/bukuPaw'
import { citiesOf, isUpcomingLevel } from '@/domain/city'
import { nextIncompletePawId, pawCityOf, type PawMapCity } from '@/domain/pawMap'
import { usePaidLock } from '@/hooks/useAccess'
import { useAdmin, useHomeLearningOpen } from '@/hooks/useAdmin'
import { useAppState } from '@/hooks/useAppState'
import { useOpenCities } from '@/hooks/useOpenCities'
import { cx } from '@/lib/cx'
import { downloadBukuPdf } from '@/services/local/bukuPawPdf'
import { reportService } from '@/services'
import { course } from '@/services/local/contentService'
import { localeService } from '@/services/local/localeService'
import { t } from '@/strings'
import { BookCover, type CoverCat } from './BookShelf'
import shelf from './BookShelf.module.css'
import styles from './BukuPaw.module.css'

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
 * hanya untuk pengguna yang masuk akun (tamu melihat ajakan masuk) dan dikunci per level JLPT yang
 * sudah terbuka (level berikutnya tetap tampil sebagai etalase), lalu per Paw menurut kunci paket.
 * PDF dasar disimpan statis di public/buku/ dan watermark ditempel di browser lewat dynamic import('pdf-lib') saat diunduh.
 */
export function BukuPawScreen() {
  const navigate = useNavigate()
  // Dibuka dari Belajar di rumah: Kembali cukup mundur satu langkah supaya riwayat browser tidak berputar.
  const fromHome = Boolean((useLocation().state as { fromHome?: boolean } | null)?.fromHome)
  const { auth, user, progress } = useAppState()
  const admin = useAdmin()
  const homeOpen = useHomeLearningOpen()
  const { open: openCities } = useOpenCities()
  const { canOpen } = usePaidLock()
  const signedIn = auth.status === 'linked'
  const courseCities = useMemo(() => citiesOf(course), [])
  const levelOf = useMemo(() => {
    const byId = new Map(courseCities.map((entry) => [entry.id, entry.jlptLevel ?? '']))
    return (id: string) => byId.get(id) ?? ''
  }, [courseCities])
  const unlockedLevels = useMemo(
    () => new Set([...openCities].map(levelOf).filter(Boolean)),
    [openCities, levelOf],
  )
  const isLevelLocked = (level: string) => !admin && (!level || !unlockedLevels.has(level))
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
  // Bawaannya kota yang sedang dibuka (bila levelnya sudah terbuka) atau kota terbuka pertama yang masih punya Paw belum lulus.
  const [city, setCity] = useState<PawMapCity>(() => {
    const currentCity = user?.settings.city as PawMapCity | undefined
    if (
      currentCity &&
      cities.some((entry) => entry.value === currentCity) &&
      !isLevelLocked(levelOf(currentCity))
    ) {
      return currentCity
    }
    const unlockedCities = cities.filter((entry) => !isLevelLocked(levelOf(entry.value)))
    const pool = unlockedCities.length > 0 ? unlockedCities : cities
    return (
      pool.find(({ value }) => nextIncompletePawId(progress, value))?.value ??
      pool.at(-1)?.value ??
      'fukuoka'
    )
  })
  const activeCity = cities.some((entry) => entry.value === city)
    ? city
    : (cities[0]?.value ?? 'fukuoka')
  const activeLevel = levelOf(activeCity)
  const activeLevelLocked = isLevelLocked(activeLevel)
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
    <div className={styles.screen}>
      <header className={page.topBar}>
        <IconButton
          icon="chevronLeft"
          label={t.bukuPaw.back}
          onClick={() => (fromHome ? navigate(-1) : navigate('/', { replace: true }))}
        />
        <h1 className={page.topTitle}>{t.bukuPaw.title}</h1>
        <span aria-hidden="true" />
      </header>

      <main className={cx(styles.main, shelf.wide)}>
        {/* Belajar dari buku, lalu cek hasilnya: Paw yang lolos tercatat di peta (Belajar di rumah). */}
        {homeOpen && (
          <div className={shelf.check}>
            <Button
              variant="secondary"
              block
              icon={<Icon name="check" size={18} />}
              onClick={() => navigate('/ujian/rumah')}
            >
              {t.homeCheck.cardStart}
            </Button>
          </div>
        )}

        {cities.length > 1 && (
          <div className={pickerStyles.wrap}>
            {levels.length > 1 && activeLevel && (
              <Segmented
                label={t.city.levelPickerTitle}
                value={activeLevel}
                options={levels.map((label) => ({
                  value: label,
                  label,
                  ...(isLevelLocked(label) && {
                    previewDescription: t.bukuPaw.levelLockedBadge(label),
                  }),
                }))}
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

        {activeLevelLocked && activeLevel && (
          <section
            className={styles.lockedCard}
            aria-label={t.bukuPaw.levelLockedTitle(activeLevel)}
          >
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

        <div className={shelf.stages}>
          {groups.map((group) => (
            <section key={group.key} aria-label={t.bukuPaw.stageGroup(group.stage)}>
              <h2 className={shelf.stageTitle} data-tahap={group.tahapColor}>
                {t.bukuPaw.stageGroup(group.stage)}
              </h2>
              <ul className={cx(shelf.shelf, shelf.pair)}>
                {group.paws.map((paw) => (
                  <BookCover
                    key={paw.pawId}
                    tahap={group.tahapColor}
                    number={`Paw ${paw.number}`}
                    title={paw.title[locale]}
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
        </div>
        <FeedSoon variant="banner" text={t.bukuPaw.moreSoon} />
      </main>
    </div>
  )
}
