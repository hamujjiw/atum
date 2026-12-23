import { Icon } from '@/components/ui'
import type { MascotId } from '@/domain/mascot'
import { cx } from '@/lib/cx'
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

// Teman di buku lebar (buku ganjil di ujung kelompok), supaya sampulnya tidak kosong.
const FRIENDS: readonly CoverCat[] = ['atum-happy', 'mochi-talk', 'miko-wave', 'ace-happy']

interface BookCoverProps {
  /** Warna sampul, sama dengan sampul PDF-nya. */
  tahap: number
  number: string
  title: string
  cat: CoverCat
  /** Buku selebar baris: keempat kucing berjejer. */
  wide?: boolean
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
  wide = false,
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
  const cats = wide
    ? [...FRIENDS.filter((friend) => friend.split('-')[0] !== cat.split('-')[0]), cat]
    : [cat]
  return (
    <li className={cx(styles.book, wide && styles.wide)} data-tahap={tahap}>
      <div className={styles.cover}>
        <span className={styles.number}>{number}</span>
        <h2 className={styles.title}>{title}</h2>
        <span className={styles.cats} aria-hidden="true">
          {cats.map((name) => (
            <img key={name} src={catUrl(name)} alt="" width={200} height={192} />
          ))}
        </span>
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
