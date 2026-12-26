import { cx } from '@/lib/cx'
import { t } from '@/strings'
import styles from './PickGrid.module.css'

export interface PickCell {
  id: string
  /** Tulisan besarnya. */
  text: string
  /** Satu baris kecil di bawahnya. */
  note?: string
  noteJp?: boolean
  /** Nama lengkap untuk pembaca layar kalau tulisannya saja belum cukup. */
  label?: string
  /** Sudah pernah diselesaikan: latarnya emas pudar, tetap bisa dipilih lagi. */
  done?: boolean
}

/**
 * Kotak pilihan di lembar latihan. Hurufnya tanpa furigana: semuanya sudah dipelajari, dan di sini gunanya
 * menandai kelompok, bukan dibaca.
 */
export function PickGrid({
  cells,
  columns = 3,
  jp,
  onPick,
}: {
  cells: readonly PickCell[]
  columns?: 3 | 4
  /** Tulisan besarnya huruf Jepang. */
  jp?: boolean
  onPick: (id: string) => void
}) {
  return (
    <div className={styles.grid} data-columns={columns}>
      {cells.map(({ id, text, note, noteJp, label, done }) => (
        <button
          key={id}
          type="button"
          className={cx(styles.cell, done && styles.done)}
          aria-label={label && done ? `${label}, ${t.kana.practiced}` : label}
          onClick={() => onPick(id)}
        >
          <span
            lang={jp ? 'ja' : undefined}
            translate={jp ? 'no' : undefined}
            className={cx(jp ? styles.jp : styles.name, jp && 'notranslate')}
          >
            {text}
          </span>
          {note && (
            <span lang={noteJp ? 'ja' : undefined} className={styles.note}>
              {note}
            </span>
          )}
          {done && !label && <span className="sr-only">{t.kana.practiced}</span>}
        </button>
      ))}
    </div>
  )
}
