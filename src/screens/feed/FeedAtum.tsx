import type { CSSProperties } from 'react'
import { useLocation, useNavigate } from 'react-router'
import page from '@/components/app/Page.module.css'
import { Button, Cat, Icon, IconButton } from '@/components/ui'
import { SAWERIA_URL } from '@/domain/feedAtum'
import { useAppState } from '@/hooks/useAppState'
import { t } from '@/strings'
import styles from './FeedAtum.module.css'

const heartPositions = [
  [9, 63, 10],
  [90, 59, 11],
  [13, 43, 12],
  [86, 38, 9],
  [23, 28, 10],
  [77, 25, 12],
  [36, 17, 9],
  [64, 18, 10],
] as const

export function FeedCat({ small = false }: { small?: boolean }) {
  return (
    <div
      className={small ? styles.smallCat : styles.cat}
      aria-hidden="true"
      data-feed-art={small ? undefined : ''}
    >
      <Cat
        mascot="atum"
        mood="happy"
        size="82%"
        animated={false}
        label=""
        className={small ? undefined : styles.mascot}
      />
      {!small && (
        <div className={styles.hearts} data-feed-hearts>
          {heartPositions.map(([x, y, size], index) => (
            <span
              key={x}
              className={styles.heart}
              style={
                {
                  left: `${x}%`,
                  top: `${y}%`,
                  width: `${size}%`,
                  '--phase': ((index * 3) % heartPositions.length) / heartPositions.length,
                  '--drift': x < 50 ? -1 : 1,
                } as CSSProperties
              }
            >
              <Icon name="heart" />
            </span>
          ))}
        </div>
      )}
    </div>
  )
}

const purposeIcons = ['volume', 'book', 'trophy'] as const

export function FeedAtum() {
  const navigate = useNavigate()
  const { auth, user } = useAppState()
  const fromPreview = Boolean(
    (useLocation().state as { fromPreview?: boolean } | null)?.fromPreview,
  )
  const canVisitProfile = auth.status !== 'signedOut' && Boolean(user?.onboarding)
  function handleBack() {
    if (fromPreview) {
      navigate(-1)
      return
    }
    if (canVisitProfile) {
      navigate('/profil')
      return
    }
    // Tab baru (`about:blank`/newtab) masih punya `history.length === 2` dengan `referrer` kosong;
    // pakai riwayat hanya bila ada entri SPA sebelumnya atau `referrer` nyata, sisanya ganti ke `/`
    // agar tombol kembali browser tidak balik menjebak ke `/feed-atum` (termasuk tautan `noreferrer`).
    const idx = (window.history.state as { idx?: number } | null)?.idx
    const hasPrevious =
      (typeof idx === 'number' && idx > 0) ||
      (window.history.length > 1 && Boolean(document.referrer))
    if (hasPrevious) {
      navigate(-1)
      return
    }
    navigate('/', { replace: true })
  }
  return (
    <main className={styles.screen}>
      <header className={page.topBar}>
        <IconButton icon="chevronLeft" label={t.common.back} onClick={handleBack} />
        <h1 className={page.topTitle}>{t.feed.title}</h1>
        <span aria-hidden="true" />
      </header>
      <div className={styles.content}>
        <FeedCat />
        <div className={styles.copy}>
          <h2 className={page.title}>{t.feed.heading}</h2>
          <p className={styles.body}>{t.feed.body}</p>
        </div>
        <section className={styles.purpose} aria-label={t.feed.freeBadge} data-feed-purpose="">
          <span className={styles.freeBadge}>
            <Icon name="check" size={13} strokeWidth={3} />
            {t.feed.freeBadge}
          </span>
          <ul className={styles.purposeList}>
            {t.feed.purposes.map((label, index) => (
              <li key={label} className={styles.purposeItem}>
                <span className={styles.purposeIcon} aria-hidden="true">
                  <Icon name={purposeIcons[index] ?? 'check'} size={15} />
                </span>
                <span>{label}</span>
              </li>
            ))}
          </ul>
        </section>
        <div className={styles.actions}>
          <Button block onClick={() => window.location.assign(SAWERIA_URL)}>
            {t.feed.action}
          </Button>
          <p className={page.small}>{t.feed.optional}</p>
        </div>
      </div>
    </main>
  )
}
