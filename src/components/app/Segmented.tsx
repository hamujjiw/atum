import { cx } from '@/lib/cx'
import { Icon } from '@/components/ui'
import styles from './App.module.css'

interface SegmentedProps<T extends string | number> {
  label: string
  value: T
  options: { value: T; label: string; locked?: boolean }[]
  onChange: (value: T) => void
}

export function Segmented<T extends string | number>({
  label,
  value,
  options,
  onChange,
}: SegmentedProps<T>) {
  return (
    <div className={styles.seg} role="radiogroup" aria-label={label}>
      {options.map((option) => (
        <button
          key={option.value}
          type="button"
          role="radio"
          aria-checked={option.value === value}
          aria-disabled={option.locked || undefined}
          aria-haspopup={option.locked ? 'dialog' : undefined}
          className={cx(option.value === value && styles.segOn)}
          onClick={() => onChange(option.value)}
        >
          {option.locked ? (
            <span className={styles.segLock}>
              <Icon name="lock" size={16} />
              {option.label}
            </span>
          ) : (
            option.label
          )}
        </button>
      ))}
    </div>
  )
}

export function Switch({
  checked,
  label,
  onChange,
  disabled,
}: {
  checked: boolean
  label: string
  onChange: (value: boolean) => void
  disabled?: boolean
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      className={styles.switch}
      disabled={disabled}
      onClick={() => onChange(!checked)}
    />
  )
}
