import type { ButtonHTMLAttributes, ReactNode, Ref } from 'react'
import { cx } from '@/lib/cx'
import styles from './Button.module.css'

type ButtonVariant = 'primary' | 'secondary' | 'ghost' | 'success' | 'danger' | 'warning' | 'stage'

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant
  block?: boolean
  loading?: boolean
  icon?: ReactNode
  size?: 'default' | 'icon'
  ref?: Ref<HTMLButtonElement>
}

export function Button({
  variant = 'primary',
  block = false,
  loading = false,
  icon,
  size = 'default',
  className,
  children,
  disabled,
  type = 'button',
  ...rest
}: ButtonProps) {
  return (
    <button
      type={type}
      className={cx(
        styles.button,
        styles[variant],
        size === 'icon' && styles.icon,
        block && styles.block,
        className,
      )}
      disabled={disabled || loading}
      aria-busy={loading || undefined}
      {...rest}
    >
      {loading ? (
        <span className={styles.dots} aria-hidden="true">
          <span />
          <span />
          <span />
        </span>
      ) : (
        icon
      )}
      <span className={cx(loading && styles.hiddenLabel)}>{children}</span>
    </button>
  )
}
