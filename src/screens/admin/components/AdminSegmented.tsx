import { cx } from '@/lib/cx'
import styles from '@/components/app/App.module.css'

interface AdminSegmentedOption<T extends string | number> {
  value: T
  label: string
}

/**
 * Pemilih segmen khusus Dashboard Admin agar tidak menarik barel `@/components/ui`
 * (yang memuat `Cat` / `Jp` / `store` / `voicePack`) lewat `components/app/Segmented.tsx`.
 */
export function AdminSegmented<T extends string | number>({
  label,
  value,
  options,
  onChange,
  className,
}: {
  label: string
  value: T
  options: AdminSegmentedOption<T>[]
  onChange: (value: T) => void
  className?: string
}) {
  return (
    <div className={cx(styles.seg, className)} role="radiogroup" aria-label={label}>
      {options.map((option) => (
        <button
          key={option.value}
          type="button"
          role="radio"
          aria-checked={option.value === value}
          className={cx(option.value === value && styles.segOn)}
          onClick={() => onChange(option.value)}
        >
          {option.label}
        </button>
      ))}
    </div>
  )
}
