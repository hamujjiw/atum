import { Icon } from '@/components/ui'
import type { MascotId } from '@/domain/mascot'
import { t } from '@/strings'
import styles from './BookShelf.module.css'

type CoverPose = 'idle' | 'happy' | 'cheer' | 'wave' | 'talk'
export type CoverCat = `${MascotId}-${CoverPose}`

// Gambar diam maskot 2.5D (tools/buku-jft/cats.mjs), supaya belasan kucing tidak dianimasikan sekaligus.
const files = import.meta.glob<string>('../../assets/cat/buku/*.webp', {
  eager: true,
  query: '?url',
  import: 'default',
})
const catUrl = (cat: CoverCat) => files[`../../assets/cat/buku/${cat}.webp`]

interface BookCoverProps {
  /** Warna sampul, sama dengan sampul PDF-nya. */
  tahap: number
  number: string
  title: string
  cat: CoverCat
  /** Terkunci: satu tombol gembok. Tanpa `onOpen` tombolnya mati (levelnya belum terbuka). */
  lock?: { label: string; onOpen?: () => void }
  /** PDF belum terbit; hanya terlihat admin. */
  soon?: boolean
  busy: boolean
  disabled: boolean
  downloaded: boolean
  onListen: () => void
  onDownload: () => void
}

export function BookCover({
  tahap,
  number,
  title,
  cat,
  lock,
  soon = false,
  busy,
  disabled,
  downloaded,
  onListen,
  onDownload,
}: BookCoverProps) {
  const download = busy
    ? t.bukuPaw.downloading
    : downloaded
      ? t.bukuPaw.redownload
      : t.bukuPaw.download
  return (
    <li className={styles.book} data-tahap={tahap}>
      <div className={styles.cover}>
        <span className={styles.number}>{number}</span>
        <h2 className={styles.title}>{title}</h2>
        <img className={styles.cat} src={catUrl(cat)} alt="" width={200} height={192} />
      </div>
      <div className={styles.actions}>
        {soon ? (
          <span className={styles.action}>{t.bukuPaw.soon}</span>
        ) : lock ? (
          <button
            type="button"
            className={styles.action}
            aria-label={lock.label}
            disabled={!lock.onOpen}
            onClick={lock.onOpen}
          >
            <Icon name="lock" size={18} />
            {lock.onOpen ? t.bukuJft.open : 'PDF'}
          </button>
        ) : (
          <>
            <button
              type="button"
              className={styles.action}
              aria-label={`${t.bukuJft.listen}, ${title}`}
              onClick={onListen}
            >
              <Icon name="headphones" size={18} />
              {t.bukuJft.listen}
            </button>
            <button
              type="button"
              className={styles.action}
              aria-label={`${download}, ${title}`}
              aria-busy={busy || undefined}
              disabled={disabled}
              onClick={onDownload}
            >
              <Icon name={downloaded && !busy ? 'check' : 'download'} size={18} />
              PDF
            </button>
          </>
        )}
      </div>
    </li>
  )
}
