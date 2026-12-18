import { cx } from '@/lib/cx'
import { Icon } from '@/components/ui'
import styles from './App.module.css'

export interface SegmentedOption<T extends string | number> {
  value: T
  label: string
  locked?: boolean
  disabled?: boolean
  previewDescription?: string
}

interface SegmentedProps<T extends string | number> {
  label: string
  value: T
  options: SegmentedOption<T>[]
  onChange: (value: T) => void
  variant?: 'chips' | 'tight'
  className?: string
}

export function Segmented<T extends string | number>({
  label,
  value,
  options,
  onChange,
  variant,
  className,
}: SegmentedProps<T>) {
  return (
    <div
      className={cx(
        variant === 'chips' ? styles.segChips : styles.seg,
        variant === 'tight' && styles.segTight,
        className,
      )}
      role="radiogroup"
      aria-label={label}
    >
      {options.map((option) => (
        <button
          key={option.value}
          type="button"
          role="radio"
          aria-checked={option.value === value}
          aria-disabled={option.locked || undefined}
          aria-haspopup={option.locked ? 'dialog' : undefined}
          aria-description={option.previewDescription}
          disabled={option.disabled}
          className={cx(option.value === value && styles.segOn)}
          onClick={() => onChange(option.value)}
        >
          {option.locked || option.disabled || option.previewDescription ? (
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
