import { Icon } from '@/components/ui'
import { cx } from '@/lib/cx'
import styles from './CollectionPicker.module.css'

export interface CitySignItem<T extends string = string> {
  value: T
  label: string
  kanji: string
  disabled?: boolean
  locked?: boolean
  previewDescription?: string
}

interface CitySignPickerProps<T extends string> {
  label: string
  value: T
  options: readonly CitySignItem<T>[]
  onChange: (value: T) => void
}

/** Deret papan stasiun mini (ekimeihyō) untuk memilih kota secara seragam di Kata, Kanji, Pola, Buku Paw, Surat, dan Cek Hasil Belajar. */
export function CitySignPicker<T extends string>({
  label,
  value,
  options,
  onChange,
}: CitySignPickerProps<T>) {
  return (
    <div className={styles.signs} role="radiogroup" aria-label={label}>
      {options.map((option) => {
        const active = option.value === value
        const locked = Boolean(option.locked || option.disabled || option.previewDescription)
        return (
          <button
            key={option.value}
            type="button"
            role="radio"
            aria-checked={active}
            aria-disabled={option.locked || undefined}
            aria-haspopup={option.locked ? 'dialog' : undefined}
            aria-description={option.previewDescription}
            disabled={option.disabled}
            className={cx(styles.sign, active && styles.active, locked && styles.locked)}
            onClick={() => onChange(option.value)}
          >
            <span className={styles.body}>
              <span className={styles.kanji} lang="ja" aria-hidden="true">
                {option.kanji}
              </span>
              <span className={styles.name}>
                {locked && <Icon name="lock" size={12} />}
                {option.label}
              </span>
            </span>
            <span className={styles.rail} aria-hidden="true" />
          </button>
        )
      })}
    </div>
  )
}
